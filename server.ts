import dotenv from 'dotenv'
dotenv.config({ path: '.env' })
import { createServer } from 'http'
import { parse } from 'url'
import next from 'next'
import { Server } from 'socket.io'
import { connectDB } from './lib/mongoose'
import { Message, Conversation } from './models/Message'


const dev = process.env.NODE_ENV !== 'production'
const app = next({ dev })
const handle = app.getRequestHandler()

// Online users map: userId → socketId
const onlineUsers = new Map<string, string>()

app.prepare().then(async () => {
  await connectDB()

  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true)
    handle(req, res, parsedUrl)
  })

  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
    },
  })

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id)

    // User online ho gaya
    socket.on('user:online', (userId: string) => {
      onlineUsers.set(userId, socket.id)
      socket.data.userId = userId
      // Baaki sab ko batao yeh online hai
      socket.broadcast.emit('user:status', { userId, online: true })
      // Is user ko sab online users bhejo
      const onlineList = Array.from(onlineUsers.keys())
      socket.emit('users:online', onlineList)
    })

    // Conversation join karo
    socket.on('conversation:join', (conversationId: string) => {
      socket.join(conversationId)
    })

    // Conversation leave karo
    socket.on('conversation:leave', (conversationId: string) => {
      socket.leave(conversationId)
    })

    // Message bheja
    socket.on('message:send', async (data: {
      conversationId: string
      senderId: string
      content: string
      tempId: string
    }) => {
      try {
        // DB mein save karo
        const message = await Message.create({
          conversationId: data.conversationId,
          senderId: data.senderId,
          content: data.content,
        })

        // Conversation ka lastMessage update karo
        await Conversation.findByIdAndUpdate(data.conversationId, {
          lastMessage: data.content,
          lastMessageAt: new Date(),
        })

        const populated = await message.populate('senderId', 'firstName lastName username avatar')

        // Conversation room mein sab ko bhejo
        io.to(data.conversationId).emit('message:received', {
          ...populated.toObject(),
          tempId: data.tempId,
        })
      } catch (err) {
        console.error('[SOCKET_MESSAGE]', err)
        socket.emit('message:error', { tempId: data.tempId, error: 'Failed to send' })
      }
    })

    // Message read hua
    socket.on('message:read', async (data: {
      messageId: string
      conversationId: string
      readBy: string
    }) => {
      try {
        await Message.findByIdAndUpdate(data.messageId, { readAt: new Date() })
        socket.to(data.conversationId).emit('message:read', {
          messageId: data.messageId,
          readBy: data.readBy,
        })
      } catch (err) {
        console.error('[SOCKET_READ]', err)
      }
    })

    // Typing indicator
    socket.on('typing:start', (data: { conversationId: string; userId: string }) => {
      socket.to(data.conversationId).emit('typing:start', data)
    })

    socket.on('typing:stop', (data: { conversationId: string; userId: string }) => {
      socket.to(data.conversationId).emit('typing:stop', data)
    })


    // Message edit
    socket.on('message:edit', async (data: {
      messageId: string
      conversationId: string
      content: string
      userId: string
    }) => {
      try {
        const msg = await Message.findById(data.messageId)
        if (!msg || msg.senderId.toString() !== data.userId) return
        msg.content = data.content.trim()
        msg.edited = true
        await msg.save()
        io.to(data.conversationId).emit('message:edited', {
          messageId: data.messageId,
          content: msg.content,
          edited: true,
        })
      } catch (err) {
        console.error('[SOCKET_EDIT]', err)
      }
    })

    // Message delete
    socket.on('message:delete', async (data: {
      messageId: string
      conversationId: string
      userId: string
    }) => {
      try {
        const msg = await Message.findById(data.messageId)
        if (!msg || msg.senderId.toString() !== data.userId) return
        msg.deletedAt = new Date()
        await msg.save()
        io.to(data.conversationId).emit('message:deleted', {
          messageId: data.messageId,
        })
      } catch (err) {
        console.error('[SOCKET_DELETE]', err)
      }
    })

    socket.on('message:react', async (data: {
      messageId: string
      conversationId: string
      userId: string
      emoji: string
    }) => {
      try {
        const message = await Message.findById(data.messageId)
        if (!message) return

        const reactions = message.reactions || new Map()
        const current = reactions.get(data.emoji) || 0
        if (current > 0) {
          reactions.set(data.emoji, current - 1)
          if (reactions.get(data.emoji) === 0) reactions.delete(data.emoji)
        } else {
          reactions.set(data.emoji, 1)
        }
        message.reactions = reactions
        await message.save()

        io.to(data.conversationId).emit('message:reacted', {
          messageId: data.messageId,
          reactions: Object.fromEntries(reactions),
        })
      } catch (err) {
        console.error('[SOCKET_REACT]', err)
      }
    })

    // Disconnect
    socket.on('disconnect', () => {
      const userId = socket.data.userId
      if (userId) {
        onlineUsers.delete(userId)
        socket.broadcast.emit('user:status', { userId, online: false })
      }
    })
  })


  httpServer.listen(3000, () => {
    console.log('> Server running on http://localhost:3000')
  })
})