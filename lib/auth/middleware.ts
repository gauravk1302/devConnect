import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken } from './jwt'

export function withAuth(
  handler: (req: NextRequest, context: { userId: string; email: string; role: string }) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

    if (!token) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    try {
      const payload = verifyAccessToken(token)
      return handler(req, {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      })
    } catch {
      return NextResponse.json({ success: false, message: 'Invalid or expired token' }, { status: 401 })
    }
  }
}

export function apiResponse<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

export function apiError(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status })
}
