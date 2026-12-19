const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  memberId: { type: String, required: true, index: true },
  playerName: { type: String, default: 'HKN Player' },
  email: { type: String, default: '' },
  date: { type: String, required: true, index: true }, // YYYY-MM-DD
  time: { type: String, default: '' },
  status: { type: String, enum: ['Present', 'Absent'], required: true },
  distanceMeters: { type: Number, required: true },
  accuracyMeters: { type: Number, default: 0 },
  lat: { type: Number },
  lng: { type: Number },
}, { timestamps: true });

attendanceSchema.index({ memberId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
