import mongoose from 'mongoose';

const tokenActivitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tokenHash: {
    type: String,
    required: true,
    unique: true
  },
  lastActivity: {
    type: Date,
    default: Date.now
  },
  isRevoked: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 60 * 1000)
  }
});

tokenActivitySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
tokenActivitySchema.index({ tokenHash: 1 });
tokenActivitySchema.index({ userId: 1 });

export default mongoose.model('TokenActivity', tokenActivitySchema);