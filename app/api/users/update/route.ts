import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { withAuth, apiResponse, apiError } from '@/lib/auth/middleware'

export const PATCH = withAuth(async (req: NextRequest, { userId }) => {
  try {
    await connectDB()
    const body = await req.json()

    const allowed = ['firstName', 'lastName', 'bio', 'skills', 'websiteUrl', 'githubUrl', 'twitterUrl', 'linkedinUrl']
    const update: Record<string, unknown> = {}

    for (const key of allowed) {
      if (body[key] !== undefined) update[key] = body[key]
    }

    const user = await User.findByIdAndUpdate(userId, update, { new: true }).select('-passwordHash')
    if (!user) return apiError('User not found', 404)

    return apiResponse(user)
  } catch (err) {
    console.error('[UPDATE_USER]', err)
    return apiError('Internal server error', 500)
  }
})