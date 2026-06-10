import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IUser extends Document {
  username: string
  email: string
  firstName: string
  lastName: string
  passwordHash?: string
  avatar?: string
  coverImage?: string
  bio?: string
  skills: string[]
  websiteUrl?: string
  githubUrl?: string
  twitterUrl?: string
  linkedinUrl?: string
  role: 'USER' | 'ADMIN' | 'MODERATOR'
  isVerified: boolean
  isActive: boolean
  followersCount: number
  followingCount: number
  postsCount: number
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    passwordHash: { type: String },
    avatar: { type: String },
    coverImage: { type: String },
    bio: { type: String, maxlength: 300 },
    skills: [{ type: String }],
    websiteUrl: { type: String },
    githubUrl: { type: String },
    twitterUrl: { type: String },
    linkedinUrl: { type: String },
    role: { type: String, enum: ['USER', 'ADMIN', 'MODERATOR'], default: 'USER' },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    followersCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
    postsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)


const User: Model<IUser> = mongoose.models.User ?? mongoose.model<IUser>('User', UserSchema)
export default User
