import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { useToken } from '@/lib/auth/token'
import { hashPassword } from '@/lib/auth/password'
import { apiResponse, apiError } from '@/lib/auth/middleware'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const { token, password, confirmPassword } = await req.json()

    if (!token) return apiError('Token required', 400)
    if (!password || password.length < 8) return apiError('Min 8 characters', 400)
    if (password !== confirmPassword) return apiError('Passwords do not match', 400)

    const record = await useToken(token, 'PASSWORD_RESET')
    if (!record) return apiError('Invalid or expired reset link', 400)

    const passwordHash = await hashPassword(password)
    await User.findByIdAndUpdate(record.userId, { passwordHash })

    return apiResponse({ message: 'Password reset successfully' })
  } catch (err) {
    console.error('[RESET_PASSWORD]', err)
    return apiError('Internal server error', 500)
  }
}
