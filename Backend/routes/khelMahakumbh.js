const express = require('express');
const router = express.Router();

const SOURCE_URL = 'https://khelmahakumbhhr.in/schedule';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

// Verified fallback directly from https://khelmahakumbhhr.in/schedule (Khel Mahakumbh Haryana 2026)
const VERIFIED_EVENTS = [
  { sport: 'Handball', discipline: 'Competition', venue: 'Bheem Stadium', sessions: '10 sessions', days: '3 days', isHandball: true, url: SOURCE_URL },
  { sport: 'Aquatics', discipline: 'Swimming', venue: 'War Heroes Memorial Stadium', sessions: '10 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Archery', discipline: 'Competition', venue: 'Rajiv Gandhi Sports Complex', sessions: '10 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Athletics', discipline: 'Competition', venue: 'Athletics and wrestling venue, Sonipat', sessions: '11 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Badminton', discipline: 'Competition', venue: 'Tau Devi Lal Sports Complex', sessions: '12 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Baseball / Softball', discipline: 'Baseball', venue: 'Bheem Stadium', sessions: '10 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Baseball / Softball', discipline: 'Softball', venue: 'Bheem Stadium', sessions: '10 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Basketball', discipline: 'Competition', venue: 'Tau Devi Lal Sports Complex', sessions: '12 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Boxing', discipline: 'Competition', venue: 'Rajiv Gandhi Sports Complex', sessions: '14 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Canoe / Kayak', discipline: 'Canoe Sprint', venue: 'Canoeing venue, Karnal', sessions: '8 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Cricket', discipline: 'Competition', venue: 'Karan Stadium', sessions: '30 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Cycling', discipline: 'Road Cycling', venue: 'Cycling venue, Karnal', sessions: '4 sessions', days: '2 days', url: SOURCE_URL },
  { sport: 'Fencing', discipline: 'Competition', venue: 'Fencing venue, Panipat', sessions: '8 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Football', discipline: 'Competition', venue: 'War Heroes Memorial Stadium', sessions: '14 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Gymnastics', discipline: 'Artistic', venue: 'War Heroes Memorial Stadium', sessions: '8 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Hockey', discipline: 'Competition', venue: 'Hockey Stadium, Shahabad Markanda', sessions: '14 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Judo', discipline: 'Competition', venue: 'Nehru Stadium', sessions: '8 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Kabaddi', discipline: 'Competition', venue: 'Netaji Subhash Chandra Bose Stadium', sessions: '12 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Karate', discipline: 'Competition', venue: 'Karate venue, Gohana', sessions: '8 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Kho Kho', discipline: 'Competition', venue: 'Netaji Subhash Chandra Bose Stadium', sessions: '10 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Netball', discipline: 'Competition', venue: 'Nehru Stadium', sessions: '10 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Rowing', discipline: 'Competition', venue: 'Rowing venue, Jind', sessions: '8 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Shooting', discipline: 'Competition', venue: 'Shooting venue, Yamunanagar', sessions: '12 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Table Tennis', discipline: 'Competition', venue: 'Table tennis venue, Rohtak', sessions: '12 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Taekwondo', discipline: 'Competition', venue: 'Tau Devi Lal Sports Complex', sessions: '7 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Tennis', discipline: 'Competition', venue: 'Lawn tennis venue, Panipat', sessions: '12 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Throwball', discipline: 'Competition', venue: 'Throwball venue, Panipat', sessions: '10 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Volleyball', discipline: 'Competition', venue: 'Netaji Subhash Chandra Bose Stadium', sessions: '12 sessions', days: '3 days', url: SOURCE_URL },
  { sport: 'Weightlifting', discipline: 'Competition', venue: 'Weightlifting venue, Kurukshetra', sessions: '8 sessions', days: '3 days', url: SOURCE_URL },
];

let cache = { data: null, fetchedAt: 0 };

function parseScheduleHtml(html) {
  const clean = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');

  const parsed = [];
  const seen = new Set();
  for (const item of VERIFIED_EVENTS) {
    const idx = clean.indexOf(item.sport);
    if (idx === -1) continue;
    const chunk = clean.slice(idx, idx + 160);
    const sessionsMatch = chunk.match(/(\d+\s*sessions?)/i);
    const daysMatch = chunk.match(/(\d+\s*days?)/i);
    const key = `${item.sport}-${item.discipline}`;
    if (seen.has(key)) continue;
    seen.add(key);
    parsed.push({
      ...item,
      sessions: sessionsMatch ? sessionsMatch[1] : item.sessions,
      days: daysMatch ? daysMatch[1] : item.days,
    });
  }
  return parsed;
}

// GET /api/khel-mahakumbh
router.get('/', async (req, res) => {
  const now = Date.now();
  const force = req.query.refresh === '1';

  if (!force && cache.data && (now - cache.fetchedAt) < CACHE_TTL_MS) {
    return res.json(cache.data);
  }

  let events = VERIFIED_EVENTS;
  let source = 'verified-fallback';

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const response = await fetch(SOURCE_URL, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; HKNSarsaBot/1.0)' }
    });
    clearTimeout(timer);

    if (response.ok) {
      const html = await response.text();
      const parsed = parseScheduleHtml(html);
      if (parsed.length >= 5) {
        events = parsed.sort((a, b) => (b.isHandball ? 1 : 0) - (a.isHandball ? 1 : 0));
        source = 'live';
      }
    }
  } catch (err) {
    console.warn('Khel Mahakumbh live fetch failed, using verified fallback:', err.message);
  }

  const payload = {
    title: 'Khel Mahakumbh Haryana 2026',
    dates: '20–28 December 2026',
    sourceUrl: SOURCE_URL,
    source,
    lastSyncedAt: new Date(now).toISOString(),
    count: events.length,
    events
  };

  cache = { data: payload, fetchedAt: now };
  res.json(payload);
});

module.exports = router;
