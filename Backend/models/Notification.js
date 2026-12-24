const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipientMemberId: { type: String, default: '' },
    actorName: { type: String, default: 'HKN Sarsa' },
    actorRole: { type: String, default: 'coach' },
    type: {
      type: String,
      enum: ['verification', 'verification_rejected', 'social', 'system'],
      default: 'system',
    },
    message: { type: String, required: true },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
