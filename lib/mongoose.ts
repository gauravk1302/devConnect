import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!

const globalForMongoose = globalThis as unknown as { mongoose: typeof mongoose | undefined }

export const db = globalForMongoose.mongoose ?? mongoose

if (process.env.NODE_ENV !== 'production') globalForMongoose.mongoose = db

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return
  await mongoose.connect(MONGODB_URI)
}