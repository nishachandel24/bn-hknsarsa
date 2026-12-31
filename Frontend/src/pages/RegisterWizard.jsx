import { forceScrollToTop } from '../components/common/ScrollToTop'
import api from '../api/apiConfig'
import HknSarsaFooter from '../components/layout/HknSarsaFooter'
import HknSarsaHeader from '../components/layout/HknSarsaHeader'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FaFacebookF, FaInstagram, FaYoutube } from 'react-icons/fa'
import { FaThreads, FaXTwitter } from 'react-icons/fa6'
import { RiArrowLeftLine, RiArrowRightUpLine, RiCheckLine, RiCloseLine, RiFileTextLine, RiLock2Line, RiMapPin2Line, RiMenu3Line, RiShieldCheckLine, RiWhatsappLine, RiEyeLine, RiEyeOffLine } from 'react-icons/ri'
import logo from '../assets/HKNSarsa/brand/logo.png'
import './hknSarsaHome.css'
import './hknSarsaRegister.css'

const OWNER_EMAILS = ['hknsarsa@gmail.com', 'nisha070706@gmail.com']
const MAX_FILE_SIZE = 5 * 1024 * 1024
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const NAME_FIELDS = ['firstName', 'lastName', 'fatherName', 'motherName', 'villageCity', 'district', 'state', 'schoolName', 'clubContact']
const toTitleCase = (val) => val.replace(/\b\w/g, (ch) => ch.toUpperCase())

const eventOptions = [
  { slug: 'open-khel-nursery-selection-trials', label: 'Open Khel Nursery Selection Trials', status: 'upcoming', schedule: 'April – May (New Session Intake)', venue: 'HKN Sarsa Ground, VPO Sarsa', summary: 'Open merit-based fitness and handball skill trials for boys and girls aged 8–19.' },
  { slug: 'saturday-open-practice-talent-scrimmages', label: 'Saturday Open Practice & Talent Scrimmages', status: 'ongoing', schedule: 'Every Saturday • 4:30 PM', venue: 'HKN Sarsa Court, Pehowa', summary: 'Open weekend match sessions for outside students and parents.' },
  { slug: 'inter-village-open-youth-handball-tournament', label: 'Inter-Village & Open Youth Handball Tournament', status: 'upcoming', schedule: 'Winter / Post-Harvest Season', venue: 'Govt. Sr. Sec. School Ground, Sarsa', summary: 'Open regional tournament for youth teams and external players.' },
]

const ownerEventSeeds = [...eventOptions, { slug: 'bharat-gaurav-samman-felicitation', label: 'Bharat Gaurav Samman Felicitation', status: 'passed', schedule: 'January 31, 2025', venue: 'Disha Marg & SSP Patiala Honour', summary: 'Founder and Coach Rajender Kumar was honoured for grassroots youth sports mentorship.' }, { slug: 'haryana-state-district-handball-championships', label: 'Haryana State & District Handball Championships', status: 'passed', schedule: '2024 – 2025 Season', venue: 'Sarsa & Kurukshetra District Fixtures', summary: 'HKN Sarsa athletes represented Sarsa at district and state levels.' }]

const navLinks = [
  { label: 'Home', to: '/' }, { label: 'About', to: '/about' }, { label: 'Gallery', to: '/gallery' },
  { label: 'Meet the coach', to: '/#trainer' }, { label: 'Events & trials', to: '/events' }, { label: 'Training & routine', to: '/training' }, { label: 'Contact', to: '/contact' }, { label: 'Registration', to: '/register' },
]

const makeInitialForm = (eventSlug = '') => ({
  firstName: '', lastName: '', email: '', password: '', confirmPassword: '', role: 'player',
  dob: '', age: '', fatherName: '', motherName: '', bloodGroup: '', weight: '', gender: 'Male', phone: '',
  villageCity: '', postOffice: '', tehsil: '', address: '', district: 'Kurukshetra', state: 'Haryana', pincode: '', schoolName: '', experience: 'Beginner',
  selectedEvent: eventSlug || eventOptions[0].slug, purpose: eventSlug ? 'event' : 'regular',
  aadhaarNumber: '', aadhaarFront: null, aadhaarBack: null, birthCertificate: null, familyId: null, photo: null, photoPreview: '', documentsReady: false, detailsConfirmed: false,
  coachRole: 'Coach', clubName: '', clubContact: '', clubPhone: '', clubCategory: 'Under-19', teamSize: '', clubDocument: null, memberIdProofs: [],
})

const readStored = (key, fallback) => { try { return JSON.parse(window.localStorage.getItem(key)) || fallback } catch { return fallback } }
const makeMemberId = (role) => `HKN-${role === 'coach' ? 'C' : role === 'club' ? 'CL' : 'P'}-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
const getAgeFromDob = (dob) => { if (!dob) return 0; const birthDate = new Date(dob); const today = new Date(); let age = today.getFullYear() - birthDate.getFullYear(); if (today < new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate())) age -= 1; return age }
const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => {
    const img = new Image()
    img.onload = () => {
      const maxW = 360
      const scale = Math.min(1, maxW / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.72))
    }
    img.onerror = () => resolve(reader.result)
    img.src = reader.result
  }
  reader.onerror = () => reject(reader.error || new Error('Could not read the selected image.'))
  reader.readAsDataURL(file)
})

const OwnerWorkspace = () => {
  const [eventId, setEventId] = useState('new')
  const [eventForm, setEventForm] = useState({ title: '', status: 'upcoming', schedule: '', venue: '', summary: '' })
  const [highlight, setHighlight] = useState({ title: '', date: '', description: '', imageUrl: '' })
  const [message, setMessage] = useState('')

  const selectEvent = (value) => {
    setEventId(value)
    const source = ownerEventSeeds.find((event) => event.slug === value)
    const override = readStored('hknSarsaEventOverrides', {})[value]
    const item = override || source
    setEventForm(item ? { title: item.label || item.title, status: item.status, schedule: item.schedule, venue: item.venue, summary: item.summary } : { title: '', status: 'upcoming', schedule: '', venue: '', summary: '' })
    setMessage('')
  }
  const saveEvent = (event) => {
    event.preventDefault()
    if (!eventForm.title.trim() || !eventForm.schedule.trim() || !eventForm.venue.trim() || !eventForm.summary.trim()) { setMessage('Please complete all event fields before saving.'); return }
    const slug = eventId === 'new' ? slugify(eventForm.title) : eventId
    const overrides = readStored('hknSarsaEventOverrides', {})
    const customEvents = readStored('hknSarsaCustomEvents', [])
    const item = { id: slug, title: eventForm.title, label: eventForm.title, status: eventForm.status, schedule: eventForm.schedule, venue: eventForm.venue, summary: eventForm.summary }
    overrides[slug] = item
    window.localStorage.setItem('hknSarsaEventOverrides', JSON.stringify(overrides))
    if (eventId === 'new') window.localStorage.setItem('hknSarsaCustomEvents', JSON.stringify([...customEvents.filter((entry) => entry.id !== slug), item]))
    setEventId(slug); setMessage('Event saved. Reopen the Events page to view the updated calendar.')
  }
  const saveHighlight = (event) => {
    event.preventDefault()
    if (!highlight.title.trim() || !highlight.date.trim() || !highlight.description.trim()) { setMessage('Please complete the highlight title, date, and description.'); return }
    const items = readStored('hknSarsaCustomHighlights', [])
    window.localStorage.setItem('hknSarsaCustomHighlights', JSON.stringify([...items, { ...highlight, id: `highlight-${Date.now()}`, category: 'recognition' }]))
    setHighlight({ title: '', date: '', description: '', imageUrl: '' }); setMessage('Achievement/highlight saved. Reopen the Gallery to view it.')
  }
  const update = (setter) => (event) => setter((current) => ({ ...current, [event.target.name]: event.target.value }))
  const handleImage = (event) => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 2 * 1024 * 1024) { setMessage('Please choose an image smaller than 2 MB.'); return } const reader = new FileReader(); reader.onload = () => setHighlight((current) => ({ ...current, imageUrl: reader.result })); reader.readAsDataURL(file) }

  return <section className="hkn-register__owner-panel" aria-labelledby="owner-workspace-title"><p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> Owner workspace</p><h2 id="owner-workspace-title">Manage HKN Sarsa<br /><em>updates and highlights.</em></h2><p>This private workspace is available only after using an approved HKN Sarsa owner email. Changes are saved in this browser for the current website setup.</p><div className="hkn-register__owner-grid"><form className="hkn-register__owner-box" onSubmit={saveEvent}><h3>Edit or add an event</h3><p>Use an existing event or create a new one.</p><label>Event to edit<select value={eventId} onChange={(event) => selectEvent(event.target.value)}><option value="new">Create new event</option>{ownerEventSeeds.map((item) => <option key={item.slug} value={item.slug}>{item.label}</option>)}</select></label><label>Event title *<input required name="title" value={eventForm.title} onChange={update(setEventForm)} /></label><label>Status<select name="status" value={eventForm.status} onChange={update(setEventForm)}><option value="ongoing">Ongoing</option><option value="upcoming">Upcoming</option><option value="passed">Passed</option></select></label><label>Schedule *<input required name="schedule" value={eventForm.schedule} onChange={update(setEventForm)} /></label><label>Venue *<input required name="venue" value={eventForm.venue} onChange={update(setEventForm)} /></label><label>Summary *<textarea required name="summary" value={eventForm.summary} onChange={update(setEventForm)} /></label><button type="submit" className="hkn-home__button hkn-home__button--bright" disabled={isSubmitting}>{isSubmitting ? 'Uploading & Registering...' : (<>Save event <RiArrowRightUpLine /></>)}</button></form><form className="hkn-register__owner-box" onSubmit={saveHighlight}><h3>Add achievement / highlight</h3><p>Add a new story to the HKN Sarsa Gallery.</p><label>Title *<input required name="title" value={highlight.title} onChange={update(setHighlight)} /></label><label>Date *<input required name="date" value={highlight.date} onChange={update(setHighlight)} /></label><label>Description *<textarea required name="description" value={highlight.description} onChange={update(setHighlight)} /></label><label>Image file<input type="file" accept="image/*" onChange={handleImage} /></label><button type="submit" className="hkn-home__button hkn-home__button--bright">Save highlight <RiArrowRightUpLine /></button></form></div>{message && <p className="hkn-register__owner-message" role="status">{message}</p>}</section>
}

const SocialLinks = ({ footer = false }) => <div className={footer ? 'hkn-home__footer-socials' : 'hkn-home__socials'} aria-label="Social links"><a href="https://www.instagram.com/hknsarsa/" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a><a href="https://www.facebook.com/HKNSarsa/" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF /></a><a href="https://www.youtube.com/@HKNSarsa" target="_blank" rel="noreferrer" aria-label="YouTube"><FaYoutube /></a><a href="https://x.com/HKNSarsa" target="_blank" rel="noreferrer" aria-label="X"><FaXTwitter /></a><a href="https://x.com/HKNSarsa" target="_blank" rel="noreferrer" aria-label="Threads"><FaThreads /></a></div>

const RegisterWizard = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const { user, setUser, logout, registerLocalUser } = useAuth()
  const [searchParams] = useSearchParams()
  const eventFromUrl = searchParams.get('event')
  const validEvent = eventOptions.some((event) => event.slug === eventFromUrl) ? eventFromUrl : ''
  const [step, setStep] = useState(() => { try { return Math.min(5, Math.max(1, Number(sessionStorage.getItem('hknRegStep')) || 1)) } catch { return 1 } })
  useEffect(() => {
    forceScrollToTop();
    const _st = setTimeout(forceScrollToTop, 60);
    return () => clearTimeout(_st);
  }, [step]);
  const [form, setForm] = useState(() => { const base = makeInitialForm(validEvent); try { const d = JSON.parse(sessionStorage.getItem('hknRegDraft') || '{}'); return { ...base, ...d, password: '', confirmPassword: '' } } catch { return base } })
  const isLoggedInVisitor = Boolean(user && String(user.role || '').toLowerCase() === 'visitor')
  useEffect(() => {
    if (!user) return
    const r = String(user.role || '').toLowerCase()
    if (r !== 'visitor') navigate(r === 'coach' ? '/coach-dashboard' : r === 'owner' ? '/verifications' : '/', { replace: true })
    else if (form.role === 'visitor') setForm((prev) => ({ ...prev, role: 'player' }))
  }, [user, navigate, form.role])
  const [confirmation, setConfirmation] = useState('')
  const [formError, setFormError] = useState('')
  const [registration, setRegistration] = useState(() => {
    const saved = readStored('hknSarsaLatestRegistration', null)
    if (!saved) return null
    if (saved.role === 'player' && (!saved.photo || !saved.dob || !saved.fatherName || !saved.address)) return null
    return saved
  })
  const [ownerUnlocked, setOwnerUnlocked] = useState(false)
  useEffect(() => { try { const safe = {}; Object.entries(form).forEach(([k, v]) => { if (['password','confirmPassword','photoPreview','memberIdProofs'].includes(k) || (typeof File !== 'undefined' && v instanceof File) || (typeof Blob !== 'undefined' && v instanceof Blob)) return; if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') safe[k] = v }); sessionStorage.setItem('hknRegDraft', JSON.stringify(safe)); sessionStorage.setItem('hknRegStep', String(step)) } catch {} }, [form, step])
  const [otpInput, setOtpInput] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otpVerified, setOtpVerified] = useState(() => { try { const e = sessionStorage.getItem('hknRegOtpEmail'); return Boolean(e && e === String(JSON.parse(sessionStorage.getItem('hknRegDraft') || '{}').email || '').trim().toLowerCase()) } catch { return false } })
  const [otpBusy, setOtpBusy] = useState(false)
  const [otpMsg, setOtpMsg] = useState('')
  const [otpErr, setOtpErr] = useState('')
  const [otpCooldown, setOtpCooldown] = useState(0)
  useEffect(() => { if (otpCooldown <= 0) return; const t = setTimeout(() => setOtpCooldown((c) => c - 1), 1000); return () => clearTimeout(t) }, [otpCooldown])

  const selectedEvent = useMemo(() => eventOptions.find((event) => event.slug === form.selectedEvent), [form.selectedEvent])
  const displayName = form.role === 'club' ? form.clubName : `${form.firstName} ${form.lastName}`.trim()
  const updateForm = (event) => {
    const { name, value, type, checked } = event.target
    let nextValue = type === 'checkbox' ? checked : value
    if (name === 'phone' || name === 'clubPhone') {
      nextValue = String(nextValue).replace(/\D/g, '').slice(0, 10)
    } else if (name === 'pincode') {
      nextValue = String(nextValue).replace(/\D/g, '').slice(0, 6)
    } else if (name === 'aadhaarNumber') {
      nextValue = String(nextValue).replace(/\D/g, '').slice(0, 12)
    } else if (NAME_FIELDS.includes(name) && typeof nextValue === 'string') {
      nextValue = toTitleCase(nextValue)
    }
    setForm((current) => ({ ...current, [name]: nextValue }))
    if (name === 'email') { setOtpSent(false); setOtpVerified(false); try { sessionStorage.removeItem('hknRegOtpEmail') } catch {} setOtpInput(''); setOtpMsg(''); setOtpErr(''); setOtpCooldown(0) }
    setConfirmation('')
    setFormError('')
  }
  const updateFile = (event) => { const { name, files } = event.target; const file = files?.[0] || null; if (file && file.size > MAX_FILE_SIZE) { setFormError('Each uploaded file must be 5 MB or smaller.'); return } setForm((current) => ({ ...current, [name]: file, ...(name === 'photo' ? { photoPreview: '' } : {}) })); if (name === 'photo' && file) { readFileAsDataUrl(file).then((photoPreview) => setForm((current) => ({ ...current, photoPreview }))).catch(() => setFormError('The player photo could not be read. Please choose the image again.')) } setFormError(''); setConfirmation('') }
  const goToStep = (nextStep) => { setFormError(''); setStep(nextStep) }
  const updateMemberProof = (index, field, value) => {
    setForm((prev) => {
      const count = Math.max(0, Math.min(30, Number(prev.teamSize) || 0))
      const next = Array.from({ length: count }, (_, i) => prev.memberIdProofs?.[i] || { name: '', file: null })
      next[index] = { ...next[index], [field]: value }
      return { ...prev, memberIdProofs: next }
    })
  }

  const handleSendRegOtp = async () => {
    const email = form.email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setOtpErr('Enter a valid email first.'); return }
    setOtpBusy(true); setOtpErr(''); setOtpMsg('')
    try { const { data } = await api.post('/auth/send-register-otp', { email }); setOtpSent(true); setOtpCooldown(30); setOtpMsg(data?.message || 'OTP sent to your email.') }
    catch (err) { setOtpErr(err.response?.data?.message || 'Could not send OTP.') } finally { setOtpBusy(false) }
  }
  const handleVerifyRegOtp = async () => {
    const email = form.email.trim().toLowerCase()
    if (otpInput.trim().length !== 6) { setOtpErr('Enter 6-digit OTP.'); return }
    setOtpBusy(true); setOtpErr(''); setOtpMsg('')
    try { const { data } = await api.post('/auth/verify-register-otp', { email, otp: otpInput.trim() }); setOtpVerified(true); try { sessionStorage.setItem('hknRegOtpEmail', email) } catch {} setFormError(''); setOtpMsg(data?.message || 'Email verified!') }
    catch (err) { setOtpErr(err.response?.data?.message || 'Invalid OTP.') } finally { setOtpBusy(false) }
  }
  const validateStep = (currentStep) => {
    if (currentStep === 1 && ['visitor', 'open_event_player'].includes(form.role) && user && String(user.role || '').toLowerCase() === 'visitor') return 'You are already registered as a Visitor. Please choose another role to continue.'
    if (currentStep === 1 && form.role === 'club' && (!form.clubName.trim() || !form.clubContact.trim() || !form.email.trim() || !form.password || !form.confirmPassword)) return 'Please complete club name, contact person, email, password, and password confirmation.'
    if (currentStep === 1 && form.role !== 'club' && (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.password || !form.confirmPassword)) return 'Please complete your name, email, password, and password confirmation.'
    if (currentStep === 1 && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) return 'Please enter a valid email address (for example: player@gmail.com).'
    if (form.password.length < 6) return 'Password must be at least 6 characters.'
    if (form.password !== form.confirmPassword) return 'Password and match password must be the same.'
    if (currentStep === 1 && form.role === 'club' && !/^[6-9]\d{9}$/.test(form.clubPhone)) return 'Please enter a valid 10-digit club mobile number.'
    if (currentStep === 1 && form.role !== 'owner' && form.role !== 'club' && !/^[6-9]\d{9}$/.test(form.phone)) return 'Please enter a valid 10-digit Indian mobile number.'
    if (currentStep === 1 && !otpVerified) return 'Please verify your email with OTP before continuing.'
    if ((form.role === 'owner' || form.role === 'coach') && !OWNER_EMAILS.includes(form.email.trim().toLowerCase())) return `${form.role === 'coach' ? 'Coach' : 'Owner'} access is restricted to authorized HKN Sarsa accounts only.`
    if (currentStep === 2 && form.role === 'player') {
      const calculatedAge = getAgeFromDob(form.dob)
      if (!form.dob || Number(form.age) !== calculatedAge || calculatedAge < 8 || calculatedAge > 19) return 'Date of birth and age must match, and the player must be between 8 and 19 years.'
      if (!form.fatherName.trim() || !form.motherName.trim() || !form.bloodGroup || !form.weight || !form.gender || !form.phone.trim()) return 'Please complete the player, parent, gender, weight, blood group, and phone details.'
      if (!BLOOD_GROUPS.includes(form.bloodGroup)) return 'Please select a valid blood group from the list.'
      if (!/^[6-9]\d{9}$/.test(form.phone)) return 'Please enter a valid 10-digit Indian mobile number.'
    }
    if (currentStep === 2 && form.role === 'coach') {
      if (!form.dob || !form.fatherName.trim() || !form.motherName.trim() || !form.bloodGroup || !form.gender || !form.phone.trim()) return 'Please complete coach date of birth, parent names, gender, blood group, and phone details.'
      if (!BLOOD_GROUPS.includes(form.bloodGroup)) return 'Please select a valid blood group from the list.'
      if (!/^[6-9]\d{9}$/.test(form.phone)) return 'Please enter a valid 10-digit Indian mobile number.'
    }
    if (currentStep === 2 && form.role === 'club') {
      const count = Number(form.teamSize)
      if (!form.clubCategory || !count || count < 1 || count > 30) return 'Please select the team age category and enter a valid team size (1–30).'
      for (let i = 0; i < count; i += 1) {
        if (!form.memberIdProofs?.[i]?.file) return `Please upload ID proof for Player ${i + 1} (${i + 1} of ${count}).`
      }
    }
    if (currentStep === 3 && (!form.villageCity.trim() || !form.postOffice.trim() || !form.tehsil.trim() || !form.district.trim() || !form.state.trim() || !form.pincode.trim())) return 'Please complete village/city, P.O., tehsil, district, state, and PIN code.'
    if (currentStep === 3 && !/^\d{6}$/.test(form.pincode)) return 'Please enter a valid 6-digit PIN code.'
    if (currentStep === 4 && (form.role === 'player' || form.role === 'coach')) {
      if (!/^\d{12}$/.test(String(form.aadhaarNumber || '').trim())) return 'Please enter a valid 12-digit Aadhaar card number.'
      if (!form.aadhaarFront || !form.photo || !form.documentsReady) return 'Please upload Aadhaar front, a recent photo, and confirm that the required documents are ready.'
    }
    if (currentStep === 5 && form.role === 'player' && form.purpose === 'event' && !selectedEvent) return 'Please select an open event. Passed events cannot be selected.'
    if (currentStep === 5 && form.role !== 'owner' && !form.detailsConfirmed) return 'Please check your details above and tick the confirmation box before registering.'
    return ''
  }
  const next = () => { const error = validateStep(step); if (error) { setFormError(error); return } setFormError(''); setStep((current) => form.role === 'club' && current === 3 ? 5 : Math.min(5, current + 1)) }
  const handleFormKeyDown = (e) => {
    if (e.key !== 'Enter') return
    const el = e.target
    if (!el || ['BUTTON', 'A'].includes(el.tagName)) return
    if (el.type === 'checkbox' || el.type === 'file') return
    const fields = Array.from(
      e.currentTarget.querySelectorAll(
        'input:not([type="hidden"]):not([type="checkbox"]):not([type="file"]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
      )
    ).filter((f) => f.offsetParent !== null)
    const idx = fields.indexOf(el)
    if (idx === -1) return
    if (idx < fields.length - 1) {
      e.preventDefault()
      fields[idx + 1].focus()
    } else if (step < 5 && !['visitor', 'open_event_player'].includes(form.role) && form.role !== 'owner') {
      e.preventDefault()
      next()
    }
  }
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const compressImage = (file) => new Promise((resolve) => {
    if (!file || !file.type?.startsWith('image/') || file.size < 250 * 1024) return resolve(file)
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const maxDim = 1280
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height)
        width = Math.round(width * scale)
        height = Math.round(height * scale)
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d').drawImage(img, 0, 0, width, height)
      canvas.toBlob((blob) => {
        if (!blob || blob.size >= file.size) return resolve(file)
        resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' }))
      }, 'image/jpeg', 0.75)
    }
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file) }
    img.src = url
  })

  const uploadToCloudinary = async (file) => {
    file = await compressImage(file)
    if (!file) return ''
    const fd = new FormData()
    fd.append('file', file)
    const { data } = await api.post('/upload', fd)
    return data?.secure_url || ''
  }
  const submit = async (event) => {
    event.preventDefault()
    const error = (['visitor', 'open_event_player'].includes(form.role) || form.role === 'owner') ? validateStep(1) : validateStep(5)
    if (error) { setFormError(error); return }
    // owner & coach register directly to MongoDB Atlas -> /verifications
    if (isSubmitting) return
    setIsSubmitting(true)
    setFormError('')
    const instantRoleLabel = form.role === 'coach' ? 'Coach' : form.role === 'club' ? 'Club / Team' : 'Player'
    if (!['visitor', 'open_event_player'].includes(form.role) && form.role !== 'owner') {
      const instantMsg = form.role === 'coach' ? `Creating Coach account for ${displayName || 'you'}! No verification wait needed.` : `${form.role === 'player' && form.purpose === 'event' ? 'Event registration' : 'Registration'} submitted for ${displayName || 'you'}! Once the Coach or Owner confirms verification, you can log in and maintain your ${instantRoleLabel} profile.`
      setConfirmation(instantMsg)
      window.alert(instantMsg)
    }
    try {
      const [photoUrl, aadhaarFrontUrl, aadhaarBackUrl, birthCertUrl, familyIdUrl] = await Promise.all([
        uploadToCloudinary(form.photo),
        uploadToCloudinary(form.aadhaarFront),
        uploadToCloudinary(form.aadhaarBack),
        uploadToCloudinary(form.birthCertificate),
        uploadToCloudinary(form.familyId),
      ])
      const apiRole = form.role === 'player' ? 'athlete' : form.role
      const emailBase = (form.email || 'member').split('@')[0].replace(/[^a-zA-Z0-9._-]/g, '').toLowerCase() || 'member'
      const username = `${emailBase}_${Date.now().toString().slice(-4)}`
      const phone = (form.phone || form.clubPhone || '').trim()
      const fullAddress = [form.villageCity, form.postOffice ? `P.O. ${form.postOffice}` : '', form.tehsil ? `Teh. ${form.tehsil}` : '', form.district, form.state, form.pincode].filter(Boolean).join(', ')
      let uploadedMemberProofs = []
      if (form.role === 'club' && Array.isArray(form.memberIdProofs) && form.memberIdProofs.length > 0) {
        uploadedMemberProofs = await Promise.all(
          form.memberIdProofs.slice(0, Number(form.teamSize) || form.memberIdProofs.length).map(async (m) => ({
            name: String(m?.name || '').trim(),
            url: m?.file ? await uploadToCloudinary(m.file) : (m?.url || ''),
          }))
        )
      }
      const { data: savedUser } = await api.post('/auth/register', {
        username,
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: apiRole,
        personalInfo: {
          fullName: displayName,
          firstName: form.firstName,
          lastName: form.lastName,
          dob: form.dob,
          gender: form.gender,
          bloodGroup: form.bloodGroup,
          weight: form.weight,
          fatherName: form.fatherName,
          motherName: form.motherName,
          schoolName: form.schoolName,
          aadhaarNumber: form.aadhaarNumber || '',
          phone,
          photo: photoUrl || form.photoPreview || '',
        },
        contactInfo: {
          phone,
          email: form.email.trim().toLowerCase(),
          address: {
            street: fullAddress,
            city: form.villageCity || '',
            district: form.district || '',
            postOffice: form.postOffice || '',
            tehsil: form.tehsil || '',
            state: form.state || '',
            pincode: form.pincode || '',
          },
          city: form.villageCity,
          district: form.district,
          state: form.state,
          pincode: form.pincode,
        },
        guardianInfo: {
          fatherName: form.fatherName,
          motherName: form.motherName,
        },
        clubInfo: form.role === 'club' ? {
          clubName: form.clubName,
          contactPerson: form.clubContact,
          phone: form.clubPhone,
          category: form.clubCategory,
          genderCategory: form.gender,
          teamSize: form.teamSize,
          memberIdProofs: uploadedMemberProofs,
        } : undefined,
        documents: {
          photo: photoUrl || '',
          aadhaarFront: aadhaarFrontUrl || '',
          aadhaarBack: aadhaarBackUrl || '',
          birthCertificate: birthCertUrl || '',
          familyId: familyIdUrl || '',
        },
      })
      localStorage.removeItem('hknSarsaActiveUser')
      localStorage.removeItem('hknSarsaLatestRegistration')
      if (savedUser?.token) localStorage.setItem('token', savedUser.token)
      const { token: _newTok, ...cleanNewUser } = savedUser || {}
      if (cleanNewUser && cleanNewUser._id && typeof setUser === 'function') setUser(cleanNewUser)
      const registrationData = {
        memberId: savedUser?.memberId || makeMemberId(form.role),
        role: form.role,
        name: displayName,
        age: form.age,
        dob: form.dob,
        fatherName: form.fatherName,
        motherName: form.motherName,
        bloodGroup: form.bloodGroup,
        weight: form.weight,
        gender: form.gender,
        phone,
        villageCity: form.villageCity,
        schoolName: form.schoolName,
        address: fullAddress,
        eventName: form.role === 'player' && form.purpose === 'event' ? selectedEvent.label : form.role === 'player' ? 'HKN Sarsa Regular Admission' : form.role === 'coach' ? 'HKN Sarsa Coach Registration' : 'HKN Sarsa Club / Team Registration',
        photo: photoUrl || form.photoPreview || '',
        submittedAt: new Date().toISOString(),
      }
      if (['visitor', 'open_event_player'].includes(form.role) || form.role === 'owner') { registerLocalUser({ email: form.email, password: form.password, registrationData }) }
      try { sessionStorage.removeItem('hknRegDraft'); sessionStorage.removeItem('hknRegStep'); sessionStorage.removeItem('hknRegOtpEmail') } catch {}
      setRegistration(registrationData)
      setFormError('')
      const msg = form.role === 'open_event_player' ? `Welcome ${displayName}! Your profile has been sent for verification. We will notify you via email once your registration request is confirmed or rejected.` : form.role === 'visitor' ? `Registration successful! Welcome ${displayName}.` : form.role === 'coach' ? `Welcome ${displayName}! Your Coach account is ready. Opening Coach Dashboard.` : form.role === 'owner' ? `Welcome ${displayName}! Your Owner account is ready. Opening Verification Requests.` : `${form.role === 'player' && form.purpose === 'event' ? 'Event registration' : 'Registration'} successful for ${displayName}! Member ID: ${registrationData.memberId}. Your registration has been submitted for verification! Once the Coach or Owner approves it, you can log in and maintain your profile.`
      setConfirmation(msg)
      if (['visitor', 'open_event_player'].includes(form.role) || form.role === 'owner') {
        window.alert(msg)
      }
      if (form.role === 'open_event_player') {
        navigate('/events', { replace: true })
      } else if (form.role === 'visitor') {
        navigate('/', { replace: true })
      } else if (form.role === 'coach' || form.role === 'owner') {
        navigate('/verifications', { replace: true })
      } else {
        navigate('/profile', { replace: true })
      }
    } catch (err) {
      console.error('Registration error:', err)
      const serverMsg = err?.response?.data?.message || err?.message || 'Could not save registration. Please try again.'
      setFormError(serverMsg)
    } finally {
      setIsSubmitting(false)
    }
  }
  const handleLogout = async () => { await logout(); setMenuOpen(false); navigate('/') }
  const registerViaWhatsApp = () => { const message = ['Hello HKN Sarsa, I want to register.', `Role: ${form.role}`, `Name: ${displayName || 'Not provided'}`, `Age: ${form.age || 'Not provided'}`, `Gender: ${form.gender || 'Not provided'}`, `Village / City: ${form.villageCity || 'Not provided'}`, `Phone: ${form.phone || form.clubPhone || 'Not provided'}`, `Event: ${form.role === 'player' && form.purpose === 'event' ? selectedEvent?.label : 'Regular admission'}`, 'I will attach Aadhaar proof in WhatsApp for manual verification.'].join('\n'); window.open(`https://wa.me/919896450005?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer') }

  return <div className="hkn-home hkn-register-page"><HknSarsaHeader />
    <main>
      <section className="hkn-register__content hkn-register__content--steps" id="registration-form"><div className="hkn-register__intro"><p className="hkn-home__eyebrow hkn-home__eyebrow--dark"><span /> Player &amp; event registration</p><h2>Your next<br /><em>step starts here.</em></h2><p>Complete the form in five short steps. Players can apply for regular admission or choose only an open ongoing/upcoming event. Passed events and closed selections are not available.</p><p className="hkn-register__verification-note">Aadhaar proof is used for manual age and identity verification. HKN Sarsa is a non-residential, day-boarding academy and does not provide hostel facilities.</p><ul><li><RiCheckLine /> 100% free HKN Sarsa coaching</li><li><RiCheckLine /> Haryana residents aged 8–19 for official Khel Nursery benefits</li><li><RiCheckLine /> ID card review and download after registration</li></ul></div><div className="hkn-register__wizard"><div className="hkn-register__form"><div className="hkn-register__form-heading"><div><span>Registration details</span><h3>{(['visitor', 'open_event_player'].includes(form.role) || form.role === 'owner') ? (['visitor', 'open_event_player'].includes(form.role) ? (form.role === 'open_event_player' ? 'Open Event Player Setup' : 'Visitor Setup') : 'Owner Setup') : form.role === 'club' ? `Step ${step === 5 ? 4 : step} of 4` : `Step ${step} of 5`}</h3></div><small>* Required</small></div>{!(['visitor', 'open_event_player'].includes(form.role) || form.role === "owner") && <div className="hkn-register__stepbar" aria-label="Registration steps">{(form.role === 'club' ? ['Account', 'Team details', 'Address', 'Review'] : ['Account', form.role === 'coach' ? 'Coach details' : 'Player details', 'Address', 'Proof', 'Review']).map((label, index) => { const target = form.role === 'club' && index === 3 ? 5 : index + 1; return <button key={label} type="button" className={step === target ? 'is-current' : step > target ? 'is-complete' : ''} onClick={() => target < step && goToStep(target)}><span>{step > target ? <RiCheckLine /> : index + 1}</span><small>{label}</small></button> })}</div>}<form onSubmit={submit} onKeyDown={handleFormKeyDown}>
          {step === 1 && <div className="hkn-register__step"><p className="hkn-register__step-intro">Start with account information and choose the role that matches your purpose.</p><div style={{ marginBottom: "14px" }}><label>Role *<select required name="role" value={form.role} onChange={updateForm}><option value="player">Player</option><option value="coach">Coach</option><option value="open_event_player">Open Event Player</option>{!isLoggedInVisitor && <option value="visitor">Visitor (View &amp; Interact)</option>}<option value="club">Club / Team</option></select></label></div>{form.role === 'club' ? (<div className="hkn-register__field-grid"><label>Club / Team Name *<input required name="clubName" value={form.clubName} onChange={updateForm} placeholder="Official club or team name" /></label><label>Contact Person *<input required name="clubContact" value={form.clubContact} onChange={updateForm} placeholder="Manager / captain name" /></label></div>) : (<div className="hkn-register__field-grid"><label>First Name *<input required name="firstName" value={form.firstName} onChange={updateForm} /></label><label>Last Name *<input required name="lastName" value={form.lastName} onChange={updateForm} /></label></div>)}<div className="hkn-register__field-grid" style={{ alignItems: "start" }}><label>Email *<input required type="email" name="email" value={form.email} onChange={updateForm} /><div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>{otpVerified ? <span style={{ padding: '4px 10px', borderRadius: 999, background: '#dcfce7', color: '#166534', fontSize: 12, fontWeight: 700 }}>Email Verified</span> : <><button type="button" onClick={handleSendRegOtp} disabled={otpBusy || otpCooldown > 0} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#0b223d', color: '#f7d229', fontSize: 12, fontWeight: 700, cursor: otpBusy || otpCooldown > 0 ? 'not-allowed' : 'pointer', opacity: otpBusy || otpCooldown > 0 ? 0.65 : 1 }}>{otpBusy ? 'Please wait...' : otpCooldown > 0 ? `Resend (${otpCooldown}s)` : otpSent ? 'Resend OTP' : 'Send OTP'}</button>{otpSent && <><input type="text" inputMode="numeric" maxLength={6} placeholder="6-digit OTP" value={otpInput} onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))} style={{ width: 112, padding: '6px 8px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13 }} /><button type="button" onClick={handleVerifyRegOtp} disabled={otpBusy || otpInput.length !== 6} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: '#16a34a', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Verify</button></>}</>}</div>{otpMsg && <small style={{ color: '#15803d', fontWeight: 600 }}>{otpMsg}</small>}{otpErr && <small style={{ color: '#b91c1c', fontWeight: 600 }}>{otpErr}</small>}<small className="hkn-register__file-help">Coach role is restricted to authorized accounts.</small></label>{form.role === 'club' ? (<label>Club Phone / WhatsApp *<input required type="tel" inputMode="numeric" maxLength="10" name="clubPhone" value={form.clubPhone} onChange={updateForm} placeholder="10-digit club number" /></label>) : (<label>Phone / WhatsApp {form.role !== 'owner' && '*'}<input required={form.role !== 'owner'} type="tel" inputMode="numeric" maxLength="10" name="phone" value={form.phone} onChange={updateForm} placeholder="10-digit mobile number" /></label>)}</div><div className="hkn-register__field-grid"><label>Password *<div style={{ position: 'relative' }}><input required type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={updateForm} style={{ paddingRight: '40px', width: '100%' }} /><button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#475569', display: 'flex', alignItems: 'center' }}>{showPassword ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}</button></div></label><label>Match Password *<div style={{ position: 'relative' }}><input required type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword" value={form.confirmPassword} onChange={updateForm} style={{ paddingRight: '40px', width: '100%' }} /><button type="button" onClick={() => setShowConfirmPassword((v) => !v)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#475569', display: 'flex', alignItems: 'center' }}>{showConfirmPassword ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}</button></div></label></div>{form.role === 'open_event_player' && <div style={{ marginTop: 12, padding: 14, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}><div style={{ fontSize: 12, fontWeight: 800, color: '#0b223d', marginBottom: 8 }}>Open Event Player Details (same as quick event registration)</div><div className="hkn-register__field-grid"><label>Date of Birth *<input required type="date" name="dob" value={form.dob} onChange={updateForm} /></label><label>Gender *<select required name="gender" value={form.gender} onChange={updateForm}><option value="Male">Male</option><option value="Female">Female</option></select></label></div><div className="hkn-register__field-grid"><label>Aadhaar Card — Front *<input required className="hkn-register__file" type="file" name="aadhaarFront" accept="image/*,.pdf" onChange={updateFile} /></label><label>Aadhaar Card — Back *<input required className="hkn-register__file" type="file" name="aadhaarBack" accept="image/*,.pdf" onChange={updateFile} /></label></div></div>}{form.role === 'owner' && <div className="hkn-register__owner-gate"><strong>Owner-only access</strong><p>This role is restricted to authorized HKN Sarsa accounts only.</p></div>}</div>}
          {step === 2 && <div className="hkn-register__step"><p className="hkn-register__step-intro">Add the player and family details used for age, identity, and trial verification.</p>{form.role === 'player' && <><div className="hkn-register__field-grid"><label>Father&apos;s Name *<input required name="fatherName" value={form.fatherName} onChange={updateForm} /></label><label>Mother&apos;s Name *<input required name="motherName" value={form.motherName} onChange={updateForm} /></label></div><div className="hkn-register__field-grid"><label>Date of Birth *<input required type="date" name="dob" value={form.dob} onChange={updateForm} /></label><label>Age (8–19 years) *<input required type="number" min="8" max="19" name="age" value={form.age} onChange={updateForm} /></label><label>Blood Group *<select required name="bloodGroup" value={form.bloodGroup} onChange={updateForm}><option value="">Select Blood Group</option>{BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}</select></label><label>Weight (kg) *<input required type="number" min="1" name="weight" value={form.weight} onChange={updateForm} /></label><label>Gender *<select required name="gender" value={form.gender} onChange={updateForm}><option>Male</option><option>Female</option></select></label></div></>}{form.role === 'coach' && <><div className="hkn-register__role-card"><RiShieldCheckLine /><span><strong>Coach Details</strong><small>Fill in your personal details for your Coach ID card and verification.</small></span></div><div className="hkn-register__field-grid"><label>Father&apos;s Name *<input required name="fatherName" value={form.fatherName} onChange={updateForm} /></label><label>Mother&apos;s Name *<input required name="motherName" value={form.motherName} onChange={updateForm} /></label></div><div className="hkn-register__field-grid"><label>Date of Birth *<input required type="date" name="dob" value={form.dob} onChange={updateForm} /></label><label>Blood Group *<select required name="bloodGroup" value={form.bloodGroup} onChange={updateForm}><option value="">Select Blood Group</option>{BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}</select></label><label>Gender *<select required name="gender" value={form.gender} onChange={updateForm}><option>Male</option><option>Female</option></select></label></div></>}{form.role === 'club' && <><div className="hkn-register__role-card"><RiShieldCheckLine /><span><strong>Club / Team Details</strong><small>Tell us about your team category and squad size.</small></span></div><div className="hkn-register__field-grid"><label>Age Category *<select required name="clubCategory" value={form.clubCategory} onChange={updateForm}><option value="Under-14">Under-14</option><option value="Under-17">Under-17</option><option value="Under-19">Under-19</option><option value="Senior / Open">Senior / Open</option><option value="Mixed">Mixed</option></select></label><label>Gender Category *<select required name="gender" value={form.gender} onChange={updateForm}><option value="Male">Boys / Men</option><option value="Female">Girls / Women</option><option value="Mixed">Mixed</option></select></label></div><label>Approx. Team Size (1–30) *<input required type="number" min="1" max="30" name="teamSize" value={form.teamSize} onChange={updateForm} placeholder="Number of players" /></label>{Number(form.teamSize) > 0 && Number(form.teamSize) <= 30 && (<div style={{ marginTop: "14px", padding: "12px", borderRadius: "12px", background: "#f8fafc", border: "1px solid #e2e8f0" }}><div style={{ fontSize: "12px", fontWeight: 700, color: "#0b223d", marginBottom: "8px" }}>Team Members ID Proofs ({Number(form.teamSize)} required)</div>{Array.from({ length: Number(form.teamSize) }, (_, i) => (<div key={i} className="hkn-register__field-grid" style={{ marginBottom: "8px" }}><label>Player {i + 1} Name *<input required type="text" placeholder={`Player ${i + 1} name`} value={form.memberIdProofs?.[i]?.name || ""} onChange={(e) => updateMemberProof(i, "name", e.target.value)} /></label><label>Player {i + 1} ID Proof *<input required className="hkn-register__file" type="file" accept="image/*,.pdf" onChange={(e) => updateMemberProof(i, "file", e.target.files?.[0] || null)} /></label></div>))}</div>)}</>}{form.role === 'owner' && <div className="hkn-register__owner-gate"><strong>Owner access</strong><p>Continue to provide the approved owner profile address.</p></div>}</div>}
          {step === 3 && <div className="hkn-register__step"><p className="hkn-register__step-intro">Add the address used for HKN Sarsa communication and verification.</p>{form.role === 'club' && <div className="hkn-register__role-card"><RiShieldCheckLine /><span><strong>Address of Club / Team</strong><small>Enter the village, city, and area where your club or team is based.</small></span></div>}<label>{form.role === 'club' ? 'Club Village / City *' : 'Village / City *'}<input required name="villageCity" value={form.villageCity} onChange={updateForm} /></label><div className="hkn-register__field-grid"><label>P.O. (Post Office) *<input required name="postOffice" value={form.postOffice} onChange={updateForm} placeholder="Post office name" /></label><label>Teh. (Tehsil) *<input required name="tehsil" value={form.tehsil} onChange={updateForm} placeholder="Tehsil name" /></label></div><div className="hkn-register__field-grid"><label>District *<input required name="district" value={form.district} onChange={updateForm} /></label><label>State *<input required name="state" value={form.state} onChange={updateForm} /></label><label>PIN Code *<input required inputMode="numeric" maxLength="6" name="pincode" value={form.pincode} onChange={updateForm} placeholder="6-digit PIN code" /></label>{form.role !== 'club' && <label>School Name<input name="schoolName" value={form.schoolName} onChange={updateForm} /></label>}</div>{form.role === 'player' && <label>Experience Level *<select required name="experience" value={form.experience} onChange={updateForm}><option>Beginner</option><option>School Level</option><option>District or State Level</option></select></label>}{form.role === 'coach' && <label>Coach Role *<input required name="coachRole" value={form.coachRole} onChange={updateForm} placeholder="Example: Handball coach" /></label>}</div>}
          {step === 4 && <div className="hkn-register__step"><p className="hkn-register__step-intro">Upload clear documents. Files stay in this browser flow and are not stored with the password.</p>{form.role === 'player' && <><div className="hkn-register__security-note"><RiFileTextLine /><span><strong>Player verification</strong><small>Aadhaar is used to verify age and existence. Birth Certificate and Family ID (PPP) should be ready for trial verification.</small></span></div><label>Aadhaar Card Number *<input required type="text" inputMode="numeric" maxLength="12" name="aadhaarNumber" value={form.aadhaarNumber} onChange={updateForm} placeholder="Enter 12-digit Aadhaar number" /></label><label>Aadhaar Card — Front *<input required className="hkn-register__file" type="file" name="aadhaarFront" accept="image/*,.pdf" onChange={updateFile} /></label><label>Aadhaar Card — Back<input className="hkn-register__file" type="file" name="aadhaarBack" accept="image/*,.pdf" onChange={updateFile} /></label><label>Birth Certificate<input className="hkn-register__file" type="file" name="birthCertificate" accept="image/*,.pdf" onChange={updateFile} /></label><label>Family ID / PPP<input className="hkn-register__file" type="file" name="familyId" accept="image/*,.pdf" onChange={updateFile} /></label><label>Recent Player Photo *<input required className="hkn-register__file" type="file" name="photo" accept="image/*" onChange={updateFile} /></label>{form.photoPreview && <img className="hkn-register__photo-preview" src={form.photoPreview} alt="Player preview" />}<label className="hkn-register__document"><input required type="checkbox" name="documentsReady" checked={form.documentsReady} onChange={updateForm} /><span>I have Aadhaar Card, Birth Certificate, and Family ID (PPP) ready for trial verification.</span></label></>}{form.role === 'coach' && <><label>Aadhaar Card Number *<input required type="text" inputMode="numeric" maxLength="12" name="aadhaarNumber" value={form.aadhaarNumber} onChange={updateForm} placeholder="Enter 12-digit Aadhaar number" /></label><label>Aadhaar Card — Front *<input required className="hkn-register__file" type="file" name="aadhaarFront" accept="image/*,.pdf" onChange={updateFile} /></label><label>Coach Photo *<input required className="hkn-register__file" type="file" name="photo" accept="image/*" onChange={updateFile} /></label>{form.photoPreview && <img className="hkn-register__photo-preview" src={form.photoPreview} alt="Coach preview" />}<label className="hkn-register__document"><input required type="checkbox" name="documentsReady" checked={form.documentsReady} onChange={updateForm} /><span>I confirm the above coach documents are ready for verification.</span></label></>}{form.role === 'club' && <><div className="hkn-register__security-note"><RiShieldCheckLine /><span><strong>Club / team documents</strong><small>Add a team document if available. HKN Sarsa will confirm participation details separately.</small></span></div><label>Club / Team Document<input className="hkn-register__file" type="file" name="clubDocument" accept="image/*,.pdf" onChange={updateFile} /></label></>}{form.role === 'owner' && <div className="hkn-register__security-note"><RiLock2Line /><span><strong>Owner verification</strong><small>Owner access is limited to the two approved emails and is intended for event and achievement updates.</small></span></div>}</div>}
          {step === 5 && <div className="hkn-register__step"><p className="hkn-register__step-intro">Please carefully review all your information shown below before submitting your registration.</p><div className="hkn-register__review-grid"><div><span>Name</span><strong>{displayName || 'Not provided'}</strong></div><div><span>Role</span><strong>{form.role === 'player' ? 'Player' : form.role === 'coach' ? 'Coach' : form.role === 'club' ? 'Club / Team' : 'Owner'}</strong></div><div><span>Email</span><strong>{form.email || 'Not provided'}</strong></div><div><span>Location</span><strong>{[form.villageCity, form.postOffice ? `P.O. ${form.postOffice}` : '', form.tehsil ? `Teh. ${form.tehsil}` : '', form.district, form.state].filter(Boolean).join(', ') || 'Not provided'}</strong></div><div><span>{form.role === 'club' ? 'Team Category' : 'Purpose / Event'}</span><strong>{form.role === 'player' ? (form.purpose === 'event' ? selectedEvent?.label : 'Regular nursery player') : form.role === 'club' ? `${form.clubCategory || 'Team'} (${form.teamSize || '?'} players)` : 'Profile registration'}</strong></div><div><span>Contact</span><strong>{form.phone || form.clubPhone || 'Not provided'}</strong></div></div>{form.role !== 'owner' && <label className="hkn-register__document" style={{ marginTop: '16px' }}><input required type="checkbox" name="detailsConfirmed" checked={form.detailsConfirmed} onChange={updateForm} /><span>I have checked all my details above and confirm they are correct.</span></label>}{form.role === 'owner' && <div className="hkn-register__owner-gate"><strong>Owner access ready</strong><p>Submit to unlock the event and achievement management workspace.</p></div>}</div>}
          {isSubmitting && <p className="hkn-register__confirmation" role="status">Submitting your registration &amp; uploading documents… Please wait a moment.</p>}{formError && <p className="hkn-register__error" role="alert">{formError}</p>}{!isSubmitting && !formError && confirmation && <p className="hkn-register__confirmation" role="status">{confirmation}</p>}<div className="hkn-register__actions">{step > 1 && <button type="button" className="hkn-register__back" onClick={() => goToStep(form.role === 'club' && step === 5 ? 3 : step - 1)}><RiArrowLeftLine /> Back</button>}{step < 5 && ((['visitor', 'open_event_player'].includes(form.role) || form.role === 'owner') ? <button type="submit" disabled={isSubmitting} className="hkn-home__button hkn-home__button--bright">{isSubmitting ? 'Registering...' : (form.role === 'owner' ? 'Register as Owner' : (form.role === 'open_event_player' ? 'Register as Open Event Player' : 'Register as Visitor'))} <RiArrowRightUpLine /></button> : <button type="button" className="hkn-home__button hkn-home__button--bright" onClick={next}>Continue <RiArrowRightUpLine /></button>)}{step === 5 && <><button type="submit" disabled={isSubmitting} className="hkn-home__button hkn-home__button--bright">{isSubmitting ? 'Submitting...' : form.role === 'owner' ? 'Verify owner access' : form.role === 'coach' ? 'Register as Coach' : form.role === 'player' && form.purpose === 'event' ? 'Register for selected event' : 'Submit Registration for Verification'} <RiArrowRightUpLine /></button></>}</div></form><p style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid #e2e8f0', textAlign: 'center', fontSize: 13, fontWeight: 600, color: '#475569' }}>Already have an account?{' '}<Link to="/login" style={{ color: '#0b223d', fontWeight: 800, textDecoration: 'underline' }}>Sign in here</Link></p></div></div>{ownerUnlocked && <OwnerWorkspace />}</section></main>
    <HknSarsaFooter /></div>
}

export default RegisterWizard
