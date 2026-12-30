const express = require('express');
const router = express.Router();

const ATH_URL = 'https://www.haryanaathletics.com/calender.php';
const TTL_MS = 6 * 60 * 60 * 1000;
let cache = { at: 0, data: null };

const PORTAL_EVENTS = [
  { id: 'hoa-28', src: 'hoa', badge: 'Haryana Olympics · Portal', title: '28th Haryana State Games', date: 'Coming Soon · Nov 2026', venue: 'Haryana, India (Multiple Venues)', note: 'Expected 5,000+ athletes', url: 'https://haryanaolympicsassociation.com/events' },
  { id: 'sg-1', src: 'games', badge: '27th State Games · Portal', title: 'Wrestling', date: '3rd Nov – 5th Nov', venue: 'Multi Purpose Hall, CCS HAU, Hisar', url: 'https://haryanastategames.com/schedule' },
  { id: 'sg-2', src: 'games', badge: '27th State Games · Portal', title: 'Cycling', date: '4th Nov – 7th Nov', venue: 'RGKP Amin Village, Kurukshetra', url: 'https://haryanastategames.com/schedule' },
  { id: 'sg-3', src: 'games', badge: '27th State Games · Portal', title: 'Kayaking & Canoeing', date: '5th Nov – 7th Nov', venue: 'Sukhna Lake, Chandigarh', url: 'https://haryanastategames.com/schedule' },
  { id: 'sg-4', src: 'games', badge: '27th State Games · Portal', title: 'Volleyball', date: '3rd Nov – 6th Nov', venue: 'Tau Devi Lal Sports Complex, Panchkula', url: 'https://haryanastategames.com/schedule' },
];

const strip = (s = '') => s.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim();

router.get('/', async (_req, res) => {
  if (cache.data && Date.now() - cache.at < TTL_MS) return res.json(cache.data);
  let athletics = [], liveSynced = false;
  try {
    const html = await (await fetch(ATH_URL, { signal: AbortSignal.timeout(8000) })).text();
    for (const row of html.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || []) {
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => strip(m[1]));
      if (cells.length >= 4 && /^\d+$/.test(cells[0]) && cells[1] && cells[2]) {
        athletics.push({
          id: `ath-${cells[0]}`, src: 'athletics', badge: 'Athletics · Live', isLive: true,
          title: cells[1], date: cells[2], venue: cells[3] || 'Haryana', url: ATH_URL,
        });
      }
    }
    liveSynced = athletics.length > 0;
  } catch (e) { console.warn('haryanaEvents live fetch failed:', e.message); }
  const data = { liveSynced, updatedAt: new Date().toISOString(), events: [...PORTAL_EVENTS, ...athletics] };
  if (liveSynced) cache = { at: Date.now(), data };
  res.json(data);
});

module.exports = router;
