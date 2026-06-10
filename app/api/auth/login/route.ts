import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { verifyPassword } from '@/lib/auth/password'
import { signAccessToken, signRefreshToken } from '@/lib/auth/jwt'
import { loginSchema } from '@/lib/validators/auth'
import { apiResponse, apiError } from '@/lib/auth/middleware'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const body = await req.json()
    const result = loginSchema.safeParse(body)

    if (!result.success) return apiError('Validation failed', 422)

    const { email, password } = result.data

    const user = await User.findOne({ email }).select('+passwordHash')
    if (!user || !user.passwordHash) return apiError('Invalid email or password', 401)
    if (!user.isActive) return apiError('Account is disabled', 403)

    const valid = await verifyPassword(password, user.passwordHash)
    if (!valid) return apiError('Invalid email or password', 401)

    const jwtPayload = {
      userId: user._id.toString(),
      email: user.email,
      username: user.username,
      role: user.role,
    }

    return apiResponse({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        isVerified: user.isVerified,
        role: user.role,
      },
      accessToken: signAccessToken(jwtPayload),
      refreshToken: signRefreshToken(jwtPayload),
    })
  } catch (err) {
    console.error('[LOGIN]', err)
    return apiError('Internal server error', 500)
  }
}
