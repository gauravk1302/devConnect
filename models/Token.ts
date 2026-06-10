import mongoose, { Schema, Document, Model } from 'mongoose'

export type TokenType = 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'REFRESH'

export interface IToken extends Document {
  userId: mongoose.Types.ObjectId
  token: string
  type: TokenType
  expiresAt: Date
  usedAt?: Date
  createdAt: Date
}

const TokenSchema = new Schema<IToken>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    token: { type: String, required: true, unique: true },
    type: { type: String, enum: ['EMAIL_VERIFICATION', 'PASSWORD_RESET', 'REFRESH'], required: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date },
  },
  { timestamps: true }
)

// TokenSchema.index({ token: 1 })
TokenSchema.index({ userId: 1, type: 1 })
// Auto-delete expired tokens
TokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const Token: Model<IToken> = mongoose.models.Token ?? mongoose.model<IToken>('Token', TokenSchema)
export default Token
