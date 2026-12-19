const express = require('express');
const fs = require('fs');
const path = require('path');
const Attendance = require('../models/Attendance');

const router = express.Router();
const isLocalDemo = () => process.env.LOCAL_DEMO_MODE === 'true';
const LOCAL_FILE = path.resolve(__dirname, '../data/attendance.json');

const HKN_COORDS = { lat: 29.9308435, lng: 76.6681908 };
const RADIUS_METERS = 150;
const OWNER_EMAILS = ['hknsarsa@gmail.com', 'nisha070706@gmail.com'];

const getTodayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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

const readLocal = () => {
  try {
    if (!fs.existsSync(LOCAL_FILE)) return [];
    return JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8'));
  } catch {
    return [];
  }
};

const writeLocal = (rows) => {
  fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(rows, null, 2));
};

// POST /api/attendance/check-in
router.post('/check-in', async (req, res) => {
  try {
    const { memberId, playerName, email, lat, lng, accuracyMeters } = req.body || {};
    if (!memberId || typeof lat !== 'number' || typeof lng !== 'number') {
      return res.status(400).json({ message: 'memberId, lat, and lng are required.' });
    }

    const distanceMeters = haversineMeters(lat, lng, HKN_COORDS.lat, HKN_COORDS.lng);
    const status = distanceMeters <= RADIUS_METERS ? 'Present' : 'Absent';
    const date = getTodayKey();
    const time = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    if (isLocalDemo()) {
      const rows = readLocal();
      const idx = rows.findIndex((r) => r.memberId === memberId && r.date === date);
      if (idx !== -1 && rows[idx].status === 'Present' && status === 'Absent') {
        return res.json(rows[idx]);
      }
      const entry = {
        memberId,
        playerName: playerName || 'HKN Player',
        email: (email || '').toLowerCase(),
        date,
        time,
        status,
        distanceMeters,
        accuracyMeters: Math.round(accuracyMeters || 0),
        lat,
        lng,
      };
      if (idx !== -1) rows[idx] = entry;
      else rows.unshift(entry);
      writeLocal(rows);
      return res.json(entry);
    }

    const existing = await Attendance.findOne({ memberId, date });
    if (existing && existing.status === 'Present' && status === 'Absent') {
      return res.json(existing);
    }

    const doc = await Attendance.findOneAndUpdate(
      { memberId, date },
      {
        $set: {
          playerName: playerName || 'HKN Player',
          email: (email || '').toLowerCase(),
          time,
          status,
          distanceMeters,
          accuracyMeters: Math.round(accuracyMeters || 0),
          lat,
          lng,
        },
      },
      { new: true, upsert: true }
    );
    return res.json(doc);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to mark attendance', error: err.message });
  }
});

// GET /api/attendance/me?memberId=HKN-P-...
router.get('/me', async (req, res) => {
  try {
    const memberId = String(req.query.memberId || '').trim();
    if (!memberId) return res.status(400).json({ message: 'memberId query param required.' });

    const records = isLocalDemo()
      ? readLocal().filter((r) => r.memberId === memberId).sort((a, b) => (b.date > a.date ? 1 : -1))
      : await Attendance.find({ memberId }).sort({ date: -1 }).lean();

    const present = records.filter((r) => r.status === 'Present').length;
    const absent = records.filter((r) => r.status === 'Absent').length;
    const total = present + absent;
    return res.json({
      records,
      stats: { present, absent, total, pct: total ? Math.round((present / total) * 100) : 0 },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch attendance', error: err.message });
  }
});

// GET /api/attendance/roster?date=YYYY-MM-DD
router.get('/roster', async (req, res) => {
  try {
    const date = String(req.query.date || getTodayKey());
    const rows = isLocalDemo()
      ? readLocal().filter((r) => r.date === date)
      : await Attendance.find({ date }).sort({ playerName: 1 }).lean();
    return res.json({ date, radiusMeters: RADIUS_METERS, records: rows, owners: OWNER_EMAILS });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to fetch roster', error: err.message });
  }
});

module.exports = router;
