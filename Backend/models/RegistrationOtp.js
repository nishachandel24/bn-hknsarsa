const mongoose = require('mongoose');

const registrationOtpSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, index: true },
  otpHash: { type: String, required: true },
  verified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, expires: 600 }
});

module.exports = mongoose.model('RegistrationOtp', registrationOtpSchema);
