import { useEffect, useState, useCallback } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import {
  RiCalendarEventLine,
  RiCheckLine,
  RiCheckboxCircleLine,
  RiCloseCircleLine,
  RiDeleteBinLine,
  RiEditLine,
  RiExternalLinkLine,
  RiGroupLine,
  RiLogoutBoxRLine,
  RiMailLine,
  RiMapPinLine,
  RiPhoneLine,
  RiShieldCheckLine,
  RiTimeLine,
  RiToggleFill,
  RiToggleLine,
  RiUserLine,
} from 'react-icons/ri'
import api from '../api/apiConfig'
import { useAuth } from '../context/AuthContext'
import logo from '../assets/HKNSarsa/brand/logo.png'
import VerificationRequestsPage from './VerificationRequestsPage'
import AttendancePage from './AttendancePage'

const TABS = [
  { id: 'verifications', label: 'Player Requests', icon: RiShieldCheckLine },
  { id: 'attendance', label: 'Attendance', icon: RiCheckboxCircleLine },
  { id: 'events', label: 'Events', icon: RiCalendarEventLine },
  { id: 'event-requests', label: 'Event Requests', icon: RiGroupLine },
  { id: 'profile', label: 'My Profile', icon: RiUserLine },
]

const EMPTY_FORM = {
  title: '',
  description: '',
  date: '',
  registrationDeadline: '',
  location: 'HKN Sarsa, Kurukshetra',
  duration: '',
  genderCategory: 'Mixed / Open',
  ageCategory: 'Under-19',
  startTime: '09:00',
  reportingTime: '08:00',
  audience: 'anyone',
  imageUrl: '',
  status: 'published',
  registrationOpen: true,
  athleteFee: '0',
  coachFee: '0',
  clubFee: '0',
}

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

export default function CoachDashboard() {
  const { user, logout, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const role = String(user?.role || '').toLowerCase()
  const isAllowed = ['coach', 'owner', 'admin'].includes(role)

  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'verifications'
  const [activeTab, setActiveTab] = useState(initialTab)

  const [events, setEvents] = useState([])
  const [eventsLoading, setEventsLoading] = useState(false)
  const [eventForm, setEventForm] = useState(EMPTY_FORM)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [eventListFilter, setEventListFilter] = useState('all')
  const [editingEventId, setEditingEventId] = useState('')
  const [creating, setCreating] = useState(false)
  const [eventMsg, setEventMsg] = useState('')
  const [eventErr, setEventErr] = useState('')

  const [regs, setRegs] = useState([])
  const [regsLoading, setRegsLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')
  const [eventFilter, setEventFilter] = useState('all')
  const [busyId, setBusyId] = useState('')

  const switchTab = (tabId) => {
    setActiveTab(tabId)
    setSearchParams({ tab: tabId }, { replace: true })
  }

  const loadEvents = useCallback(async () => {
    setEventsLoading(true)
    try {
      const { data } = await api.get('/user-events/manage')
      setEvents(data?.events || [])
    } catch (err) {
      setEventErr(err?.response?.data?.message || `Failed to load events (${err?.response?.status || 'network error'})`)
    } finally {
      setEventsLoading(false)
    }
  }, [])

  const loadRegs = useCallback(async () => {
    setRegsLoading(true)
    try {
      const params = {}
      if (statusFilter !== 'all') params.status = statusFilter
      if (eventFilter !== 'all') params.eventId = eventFilter
      const { data } = await api.get('/user-events/manage/registrations', { params })
      setRegs(data?.registrations || [])
    } catch (err) {
      console.error('loadRegs error:', err)
    } finally {
      setRegsLoading(false)
    }
  }, [statusFilter, eventFilter])

  useEffect(() => {
    if (!user || !isAllowed) return
    loadEvents()
    loadRegs()
  }, [loadEvents, loadRegs, isAllowed, user])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-sm font-bold text-slate-500">Loading dashboard...</p>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (!isAllowed) return <Navigate to="/" replace />

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const handleCreateEvent = async (e) => {
    e.preventDefault()
    setEventErr('')
    setEventMsg('')
    setCreating(true)
    try {
      const payload = {
        title: eventForm.title,
        description: eventForm.description,
        date: eventForm.date,
        registrationDeadline: eventForm.registrationDeadline,
        location: eventForm.location,
        duration: eventForm.duration,
        genderCategory: eventForm.genderCategory,
        ageCategory: eventForm.ageCategory,
        startTime: eventForm.startTime,
        reportingTime: eventForm.reportingTime,
        audience: eventForm.audience,
        imageUrl: eventForm.imageUrl,
        status: eventForm.status,
        registrationOpen: eventForm.registrationOpen,
        pricing: {
          athlete: Number(eventForm.athleteFee || 0),
          coach: Number(eventForm.coachFee || 0),
          club: Number(eventForm.clubFee || 0),
        },
      }
      if (editingEventId) {
        await api.put(`/user-events/manage/${editingEventId}`, payload)
        setEventMsg('Draft event updated!')
      } else {
        await api.post('/user-events/manage', payload)
        setEventMsg('Event created successfully!')
      }
      setEventForm(EMPTY_FORM)
      setEditingEventId('')
      setShowCreateForm(false)
      loadEvents()
    } catch (err) {
      setEventErr(err?.response?.data?.message || `Could not create event (${err?.response?.status || 'network error'})`)
    } finally {
      setCreating(false)
    }
  }

  const handleToggleOpen = async (ev) => {
    setBusyId(ev._id)
    try {
      await api.patch(`/user-events/manage/${ev._id}/toggle`, {
        registrationOpen: !ev.registrationOpen,
      })
      loadEvents()
    } finally {
      setBusyId('')
    }
  }

  const toDateInput = (d) => {
    if (!d) return ''
    const dt = new Date(d)
    if (Number.isNaN(dt.getTime())) return ''
    return dt.toISOString().slice(0, 10)
  }

  const handleEditDraft = (ev) => {
    if (ev.status !== 'draft') return
    setEventErr('')
    setEventMsg('')
    setEditingEventId(ev._id)
    setEventForm({
      title: ev.title || '',
      description: ev.description || '',
      date: toDateInput(ev.date),
      registrationDeadline: toDateInput(ev.registrationDeadline),
      location: ev.location || 'HKN Sarsa, Kurukshetra',
      duration: ev.duration || '',
      imageUrl: ev.imageUrl || '',
      status: 'draft',
      registrationOpen: ev.registrationOpen !== false,
      genderCategory: ev.genderCategory || 'Mixed / Open',
      ageCategory: ev.ageCategory || 'Under-19',
      startTime: ev.startTime || '09:00',
      reportingTime: ev.reportingTime || '08:00',
      audience: ev.audience || 'anyone',
      athleteFee: String(ev.pricing?.athlete ?? 0),
      coachFee: String(ev.pricing?.coach ?? 0),
      clubFee: String(ev.pricing?.club ?? 0),
    })
    setShowCreateForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePublish = async (ev) => {
    setEventErr('')
    setBusyId(ev._id)
    try {
      await api.patch(`/user-events/manage/${ev._id}/toggle`, {
        status: ev.status === 'draft' ? 'published' : 'draft',
      })
      loadEvents()
    } catch (err) {
      setEventErr(err?.response?.data?.message || 'Could not update event status')
    } finally {
      setBusyId('')
    }
  }

  const handleDeleteEvent = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}" and its registrations?`)) return
    setBusyId(ev._id)
    try {
      await api.delete(`/user-events/manage/${ev._id}`)
      loadEvents()
      loadRegs()
    } finally {
      setBusyId('')
    }
  }

  const handleRegStatus = async (reg, nextStatus) => {
    let cancellationReason = ''
    if (nextStatus === 'cancelled') {
      const input = window.prompt('Optional reason for rejecting:', '')
      if (input === null) return
      cancellationReason = input
    }
    setBusyId(reg._id)
    try {
      await api.patch(`/user-events/manage/registrations/${reg._id}/status`, {
        status: nextStatus,
        cancellationReason,
      })
      loadRegs()
      loadEvents()
    } finally {
      setBusyId('')
    }
  }

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayStr = `${todayStart.getFullYear()}-${String(todayStart.getMonth() + 1).padStart(2, '0')}-${String(todayStart.getDate()).padStart(2, '0')}`
  const filteredEvents = events.filter((ev) => {
    const evDate = ev.date ? new Date(ev.date) : null
    if (eventListFilter === 'published') return ev.status !== 'draft'
    if (eventListFilter === 'draft') return ev.status === 'draft'
    if (eventListFilter === 'upcoming') return evDate && evDate >= todayStart
    if (eventListFilter === 'past') return evDate && evDate < todayStart
    return true
  })

  const pendingEventReqs = events.reduce(
    (sum, ev) => sum + Number(ev.regCounts?.pending || 0),
    0
  )

  const coachName =
    [user?.personalInfo?.firstName, user?.personalInfo?.lastName]
      .filter(Boolean)
      .join(' ') ||
    user?.name ||
    'Coach'
  const addr = user?.contactInfo?.address || {}
  const fullAddr = [addr.city, addr.postOffice, addr.tehsil, addr.district, addr.state]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="min-h-screen bg-slate-50 pb-14 font-sans">
      <header className="bg-gradient-to-br from-[#0b223d] to-[#10375c] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={logo}
                alt="HKN Sarsa"
                className="w-10 h-10 rounded-full object-cover border border-[#f7d229]/60 bg-white shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#f7d229] truncate">
                  HKN Sarsa • {role === 'owner' ? 'Owner' : 'Coach'} Panel
                </p>
                <h1 className="text-lg sm:text-xl font-black tracking-tight truncate">
                  {coachName}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-white/10 text-xs font-bold border border-white/15">
                Events: {events.length}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-red-500/90 text-white text-xs font-black transition border border-white/15"
              >
                <RiLogoutBoxRLine className="text-sm" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = activeTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTab(t.id)}
                  className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                    active
                      ? 'bg-[#f7d229] text-[#0b223d] shadow-md'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Icon className="text-base" />
                  <span>{t.label}</span>
                  {t.id === 'event-requests' && pendingEventReqs > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-[#0b223d] text-[#f7d229]">
                      {pendingEventReqs}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-5">
        {activeTab === 'verifications' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <VerificationRequestsPage />
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <AttendancePage />
          </div>
        )}

        {activeTab === 'events' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div>
                <h2 className="text-lg font-black text-[#0b223d]">
                  Events ({filteredEvents.length} / {events.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Manage existing events or create a new one.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEventErr('')
                  setEventMsg('')
                  setEditingEventId(''); setEventForm(EMPTY_FORM); setShowCreateForm((v) => !v)
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b223d] hover:bg-[#10375c] text-[#f7d229] px-4 py-2 text-xs sm:text-sm font-black transition"
              >
                {showCreateForm ? 'Close Form' : '+ Create Event'}
              </button>
            </div>

            {eventErr && !showCreateForm && (
              <div className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {eventErr}
              </div>
            )}

            {!showCreateForm && (
              <div className="flex flex-wrap gap-2 bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
                {[
                  ['all', 'All Events'],
                  ['published', 'Published'],
                  ['draft', 'Drafts'],
                  ['upcoming', 'Upcoming'],
                  ['past', 'Past Events'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setEventListFilter(id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-black transition ${
                      eventListFilter === id
                        ? 'bg-[#0b223d] text-[#f7d229]'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            <div className={showCreateForm ? "max-w-2xl mx-auto" : "space-y-3"}>
            {showCreateForm && <form
              onSubmit={handleCreateEvent}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-3.5"
            >
              <h2 className="text-lg font-black text-[#0b223d]">
                {editingEventId ? 'Edit Draft Event' : 'Create New Event'}
              </h2>
              {eventErr && (
                <div className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {eventErr}
                </div>
              )}
              {eventMsg && (
                <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  {eventMsg}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  Event Title *
                </label>
                <input
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="e.g. District Handball Championship"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#10375c]/25"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  placeholder="Details, age category, reporting time..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#10375c]/25"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Event Date *
                  </label>
                  <input
                    required
                    type="date"
                    min={todayStr}
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Reg. Deadline *
                  </label>
                  <input
                    required
                    type="date"
                    min={todayStr}
                    max={eventForm.date || undefined}
                    value={eventForm.registrationDeadline}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, registrationDeadline: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Reporting Time *
                  </label>
                  <input
                    required
                    type="time"
                    value={eventForm.reportingTime}
                    onChange={(e) => setEventForm({ ...eventForm, reportingTime: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Event Start Time *
                  </label>
                  <input
                    required
                    type="time"
                    value={eventForm.startTime}
                    onChange={(e) => setEventForm({ ...eventForm, startTime: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Location *
                  </label>
                  <input
                    required
                    value={eventForm.location}
                    onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Duration
                  </label>
                  <input
                    value={eventForm.duration}
                    onChange={(e) => setEventForm({ ...eventForm, duration: e.target.value })}
                    placeholder="e.g. 2 Days"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Gender *
                  </label>
                  <select
                    value={eventForm.genderCategory}
                    onChange={(e) => setEventForm({ ...eventForm, genderCategory: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Boys / Men">Boys / Men</option>
                    <option value="Girls / Women">Girls / Women</option>
                    <option value="Mixed / Open">Mixed / Open</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Age Criteria *
                  </label>
                  <select
                    value={eventForm.ageCategory}
                    onChange={(e) => setEventForm({ ...eventForm, ageCategory: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    <option value="Under-14">Under-14</option>
                    <option value="Under-17">Under-17</option>
                    <option value="Under-19">Under-19</option>
                    <option value="Senior / Open">Senior / Open</option>
                    <option value="All Ages">All Ages</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  Who Can Participate? *
                </label>
                <select
                  value={eventForm.audience}
                  onChange={(e) => setEventForm({ ...eventForm, audience: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  <option value="hkn_only">HKN Sarsa Players Only</option>
                  <option value="anyone">Open for Anyone (ID / Aadhaar Required)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                  Poster / Image URL (optional)
                </label>
                <input
                  value={eventForm.imageUrl}
                  onChange={(e) => setEventForm({ ...eventForm, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                    Player ₹
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={eventForm.athleteFee}
                    onChange={(e) => setEventForm({ ...eventForm, athleteFee: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                    Coach ₹
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={eventForm.coachFee}
                    onChange={(e) => setEventForm({ ...eventForm, coachFee: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-500 mb-1">
                    Club ₹
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={eventForm.clubFee}
                    onChange={(e) => setEventForm({ ...eventForm, clubFee: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <select
                  value={eventForm.status}
                  onChange={(e) => setEventForm({ ...eventForm, status: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={eventForm.registrationOpen}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, registrationOpen: e.target.checked })
                    }
                  />
                  Registration Open
                </label>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="w-full rounded-xl bg-[#0b223d] hover:bg-[#10375c] text-[#f7d229] font-black text-sm py-2.5 transition disabled:opacity-60"
              >
                {creating ? 'Saving...' : editingEventId ? 'Save Changes' : 'Create Event'}
              </button>
            </form>}

            {!showCreateForm && <div className="space-y-3">
              {eventsLoading ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                  Loading events...
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                  No events found for this filter.
                </div>
              ) : (
                filteredEvents.map((ev) => (
                  <div
                    key={ev._id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-black text-[#0b223d] truncate">
                          {ev.title}
                        </h3>
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            ev.status === 'draft'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}
                        >
                          {ev.status === 'draft' ? 'Draft' : 'Published'}
                        </span>
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            ev.registrationOpen
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {ev.registrationOpen ? 'Open' : 'Closed'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {formatDate(ev.date)} • {ev.location}{ev.reportingTime ? ` • Report: ${ev.reportingTime}` : ''}{ev.startTime ? ` • Start: ${ev.startTime}` : ''}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-2 text-[11px] font-bold">
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            ev.audience === 'hkn_only'
                              ? 'bg-purple-50 text-purple-700'
                              : 'bg-teal-50 text-teal-700'
                          }`}
                        >
                          {ev.audience === 'hkn_only'
                            ? 'HKN Players Only'
                            : 'Open for Anyone • ID Req.'}
                        </span>
                        {ev.genderCategory && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                            {ev.genderCategory}
                          </span>
                        )}
                        {ev.ageCategory && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {ev.ageCategory}
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                          Pending Requests: {ev.regCounts?.pending || 0}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          Approved: {ev.regCounts?.confirmed || 0}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {ev.status === 'draft' && (
                        <button
                          type="button"
                          onClick={() => handleEditDraft(ev)}
                          title="Edit Draft"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-amber-200 bg-amber-50 text-xs font-bold text-amber-800 hover:bg-amber-100"
                        >
                          <RiEditLine /> Edit
                        </button>
                      )}
                      {ev.status === 'draft' && (
                        <button
                          type="button"
                          disabled={busyId === ev._id}
                          onClick={() => handlePublish(ev)}
                          className="px-2.5 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          Publish
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === ev._id}
                        onClick={() => handleToggleOpen(ev)}
                        title="Toggle Registration Open/Closed"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        {ev.registrationOpen ? (
                          <RiToggleFill className="text-lg text-emerald-600" />
                        ) : (
                          <RiToggleLine className="text-lg text-slate-400" />
                        )}
                        {ev.registrationOpen ? 'Close' : 'Open'}
                      </button>
                      <Link
                        to={`/events/${ev._id}`}
                        className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                        title="View Event"
                      >
                        <RiExternalLinkLine />
                      </Link>
                      <button
                        type="button"
                        disabled={busyId === ev._id}
                        onClick={() => handleDeleteEvent(ev)}
                        className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50"
                        title="Delete Event"
                      >
                        <RiDeleteBinLine />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>}
            </div>
          </div>
        )}

        {activeTab === 'event-requests' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {['all', 'pending', 'confirmed', 'cancelled'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatusFilter(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-black capitalize transition ${
                      statusFilter === s
                        ? 'bg-[#0b223d] text-[#f7d229]'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold"
              >
                <option value="all">All Events</option>
                {events.map((ev) => (
                  <option key={ev._id} value={ev._id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>

            {regsLoading ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                Loading event registration requests...
              </div>
            ) : regs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
                No event registration requests found for this filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {regs.map((r) => {
                  const u = r.user || {}
                  const displayName =
                    u.clubInfo?.clubName ||
                    [u.personalInfo?.firstName, u.personalInfo?.lastName]
                      .filter(Boolean)
                      .join(' ') ||
                    u.name ||
                    'Participant'
                  return (
                    <div
                      key={r._id}
                      className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-black text-[#0b223d]">
                              {displayName}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {r.role} • {u.memberId || 'No ID'}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                              r.status === 'confirmed'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : r.status === 'cancelled'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {r.status}
                          </span>
                        </div>
                        <div className="mt-2.5 text-xs bg-slate-50 rounded-xl p-2.5 border border-slate-100 space-y-0.5">
                          <p className="font-bold text-slate-800">
                            {r.event?.title || 'Deleted Event'}
                          </p>
                          <p className="text-slate-500 flex items-center gap-1">
                            <RiTimeLine />
                            Requested: {formatDate(r.registrationDate || r.createdAt)}
                          </p>
                        </div>
                      </div>

                      {r.status !== 'confirmed' && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            disabled={busyId === r._id}
                            onClick={() => handleRegStatus(r, 'confirmed')}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-2 disabled:opacity-60"
                          >
                            <RiCheckLine /> Approve
                          </button>
                          {r.status !== 'cancelled' && (
                            <button
                              type="button"
                              disabled={busyId === r._id}
                              onClick={() => handleRegStatus(r, 'cancelled')}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-black py-2 disabled:opacity-60"
                            >
                              <RiCloseCircleLine /> Reject
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-gradient-to-r from-[#0b223d] to-[#10375c] p-5 sm:p-6 text-white flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#f7d229] text-[#0b223d] flex items-center justify-center text-2xl font-black shrink-0 overflow-hidden">
                {user?.photoUrl || user?.personalInfo?.photo ? (
                  <img
                    src={user.photoUrl || user.personalInfo.photo}
                    alt={coachName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  coachName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-black truncate">{coachName}</h2>
                <div className="flex flex-wrap gap-2 mt-1">
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#f7d229] text-[#0b223d]">
                    {role}
                  </span>
                  {user?.memberId && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/15">
                      ID: {user.memberId}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-3 text-sm">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <RiMailLine className="text-lg text-[#10375c] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Email
                  </p>
                  <p className="font-bold text-slate-800 truncate">
                    {user?.email || user?.contactInfo?.email || '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <RiPhoneLine className="text-lg text-[#10375c] shrink-0" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Phone
                  </p>
                  <p className="font-bold text-slate-800">
                    {user?.contactInfo?.phone || user?.phone || '—'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <RiMapPinLine className="text-lg text-[#10375c] shrink-0" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Address
                  </p>
                  <p className="font-bold text-slate-800">
                    {fullAddr || 'HKN Sarsa, Kurukshetra, Haryana'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <RiShieldCheckLine className="text-lg text-emerald-600 shrink-0" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Verification Status
                  </p>
                  <p className="font-bold text-emerald-700 capitalize">
                    {user?.verificationStatus || 'verified'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
