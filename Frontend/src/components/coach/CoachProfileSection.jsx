import { useEffect, useState } from 'react'
import {
  RiAwardLine,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiDownload2Line,
  RiEditLine,
  RiMailLine,
  RiMapPinLine,
  RiPhoneLine,
  RiShieldCheckLine,
  RiUserLine,
} from 'react-icons/ri'
import api from '../../api/apiConfig'
import logo from '../../assets/HKNSarsa/brand/logo.png'
import HknSarsaIDCard from '../../components/IDCard/HknSarsaIDCard';

export default function CoachProfileSection({ user }) {
  const [subTab, setSubTab] = useState('details')
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const addr = user?.contactInfo?.address || {}
  const buildForm = (u) => ({
    personalInfo: {
      firstName: u?.personalInfo?.firstName || '',
      lastName: u?.personalInfo?.lastName || '',
      gender: u?.personalInfo?.gender || '',
      dob: u?.personalInfo?.dob ? String(u.personalInfo.dob).split('T')[0] : (u?.personalInfo?.birthDate ? String(u.personalInfo.birthDate).split('T')[0] : ''),
      bloodGroup: u?.personalInfo?.bloodGroup || '',
    },
    contactInfo: {
      email: u?.contactInfo?.email || u?.email || '',
      phone: u?.contactInfo?.phone || u?.phone || '',
      address: {
        city: u?.contactInfo?.address?.city || '',
        postOffice: u?.contactInfo?.address?.postOffice || '',
        tehsil: u?.contactInfo?.address?.tehsil || '',
        district: u?.contactInfo?.address?.district || '',
        state: u?.contactInfo?.address?.state || '',
        pincode:
          u?.contactInfo?.address?.pincode ||
          u?.contactInfo?.address?.pinCode ||
          '',
      },
    },
  })

  const [form, setForm] = useState(() => buildForm(user))
  const [achievements, setAchievements] = useState(() =>
    Array.isArray(user?.achievements) ? user.achievements : []
  )
  const [achForm, setAchForm] = useState({ title: '', year: '', description: '' })
  const [achBusy, setAchBusy] = useState(false)

  useEffect(() => {
    setForm(buildForm(user))
    setAchievements(Array.isArray(user?.achievements) ? user.achievements : [])
  }, [user])

  const coachName =
    [form.personalInfo.firstName, form.personalInfo.lastName]
      .filter(Boolean)
      .join(' ') ||
    user?.name ||
    'Coach'
  const role = String(user?.role || 'coach').toLowerCase()
  const memberId =
    user?.registration?.memberId ||
    user?.memberId ||
    `HKN-${String(user?._id || 'COACH').slice(-6).toUpperCase()}`

  const idCardRegistration = {
    ...(user?.registration || {}),
    memberId,
    role,
    name: coachName,
    dob: form.personalInfo.dob || user?.registration?.dob || '',
    age: user?.registration?.age || user?.personalInfo?.age || '',
    fatherName: user?.registration?.fatherName || user?.guardianInfo?.fatherName || '',
    bloodGroup: form.personalInfo.bloodGroup || user?.registration?.bloodGroup || '',
    gender: form.personalInfo.gender || user?.registration?.gender || '',
    phone: form.contactInfo.phone || '',
    address: [
      form.contactInfo.address.city,
      form.contactInfo.address.postOffice,
      form.contactInfo.address.tehsil,
      form.contactInfo.address.district,
      form.contactInfo.address.state,
      form.contactInfo.address.pincode,
    ]
      .filter(Boolean)
      .join(', '),
    photo: user?.photoUrl || user?.personalInfo?.photo || user?.registration?.photo || '',
  }

  const updateAddr = (key, val) =>
    setForm((prev) => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        address: { ...prev.contactInfo.address, [key]: val },
      },
    }))

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMsg('')
    setErr('')
    try {
      await api.put('/auth/profile', {
        personalInfo: form.personalInfo,
        contactInfo: {
          ...form.contactInfo,
          address: {
            ...form.contactInfo.address,
            pinCode: form.contactInfo.address.pincode,
          },
        },
      })
      setMsg('Profile updated successfully!')
      setIsEditing(false)
    } catch (error) {
      setErr(error?.response?.data?.message || 'Could not update profile')
    } finally {
      setSaving(false)
    }
  }

  const saveAchievements = async (nextList, okText) => {
    setAchBusy(true)
    setMsg('')
    setErr('')
    try {
      await api.put('/auth/profile', { achievements: nextList })
      setAchievements(nextList)
      setMsg(okText)
    } catch (error) {
      setErr(error?.response?.data?.message || 'Could not update achievements')
    } finally {
      setAchBusy(false)
    }
  }

  const handleAddAch = async (e) => {
    e.preventDefault()
    if (!achForm.title.trim()) return
    const next = [
      ...achievements,
      {
        title: achForm.title.trim(),
        year: achForm.year.trim(),
        description: achForm.description.trim(),
      },
    ]
    await saveAchievements(next, 'Achievement added!')
    setAchForm({ title: '', year: '', description: '' })
  }

  const handleDeleteAch = async (idx) => {
    const next = achievements.filter((_, i) => i !== idx)
    await saveAchievements(next, 'Achievement removed.')
  }

  const tabs = [
    { id: 'details', label: 'Details', icon: RiUserLine },
    { id: 'id-card', label: 'ID Card', icon: RiDownload2Line },
    { id: 'achievements', label: 'Achievements', icon: RiAwardLine },
  ]

  const inputCls = (editable) =>
    `w-full rounded-xl border px-3 py-2 text-sm transition ${
      editable
        ? 'border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#10375c]/25'
        : 'border-slate-100 bg-slate-50 text-slate-700'
    }`

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-br from-[#0b223d] to-[#10375c] p-5 sm:p-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#f7d229] text-[#0b223d] flex items-center justify-center text-2xl font-black shrink-0 overflow-hidden ring-4 ring-white/15">
                {idCardRegistration.photo ? (
                  <img
                    src={idCardRegistration.photo}
                    alt={coachName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  coachName.charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-black truncate">{coachName}</h2>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#f7d229] text-[#0b223d]">
                    {role}
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/15">
                    {memberId}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                    <RiShieldCheckLine /> Verified
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-0.5">
            {tabs.map((t) => {
              const Icon = t.icon
              const active = subTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSubTab(t.id)
                    setMsg('')
                    setErr('')
                  }}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition ${
                    active
                      ? 'bg-[#f7d229] text-[#0b223d]'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Icon className="text-sm" />
                  {t.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="p-4 sm:p-6">
          {err && (
            <div className="mb-4 text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {err}
            </div>
          )}
          {msg && (
            <div className="mb-4 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              {msg}
            </div>
          )}

          {subTab === 'details' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h3 className="text-base font-black text-[#0b223d]">Coach Details</h3>
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0b223d] text-[#f7d229] text-xs font-black"
                  >
                    <RiEditLine /> Edit Profile
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setForm(buildForm(user))
                        setIsEditing(false)
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                    >
                      <RiCloseLine /> Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-black disabled:opacity-60"
                    >
                      <RiCheckLine /> {saving ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                    First Name
                  </label>
                  <input
                    readOnly={!isEditing}
                    value={form.personalInfo.firstName}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        personalInfo: { ...form.personalInfo, firstName: e.target.value },
                      })
                    }
                    className={inputCls(isEditing)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                    Last Name
                  </label>
                  <input
                    readOnly={!isEditing}
                    value={form.personalInfo.lastName}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        personalInfo: { ...form.personalInfo, lastName: e.target.value },
                      })
                    }
                    className={inputCls(isEditing)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1 inline-flex items-center gap-1">
                    <RiMailLine /> Email
                  </label>
                  <input
                    readOnly
                    value={form.contactInfo.email}
                    className={inputCls(false)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1 inline-flex items-center gap-1">
                    <RiPhoneLine /> Phone
                  </label>
                  <input
                    readOnly={!isEditing}
                    value={form.contactInfo.phone}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        contactInfo: { ...form.contactInfo, phone: e.target.value },
                      })
                    }
                    className={inputCls(isEditing)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    readOnly={!isEditing}
                    value={form.personalInfo.dob}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        personalInfo: { ...form.personalInfo, dob: e.target.value },
                      })
                    }
                    className={inputCls(isEditing)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                    Gender
                  </label>
                  <select
                    disabled={!isEditing}
                    value={form.personalInfo.gender}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        personalInfo: { ...form.personalInfo, gender: e.target.value },
                      })
                    }
                    className={inputCls(isEditing)}
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                    Blood Group
                  </label>
                  <select
                    disabled={!isEditing}
                    value={form.personalInfo.bloodGroup}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        personalInfo: { ...form.personalInfo, bloodGroup: e.target.value },
                      })
                    }
                    className={inputCls(isEditing)}
                  >
                    <option value="">Select</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2.5 inline-flex items-center gap-1">
                  <RiMapPinLine /> Address
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    ['city', 'Village / City'],
                    ['postOffice', 'P.O. (Post Office)'],
                    ['tehsil', 'Teh. (Tehsil)'],
                    ['district', 'District'],
                    ['state', 'State'],
                    ['pincode', 'PIN Code'],
                  ].map(([k, label]) => (
                    <div key={k}>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                        {label}
                      </label>
                      <input
                        readOnly={!isEditing}
                        value={form.contactInfo.address[k]}
                        onChange={(e) => updateAddr(k, e.target.value)}
                        className={inputCls(isEditing)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </form>
          )}

          {subTab === 'id-card' && (
            <div className="hkn-profile-id-embed">
              <HknSarsaIDCard
                canDownload={true}
                registration={idCardRegistration}
                logo={logo}
              />
            </div>
          )}

          {subTab === 'achievements' && (
            <div className="space-y-4">
              <form
                onSubmit={handleAddAch}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3"
              >
                <h3 className="text-sm font-black text-[#0b223d]">
                  Add Coaching Achievement
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    required
                    placeholder="Title (e.g. State Best Coach)"
                    value={achForm.title}
                    onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
                    className="sm:col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    placeholder="Year (e.g. 2026)"
                    value={achForm.year}
                    onChange={(e) => setAchForm({ ...achForm, year: e.target.value })}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <input
                  placeholder="Short description / tournament level (optional)"
                  value={achForm.description}
                  onChange={(e) => setAchForm({ ...achForm, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={achBusy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b223d] text-[#f7d229] px-4 py-2 text-xs font-black disabled:opacity-60"
                >
                  <RiAwardLine /> {achBusy ? 'Saving...' : 'Add Achievement'}
                </button>
              </form>

              {achievements.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  No achievements added yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {achievements.map((a, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="font-black text-[#0b223d] text-sm">
                          {a.title || a}
                          {a.year ? (
                            <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f7d229]/25 text-[#0b223d]">
                              {a.year}
                            </span>
                          ) : null}
                        </p>
                        {a.description && (
                          <p className="text-xs text-slate-500 mt-1">{a.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={achBusy}
                        onClick={() => handleDeleteAch(idx)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 shrink-0"
                        title="Remove"
                      >
                        <RiDeleteBinLine />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
