// HKN Sarsa Geofence Attendance Utilities
export const HKN_NURSERY_COORDS = {
  lat: 29.9308435,
  lng: 76.6681908,
  name: 'Handball Khel Nursery Sarsa',
  address: 'VPO Sarsa, Pehowa, Kurukshetra, Haryana 136128',
};

export const HKN_ATTENDANCE_RADIUS_M = 150;
export const HKN_ATTENDANCE_STORAGE_KEY = 'hknSarsaAttendance';
export const HKN_OWNER_EMAILS = ['hknsarsa@gmail.com', 'nisha070706@gmail.com'];

export const getTodayKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getDistanceMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
};

export const readAllAttendance = () => {
  try {
    const raw = localStorage.getItem(HKN_ATTENDANCE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveAllAttendance = (records) => {
  try {
    localStorage.setItem(HKN_ATTENDANCE_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore storage quota errors
  }
};

export const recordPlayerAttendance = ({
  playerKey,
  playerName,
  memberId,
  email,
  distanceMeters,
  accuracyMeters,
  lat,
  lng,
  dateKey = getTodayKey(),
}) => {
  const records = readAllAttendance();
  const status = distanceMeters <= HKN_ATTENDANCE_RADIUS_M ? 'Present' : 'Absent';
  const now = new Date();
  const timeLabel = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const existingIdx = records.findIndex(
    (r) => r.playerKey === playerKey && r.date === dateKey
  );

  // Never downgrade an already-marked Present record on the same day
  if (existingIdx !== -1 && records[existingIdx].status === 'Present' && status === 'Absent') {
    return records[existingIdx];
  }

  const entry = {
    id: `${playerKey}_${dateKey}`,
    playerKey,
    playerName: playerName || 'HKN Player',
    memberId: memberId || '',
    email: email || '',
    date: dateKey,
    time: timeLabel,
    status,
    distanceMeters,
    accuracyMeters: Math.round(accuracyMeters || 0),
    lat,
    lng,
    updatedAt: now.toISOString(),
  };

  if (existingIdx !== -1) {
    records[existingIdx] = entry;
  } else {
    records.unshift(entry);
  }
  saveAllAttendance(records);
  return entry;
};

export const getRegisteredPlayersList = () => {
  const map = new Map();
  const readKey = (k) => {
    try {
      const val = localStorage.getItem(k);
      return val ? JSON.parse(val) : null;
    } catch {
      return null;
    }
  };

  const pushPlayer = (u) => {
    if (!u || typeof u !== 'object') return;
    const reg = u.registration || u;
    const memberId = u.memberId || reg.memberId || '';
    const email = (u.email || reg.email || '').toLowerCase();
    const key = memberId || email || u.id;
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, {
        playerKey: String(key),
        name: u.name || reg.fullName || reg.name || 'HKN Player',
        memberId: memberId || 'PENDING',
        email,
        category: reg.category || 'Regular Player',
      });
    }
  };

  const users = readKey('hknSarsaUsers');
  if (Array.isArray(users)) users.forEach(pushPlayer);
  const active = readKey('hknSarsaActiveUser');
  if (active) pushPlayer(active);
  const latest = readKey('hknSarsaLatestRegistration');
  if (latest) pushPlayer(latest);

  return Array.from(map.values());
};

export const computeAttendanceStats = (records = []) => {
  const present = records.filter((r) => r.status === 'Present').length;
  const absent = records.filter((r) => r.status === 'Absent').length;
  const total = present + absent;
  const pct = total > 0 ? Math.round((present / total) * 100) : 0;
  return { present, absent, total, pct };
};

export const formatDistance = (m) => {
  if (typeof m !== 'number' || Number.isNaN(m)) return '—';
  if (m >= 1000) return `${(m / 1000).toFixed(2)} km`;
  return `${m} m`;
};
