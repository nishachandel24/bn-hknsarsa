const mongoose = require('mongoose');

const eventOtpSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  otpHash: { type: String, required: true },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, expires: 600 }
});

eventOtpSchema.index({ email: 1, eventId: 1 });

module.exports = mongoose.model('EventOtp', eventOtpSchema);
