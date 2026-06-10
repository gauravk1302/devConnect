import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IPost extends Document {
  authorId: mongoose.Types.ObjectId
  content: string
  images: string[]
  tags: string[]
  isPublic: boolean
  likesCount: number
  commentsCount: number
  sharesCount: number
  createdAt: Date
  updatedAt: Date
}

const PostSchema = new Schema<IPost>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 5000 },
    images: [{ type: String }],
    tags: [{ type: String, lowercase: true }],
    isPublic: { type: Boolean, default: true },
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    sharesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

PostSchema.index({ authorId: 1, createdAt: -1 })
PostSchema.index({ tags: 1 })
PostSchema.index({ createdAt: -1 })

const Post: Model<IPost> = mongoose.models.Post ?? mongoose.model<IPost>('Post', PostSchema)
export default Post
