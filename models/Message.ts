import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IConversation extends Document {
  participants: mongoose.Types.ObjectId[]
  lastMessage?: string
  lastMessageAt?: Date
  createdAt: Date
  updatedAt: Date
}

export interface IMessage extends Document {
  conversationId: mongoose.Types.ObjectId
  senderId: mongoose.Types.ObjectId
  content: string
  readAt?: Date
  edited?: boolean
  deletedAt?: Date
  createdAt: Date
  reactions?: Map<string, number>
  replyTo?: {
    _id?: mongoose.Types.ObjectId
    content?: string
    senderName?: string
  }
}

const ConversationSchema = new Schema<IConversation>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
    lastMessage: { type: String },
    lastMessageAt: { type: Date },
  },
  { timestamps: true }
)

ConversationSchema.index({ participants: 1 })

const MessageSchema = new Schema<IMessage>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true },
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    readAt: { type: Date },
    edited: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
    reactions: { type: Map, of: Number, default: {} },
    replyTo: {
      _id: { type: Schema.Types.ObjectId },
      content: { type: String },
      senderName: { type: String },
    },
  },
  { timestamps: true }
)

MessageSchema.index({ conversationId: 1, createdAt: -1 })

export const Conversation: Model<IConversation> =
  mongoose.models.Conversation ?? mongoose.model<IConversation>('Conversation', ConversationSchema)

export const Message: Model<IMessage> =
  mongoose.models.Message ?? mongoose.model<IMessage>('Message', MessageSchema)