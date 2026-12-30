import { useEffect, useRef, useState } from 'react'
import { RiCalendarEventLine, RiMapPinLine, RiArrowRightUpLine, RiTrophyLine } from 'react-icons/ri'

const GROUPS = [
  { id: 'kmk', title: 'Khel Mahakumbh Haryana 2026', url: 'https://khelmahakumbhhr.in/sports', btn: 'Open Sports Programme', liveKey: 'kmkLive', dark: true },
  { id: 'athletics', title: 'Athletics Haryana Calendar', url: 'https://www.haryanaathletics.com/calender.php', btn: 'Open Full Calendar', liveKey: 'athLive', dark: false },
  { id: 'hoa', title: 'Haryana Olympics Association', url: 'https://haryanaolympicsassociation.com/events', btn: 'Open Official Portal', dark: true },
  { id: 'games', title: '27th Haryana State Games', url: 'https://haryanastategames.com/schedule', btn: 'Open Full Schedule', dark: false },
]

function MarqueeRow({ items, dark }) {
  const ref = useRef(null), pos = useRef(0), drag = useRef({ on: false, x: 0, s: 0 })
  const [paused, setPaused] = useState(false)
  const loop = items.length >= 2
  const track = loop ? [...items, ...items] : items
  useEffect(() => {
    const el = ref.current
    if (!el || !loop || paused) return
    pos.current = el.scrollLeft
    let raf
    const tick = () => {
      const half = el.scrollWidth / 2
      pos.current += 0.45
      if (pos.current >= half) pos.current -= half
      el.scrollLeft = pos.current
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [loop, paused, items.length])
  const onDown = (e) => { setPaused(true); drag.current = { on: true, x: e.pageX, s: ref.current.scrollLeft } }
  const onMove = (e) => { if (!drag.current.on) return; e.preventDefault(); ref.current.scrollLeft = drag.current.s - (e.pageX - drag.current.x) }
  const onUp = () => { drag.current.on = false }
  return (
    <div ref={ref} onMouseEnter={() => setPaused(true)} onMouseLeave={() => { onUp(); setPaused(false) }}
      onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp}
      onTouchStart={() => setPaused(true)} onTouchEnd={() => setPaused(false)}
      className="hkn-no-bar flex gap-3 overflow-x-auto select-none cursor-grab active:cursor-grabbing py-1">
      {track.map((ev, i) => (
        <div key={`${ev.id}-${i}`} className="w-[260px] shrink-0 rounded-2xl p-4 border transition hover:-translate-y-0.5"
          style={dark
            ? { background: ev.highlight ? 'rgba(247,210,41,0.14)' : 'rgba(255,255,255,0.07)', borderColor: ev.highlight ? '#f7d229' : 'rgba(255,255,255,0.15)' }
            : { background: ev.highlight ? '#fffbeb' : '#f8fafc', borderColor: ev.highlight ? '#eab308' : '#e2e8f0' }}>
          {ev.highlight && <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: dark ? '#f7d229' : '#b45309' }}>HKN Focus</span>}
          <p className={`text-sm font-bold leading-snug mt-0.5 ${dark ? 'text-white' : 'text-slate-900'}`}>{ev.title}</p>
          <p className={`mt-2 flex items-center gap-1.5 text-xs ${dark ? 'text-slate-200' : 'text-slate-700'}`}><RiCalendarEventLine className="shrink-0" style={{ color: dark ? '#f7d229' : '#0f3a66' }} /> {ev.date}</p>
          <p className={`mt-1 flex items-center gap-1.5 text-xs ${dark ? 'text-slate-300' : 'text-slate-500'}`}><RiMapPinLine className="shrink-0" style={{ color: dark ? '#f7d229' : '#0f3a66' }} /> {ev.venue}</p>
        </div>
      ))}
    </div>
  )
}

export default function HaryanaSportsEventsSection() {
  const [events, setEvents] = useState([])
  const [live, setLive] = useState({ athLive: false, kmkLive: false })
  useEffect(() => {
    const raw = (import.meta.env.VITE_API_URL || 'https://bn-hknsarsa-backend.onrender.com/api').replace(/\/+$/, '')
    const base = raw.endsWith('/api') ? raw : `${raw}/api`
    Promise.allSettled([fetch(`${base}/haryana-events`).then((r) => r.json()), fetch(`${base}/khel-mahakumbh`).then((r) => r.json())]).then(([hr, kmk]) => {
      const hrEvs = hr.status === 'fulfilled' && Array.isArray(hr.value?.events) ? hr.value.events : []
      const kmkRaw = kmk.status === 'fulfilled' && Array.isArray(kmk.value?.events) ? kmk.value.events : []
      const kmkEvs = kmkRaw.map((e, i) => ({ id: `kmk-${i}`, src: 'kmk', title: e.sport, date: `${e.days || '3 days'} · ${e.sessions || ''}`.replace(/\s*·\s*$/, ''), venue: e.venue || 'Haryana', highlight: Boolean(e.isHandball) })).sort((a, b) => Number(b.highlight) - Number(a.highlight))
      setEvents([...kmkEvs, ...hrEvs])
      setLive({ athLive: Boolean(hr.value?.liveSynced), kmkLive: kmk.value?.source === 'live' })
    })
  }, [])
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-10" style={{ background: '#f8fafc' }}>
      <style>{`.hkn-no-bar{scrollbar-width:none;-ms-overflow-style:none}.hkn-no-bar::-webkit-scrollbar{display:none}`}</style>
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] mb-1" style={{ color: '#0f3a66' }}><RiTrophyLine size={15} /> Official Haryana Sports Portals</p>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: '#0b223d' }}>Upcoming Events</h2>
        </div>
        {GROUPS.map((g) => {
          const list = events.filter((e) => e.src === g.id)
          if (!list.length) return null
          return (
            <div key={g.id} className="rounded-3xl p-5 sm:p-6 border shadow-sm" style={g.dark ? { background: 'linear-gradient(135deg,#0b223d 0%,#10375c 100%)', borderColor: '#10375c' } : { background: '#ffffff', borderColor: '#e2e8f0' }}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b" style={{ borderColor: g.dark ? 'rgba(255,255,255,0.14)' : '#e2e8f0' }}>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`text-lg font-black ${g.dark ? 'text-white' : 'text-slate-900'}`}>{g.title}</h3>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full" style={g.dark ? { background: 'rgba(247,210,41,0.16)', color: '#f7d229' } : { background: '#e2e8f0', color: '#0b223d' }}>{list.length} {list.length === 1 ? 'Event' : 'Events'}</span>
                  {g.liveKey && live[g.liveKey] && <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full" style={g.dark ? { background: 'rgba(16,185,129,0.2)', color: '#6ee7b7' } : { background: '#ecfdf5', color: '#047857' }}>● Live</span>}
                </div>
                <a href={g.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-extrabold px-4 py-2 rounded-full" style={g.dark ? { background: '#f7d229', color: '#0b223d' } : { background: '#0b223d', color: '#f7d229' }}>
                  {g.btn} <RiArrowRightUpLine size={15} />
                </a>
              </div>
              <MarqueeRow items={list} dark={g.dark} />
            </div>
          )
        })}
      </div>
    </section>
  )
}
