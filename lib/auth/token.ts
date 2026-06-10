import crypto from 'crypto'
import Token, { TokenType } from '../../models/Token'

export async function createVerificationToken(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex')
  await Token.create({
    userId,
    token,
    type: 'EMAIL_VERIFICATION' as TokenType,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  })
  return token
}

export async function createPasswordResetToken(userId: string): Promise<string> {
  const token = crypto.randomBytes(32).toString('hex')

  await Token.updateMany(
    { userId, type: 'PASSWORD_RESET', usedAt: null },
    { usedAt: new Date() }
  )

  await Token.create({
    userId,
    token,
    type: 'PASSWORD_RESET' as TokenType,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  })

  return token
}

export async function createRefreshToken(userId: string): Promise<string> {
  const token = crypto.randomBytes(40).toString('hex')
  await Token.create({
    userId,
    token,
    type: 'REFRESH' as TokenType,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  })
  return token
}

export async function useToken(token: string, type: TokenType) {
  const record = await Token.findOne({
    token,
    type,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  }).populate('userId')

  if (!record) return null

  record.usedAt = new Date()
  await record.save()

  return record
}
