const express = require('express');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const HKN_COORDS = { lat: 29.9308435, lng: 76.6681908 };
const RADIUS_METERS = 150;
const MAX_ACCURACY_METERS = 300;
const TRAINING_WINDOWS = {
  Morning: { label: '05:30 AM – 07:30 AM', startMin: 5 * 60 + 30, endMin: 7 * 60 + 30 },
  Evening: { label: '04:30 PM – 06:30 PM', startMin: 16 * 60 + 30, endMin: 18 * 60 + 30 },
};

Attendance.collection?.dropIndex('memberId_1_date_1').catch(() => {});

const getISTParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
};

const getISTDateKey = (date = new Date()) => {
  const p = getISTParts(date);
  return `${p.year}-${p.month}-${p.day}`;
};

const getActiveISTSession = (date = new Date()) => {
  const p = getISTParts(date);
  const mins = Number(p.hour || 0) * 60 + Number(p.minute || 0);
  if (mins >= TRAINING_WINDOWS.Morning.startMin && mins <= TRAINING_WINDOWS.Morning.endMin) return 'Morning';
  if (mins >= TRAINING_WINDOWS.Evening.startMin && mins <= TRAINING_WINDOWS.Evening.endMin) return 'Evening';
  return null;
};

const getCurrentISTSession = (date = new Date()) => {
  const active = getActiveISTSession(date);
  if (active) return active;
  return Number(getISTParts(date).hour || 0) < 12 ? 'Morning' : 'Evening';
};

const getISTTimeLabel = (date = new Date()) =>
  date.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

const isSundayKey = (dateKey) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 0;
};

const addDaysKey = (dateKey, days) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
};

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

router.post('/check-in', protect, async (req, res) => {
  try {
    const _jdUser = await User.findById(req.user._id).select('joiningDate').lean();
    if (!_jdUser?.joiningDate || !/^\d{4}-\d{2}-\d{2}$/.test(_jdUser.joiningDate)) {
      return res.status(400).json({ message: 'Please select your Attendance Start Date first.' });
    }
    if (String(req.user?.role || '').toLowerCase() === 'visitor') {
      return res.status(403).json({ message: 'Visitors cannot mark attendance.' });
    }
    const { lat, lng, accuracyMeters } = req.body || {};
    if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
      return res.status(400).json({ message: 'Valid GPS latitude and longitude are required.' });
    }
    const date = getISTDateKey();
    if (isSundayKey(date)) {
      return res.status(400).json({ message: 'Sunday is a rest day — attendance is not taken on Sundays.' });
    }
    const session = getActiveISTSession();
    if (!session) {
      return res.status(400).json({
        message: 'Attendance can only be marked during training hours: Morning (05:30 AM – 07:30 AM IST) or Evening (04:30 PM – 06:30 PM IST).',
        trainingWindows: TRAINING_WINDOWS,
      });
    }
    const accuracy = Math.round(Number(accuracyMeters) || 0);
    const distanceMeters = haversineMeters(lat, lng, HKN_COORDS.lat, HKN_COORDS.lng);
    if (accuracy > MAX_ACCURACY_METERS && distanceMeters > RADIUS_METERS) {
      return res.status(400).json({
        message: `GPS accuracy is low (±${accuracy} m). Please move outdoors with high-accuracy location and try again.`,
        distanceMeters,
        accuracyMeters: accuracy,
      });
    }
    const memberId = req.user.memberId || String(req.user._id);
    const playerName = displayNameOf(req.user);
    const status = distanceMeters <= RADIUS_METERS ? 'Present' : 'Absent';
    const time = getISTTimeLabel();

    const existing = await Attendance.findOne({ memberId, date, session });
    if (existing && existing.status === 'Present' && status === 'Absent') {
      return res.json(existing);
    }

    const doc = await Attendance.findOneAndUpdate(
      { memberId, date, session },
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

router.get('/me', protect, async (req, res) => {
  try {
    const freshUser = await User.findById(req.user._id)
      .select('memberId allowCoachAttendance coachAttendanceAllowedFrom joiningDate isVerified role createdAt verifiedAt')
      .lean();
    const memberId = freshUser?.memberId || req.user.memberId || String(req.user._id);
    const today = getISTDateKey();
    const currentSession = getCurrentISTSession();
    const hasCustomJD = Boolean(freshUser?.joiningDate && /^\d{4}-\d{2}-\d{2}$/.test(freshUser.joiningDate));
    if (!hasCustomJD) {
      return res.json({ today, currentSession, joinDate: '', joiningDate: '', hasCustomJoiningDate: false, allowCoachAttendance: Boolean(freshUser?.allowCoachAttendance), coachAttendanceAllowedFrom: freshUser?.coachAttendanceAllowedFrom || '', stats: { totalDays: 0, workingDays: 0, present: 0, absent: 0, percentage: 0 }, overallPresent: 0, overallAbsent: 0, overallTotal: 0, overallPercentage: 0, days: [], records: [] });
    }
    const joinRaw = freshUser?.verifiedAt || freshUser?.createdAt || new Date();
    const fallbackJoinDate = getISTDateKey(new Date(joinRaw));
    const joinDate = (freshUser?.joiningDate && /^\d{4}-\d{2}-\d{2}$/.test(freshUser.joiningDate))
      ? freshUser.joiningDate
      : fallbackJoinDate;

    const records = await Attendance.find({ memberId })
      .select('-lat -lng')
      .sort({ date: -1, session: 1 })
      .lean();

    const byDateSession = new Map();
    records.forEach((r) => {
      byDateSession.set(`${r.date}__${r.session || 'Morning'}`, r);
    });

    const startDate = joinDate <= today ? joinDate : today;
    const days = [];
    let cursor = today;
    let guard = 0;
    while (cursor >= startDate && guard < 400) {
      if (!isSundayKey(cursor)) {
        const morning = byDateSession.get(`${cursor}__Morning`) || null;
        const evening = byDateSession.get(`${cursor}__Evening`) || null;
        const isPastDay = cursor < today;
        const mObj = morning
          ? { status: morning.status, time: morning.time, distanceMeters: morning.distanceMeters, markedBy: morning.markedBy, markedByName: morning.markedByName }
          : (isPastDay ? { status: 'Absent', time: '', distanceMeters: null, markedBy: 'auto', markedByName: 'Auto' } : null);
        const eObj = evening
          ? { status: evening.status, time: evening.time, distanceMeters: evening.distanceMeters, markedBy: evening.markedBy, markedByName: evening.markedByName }
          : (isPastDay ? { status: 'Absent', time: '', distanceMeters: null, markedBy: 'auto', markedByName: 'Auto' } : null);
        days.push({ date: cursor, morning: mObj, evening: eObj });
      }
      cursor = addDaysKey(cursor, -1);
      guard += 1;
    }

    let present = 0;
    let absent = 0;
    days.forEach((d) => {
      if (d.morning?.status === 'Present') present += 1;
      else if (d.morning?.status === 'Absent') absent += 1;
      if (d.evening?.status === 'Present') present += 1;
      else if (d.evening?.status === 'Absent') absent += 1;
    });
    const totalMarked = present + absent;
    return res.json({
      today,
      isSunday: isSundayKey(today),
      currentSession,
      activeSession: getActiveISTSession(),
      trainingWindows: TRAINING_WINDOWS,
      joinDate: startDate,
      joiningDate: freshUser?.joiningDate || '',
      hasCustomJoiningDate: Boolean(freshUser?.joiningDate),
      joiningDate: freshUser?.joiningDate || '',
      hasCustomJoiningDate: Boolean(freshUser?.joiningDate),
      joiningDate: freshUser?.joiningDate || '',
      hasCustomJoiningDate: Boolean(freshUser?.joiningDate),
      radiusMeters: RADIUS_METERS,
      allowCoachAttendance: Boolean(freshUser?.allowCoachAttendance),
      overallPresent: present,
      overallAbsent: absent,
      overallTotal: totalMarked,
      overallPercentage: totalMarked > 0 ? Math.round((present / totalMarked) * 100) : 0,
      days,
      records,
      stats: { present, absent, totalDays: days.length, total: totalMarked, pct: totalMarked ? Math.round((present / totalMarked) * 100) : 0 },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch attendance', error: err.message });
  }
});


router.patch('/joining-date', protect, async (req, res) => {
  try {
    const jd = String(req.body?.joiningDate || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(jd)) {
      return res.status(400).json({ message: 'Please select a valid joining date (YYYY-MM-DD).' });
    }
    const today = getISTDateKey();
    if (jd > today) {
      return res.status(400).json({ message: 'Joining date cannot be in the future.' });
    }
    const existing = await User.findById(req.user._id).select('joiningDate').lean();
    if (existing?.joiningDate) {
      return res.status(400).json({ message: `Joining date is already set to ${existing.joiningDate}.` });
    }
    await User.findByIdAndUpdate(req.user._id, { $set: { joiningDate: jd } }, { runValidators: false });
    return res.json({ success: true, joiningDate: jd, message: `Joining date saved (${jd}). Attendance will be tracked from this date.` });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to save joining date', error: err.message });
  }
});

router.patch('/permission', protect, async (req, res) => {
  try {
    const allow = Boolean(req.body?.allowCoachAttendance);
    const existing = await User.findById(req.user._id).select('allowCoachAttendance coachAttendanceAllowedFrom').lean();
    const allowedFrom = allow ? (existing?.coachAttendanceAllowedFrom || getISTDateKey()) : '';
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { allowCoachAttendance: allow, coachAttendanceAllowedFrom: allowedFrom } },
      { new: true, runValidators: false }
    ).select('allowCoachAttendance coachAttendanceAllowedFrom');
    return res.json({
      allowCoachAttendance: Boolean(updated?.allowCoachAttendance),
      coachAttendanceAllowedFrom: updated?.coachAttendanceAllowedFrom || '',
      message: allow
        ? `Coaches can now mark or update your attendance from ${allowedFrom} onwards.`
        : 'Coach attendance editing access removed.',
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update permission', error: err.message });
  }
});

router.get('/roster', protect, requireCoachOrOwner, async (req, res) => {
  try {
    const today = getISTDateKey();
    const date = String(req.query.date || today).trim();
    const session = req.query.session === 'Evening' ? 'Evening' : req.query.session === 'Morning' ? 'Morning' : getCurrentISTSession();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
    }
    if (date > today) {
      return res.status(400).json({ message: 'Future dates cannot be viewed or marked.' });
    }
    const players = await User.find({
      role: { $in: ['player', 'athlete'] },
      $or: [{ isVerified: true }, { verificationStatus: { $in: ['approved', 'verified'] } }],
    })
      .select('_id memberId username allowCoachAttendance coachAttendanceAllowedFrom joiningDate createdAt verifiedAt personalInfo.firstName personalInfo.lastName personalInfo.fullName')
      .lean();
    const records = await Attendance.find({
      date,
      $or: [{ session }, ...(session === 'Morning' ? [{ session: { $exists: false } }] : [])],
    })
      .select('memberId session status time distanceMeters markedBy markedByName date')
      .lean();
    const statsAgg = await Attendance.aggregate([
      { $match: { status: { $in: ['Present', 'Absent'] } } },
      {
        $group: {
          _id: '$memberId',
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
        },
      },
    ]);
    const statsByMember = new Map(statsAgg.map((s) => [String(s._id), s]));
    let totalAllPresent = 0;
    let totalAllMarked = 0;

    const byMember = new Map(records.map((r) => [r.memberId, r]));
    const roster = players
      .map((p) => {
        const mId = p.memberId || String(p._id);
        const joinDate = (p.joiningDate && /^\d{4}-\d{2}-\d{2}$/.test(p.joiningDate)) ? p.joiningDate : getISTDateKey(new Date(p.verifiedAt || p.createdAt || new Date()));
        if (date < joinDate) return null;
        const rec = byMember.get(mId);
        const st = statsByMember.get(mId) || { present: 0, absent: 0 };
        const oTotal = st.present + st.absent;
        totalAllPresent += st.present;
        totalAllMarked += oTotal;
        const allowedFrom = p.coachAttendanceAllowedFrom || '';
        const canCoachEditForDate = Boolean(p.allowCoachAttendance) && (!allowedFrom || date >= allowedFrom);
        return {
          playerId: String(p._id),
          memberId: mId,
          playerName: displayNameOf(p),
          joinDate,
          allowCoachAttendance: Boolean(p.allowCoachAttendance),
          coachAttendanceAllowedFrom: allowedFrom,
          canCoachEditForDate,
          status: rec?.status || 'Not Marked',
          time: rec?.time || '',
          distanceMeters: rec?.distanceMeters ?? null,
          markedBy: rec?.markedBy || '',
          markedByName: rec?.markedByName || '',
          overallPresent: st.present,
          overallAbsent: st.absent,
          overallTotal: oTotal,
          overallPercentage: oTotal > 0 ? Math.round((st.present / oTotal) * 100) : 0,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.playerName.localeCompare(b.playerName));
    const academyOverallPercentage = totalAllMarked > 0 ? Math.round((totalAllPresent / totalAllMarked) * 100) : 0;
    return res.json({ today, date, session, isSunday: isSundayKey(date), radiusMeters: RADIUS_METERS, academyOverallPercentage, academyPresent: totalAllPresent, academyTotal: totalAllMarked, roster });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch roster', error: err.message });
  }
});

router.post('/coach-mark', protect, requireCoachOrOwner, async (req, res) => {
  try {
    const { playerId, date, session, status } = req.body || {};
    if (!playerId || !['Present', 'Absent', 'Unmarked'].includes(status)) {
      return res.status(400).json({ message: 'playerId and valid status (Present/Absent/Unmarked) are required.' });
    }
    const today = getISTDateKey();
    const targetDate = String(date || today).trim();
    const targetSession = session === 'Evening' ? 'Evening' : session === 'Morning' ? 'Morning' : getCurrentISTSession();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
    }
    if (targetDate > today) {
      return res.status(400).json({ message: 'Cannot mark attendance for future dates.' });
    }
    if (isSundayKey(targetDate)) {
      return res.status(400).json({ message: 'Sunday is a rest day — attendance cannot be marked on Sundays.' });
    }
    const player = await User.findById(playerId)
      .select('_id memberId username allowCoachAttendance coachAttendanceAllowedFrom joiningDate createdAt verifiedAt personalInfo.firstName personalInfo.lastName personalInfo.fullName')
      .lean();
    if (!player) return res.status(404).json({ message: 'Player not found.' });
    const playerJoinDate = (player.joiningDate && /^\d{4}-\d{2}-\d{2}$/.test(player.joiningDate)) ? player.joiningDate : getISTDateKey(new Date(player.verifiedAt || player.createdAt || new Date()));
    if (targetDate < playerJoinDate) {
      return res.status(403).json({ message: `Cannot mark attendance before player join date (${playerJoinDate}).` });
    }
    if (!player.allowCoachAttendance) {
      return res.status(403).json({ message: 'Player has not allowed coach attendance editing.' });
    }
    if (player.coachAttendanceAllowedFrom && targetDate < player.coachAttendanceAllowedFrom) {
      return res.status(403).json({ message: `Coach can only edit attendance from ${player.coachAttendanceAllowedFrom} onwards.` });
    }
    if (!player) return res.status(404).json({ message: 'Player not found.' });
    if (!player.allowCoachAttendance) {
      return res.status(403).json({ message: 'This player has not granted permission for coaches to mark or edit their attendance.' });
    }
    const memberId = player.memberId || String(player._id);
    const coachLabel = displayNameOf(req.user) || 'Coach';

    if (status === 'Unmarked') {
      await Attendance.deleteOne({
        memberId,
        date: targetDate,
        $or: [{ session: targetSession }, ...(targetSession === 'Morning' ? [{ session: { $exists: false } }] : [])],
      });
      return res.json({
        message: `Reset to Unmarked (${targetSession}) for ${displayNameOf(player)}.`,
        record: { memberId, date: targetDate, session: targetSession, status: 'Not Marked', time: '', markedBy: '', markedByName: '' },
      });
    }
    const doc = await Attendance.findOneAndUpdate(
      { memberId, date: targetDate, session: targetSession },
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
    ).select('memberId session status time distanceMeters markedBy markedByName date');
    return res.json({ message: `Marked ${status} (${targetSession}) for ${displayNameOf(player)}.`, record: doc });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update attendance', error: err.message });
  }
});

module.exports = router;
