import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ILike extends Document {
  userId: mongoose.Types.ObjectId
  postId: mongoose.Types.ObjectId
  createdAt: Date
}

const LikeSchema = new Schema<ILike>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
  },
  { timestamps: true }
)

LikeSchema.index({ userId: 1, postId: 1 }, { unique: true })

const Like: Model<ILike> = mongoose.models.Like ?? mongoose.model<ILike>('Like', LikeSchema)
export default Like
