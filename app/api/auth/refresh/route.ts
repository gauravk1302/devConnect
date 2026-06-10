import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import Token from '@/models/Token'
import { verifyRefreshToken, signAccessToken, signRefreshToken } from '@/lib/auth/jwt'
import { useToken } from '@/lib/auth/token'
import { apiResponse, apiError } from '@/lib/auth/middleware'

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const { refreshToken } = await req.json()
    if (!refreshToken) return apiError('Refresh token required', 400)

    let payload
    try {
      payload = verifyRefreshToken(refreshToken)
    } catch {
      return apiError('Invalid refresh token', 401)
    }

    const record = await useToken(refreshToken, 'REFRESH')
    if (!record) return apiError('Refresh token expired or already used', 401)

    const jwtPayload = {
      userId: payload.userId,
      email: payload.email,
      username: payload.username,
      role: payload.role,
    }

    const newAccessToken = signAccessToken(jwtPayload)
    const newRefreshToken = signRefreshToken(jwtPayload)

    await Token.create({
      userId: payload.userId,
      token: newRefreshToken,
      type: 'REFRESH',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    })

    return apiResponse({ accessToken: newAccessToken, refreshToken: newRefreshToken })
  } catch (err) {
    console.error('[REFRESH]', err)
    return apiError('Internal server error', 500)
  }
}
