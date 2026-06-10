import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { hashPassword } from '@/lib/auth/password'
import { signAccessToken, signRefreshToken } from '@/lib/auth/jwt'
import { createVerificationToken } from '@/lib/auth/token'
import { sendVerificationEmail } from '@/lib/email'
import { registerSchema } from '@/lib/validators/auth'
import { apiResponse, apiError } from '@/lib/auth/middleware'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const result = registerSchema.safeParse(body)

    if (!result.success) {
      return apiError('Validation failed', 422)
    }

    const { firstName, lastName, username, email, password } = result.data

    const existing = await User.findOne({ $or: [{ email }, { username }] })
    if (existing) {
      const field = existing.email === email ? 'email' : 'username'
      return apiError(`This ${field} is already taken`, 409)
    }

    const passwordHash = await hashPassword(password)
    const user = await User.create({ firstName, lastName, username, email, passwordHash })

    const verifyToken = await createVerificationToken(user._id.toString())
    sendVerificationEmail(email, verifyToken).catch(console.error)

    const jwtPayload = {
      userId: user._id.toString(),
      email: user.email,
      username: user.username,
      role: user.role,
    }

    return apiResponse(
      {
        user: { id: user._id, username, email, firstName, lastName },
        accessToken: signAccessToken(jwtPayload),
        refreshToken: signRefreshToken(jwtPayload),
      },
      201
    )
  } catch (err) {
    console.error('[REGISTER]', err)
    return apiError('Internal server error', 500)
  }
}
