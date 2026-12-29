import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  RiArrowRightUpLine,
  RiCalendarEventLine,
  RiMapPinLine,
  RiSearchLine,
  RiTimeLine,
} from 'react-icons/ri'
import api from '../../api/apiConfig'

function formatDate(d) {
  if (!d) return '—'
  const dt = new Date(d)
  if (Number.isNaN(dt.getTime())) return '—'
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function LiveUpcomingEvents() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('upcoming')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let active = true
    api
      .get('/admin/events')
      .then(({ data }) => {
        if (!active) return
        setEvents(Array.isArray(data) ? data : data?.events || [])
      })
      .catch(() => {
        if (active) setEvents([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const filtered = events.filter((ev) => {
    const dt = ev.date ? new Date(ev.date) : null
    const matchesDate = filter === 'upcoming' ? Boolean(dt && dt >= today)
      : filter === 'past' ? Boolean(dt && dt < today)
        : true
    if (!matchesDate) return false
    const q = query.trim().toLowerCase()
    if (!q) return true
    return [ev.title, ev.description, ev.location, ev.genderCategory, ev.ageCategory]
      .some((value) => String(value || '').toLowerCase().includes(q))
  })

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#10375c]">
            Live Schedule
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0b223d] tracking-tight mt-1">
            Upcoming Events by HKN Sarsa
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            ['upcoming', 'Upcoming'],
            ['all', 'All Events'],
            ['past', 'Past Events'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-black transition ${
                filter === id
                  ? 'bg-[#0b223d] text-[#f7d229]'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
          <label className="relative ml-0 sm:ml-2">
            <RiSearchLine size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search HKN Sarsa events..."
              aria-label="Search HKN Sarsa events"
              className="w-full sm:w-64 rounded-full border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs font-semibold text-[#0b223d] outline-none focus:border-[#0b223d] focus:ring-2 focus:ring-[#f7d229]/60"
            />
          </label>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500">
          Loading events...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-medium text-slate-500">
          {query.trim() ? `No events match “${query.trim()}”.` : `No ${filter === 'all' ? '' : filter + ' '}events published right now. Check back soon!`}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ev) => { const isPast = ev.date ? new Date(ev.date) < new Date() : false; const deadlinePassed = ev.registrationDeadline ? new Date(ev.registrationDeadline) < new Date() : false; const isRegOpen = ev.registrationOpen !== false && !isPast && !deadlinePassed; return (
            <article
              key={ev._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition"
            >
              <div>
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  <span
                    className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                      isRegOpen
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {isRegOpen ? 'Open' : 'Closed'}
                  </span>
                  <span
                    className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                      ev.audience === 'hkn_only'
                        ? 'bg-purple-50 text-purple-700'
                        : 'bg-teal-50 text-teal-700'
                    }`}
                  >
                    {ev.audience === 'hkn_only' ? 'HKN Players Only' : 'Open for Anyone'}
                  </span>
                  {ev.genderCategory && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                      {ev.genderCategory}
                    </span>
                  )}
                  {ev.ageCategory && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {ev.ageCategory}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-black text-[#0b223d] leading-snug">
                  {ev.title}
                </h3>
                {ev.description && (
                  <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                    {ev.description}
                  </p>
                )}

                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <RiCalendarEventLine className="text-[#10375c]" />
                    {formatDate(ev.date)}
                    {ev.duration ? ` • ${ev.duration}` : ''}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <RiMapPinLine className="text-[#10375c]" />
                    {ev.location}
                  </p>
                  {(ev.reportingTime || ev.startTime) && (
                    <p className="flex items-center gap-1.5">
                      <RiTimeLine className="text-[#10375c]" />
                      {ev.reportingTime ? `Report: ${ev.reportingTime}` : ''}
                      {ev.reportingTime && ev.startTime ? ' • ' : ''}
                      {ev.startTime ? `Start: ${ev.startTime}` : ''}
                    </p>
                  )}
                </div>
              </div>

              <Link
                to={`/events/${ev._id}`}
                style={{ color: "#f7d229", backgroundColor: "#0b223d" }} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0b223d] hover:bg-[#10375c] !text-[#f7d229] text-xs font-black py-2.5 transition"
              >
                View &amp; Register <RiArrowRightUpLine />
              </Link>
            </article>
          ); })}
        </div>
      )}
    </div>
  )
}
