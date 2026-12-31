import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiMail,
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
  if (['mixed', 'open', 'all', 'any', 'both', 'co-ed', 'coed'].some((k) => s.includes(k))) return 'mixed'
  if (['male', 'boy', 'boys', 'man', 'men', 'm'].includes(s)) return 'male'
  if (['female', 'girl', 'girls', 'woman', 'women', 'f'].includes(s)) return 'female'
  return s
}

function checkEventEligibility(event, { dob, age, gender } = {}) {
  if (!event) return { eligible: true, issues: [], calculatedAge: null }
  const issues = []
  const calculatedAge = dob ? calculateAge(dob) : (age !== '' && age !== undefined ? Number(age) : null)

  const evGenderRaw = String(event.genderCategory || '').trim()
  const evGender = normalizeGender(evGenderRaw)
  const userGender = normalizeGender(gender)
  if (evGender && evGender !== 'mixed' && userGender && userGender !== evGender) {
    issues.push(`Gender mismatch: This event is for ${evGenderRaw} only, but entered gender is ${gender}.`)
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
  const [playerEmail, setPlayerEmail] = useState(user?.email || '')

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNumber: '',
    age: '',
    dob: '',
    gender: '',
    password: '',
    confirmPassword: '',
    aadhaarFrontUrl: '',
    squadCount: '',
    participatingMembers: '',
    selectedMembers: [],
    aadhaarBackUrl: '',
  })

  const [uploadingSide, setUploadingSide] = useState('') // 'front' | 'back' | ''
  const [otpInput, setOtpInput] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otpBusy, setOtpBusy] = useState(false)
  const [otpMsg, setOtpMsg] = useState('')
  const [otpErr, setOtpErr] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState('')

  // Existing profile data checks for logged-in users
  const hasDob = Boolean(user?.personalInfo?.dob)
  const hasGender = Boolean(user?.personalInfo?.gender)
  const hasAadhaarFront = Boolean(user?.documents?.aadhaarFront)
  const hasAadhaarBack = Boolean(user?.documents?.aadhaarBack)

  useEffect(() => {
    if (user?.memberId) setPlayerId(user.memberId)
    if (user?.email) setPlayerEmail(user.email)
    if (user) {
      const autoAge = calculateAge(user.personalInfo?.dob)
      setForm((prev) => ({
        ...prev,
        dob: prev.dob || user.personalInfo?.dob || '',
        gender: prev.gender || user.personalInfo?.gender || '',
        age: prev.age || (autoAge !== null ? String(autoAge) : ''),
        aadhaarFrontUrl: prev.aadhaarFrontUrl || user.documents?.aadhaarFront || '',
        aadhaarBackUrl: prev.aadhaarBackUrl || user.documents?.aadhaarBack || '',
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
  const isClub = String(user?.role || '').toLowerCase() === 'club'
  const clubRoster = useMemo(() => { const list = Array.isArray(user?.clubInfo?.memberIdProofs) ? user.clubInfo.memberIdProofs : []; const max = Math.max(list.length, Number(user?.clubInfo?.teamSize) || 0); return Array.from({ length: max }, (_, i) => String(list[i]?.name || '').trim() || `Registered Member ${i + 1}`) }, [user])
  const clubMax = Math.max(1, clubRoster.length || Number(user?.clubInfo?.teamSize) || 1)
  const isStaff = Boolean(user && ['coach', 'owner', 'admin'].includes(user.role))
  const isViewer = Boolean(user && !isPlayer && !isStaff)

  const activeEmail = useMemo(() => {
    if (user?.email) return user.email.trim().toLowerCase()
    if (guestMode === 'player') return playerEmail.trim().toLowerCase()
    return form.email.trim().toLowerCase()
  }, [user, guestMode, playerEmail, form.email])

  // Reset OTP if email changes
  useEffect(() => {
    setOtpVerified(false)
    setOtpSent(false)
    setOtpInput('')
    setOtpMsg('')
    setOtpErr('')
  }, [activeEmail])

  const effectiveDob = (user && hasDob) ? user.personalInfo.dob : form.dob
  const effectiveGender = (user && hasGender) ? user.personalInfo.gender : form.gender
  const effectiveFront = (user && hasAadhaarFront) ? user.documents.aadhaarFront : form.aadhaarFrontUrl
  const effectiveBack = (user && hasAadhaarBack) ? user.documents.aadhaarBack : form.aadhaarBackUrl

  const preCheck = useMemo(() => {
    if (!event || isClub) return { eligible: true, issues: [], calculatedAge: null }
    return checkEventEligibility(event, {
      dob: effectiveDob,
      age: isViewer ? form.age : '',
      gender: effectiveGender,
    })
  }, [event, isClub, effectiveDob, effectiveGender, isViewer, form.age])

  const cleanPhone = form.contactNumber.replace(/\D/g, '')
  const phoneInvalid = !user && guestMode === 'new' && form.contactNumber.length > 0 && cleanPhone.length !== 10
  const passwordMismatch = !user && guestMode === 'new' && form.confirmPassword && form.password !== form.confirmPassword
  const allLoggedInDocsPresent = Boolean(user && hasDob && hasGender && hasAadhaarFront && hasAadhaarBack)

  const handleUploadAadhaar = async (file, side) => {
    if (!file) return
    setUploadingSide(side)
    setSubmitError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await api.post('/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const url = res.data?.url || res.data?.secure_url || res.data?.fileUrl || ''
      if (!url) throw new Error('Upload failed. Please try again.')
      setForm((prev) => ({
        ...prev,
        ...(side === 'front' ? { aadhaarFrontUrl: url } : { aadhaarBackUrl: url }),
      }))
    } catch (err) {
      setSubmitError(err.response?.data?.message || err.message || 'Upload failed.')
    } finally {
      setUploadingSide('')
    }
  }

  const handleSendOtp = async () => {
    setOtpErr('')
    setOtpMsg('')
    if (!activeEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(activeEmail)) {
      setOtpErr('Please enter a valid email address first.')
      return
    }
    setOtpBusy(true)
    try {
      const res = await api.post('/user-events/send-otp', { email: activeEmail, eventId: id })
      setOtpSent(true)
      setOtpMsg(res.data?.message || `OTP sent to ${activeEmail}.`)
    } catch (err) {
      if (err.response?.status === 429) setOtpSent(true)
      setOtpErr(err.response?.data?.message || 'Failed to send OTP.')
    } finally {
      setOtpBusy(false)
    }
  }

  const handleVerifyOtp = async () => {
    setOtpErr('')
    setOtpMsg('')
    if (!otpInput.trim()) {
      setOtpErr('Please enter the 6-digit OTP.')
      return
    }
    setOtpBusy(true)
    try {
      const res = await api.post('/user-events/verify-otp', {
        email: activeEmail,
        otp: otpInput.trim(),
        eventId: id,
      })
      if (res.data?.verified) {
        setOtpVerified(true)
        setOtpMsg('Email verified! You can now submit your registration request.')
      }
    } catch (err) {
      setOtpErr(err.response?.data?.message || 'Invalid OTP.')
    } finally {
      setOtpBusy(false)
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
    if (!otpVerified) {
      setSubmitError('Please verify your email with OTP before submitting.')
      return
    }
    if (!isClub && (!effectiveFront || !effectiveBack)) {
      setSubmitError('Please upload both Aadhaar Card (Front & Back).')
      return
    }

    setSubmitting(true)
    try {
      let res
      if (isPlayer || (!user && guestMode === 'player')) {
        if (!playerId.trim()) throw new Error('Please enter your Player ID.')
        res = await api.post(`/user-events/register-player/${id}`, {
          playerId: playerId.trim(),
          dob: effectiveDob,
          gender: effectiveGender,
          aadhaarFrontUrl: effectiveFront,
          aadhaarBackUrl: effectiveBack,
        })
      } else if (isViewer) {
        res = await api.post(`/user-events/register-viewer/${id}`, {
          age: form.age,
          dob: effectiveDob,
          gender: effectiveGender,
          aadhaarFrontUrl: effectiveFront,
          aadhaarBackUrl: effectiveBack,
          ...(isClub ? { squadCount: Number(form.squadCount) || 0, participatingMembers: (form.selectedMembers || []).slice(0, Number(form.squadCount) || 0).filter(Boolean).join(', ') } : {}),
        })
      } else {
        if (cleanPhone.length !== 10) throw new Error('Contact number must be exactly 10 digits.')
        if (form.password !== form.confirmPassword) throw new Error('Passwords do not match.')
        res = await api.post(`/user-events/register-new/${id}`, {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: activeEmail,
          contactNumber: cleanPhone,
          dob: form.dob,
          gender: form.gender,
          password: form.password,
          confirmPassword: form.confirmPassword,
          aadhaarFrontUrl: effectiveFront,
          aadhaarBackUrl: effectiveBack,
        })
      }
      setSubmitSuccess(
        res.data?.message ||
        'Registration request sent to the coach! You will be updated via email once confirmed or rejected.'
      )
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
  const genderLabel = normalizeGender(event.genderCategory) === 'mixed' || !event.genderCategory ? 'All Genders' : event.genderCategory

  return (
    <div className="hkn-event-details-page bg-[#f8fafc] min-h-screen">
      <section className="bg-gradient-to-br from-[#0b223d] to-[#10375c] text-white" style={{ minHeight: 0, height: "auto", padding: 0 }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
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
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">{event.title}</h1>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-200">
            <span className="inline-flex items-center gap-1.5"><FiCalendar className="text-[#f7d229]" /> {fmt(eventDate)}</span>
            <span className="inline-flex items-center gap-1.5"><FiMapPin className="text-[#f7d229]" /> {event.venue || 'HKN Sarsa, Kurukshetra'}</span>
            {event.ageCategory && <span className="inline-flex items-center gap-1.5"><FiUsers className="text-[#f7d229]" /> {event.ageCategory}</span>}
            <span className="inline-flex items-center gap-1.5"><FiUsers className="text-[#f7d229]" /> {event.requestCount || 0} Applied</span>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Essential Event Details */}
        <div className="lg:col-span-2 space-y-4">
          {banner && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <img src={banner} alt={event.title} className="w-full h-48 sm:h-56 object-cover" />
            </div>
          )}
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0b223d] mb-3">Event Details</h2>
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
                <dd className="font-semibold text-[#0b223d] mt-0.5">{genderLabel}</dd>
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
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">{event.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Registration Form */}
        <div className="lg:col-span-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-[#0b223d]">Register for Event</h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-4 inline-flex items-center gap-1">
              <FiShield className="text-[#0b223d]" /> Verified via Email OTP &amp; Coach — email update on confirm/reject
            </p>

            {!isStaff && (effectiveDob || effectiveGender) && (
              preCheck.eligible ? (
                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                  <FiCheckCircle className="w-4 h-4 shrink-0" />
                  <span>{isClub ? 'Club / Team account ready — verify Email OTP to register your squad.' : `You are eligible for this event${preCheck.calculatedAge !== null ? ` (Age: ${preCheck.calculatedAge})` : ''}.`}</span>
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

            {myReg && myReg.status !== 'cancelled' && (
              <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
                myReg.status === 'confirmed'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}>
                <div className="font-bold">
                  {myReg.status === 'confirmed' ? 'You are Confirmed for this Event!' : 'Request Sent — Pending Coach Verification'}
                </div>
                <p className="text-xs mt-1">
                  {myReg.status === 'confirmed'
                    ? 'Check your email for the official invitation.'
                    : 'Your request is with the coach. You will receive an email once confirmed or rejected.'}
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
                You are signed in as <strong>{user.role}</strong>. Manage requests in your 
                <Link to="/coach-dashboard" className="text-[#0b223d] font-bold underline">Coach Dashboard</Link>.
              </div>
            ) : (myReg && myReg.status !== 'cancelled') ? null : (
              <form onSubmit={handleSubmit} className="space-y-4">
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

                {/* Logged-in all-present summary */}
                {allLoggedInDocsPresent && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
                    <FiCheckCircle className="shrink-0" />
                    <span>All required details &amp; Aadhaar Card (Front &amp; Back) are already saved on your account. Just verify your email with OTP below!</span>
                  </div>
                )}

                {/* Logged-in or guest Player ID */}
                {(isPlayer || (!user && guestMode === 'player')) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Registered Player ID *</label>
                      <input
                        type="text"
                        required
                        value={playerId}
                        onChange={(e) => setPlayerId(e.target.value.toUpperCase())}
                        placeholder="HKN-P-2026-XXXXXX"
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                      />
                    </div>
                    {!user && (
                      <div>
                        <label className="block text-xs font-bold text-[#0b223d] mb-1">Registered Email (for OTP) *</label>
                        <input
                          type="email"
                          required
                          value={playerEmail}
                          onChange={(e) => setPlayerEmail(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* New User Form */}
                {!user && guestMode === 'new' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">First Name *</label>
                      <input type="text" required value={form.firstName} onChange={(e) => setForm((p) => ({ ...p, firstName: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Last Name *</label>
                      <input type="text" required value={form.lastName} onChange={(e) => setForm((p) => ({ ...p, lastName: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Email *</label>
                      <input type="email" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Contact Number (10 digits) *</label>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        inputMode="numeric"
                        value={form.contactNumber}
                        onChange={(e) => setForm((p) => ({ ...p, contactNumber: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                        placeholder="10-digit mobile number"
                        className={`w-full rounded-lg border px-3 py-2 text-sm text-[#0b223d] ${phoneInvalid ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}
                      />
                      {phoneInvalid && <p className="text-[11px] font-semibold text-red-600 mt-0.5">Enter exactly 10 digits.</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Date of Birth *</label>
                      <input type="date" required value={form.dob} onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Gender *</label>
                      <select required value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d] bg-white">
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Password *</label>
                      <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#0b223d] mb-1">Confirm Password *</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={form.confirmPassword}
                        onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                        className={`w-full rounded-lg border px-3 py-2 text-sm text-[#0b223d] ${passwordMismatch ? 'border-red-400 bg-red-50' : 'border-slate-300'}`}
                      />
                      {passwordMismatch && <p className="text-[11px] font-semibold text-red-600 mt-0.5">Passwords do not match.</p>}
                    </div>
                  </div>
                )}

                {/* Missing DOB/Gender for Logged-in users */}
                {isClub && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-[#0b223d] space-y-1">
                    <div className="font-black text-[11px] uppercase tracking-wider text-slate-500">Club / Team Entry</div>
                    <p className="font-bold text-sm">{user.clubInfo?.clubName || user.username || 'Registered Club'}</p>
                    <p className="text-slate-600">{[user.clubInfo?.contactPerson, user.contactInfo?.phone || user.clubInfo?.phone, user.clubInfo?.category || user.clubInfo?.ageCategory, user.clubInfo?.teamSize ? `${user.clubInfo.teamSize} players` : ''].filter(Boolean).join(' · ')}</p>
                    <div className="space-y-2.5 pt-2 border-t border-slate-200 mt-2">
                      <div><label className="block text-[11px] font-bold text-[#0b223d] mb-1">Members Participating (max {clubMax}) *</label><select required value={form.squadCount} onChange={(e) => { const n = Number(e.target.value) || 0; setForm((p) => ({ ...p, squadCount: e.target.value, selectedMembers: Array.from({ length: n }, (_, i) => p.selectedMembers?.[i] || '') })) }} className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"><option value="">Select count</option>{Array.from({ length: clubMax }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} {n === 1 ? 'Member' : 'Members'}</option>)}</select></div>
                      {Number(form.squadCount) > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{Array.from({ length: Math.min(clubMax, Number(form.squadCount)) }, (_, idx) => (<div key={idx}><label className="block text-[10px] font-bold text-slate-600 mb-0.5">Member {idx + 1} *</label>{clubRoster.length > 0 ? (<select required value={form.selectedMembers?.[idx] || ''} onChange={(e) => setForm((p) => { const next = [...(p.selectedMembers || [])]; next[idx] = e.target.value; return { ...p, selectedMembers: next } })} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs"><option value="">Choose member</option>{clubRoster.map((nm) => <option key={nm} value={nm} disabled={(form.selectedMembers || []).some((x, j) => j !== idx && x === nm)}>{nm}</option>)}</select>) : (<input required value={form.selectedMembers?.[idx] || ''} onChange={(e) => setForm((p) => { const next = [...(p.selectedMembers || [])]; next[idx] = e.target.value; return { ...p, selectedMembers: next } })} placeholder={`Player ${idx + 1} name`} className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs" />)}</div>))}</div>}
                    </div>
                  </div>
                )}
                {user && !isClub && (!hasDob || !hasGender) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {!hasDob && (
                      <div>
                        <label className="block text-xs font-bold text-[#0b223d] mb-1">Date of Birth *</label>
                        <input
                          type="date"
                          required
                          value={form.dob}
                          onChange={(e) => {
                            const val = e.target.value
                            const auto = calculateAge(val)
                            setForm((p) => ({ ...p, dob: val, age: auto !== null ? String(auto) : p.age }))
                          }}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d]"
                        />
                      </div>
                    )}
                    {!hasGender && (
                      <div>
                        <label className="block text-xs font-bold text-[#0b223d] mb-1">Gender *</label>
                        <select required value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-[#0b223d] bg-white">
                          <option value="">Select gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                      </div>
                    )}
                  </div>
                )}

                {/* Aadhaar Card Both Sides (only ask if missing or guest new participant) */}
                {(!user && guestMode === 'new') || (user && !isClub && (!hasAadhaarFront || !hasAadhaarBack)) ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(!user || !hasAadhaarFront) && (
                      <div>
                        <label className="block text-xs font-bold text-[#0b223d] mb-1">Aadhaar Card (Front) *</label>
                        <label className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-[#f8fafc] px-3 py-2.5 text-xs font-semibold text-[#0b223d] cursor-pointer hover:border-[#0b223d]">
                          <FiUpload />
                          <span>{uploadingSide === 'front' ? 'Uploading...' : form.aadhaarFrontUrl ? 'Front Uploaded ✓' : 'Upload Front'}</span>
                          <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => handleUploadAadhaar(e.target.files?.[0], 'front')} />
                        </label>
                      </div>
                    )}
                    {(!user || !hasAadhaarBack) && (
                      <div>
                        <label className="block text-xs font-bold text-[#0b223d] mb-1">Aadhaar Card (Back) *</label>
                        <label className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-[#f8fafc] px-3 py-2.5 text-xs font-semibold text-[#0b223d] cursor-pointer hover:border-[#0b223d]">
                          <FiUpload />
                          <span>{uploadingSide === 'back' ? 'Uploading...' : form.aadhaarBackUrl ? 'Back Uploaded ✓' : 'Upload Back'}</span>
                          <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => handleUploadAadhaar(e.target.files?.[0], 'back')} />
                        </label>
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Mandatory Email OTP Verification Box */}
                <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0b223d] inline-flex items-center gap-1.5">
                      <FiMail /> Email Verification (OTP)
                    </span>
                    {otpVerified && (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        Verified ✓
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    OTP will be sent to: <strong className="text-[#0b223d]">{activeEmail || 'enter email above'}</strong>
                  </p>
                  {!otpVerified && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        disabled={otpBusy || !activeEmail}
                        onClick={handleSendOtp}
                        className="px-3.5 py-2 rounded-lg bg-[#0b223d] text-[#f7d229] text-xs font-bold whitespace-nowrap disabled:opacity-50"
                      >
                        {otpBusy && !otpSent ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
                      </button>
                      {otpSent && (
                        <>
                          <input
                            type="text"
                            maxLength={6}
                            inputMode="numeric"
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="6-digit OTP"
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold tracking-widest text-[#0b223d]"
                          />
                          <button
                            type="button"
                            disabled={otpBusy || otpInput.length !== 6}
                            onClick={handleVerifyOtp}
                            className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold whitespace-nowrap disabled:opacity-50"
                          >
                            Verify
                          </button>
                        </>
                      )}
                    </div>
                  )}
                  {otpMsg && <p className="text-[11px] font-semibold text-emerald-700">{otpMsg}</p>}
                  {otpErr && <p className="text-[11px] font-semibold text-red-600">{otpErr}</p>}
                </div>

                                {submitError && (
                  <p role="alert" className="mb-2 flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                    <FiAlertCircle className="w-4 h-4 shrink-0" /> {submitError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting || Boolean(uploadingSide) || !preCheck.eligible || Boolean(phoneInvalid) || Boolean(passwordMismatch) || !otpVerified}
                  className="w-full py-3 rounded-lg font-extrabold text-sm bg-[#0b223d] text-[#f7d229] hover:bg-[#10375c] transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Submitting...' : otpVerified ? 'Submit Registration Request' : 'Verify Email OTP to Submit'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
