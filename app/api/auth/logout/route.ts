import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import Token from '@/models/Token'
import { withAuth, apiResponse, apiError } from '@/lib/auth/middleware'
export const POST = withAuth(async (req: NextRequest, { userId }) => {
  try {
    await connectDB()
    const body = await req.json().catch(() => ({}))
    const { refreshToken } = body

    if (refreshToken) {
      await Token.updateOne(
        { userId, token: refreshToken, type: 'REFRESH', usedAt: null },
        { usedAt: new Date() }
      )
    }

    return apiResponse({ message: 'Logged out successfully' })
  } catch (err) {
    console.error('[LOGOUT]', err)
    return apiError('Internal server error', 500)
  }
})
