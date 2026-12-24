// HKN Sarsa Geofence Attendance Utilities (no sensitive emails stored here)
export const HKN_NURSERY_COORDS = {
  lat: 29.9308435,
  lng: 76.6681908,
  name: 'Handball Khel Nursery Sarsa',
  address: 'VPO Sarsa, Pehowa, Kurukshetra, Haryana 136128',
};

export const HKN_ATTENDANCE_RADIUS_M = 150;

export const getTodayKey = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
};

export const getDistanceMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

export const computeAttendanceStats = (records = []) => {
  const present = records.filter((r) => r.status === 'Present').length;
  const absent = records.filter((r) => r.status === 'Absent').length;
  const total = present + absent;
  return { present, absent, total, pct: total > 0 ? Math.round((present / total) * 100) : 0 };
};

export const formatDistance = (m) => {
  if (typeof m !== 'number' || Number.isNaN(m)) return '—';
  if (m >= 1000) return `${(m / 1000).toFixed(2)} km`;
  return `${m} m`;
};
