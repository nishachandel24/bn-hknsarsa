import { useEffect, useState } from 'react'
import { RiCalendarEventLine, RiMapPinLine, RiArrowRightUpLine, RiTrophyLine } from 'react-icons/ri'

const GROUPS = [
  { id: 'athletics', title: 'Athletics Haryana Calendar', url: 'https://www.haryanaathletics.com/calender.php', btn: 'Open Full Calendar', isLive: true },
  { id: 'hoa', title: 'Haryana Olympics Association', url: 'https://haryanaolympicsassociation.com/events', btn: 'Open Official Portal' },
  { id: 'games', title: '27th Haryana State Games', url: 'https://haryanastategames.com/schedule', btn: 'Open Full Schedule' },
]

export default function HaryanaSportsEventsSection() {
  const [events, setEvents] = useState([])
  const [liveSynced, setLiveSynced] = useState(false)
  const [showAllAth, setShowAllAth] = useState(false)
  useEffect(() => {
    const base = (import.meta.env.VITE_API_URL || 'https://bn-hknsarsa-backend.onrender.com/api').replace(/\/+$/, '')
    fetch(base.endsWith('/api') ? `${base}/haryana-events` : `${base}/api/haryana-events`)
      .then((r) => r.json()).then((d) => {
        if (Array.isArray(d?.events)) setEvents(d.events)
        setLiveSynced(Boolean(d?.liveSynced))
      }).catch(() => {})
  }, [])
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-10" style={{ background: 'linear-gradient(135deg, #0b223d 0%, #10375c 100%)' }}>
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] mb-1.5" style={{ color: '#f7d229' }}><RiTrophyLine size={15} /> Official Haryana Sports Portals</p>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Upcoming Events</h2>
        </div>
        {GROUPS.map((g) => {
          const all = events.filter((e) => e.src === g.id)
          if (!all.length) return null
          const list = g.id === 'athletics' && !showAllAth ? all.slice(0, 6) : all
          return (
            <div key={g.id} className="rounded-3xl p-5 sm:p-6 border" style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.14)' }}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.12)' }}>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-lg font-black text-white">{g.title}</h3>
                  {g.isLive && liveSynced && <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.2)', color: '#6ee7b7' }}>● Live</span>}
                </div>
                <a href={g.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-extrabold px-4 py-2 rounded-full" style={{ background: '#f7d229', color: '#0b223d' }}>
                  {g.btn} <RiArrowRightUpLine size={15} />
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {list.map((ev) => (
                  <div key={ev.id} className="rounded-2xl p-4 border" style={{ background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)' }}>
                    <p className="text-sm font-bold text-white leading-snug">{ev.title}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-200"><RiCalendarEventLine style={{ color: '#f7d229' }} /> {ev.date}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300"><RiMapPinLine style={{ color: '#f7d229' }} /> {ev.venue}</p>
                  </div>
                ))}
              </div>
              {g.id === 'athletics' && all.length > 6 && (
                <button type="button" onClick={() => setShowAllAth((v) => !v)} className="mt-4 text-xs font-extrabold cursor-pointer underline" style={{ color: '#f7d229' }}>
                  {showAllAth ? 'Show fewer' : `Show all ${all.length} events`}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
