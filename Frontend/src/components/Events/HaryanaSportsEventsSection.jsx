import { useEffect, useRef, useState } from 'react'
import { RiCalendarEventLine, RiMapPinLine, RiArrowRightUpLine, RiTrophyLine, RiPauseLine, RiPlayLine } from 'react-icons/ri'

const GROUPS = [
  { id: 'kmk', title: 'Khel Mahakumbh Haryana 2026', url: 'https://khelmahakumbhhr.in/sports', btn: 'Open Sports Programme', liveKey: 'kmkLive' },
  { id: 'athletics', title: 'Athletics Haryana Calendar', url: 'https://www.haryanaathletics.com/calender.php', btn: 'Open Full Calendar', liveKey: 'athLive' },
  { id: 'hoa', title: 'Haryana Olympics Association', url: 'https://haryanaolympicsassociation.com/events', btn: 'Open Official Portal' },
  { id: 'games', title: '27th Haryana State Games', url: 'https://haryanastategames.com/schedule', btn: 'Open Full Schedule' },
]

function ScrollRow({ items }) {
  const ref = useRef(null)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || paused || items.length <= 2) return
    const t = setInterval(() => {
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) el.scrollLeft = 0
      else el.scrollLeft += 1
    }, 28)
    return () => clearInterval(t)
  }, [paused, items.length])
  return (
    <div>
      <div ref={ref} onClick={() => setPaused((p) => !p)} onTouchStart={() => setPaused(true)}
        className="flex gap-3 overflow-x-auto pb-2 cursor-pointer" style={{ scrollbarWidth: 'thin' }}>
        {items.map((ev) => (
          <div key={ev.id} className="min-w-[250px] max-w-[270px] shrink-0 rounded-2xl p-4 border transition"
            style={{ background: ev.highlight ? 'rgba(247,210,41,0.12)' : 'rgba(255,255,255,0.05)', borderColor: ev.highlight ? '#f7d229' : 'rgba(255,255,255,0.12)' }}>
            {ev.highlight && <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: '#f7d229' }}>HKN Focus</span>}
            <p className="text-sm font-bold text-white leading-snug mt-0.5">{ev.title}</p>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-200"><RiCalendarEventLine className="shrink-0" style={{ color: '#f7d229' }} /> {ev.date}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300"><RiMapPinLine className="shrink-0" style={{ color: '#f7d229' }} /> {ev.venue}</p>
          </div>
        ))}
      </div>
      {items.length > 2 && (
        <button type="button" onClick={() => setPaused((p) => !p)} className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer" style={{ color: '#cbd5e1' }}>
          {paused ? <><RiPlayLine style={{ color: '#f7d229' }} /> Paused · Tap to resume scroll</> : <><RiPauseLine style={{ color: '#f7d229' }} /> Auto-scrolling · Click any card to pause</>}
        </button>
      )}
    </div>
  )
}

export default function HaryanaSportsEventsSection() {
  const [events, setEvents] = useState([])
  const [live, setLive] = useState({ athLive: false, kmkLive: false })
  useEffect(() => {
    const raw = (import.meta.env.VITE_API_URL || 'https://bn-hknsarsa-backend.onrender.com/api').replace(/\/+$/, '')
    const base = raw.endsWith('/api') ? raw : `${raw}/api`
    Promise.allSettled([
      fetch(`${base}/haryana-events`).then((r) => r.json()),
      fetch(`${base}/khel-mahakumbh`).then((r) => r.json()),
    ]).then(([hr, kmk]) => {
      const hrEvs = hr.status === 'fulfilled' && Array.isArray(hr.value?.events) ? hr.value.events : []
      const kmkRaw = kmk.status === 'fulfilled' && Array.isArray(kmk.value?.events) ? kmk.value.events : []
      const kmkEvs = kmkRaw.map((e, i) => ({
        id: `kmk-${i}`, src: 'kmk', title: e.sport, date: `${e.days || '3 days'} · ${e.sessions || ''}`.replace(/\s*·\s*$/, ''),
        venue: e.venue || 'Haryana', highlight: Boolean(e.isHandball),
      })).sort((a, b) => Number(b.highlight) - Number(a.highlight))
      setEvents([...kmkEvs, ...hrEvs])
      setLive({ athLive: Boolean(hr.value?.liveSynced), kmkLive: kmk.value?.source === 'live' })
    })
  }, [])
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-10" style={{ background: 'linear-gradient(135deg, #0b223d 0%, #10375c 100%)' }}>
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] mb-1.5" style={{ color: '#f7d229' }}><RiTrophyLine size={15} /> Official Haryana Sports Portals</p>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Upcoming Events</h2>
        </div>
        {GROUPS.map((g) => {
          const list = events.filter((e) => e.src === g.id)
          if (!list.length) return null
          return (
            <div key={g.id} className="rounded-3xl p-5 sm:p-6 border" style={{ background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.14)' }}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.12)' }}>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-lg font-black text-white">{g.title}</h3>
                  {g.liveKey && live[g.liveKey] && <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.2)', color: '#6ee7b7' }}>● Live</span>}
                </div>
                <a href={g.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-extrabold px-4 py-2 rounded-full" style={{ background: '#f7d229', color: '#0b223d' }}>
                  {g.btn} <RiArrowRightUpLine size={15} />
                </a>
              </div>
              <ScrollRow items={list} />
            </div>
          )
        })}
      </div>
    </section>
  )
}
