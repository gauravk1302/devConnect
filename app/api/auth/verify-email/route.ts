import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { useToken } from '@/lib/auth/token'
import { apiResponse, apiError } from '@/lib/auth/middleware'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const { token } = await req.json()
    if (!token) return apiError('Token required', 400)

    const record = await useToken(token, 'EMAIL_VERIFICATION')
    if (!record) return apiError('Invalid or expired verification link', 400)

    await User.findByIdAndUpdate(record.userId, { isVerified: true })

    return apiResponse({ message: 'Email verified successfully' })
  } catch (err) {
    console.error('[VERIFY_EMAIL]', err)
    return apiError('Internal server error', 500)
  }
}
