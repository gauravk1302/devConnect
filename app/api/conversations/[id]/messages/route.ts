import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import { Message, Conversation } from '@/models/Message'
import { withAuth, apiResponse, apiError } from '@/lib/auth/middleware'

// GET — conversation ke messages fetch karo
export const GET = withAuth(async (req: NextRequest, { userId }) => {
  try {
    await connectDB()

    const id = req.url.split('/conversations/')[1].split('/messages')[0]

    // Check karo user is conversation mein hai
    const conversation = await Conversation.findOne({
      _id: id,
      participants: userId,
    })
    if (!conversation) return apiError('Conversation not found', 404)

    const { searchParams } = new URL(req.url)
    const page = Number(searchParams.get('page') || 1)
    const limit = 30

    const messages = await Message.find({ conversationId: id, deletedAt: null, })
      .populate('senderId', 'firstName lastName username avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()

    // Reverse karo — oldest first
    return apiResponse(messages.reverse())
  } catch (err) {
    console.error('[GET_MESSAGES]', err)
    return apiError('Internal server error', 500)
  }
})