const express = require('express');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const HKN_COORDS = { lat: 29.9308435, lng: 76.6681908 };
const RADIUS_METERS = 150;
const MAX_ACCURACY_METERS = 300;

const getISTDateKey = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
};

const getISTTimeLabel = (date = new Date()) =>
  date.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

const haversineMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

const isCoachOrOwner = (user) => ['coach', 'owner', 'admin'].includes(String(user?.role || '').toLowerCase());

const displayNameOf = (user) =>
  user?.personalInfo?.fullName ||
  `${user?.personalInfo?.firstName || ''} ${user?.personalInfo?.lastName || ''}`.trim() ||
  user?.name ||
  user?.username ||
  'HKN Player';

const requireCoachOrOwner = (req, res, next) => {
  if (!isCoachOrOwner(req.user)) {
    return res.status(403).json({ message: 'Only Coach or Owner can access the attendance roster.' });
  }
  return next();
};

// POST /api/attendance/check-in (Authenticated player marks own attendance via GPS)
router.post('/check-in', protect, async (req, res) => {
  try {
    const role = String(req.user?.role || '').toLowerCase();
    if (role === 'visitor') {
      return res.status(403).json({ message: 'Visitors cannot mark attendance.' });
    }

    const { lat, lng, accuracyMeters } = req.body || {};
    if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ message: 'Valid GPS latitude and longitude are required.' });
    }

    const accuracy = Math.round(Number(accuracyMeters) || 0);
    const distanceMeters = haversineMeters(lat, lng, HKN_COORDS.lat, HKN_COORDS.lng);

    if (accuracy > MAX_ACCURACY_METERS && distanceMeters > RADIUS_METERS) {
      return res.status(400).json({
        message: `GPS accuracy is low (±${accuracy} m). Please turn on high-accuracy location / move outdoors and try again.`,
        distanceMeters,
        accuracyMeters: accuracy,
      });
    }

    const memberId = req.user.memberId || String(req.user._id);
    const playerName = displayNameOf(req.user);
    const status = distanceMeters <= RADIUS_METERS ? 'Present' : 'Absent';
    const date = getISTDateKey();
    const time = getISTTimeLabel();

    const existing = await Attendance.findOne({ memberId, date });
    if (existing && existing.status === 'Present' && status === 'Absent') {
      return res.json(existing);
    }

    const doc = await Attendance.findOneAndUpdate(
      { memberId, date },
      {
        $set: {
          userId: req.user._id,
          playerName,
          time,
          status,
          distanceMeters,
          accuracyMeters: accuracy,
          markedBy: 'self',
          markedByName: 'Self (GPS)',
          lat,
          lng,
        },
      },
      { new: true, upsert: true }
    ).select('-lat -lng');

    return res.json(doc);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to mark attendance', error: err.message });
  }
});

// GET /api/attendance/me (Authenticated player's own attendance history + permission flag)
router.get('/me', protect, async (req, res) => {
  try {
    const freshUser = await User.findById(req.user._id).select('memberId allowCoachAttendance isVerified role').lean();
    const memberId = freshUser?.memberId || req.user.memberId || String(req.user._id);

    const records = await Attendance.find({ memberId })
      .select('-lat -lng')
      .sort({ date: -1 })
      .lean();

    const present = records.filter((r) => r.status === 'Present').length;
    const absent = records.filter((r) => r.status === 'Absent').length;
    const total = present + absent;
    return res.json({
      today: getISTDateKey(),
      radiusMeters: RADIUS_METERS,
      allowCoachAttendance: Boolean(freshUser?.allowCoachAttendance),
      records,
      stats: { present, absent, total, pct: total ? Math.round((present / total) * 100) : 0 },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch attendance', error: err.message });
  }
});

// PATCH /api/attendance/permission (Player grants or revokes coach attendance edit access)
router.patch('/permission', protect, async (req, res) => {
  try {
    const allow = Boolean(req.body?.allowCoachAttendance);
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { allowCoachAttendance: allow } },
      { new: true, runValidators: false }
    ).select('allowCoachAttendance');

    return res.json({
      allowCoachAttendance: Boolean(updated?.allowCoachAttendance),
      message: allow
        ? 'Coaches can now mark or update your attendance.'
        : 'Coach attendance editing access removed.',
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update permission', error: err.message });
  }
});

// GET /api/attendance/roster?date=YYYY-MM-DD (Coach/Owner only — day-wise all verified players)
router.get('/roster', protect, requireCoachOrOwner, async (req, res) => {
  try {
    const date = String(req.query.date || getISTDateKey()).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
    }

    const players = await User.find({
      role: { $in: ['player', 'athlete'] },
      $or: [{ isVerified: true }, { verificationStatus: { $in: ['approved', 'verified'] } }],
    })
      .select('_id memberId username allowCoachAttendance personalInfo.firstName personalInfo.lastName personalInfo.fullName')
      .lean();

    const records = await Attendance.find({ date })
      .select('memberId status time distanceMeters markedBy markedByName date')
      .lean();

    const byMember = new Map(records.map((r) => [r.memberId, r]));

    const roster = players
      .map((p) => {
        const mId = p.memberId || String(p._id);
        const rec = byMember.get(mId);
        return {
          playerId: String(p._id),
          memberId: mId,
          playerName: displayNameOf(p),
          allowCoachAttendance: Boolean(p.allowCoachAttendance),
          status: rec?.status || 'Not Marked',
          time: rec?.time || '',
          distanceMeters: rec?.distanceMeters ?? null,
          markedBy: rec?.markedBy || '',
          markedByName: rec?.markedByName || '',
        };
      })
      .sort((a, b) => a.playerName.localeCompare(b.playerName));

    return res.json({ date, radiusMeters: RADIUS_METERS, roster });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch roster', error: err.message });
  }
});

// POST /api/attendance/coach-mark (Coach/Owner only — strictly requires player permission)
router.post('/coach-mark', protect, requireCoachOrOwner, async (req, res) => {
  try {
    const { playerId, date, status } = req.body || {};
    if (!playerId || !['Present', 'Absent'].includes(status)) {
      return res.status(400).json({ message: 'playerId and valid status (Present/Absent) are required.' });
    }
    const targetDate = String(date || getISTDateKey()).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
    }

    const player = await User.findById(playerId)
      .select('_id memberId username allowCoachAttendance personalInfo.firstName personalInfo.lastName personalInfo.fullName')
      .lean();

    if (!player) {
      return res.status(404).json({ message: 'Player not found.' });
    }

    if (!player.allowCoachAttendance) {
      return res.status(403).json({
        message: 'This player has not granted permission for coaches to mark or edit their attendance.',
      });
    }

    const memberId = player.memberId || String(player._id);
    const coachLabel = displayNameOf(req.user) || 'Coach';

    const doc = await Attendance.findOneAndUpdate(
      { memberId, date: targetDate },
      {
        $set: {
          userId: player._id,
          playerName: displayNameOf(player),
          time: getISTTimeLabel(),
          status,
          distanceMeters: 0,
          accuracyMeters: 0,
          markedBy: 'coach',
          markedByName: `Coach (${coachLabel})`,
        },
      },
      { new: true, upsert: true }
    ).select('memberId status time distanceMeters markedBy markedByName date');

    return res.json({ message: `Marked ${status} for ${displayNameOf(player)}.`, record: doc });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update attendance', error: err.message });
  }
});

module.exports = router;
