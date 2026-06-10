import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { withAuth, apiResponse, apiError } from '@/lib/auth/middleware'

export const GET = withAuth(async (_req: NextRequest, { userId }) => {
  try {
    await connectDB()
    const user = await User.findById(userId).select('-passwordHash')
    if (!user) return apiError('User not found', 404)
    return apiResponse(user)
  } catch (err) {
    console.error('[ME]', err)
    return apiError('Internal server error', 500)
  }
})