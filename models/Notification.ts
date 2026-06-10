import mongoose, { Schema, Document, Model } from 'mongoose'

export type NotificationType = 'LIKE' | 'COMMENT' | 'FOLLOW' | 'MENTION' | 'REPLY'

export interface INotification extends Document {
  recipientId: mongoose.Types.ObjectId
  actorId: mongoose.Types.ObjectId
  type: NotificationType
  entityId?: mongoose.Types.ObjectId
  read: boolean
  createdAt: Date
}

const NotificationSchema = new Schema<INotification>(
  {
    recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['LIKE', 'COMMENT', 'FOLLOW', 'MENTION', 'REPLY'], required: true },
    entityId: { type: Schema.Types.ObjectId },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
)

NotificationSchema.index({ recipientId: 1, createdAt: -1 })
NotificationSchema.index({ recipientId: 1, read: 1 })

const Notification: Model<INotification> =
  mongoose.models.Notification ?? mongoose.model<INotification>('Notification', NotificationSchema)
export default Notification
