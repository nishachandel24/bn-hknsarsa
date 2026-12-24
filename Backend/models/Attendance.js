const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    memberId: { type: String, required: true, index: true },
    playerName: { type: String, default: 'HKN Player' },
    date: { type: String, required: true, index: true },
    session: { type: String, enum: ['Morning', 'Evening'], default: 'Morning', index: true },
    time: { type: String, default: '' },
    status: { type: String, enum: ['Present', 'Absent'], required: true },
    distanceMeters: { type: Number, default: 0 },
    accuracyMeters: { type: Number, default: 0 },
    markedBy: { type: String, enum: ['self', 'coach'], default: 'self' },
    markedByName: { type: String, default: '' },
    lat: { type: Number },
    lng: { type: Number },
  },
  { timestamps: true }
);

attendanceSchema.index({ memberId: 1, date: 1, session: 1 }, { unique: true });

module.exports = mongoose.models.Attendance || mongoose.model('Attendance', attendanceSchema);
