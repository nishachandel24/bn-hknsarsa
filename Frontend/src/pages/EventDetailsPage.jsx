import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiShield,
  FiUpload,
  FiUsers,
} from 'react-icons/fi'
import api from '../api/apiConfig'
import { useAuth } from '../context/AuthContext'

function calculateAge(dobStr) {
  if (!dobStr) return null
  const dob = new Date(dobStr)
  if (Number.isNaN(dob.getTime())) return null
  const today = new Date()
  let age = today.getFullYear() - dob.getFullYear()
  const m = today.getMonth() - dob.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--
  return age >= 0 ? age : null
}

function normalizeGender(g) {
  const s = String(g || '').trim().toLowerCase()
  if (!s) return ''
  if (['male', 'boy', 'boys', 'man', 'men', 'm'].includes(s)) return 'male'
  if (['female', 'girl', 'girls', 'woman', 'women', 'f'].includes(s)) return 'female'
  if (['mixed', 'all', 'open', 'any', 'other', 'both', 'co-ed', 'coed'].some((k) => s.includes(k))) return 'mixed'
  return s
}

function checkEventEligibility(event, { dob, age, gender } = {}) {
  if (!event) return { eligible: true, issues: [], calculatedAge: null }
  const issues = []
  const calculatedAge = dob ? calculateAge(dob) : (age !== '' && age !== undefined ? Number(age) : null)

  const evGenderRaw = String(event.genderCategory || '').trim()
  const evGender = normalizeGender(evGenderRaw)
  const userGender = normalizeGender(gender)
  if (evGender && evGender !== 'mixed') {
    if (userGender && userGender !== evGender) {
      issues.push(`Gender mismatch: This event is for ${evGenderRaw} only, but entered gender is ${gender}.`)
    }
  }

  const evAgeRaw = String(event.ageCategory || '').trim()
  const underMatch = evAgeRaw.match(/under[\s-]*(\d{1,2})|\bu[\s-]*(\d{1,2})\b/i)
  if (underMatch) {
    const maxAge = Number(underMatch[1] || underMatch[2])
    if (calculatedAge !== null && !Number.isNaN(calculatedAge) && calculatedAge > maxAge) {
      issues.push(`Age mismatch: This event is for ${evAgeRaw} (max ${maxAge} yrs), but calculated age is ${calculatedAge} yrs.`)
    }
  }

  if (dob && age !== '' && age !== undefined && calculatedAge !== null) {
    const enteredAge = Number(age)
    if (!Number.isNaN(enteredAge) && Math.abs(enteredAge - calculatedAge) > 1) {
      issues.push(`Entered age (${enteredAge}) does not match DOB (calculated age: ${calculatedAge}).`)
    }
  }

  return { eligible: issues.length === 0, issues, calculatedAge }
}

export default function EventDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()

  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [myReg, setMyReg] = useState(null)

  const [guestMode, setGuestMode] = useState('new') // 'new' | 'player'
  const [playerId, setPlayerId] = useState(user?.memberId || '')
  const [viewerForm, setViewerForm] = useState({
    age: '',
    dob: user?.personalInfo?.dob || '',
    gender: user?.personalInfo?.gender || '',
    idProofType: 'Aadhaar Card',
    idProofUrl: '',
  })
  const [newForm, setNewForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    dob: '',
    gender: '',
    password: '',
    confirmPassword: '',
    idProofType: 'Aadhaar Card',
    idProofUrl: '',
  })

  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState('')

  useEffect(() => {
    if (user?.memberId) setPlayerId(user.memberId)
    if (user?.personalInfo) {
      const autoAge = calculateAge(user.personalInfo.dob)
      setViewerForm((prev) => ({
        ...prev,
        dob: prev.dob || user.personalInfo.dob || '',
        gender: prev.gender || user.personalInfo.gender || '',
        age: prev.age || (autoAge !== null ? String(autoAge) : ''),
      }))
    }
  }, [user])

  useEffect(() => {
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      try {
        const res = await api.get(`/admin/events/${id}`)
        const ev = res.data?.event || res.data
        if (active) setEvent(ev)
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load event details.')
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [id])

  useEffect(() => {
    if (!user || !id) return
    api.get('/user-events/my-registrations')
      .then((res) => {
        const list = res.data?.registrations || res.data || []
        const found = Array.isArray(list)
          ? list.find((r) => String(r.event?._id || r.event) === String(id))
          : null
        if (found) setMyReg(found)
      })
      .catch(() => {})
  }, [user, id])

  const isPlayer = user?.role === 'player'
  const isViewer = Boolean(user && !isPlayer && user.role !== 'coach' && user.role !== 'owner' && user.role !== 'admin')
  const isStaff = Boolean(user && ['coach', 'owner', 'admin'].includes(user.role))

  const preCheck = useMemo(() => {
    if (!event) return { eligible: true, issues: [], calculatedAge: null }
    if (isPlayer) {
      return checkEventEligibility(event, {
        dob: user?.personalInfo?.dob || '',
        gender: user?.personalInfo?.gender || '',
      })
    }
    if (isViewer) {
      return checkEventEligibility(event, {
        dob: viewerForm.dob,
        age: viewerForm.age,
        gender: viewerForm.gender,
      })
    }
    if (!user && guestMode === 'new') {
      return checkEventEligibility(event, {
        dob: newForm.dob,
        gender: newForm.gender,
      })
    }
    return { eligible: true, issues: [], calculatedAge: null }
  }, [event, user, isPlayer, isViewer, guestMode, viewerForm.dob, viewerForm.age, viewerForm.gender, newForm.dob, newForm.gender])

  const passwordMismatch = !user && guestMode === 'new' && newForm.confirmPassword && newForm.password !== newForm.confirmPassword

  const handleFileUpload = async (file, target) => {
    if (!file) return
    setUploading(true)
    setSubmitError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const url = res.data?.url || res.data?.secure_url || res.data?.fileUrl || ''
      if (!url) throw new Error('Upload did not return a file URL.')
      if (target === 'viewer') setViewerForm((prev) => ({ ...prev, idProofUrl: url }))
      else setNewForm((prev) => ({ ...prev, idProofUrl: url }))
    } catch (err) {
      setSubmitError(err.response?.data?.message || err.message || 'File upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    setSubmitSuccess('')

    if (!preCheck.eligible) {
      setSubmitError(preCheck.issues[0] || 'You are not eligible for this event.')
      return
    }

    setSubmitting(true)
    try {
      let res
      if (isPlayer || (!user && guestMode === 'player')) {
        if (!playerId.trim()) throw new Error('Please enter your HKN Sarsa Player ID.')
        res = await api.post(`/user-events/register-player/${id}`, { playerId: playerId.trim() })
      } else if (isViewer) {
        if (!viewerForm.dob || !viewerForm.gender || !viewerForm.idProofUrl) {
          throw new Error('Please enter DOB, gender, and upload your identity proof.')
        }
        res = await api.post(`/user-events/register-viewer/${id}`, viewerForm)
      } else {
        if (newForm.password !== newForm.confirmPassword) {
          throw new Error('Password and Confirm Password do not match.')
        }
        if (!newForm.idProofUrl) {
          throw new Error('Please upload your identity proof.')
        }
        res = await api.post(`/user-events/register-new/${id}`, newForm)
      }
      setSubmitSuccess(res.data?.message || 'Registration submitted! Sent to coach for verification.')
      if (res.data?.registration) setMyReg(res.data.registration)
    } catch (err) {
      setSubmitError(err.response?.data?.message || err.message || 'Registration failed.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-[#f8fafc] flex items-center justify-center px-4">
        <div className="text-sm font-semibold text-[#0b223d]">Loading event details...</div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="min-h-[60vh] bg-[#f8fafc] flex flex-col items-center justify-center px-4 text-center">
        <FiAlertCircle className="w-10 h-10 text-red-500 mb-3" />
        <p className="text-[#0b223d] font-semibold mb-4">{error || 'Event not found.'}</p>
        <Link to="/events" className="px-4 py-2 rounded-lg bg-[#0b223d] text-[#f7d229] font-semibold text-sm">
          Back to Events
        </Link>
      </div>
    )
  }

  const eventDate = event.date ? new Date(event.date) : null
  const deadlineDate = event.registrationDeadline ? new Date(event.registrationDeadline) : null
  const isPast = eventDate ? eventDate < new Date(new Date().setHours(0, 0, 0, 0)) : false
  const deadlinePassed = deadlineDate ? deadlineDate < new Date() : false
  const isClosed = isPast || deadlinePassed
  const fmt = (d) => d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBA'
  const banner = event.bannerImage || event.image || ''

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      {/* Deep Navy Hero Header */}
      <section className="bg-gradient-to-br from-[#0b223d] to-[#10375c] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <Link to="/events" className="inline-flex items-center gap-2 text-xs font-semibold text-[#f7d229] hover:underline mb-4">
            <FiArrowLeft /> Back to Events
          </Link>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#f7d229] text-[#0b223d]">
              {isPast ? 'Past Event' : deadlinePassed ? 'Registration Closed' : 'Registration Open'}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-white border border-white/20">
              {event.audience === 'hkn_only' ? 'HKN Players Only' : 'Open for All'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            {event.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-200">
            <span className="inline-flex items-center gap-1.5"><FiCalendar className="text-[#f7d229]" /> {fmt(eventDate)}</span>
            <span className="inline-flex items-center gap-1.5"><FiMapPin className="text-[#f7d229]" /> {event.venue || 'HKN Sarsa, Kurukshetra'}</span>
            {event.ageCategory && <span className="inline-flex items-center gap-1.5"><FiUsers className="text-[#f7d229]" /> {event.ageCategory}</span>}
            <span className="inline-flex items-center gap-1.5"><FiUsers className="text-[#f7d229]" /> {event.requestCount || 0} Applied</span>
          </div>
        </div>
      </section>

      {/* Main Light Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Essential Event Details */}
        <div className="lg:col-span-2 space-y-4">
          {banner && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <img src={banner} alt={event.title} className="w-full h-48 sm:h-56 object-cover" />
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0b223d] mb-3">
              Event Details
            </h2>
            <dl className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="rounded-lg bg-[#f8fafc] p-2.5 border border-slate-100">
                <dt className="text-[10px] font-bold uppercase text-slate-500">Event Date</dt>
                <dd className="font-semibold text-[#0b223d] mt-0.5">{fmt(eventDate)}</dd>
              </div>
              <div className="rounded-lg bg-[#f8fafc] p-2.5 border border-slate-100">
                <dt className="text-[10px] font-bold uppercase text-slate-500">Deadline</dt>
                <dd className="font-semibold text-[#0b223d] mt-0.5">{fmt(deadlineDate)}</dd>
              </div>
              {event.reportingTime && (
                <div className="rounded-lg bg-[#f8fafc] p-2.5 border border-slate-100">
                  <dt className="text-[10px] font-bold uppercase text-slate-500">Reporting Time</dt>
                  <dd className="font-semibold text-[#0b223d] mt-0.5 inline-flex items-center gap-1"><FiClock className="text-xs" /> {event.reportingTime}</dd>
                </div>
              )}
              {event.startTime && (
                <div className="rounded-lg bg-[#f8fafc] p-2.5 border border-slate-100">
                  <dt className="text-[10px] font-bold uppercase text-slate-500">Start Time</dt>
                  <dd className="font-semibold text-[#0b223d] mt-0.5">{event.startTime}</dd>
                </div>
              )}
              <div className="rounded-lg bg-[#f8fafc] p-2.5 border border-slate-100">
                <dt className="text-[10px] font-bold uppercase text-slate-500">Age Category</dt>
                <dd className="font-semibold text-[#0b223d] mt-0.5">{event.ageCategory || 'Open'}</dd>
              </div>
              <div className="rounded-lg bg-[#f8fafc] p-2.5 border border-slate-100">
                <dt className="text-[10px] font-bold uppercase text-slate-500">Gender</dt>
                <dd className="font-semibold text-[#0b223d] mt-0.5">{normalizeGender(event.genderCategory) === 'mixed' || !event.genderCategory ? 'All Genders' : event.genderCategory}</dd>
              </div>
              {event.duration && (
                <div className="rounded-lg bg-[#f8fafc] p-2.5 border border-slate-100">
                  <dt className="text-[10px] font-bold uppercase text-slate-500">Duration</dt>
                  <dd className="font-semibold text-[#0b223d] mt-0.5">{event.duration}</dd>
                </div>
              )}
              <div className="rounded-lg bg-[#f8fafc] p-2.5 border border-slate-100">
                <dt className="text-[10px] font-bold uppercase text-slate-500">Venue</dt>
                <dd className="font-semibold text-[#0b223d] mt-0.5">{event.venue || 'HKN Sarsa'}</dd>
              </div>
            </dl>
            {event.description && (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Registration Card */}
        <div className="lg:col-span-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0b223d]">Register for Event</h2>
                <p className="text-xs text-slate-500 mt-0.5 inline-flex items-center gap-1">
                  <FiShield className="text-[#0b223d]" /> Verified by Coach — confirmation/update sent by email
                </p>
              </div>
            </div>

            {/* Pre-check eligibility banner */}
            {!isStaff && (user || (guestMode === 'new' && (newForm.dob || newForm.gender))) && (
              preCheck.eligible ? (
                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                  <FiCheckCircle className="w-4 h-4 shrink-0" />
                  <span>You are eligible for this event{preCheck.calculatedAge !== null ? ` (Age: ${preCheck.calculatedAge})` : ''}.</span>
                </div>
              ) : (
                <div className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3.5 py-3 text-xs text-red-800">
                  <div className="font-bold flex items-center gap-1.5 mb-1">
                    <FiAlertCircle className="w-4 h-4 shrink-0" /> Not Eligible for This Event
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {preCheck.issues.map((issue, i) => <li key={i}>{issue}</li>)}
                  </ul>
                </div>
              )
            )}

            {/* Existing Registration Status */}
            {myReg && myReg.status !== 'cancelled' && (
              <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
                myReg.status === 'confirmed'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}>
                <div className="font-bold">
                  {myReg.status === 'confirmed' ? 'You are Confirmed for this Event!' : 'Registration Pending Coach Verification'}
                </div>
                <p className="text-xs mt-1">
                  {myReg.status === 'confirmed'
                    ? 'Please check your email for invitation details.'
                    : 'You will receive an email once the coach approves or updates your request.'}
                </p>
              </div>
            )}

            {submitSuccess && (
              <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                <FiCheckCircle className="w-4 h-4 shrink-0" /> {submitSuccess}
              </div>
            )}

            {submitError && (
              <div className="mb-4 rounded-lg border border-red-300 bg-red-50 px-3.5 py-3 text-xs font-semibold text-red-800 flex items-center gap-2">
                <FiAlertCircle className="w-4 h-4 shrink-0" /> {submitError}
              </div>
            )}

            {isClosed ? (
              <div className="rounded-lg bg-slate-100 px-4 py-6 text-center text-sm font-semibold text-slate-600">
                Registration for this event is closed.
              </div>
            ) : isStaff ? (
              <div className="rounded-lg bg-[#f8fafc] border border-slate-200 px-4 py-5 text-sm text-slate-700">
                You are signed in as <strong>{user.role}</strong>. Manage registrations in your 
                <Link to="/coach-dashboard" className="text-[#0b223d] font-bold underline">Coach Dashboard</Link>.
              </div>
            ) : (myReg && myReg.status !== 'cancelled') ? null : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Toggle for logged-out users */}
                {!user && (
                  <div className="flex gap-2 p-1 rounded-lg bg-[#f1f5f9]">
                    <button
                      type="button"
                      onClick={() => { setGuestMode('new'); setSubmitError('') }}
                      className={`flex-1 py-2 text-xs font-bold rounded-md transition ${guestMode === 'new' ? 'bg-[#0b223d] text-[#f7d229]' : 'text-slate-600'}`}
                    >
                      New Participant
                    </button>
                    <button
                      type="button"
                      onClick={() => { setGuestMode('player'); setSubmitError('') }}
                      className={`flex-1 py-2 text-xs font-bold rounded-md transition ${guestMode === 'player' ? 'bg-[#0b223d] text-[#f7d229]' : 'text-slate-600'}`}
                    >
                      HKN Player ID
                    </button>
                  </div>
                )}

                {/* Case B: Player (Player ID only) */}
                {(isPlayer || (!user && guestMode === 'player')) && (
                  <div>
                    <label className="block text-xs font-bold text-[#0b223d] mb-1">
                      Registered HKN Sarsa Player ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={playerId}
                      onChange={(e) => setPlayerId(e.target.value.toUpperCase())}
                      placeholder="e.g. HKN-P-2026-XXXXXX"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-[#0b223d] focus:border-[#0b223d] focus:outline-none"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Enter your official Player ID. Eligibility will be checked automatically.
                    </p>
                  </div>
                )}

                {/* Case C: Registered Viewer / Visitor */}
                {isViewer && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Age *</label>
                      <input
                        type="number"
                        required
                        min="5"
                        max="90"
                        value={viewerForm.age}
                        onChange={(e) => setViewerForm((p) => ({ ...p, age: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={viewerForm.dob}
                        onChange={(e) => {
                          const val = e.target.value
                          const auto = calculateAge(val)
                          setViewerForm((p) => ({ ...p, dob: val, age: auto !== null ? String(auto) : p.age }))
                        }}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Gender *</label>
                      <select
                        required
                        value={viewerForm.gender}
                        onChange={(e) => setViewerForm((p) => ({ ...p, gender: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d] bg-white"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Identity Proof Type *</label>
                      <select
                        value={viewerForm.idProofType}
                        onChange={(e) => setViewerForm((p) => ({ ...p, idProofType: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d] bg-white"
                      >
                        <option>Aadhaar Card</option>
                        <option>Birth Certificate</option>
                        <option>School / College ID</option>
                        <option>Other Govt ID</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Upload Identity Proof *</label>
                      <label className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-[#f8fafc] px-4 py-3 text-xs font-semibold text-[#0b223d] cursor-pointer hover:border-[#0b223d]">
                        <FiUpload />
                        <span>{uploading ? 'Uploading...' : viewerForm.idProofUrl ? 'Uploaded ✓ (Click to replace)' : 'Choose file (Image / PDF)'}</span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e.target.files?.[0], 'viewer')}
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* Case A: New User */}
                {!user && guestMode === 'new' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">First Name *</label>
                      <input
                        type="text"
                        required
                        value={newForm.firstName}
                        onChange={(e) => setNewForm((p) => ({ ...p, firstName: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Last Name *</label>
                      <input
                        type="text"
                        required
                        value={newForm.lastName}
                        onChange={(e) => setNewForm((p) => ({ ...p, lastName: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Email *</label>
                      <input
                        type="email"
                        required
                        value={newForm.email}
                        onChange={(e) => setNewForm((p) => ({ ...p, email: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Contact Number *</label>
                      <input
                        type="tel"
                        required
                        value={newForm.contactNumber}
                        onChange={(e) => setNewForm((p) => ({ ...p, contactNumber: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={newForm.dob}
                        onChange={(e) => setNewForm((p) => ({ ...p, dob: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Gender *</label>
                      <select
                        required
                        value={newForm.gender}
                        onChange={(e) => setNewForm((p) => ({ ...p, gender: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d] bg-white"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Password *</label>
                      <input
                        type="password"
                        required
                        minLength="6"
                        value={newForm.password}
                        onChange={(e) => setNewForm((p) => ({ ...p, password: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Confirm Password *</label>
                      <input
                        type="password"
                        required
                        minLength="6"
                        value={newForm.confirmPassword}
                        onChange={(e) => setNewForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                        className={`w-full rounded-lg border px-3 py-2 text-sm text-[#0b223d] ${passwordMismatch ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}
                      />
                      {passwordMismatch && (
                        <p className="text-[11px] font-semibold text-red-600 mt-0.5">Passwords do not match.</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Identity Proof Type *</label>
                      <select
                        value={newForm.idProofType}
                        onChange={(e) => setNewForm((p) => ({ ...p, idProofType: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d] bg-white"
                      >
                        <option>Aadhaar Card</option>
                        <option>Birth Certificate</option>
                        <option>School / College ID</option>
                        <option>Other Govt ID</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Upload Identity Proof *</label>
                      <label className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-[#f8fafc] px-3 py-2 text-xs font-semibold text-[#0b223d] cursor-pointer hover:border-[#0b223d]">
                        <FiUpload />
                        <span>{uploading ? 'Uploading...' : newForm.idProofUrl ? 'Uploaded ✓' : 'Choose file'}</span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e.target.files?.[0], 'new')}
                        />
                      </label>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || uploading || !preCheck.eligible || Boolean(passwordMismatch)}
                  className="w-full py-3 rounded-lg font-extrabold text-sm bg-[#0b223d] text-[#f7d229] hover:bg-[#10375c] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Submitting...' : 'Submit Registration Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
