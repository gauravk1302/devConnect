import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import { Conversation } from '@/models/Message'
import User from '@/models/User'
import { withAuth, apiResponse, apiError } from '@/lib/auth/middleware'
import mongoose from 'mongoose'

// GET — apni saari conversations
export const GET = withAuth(async (_req: NextRequest, { userId }) => {
  try {
    await connectDB()

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate('participants', 'firstName lastName username avatar')
      .sort({ lastMessageAt: -1, updatedAt: -1 })
      .lean()

    return apiResponse(conversations)
  } catch (err) {
    console.error('[GET_CONVERSATIONS]', err)
    return apiError('Internal server error', 500)
  }
})

// POST — naya conversation start karo
export const POST = withAuth(async (req: NextRequest, { userId }) => {
  try {
    await connectDB()
    const { recipientId } = await req.json()

    if (!recipientId) return apiError('recipientId required', 400)
    if (recipientId === userId) return apiError('Cannot chat with yourself', 400)

    const recipient = await User.findById(recipientId)
    if (!recipient) return apiError('User not found', 404)

    // Check karo existing conversation hai kya
    const existing = await Conversation.findOne({
      participants: {
        $all: [
          new mongoose.Types.ObjectId(userId),
          new mongoose.Types.ObjectId(recipientId),
        ],
      },
    }).populate('participants', 'firstName lastName username avatar')

    if (existing) return apiResponse(existing)

    // Naya banao
    const conversation = await Conversation.create({
      participants: [userId, recipientId],
    })

    const populated = await conversation.populate('participants', 'firstName lastName username avatar')

    return apiResponse(populated, 201)
  } catch (err) {
    console.error('[CREATE_CONVERSATION]', err)
    return apiError('Internal server error', 500)
  }
})