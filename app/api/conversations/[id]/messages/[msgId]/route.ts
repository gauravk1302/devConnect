import { NextRequest } from 'next/server'
import { connectDB } from '@/lib/mongoose'
import { Message } from '@/models/Message'
import { withAuth, apiResponse, apiError } from '@/lib/auth/middleware'

// Edit
export const PATCH = withAuth(async (req, { userId }) => {
  const parts = req.url.split('/')
  const msgId = parts[parts.length - 1]
  const { content } = await req.json()

  if (!content?.trim()) return apiError('Content required', 400)

  await connectDB()
  const msg = await Message.findById(msgId)
  if (!msg) return apiError('Not found', 404)
  if (msg.senderId.toString() !== userId) return apiError('Forbidden', 403)

  msg.content = content.trim()
  msg.edited = true
  await msg.save()

  return apiResponse(msg)
})

// Delete (soft)
export const DELETE = withAuth(async (req, { userId }) => {
  const parts = req.url.split('/')
  const msgId = parts[parts.length - 1]

  await connectDB()
  const msg = await Message.findById(msgId)
  if (!msg) return apiError('Not found', 404)
  if (msg.senderId.toString() !== userId) return apiError('Forbidden', 403)

  msg.deletedAt = new Date()
  await msg.save()

  return apiResponse({ deleted: true })
})