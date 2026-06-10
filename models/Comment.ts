import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IComment extends Document {
  postId: mongoose.Types.ObjectId
  authorId: mongoose.Types.ObjectId
  content: string
  parentId?: mongoose.Types.ObjectId
  likesCount: number
  createdAt: Date
  updatedAt: Date
}

const CommentSchema = new Schema<IComment>(
  {
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, maxlength: 1000 },
    parentId: { type: Schema.Types.ObjectId, ref: 'Comment', default: null },
    likesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

CommentSchema.index({ postId: 1, createdAt: -1 })
CommentSchema.index({ parentId: 1 })

const Comment: Model<IComment> = mongoose.models.Comment ?? mongoose.model<IComment>('Comment', CommentSchema)
export default Comment
