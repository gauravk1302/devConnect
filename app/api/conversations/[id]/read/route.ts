import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import { Message } from '@/models/Message'
import { withAuth, apiResponse, apiError } from '@/lib/auth/middleware'

export const PATCH = withAuth(async (req: NextRequest, { userId }) => {
  try {
    await connectDB()
    const id = req.url.split('/conversations/')[1].split('/read')[0]

    await Message.updateMany(
      {
        conversationId: id,
        senderId: { $ne: userId },
        readAt: null,
      },
      { readAt: new Date() }
    )

    return apiResponse({ message: 'Marked as read' })
  } catch (err) {
    console.error('[READ_MESSAGES]', err)
    return apiError('Internal server error', 500)
  }
})