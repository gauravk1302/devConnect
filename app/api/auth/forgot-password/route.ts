import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { createPasswordResetToken } from '@/lib/auth/token'
import { sendPasswordResetEmail } from '@/lib/email'
import { forgotPasswordSchema } from '@/lib/validators/auth'
import { apiResponse, apiError } from '@/lib/auth/middleware'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const result = forgotPasswordSchema.safeParse(body)
    if (!result.success) return apiError('Invalid email', 422)

    const { email } = result.data
    const user = await User.findOne({ email })

    if (user) {
      const token = await createPasswordResetToken(user._id.toString())
      sendPasswordResetEmail(email, token).catch(console.error)
    }

    return apiResponse({ message: 'If that email exists, a reset link has been sent' })
  } catch (err) {
    console.error('[FORGOT_PASSWORD]', err)
    return apiError('Internal server error', 500)
  }
}
