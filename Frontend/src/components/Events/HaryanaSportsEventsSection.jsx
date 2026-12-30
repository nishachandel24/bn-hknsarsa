import { useEffect, useState } from 'react'
import { RiCalendarEventLine, RiMapPinLine, RiArrowRightUpLine, RiTrophyLine } from 'react-icons/ri'

const SOURCES = [
  { id: 'all', label: 'All Portals' },
  { id: 'athletics', label: 'Athletics (Live)' },
  { id: 'hoa', label: 'Haryana Olympics' },
  { id: 'games', label: 'State Games' },
]

export default function HaryanaSportsEventsSection() {
  const [active, setActive] = useState('all')
  const [events, setEvents] = useState([])
  const [liveSynced, setLiveSynced] = useState(false)
  useEffect(() => {
    const base = (import.meta.env.VITE_API_URL || 'https://bn-hknsarsa-backend.onrender.com/api').replace(/\/+$/, '')
    const url = base.endsWith('/api') ? `${base}/haryana-events` : `${base}/api/haryana-events`
    fetch(url).then((r) => r.json()).then((d) => {
      if (Array.isArray(d?.events)) setEvents(d.events)
      setLiveSynced(Boolean(d?.liveSynced))
    }).catch(() => {})
  }, [])
  const visible = active === 'all' ? events : events.filter((e) => e.src === active)
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-10" style={{ background: 'linear-gradient(135deg, #0b223d 0%, #10375c 100%)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] mb-2" style={{ color: '#f7d229' }}>
              <RiTrophyLine size={15} /> Official Haryana Sports Portals {liveSynced && <span className="px-2 py-0.5 rounded-full text-[10px]" style={{ background: 'rgba(16,185,129,0.2)', color: '#6ee7b7' }}>● Live</span>}
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Upcoming Events</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {SOURCES.map((t) => (
              <button key={t.id} type="button" onClick={() => setActive(t.id)} className="px-4 py-2 rounded-full text-xs font-bold cursor-pointer border"
                style={active === t.id ? { background: '#f7d229', color: '#0b223d', borderColor: '#f7d229' } : { background: 'rgba(255,255,255,0.08)', color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.18)' }}>{t.label}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((ev) => (
            <article key={ev.id} className="rounded-2xl p-5 flex flex-col justify-between border" style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.14)' }}>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full" style={{ background: ev.isLive ? 'rgba(16,185,129,0.18)' : 'rgba(247,210,41,0.16)', color: ev.isLive ? '#6ee7b7' : '#f7d229' }}>{ev.badge}</span>
                <h3 className="text-base font-extrabold text-white mt-3 leading-snug">{ev.title}</h3>
                <div className="mt-3 space-y-1.5 text-xs text-slate-200">
                  <p className="flex items-center gap-2"><RiCalendarEventLine style={{ color: '#f7d229' }} /> {ev.date}</p>
                  <p className="flex items-center gap-2"><RiMapPinLine style={{ color: '#f7d229' }} /> {ev.venue}</p>
                </div>
                {ev.note && <p className="mt-3 text-[11px] font-bold px-2.5 py-1 rounded-lg inline-block" style={{ background: 'rgba(16,185,129,0.18)', color: '#6ee7b7' }}>{ev.note}</p>}
              </div>
              <a href={ev.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-extrabold px-4 py-2.5 rounded-xl" style={{ background: '#f7d229', color: '#0b223d' }}>
                View Official Schedule <RiArrowRightUpLine size={15} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
