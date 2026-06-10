import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { withAuth, apiResponse, apiError } from '@/lib/auth/middleware'

export const GET = withAuth(async (req, { userId }) => {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim()

  if (!q || q.length < 2) return apiError('Query too short', 400)

  await connectDB()

  const users = await User.find({
    _id: { $ne: userId },
    $or: [
      { username: { $regex: q, $options: 'i' } },
      { firstName: { $regex: q, $options: 'i' } },
      { lastName: { $regex: q, $options: 'i' } },
    ]
  })
    .select('firstName lastName username avatar')
    .limit(10)

  return apiResponse(users)
})