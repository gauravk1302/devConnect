import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ISave extends Document {
  userId: mongoose.Types.ObjectId
  postId: mongoose.Types.ObjectId
  createdAt: Date
}

const SaveSchema = new Schema<ISave>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
  },
  { timestamps: true }
)

SaveSchema.index({ userId: 1, postId: 1 }, { unique: true })

const Save: Model<ISave> = mongoose.models.Save ?? mongoose.model<ISave>('Save', SaveSchema)
export default Save
