import { NextRequest } from 'next/server'
import { v2 as cloudinary } from 'cloudinary'
import { connectDB } from '@/lib/mongoose'
import User from '@/models/User'
import { withAuth, apiResponse, apiError } from '@/lib/auth/middleware'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const POST = withAuth(async (req: NextRequest, { userId }) => {
  try {
    await connectDB()

    const formData = await req.formData()
    const file = formData.get('file') as File
    if (!file) return apiError('No file provided', 400)

    // Size check — max 5MB
    if (file.size > 5 * 1024 * 1024) return apiError('File too large. Max 5MB', 400)

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: 'devconnect/covers',
          public_id: `cover_${userId}`,
          overwrite: true,
          transformation: [
            { width: 1200, height: 400, crop: 'fill', gravity: 'auto' },
          ],
        },
        (err, res) => {
          if (err || !res) reject(err)
          else resolve(res as { secure_url: string })
        }
      ).end(buffer)
    })

    await User.findByIdAndUpdate(userId, { coverImage: result.secure_url })

    return apiResponse({ coverImage: result.secure_url })
  } catch (err) {
    console.error('[UPLOAD_COVER]', err)
    return apiError('Upload failed', 500)
  }
})