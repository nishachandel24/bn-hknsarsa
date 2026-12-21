import { useEffect, useState } from 'react'
import {
  RiAddLine,
  RiCloseLine,
  RiDeleteBinLine,
  RiEditLine,
  RiExternalLinkLine,
  RiTrophyLine,
  RiUpload2Line,
} from 'react-icons/ri'
import api from '../../api/apiConfig'

const EMPTY_FORM = {
  title: '',
  eventName: '',
  position: '',
  level: 'District',
  date: '',
  venue: '',
  role: 'Player',
  description: '',
  proofUrl: '',
  proofName: '',
  proofType: '',
}

const LEVELS = ['School', 'Block', 'District', 'State', 'National', 'International', 'Academy']
const POSITIONS = ['Gold / 1st Place', 'Silver / 2nd Place', 'Bronze / 3rd Place', 'Best Player', 'Participant', 'Selected / Qualified']

export default function PlayerAchievementsManager({ user }) {
  const [items, setItems] = useState(Array.isArray(user?.achievements) ? user.achievements : [])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editIndex, setEditIndex] = useState(-1)
  const [form, setForm] = useState(EMPTY_FORM)
  const [proofFile, setProofFile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    api.get('/auth/me')
      .then(({ data }) => {
        if (active && Array.isArray(data?.achievements)) {
          setItems(data.achievements)
        }
      })
      .catch(() => {
        if (active && Array.isArray(user?.achievements)) {
          setItems(user.achievements)
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user?._id])

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setProofFile(null)
    setEditIndex(-1)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const openEdit = (idx) => {
    const item = items[idx]
    if (!item) return
    setForm({
      title: item.title || '',
      eventName: item.eventName || '',
      position: item.position || '',
      level: item.level || 'District',
      date: item.date || '',
      venue: item.venue || '',
      role: item.role || 'Player',
      description: item.description || '',
      proofUrl: item.proofUrl || '',
      proofName: item.proofName || '',
      proofType: item.proofType || '',
    })
    setProofFile(null)
    setEditIndex(idx)
    setError('')
    setSuccess('')
    setShowForm(true)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditIndex(-1)
    setForm(EMPTY_FORM)
    setProofFile(null)
    setError('')
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('Proof file must be under 5 MB.')
      return
    }
    setError('')
    setProofFile(file)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Please enter an achievement title.')
      return
    }
    if (!form.date.trim()) {
      setError('Please select or enter the achievement date.')
      return
    }
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      let proofUrl = form.proofUrl
      let proofName = form.proofName
      let proofType = form.proofType

      if (proofFile) {
        const fd = new FormData()
        fd.append('file', proofFile)
        const { data: uploaded } = await api.post('/upload', fd)
        proofUrl = uploaded?.secure_url || proofUrl
        proofName = proofFile.name
        proofType = proofFile.type || ''
      }

      const entry = {
        title: form.title.trim(),
        eventName: form.eventName.trim(),
        position: form.position.trim(),
        level: form.level,
        date: form.date,
        venue: form.venue.trim(),
        role: form.role.trim() || 'Player',
        description: form.description.trim(),
        proofUrl,
        proofName,
        proofType,
        stamp: 'HKN SARSA',
      }

      const nextList = editIndex >= 0
        ? items.map((it, i) => (i === editIndex ? entry : it))
        : [entry, ...items]

      const { data: updatedUser } = await api.put('/auth/profile', { achievements: nextList })
      setItems(Array.isArray(updatedUser?.achievements) ? updatedUser.achievements : nextList)
      setSuccess(editIndex >= 0 ? 'Achievement updated in MongoDB!' : 'Achievement saved to MongoDB!')
      closeForm()
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Could not save achievement.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (idx) => {
    if (!window.confirm('Delete this achievement? This will remove it from MongoDB.')) return
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const nextList = items.filter((_, i) => i !== idx)
      const { data: updatedUser } = await api.put('/auth/profile', { achievements: nextList })
      setItems(Array.isArray(updatedUser?.achievements) ? updatedUser.achievements : nextList)
      setSuccess('Achievement removed.')
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Could not delete achievement.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Your Hall of Fame.</h3>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            Achievements synced live to MongoDB &amp; Cloudinary
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#0b1f3a] px-5 py-3 text-xs font-black uppercase tracking-wider text-white shadow-md hover:bg-[#13325b] transition"
        >
          <RiAddLine size={16} /> Add Achievement
        </button>
      </div>

      {success && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {success}
        </div>
      )}
      {error && !showForm && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSave} className="rounded-3xl border border-slate-200 bg-slate-50 p-6 space-y-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-black text-slate-900">
              {editIndex >= 0 ? 'Edit Achievement' : 'Add New Achievement'}
            </h4>
            <button type="button" onClick={closeForm} className="rounded-full p-2 text-slate-500 hover:bg-slate-200">
              <RiCloseLine size={18} />
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block text-xs font-bold text-slate-700">
              Title *
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. District Handball Gold Medalist"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-600"
              />
            </label>
            <label className="block text-xs font-bold text-slate-700">
              Tournament / Event Name
              <input
                type="text"
                value={form.eventName}
                onChange={(e) => setForm({ ...form, eventName: e.target.value })}
                placeholder="e.g. Haryana State Sub-Junior Championship"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-600"
              />
            </label>
            <label className="block text-xs font-bold text-slate-700">
              Position / Award
              <select
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-600"
              >
                <option value="">Select position</option>
                {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="block text-xs font-bold text-slate-700">
              Level
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-600"
              >
                {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </label>
            <label className="block text-xs font-bold text-slate-700">
              Date *
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-600"
              />
            </label>
            <label className="block text-xs font-bold text-slate-700">
              Venue / City
              <input
                type="text"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="e.g. Kurukshetra, Haryana"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-600"
              />
            </label>
          </div>

          <label className="block text-xs font-bold text-slate-700">
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Briefly describe your performance or team result..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-600"
            />
          </label>

          <label className="block text-xs font-bold text-slate-700">
            Certificate / Proof (optional, image or PDF, max 5 MB)
            <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3">
              <RiUpload2Line size={18} className="text-slate-500" />
              <input type="file" accept="image/*,.pdf" onChange={handleFileChange} className="text-xs text-slate-700" />
            </div>
            {proofFile && <p className="mt-1 text-xs text-emerald-700 font-semibold">Ready to upload: {proofFile.name}</p>}
            {!proofFile && form.proofUrl && (
              <a href={form.proofUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-blue-700 font-semibold underline">
                Current proof attached <RiExternalLinkLine />
              </a>
            )}
          </label>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0b1f3a] px-6 py-2.5 text-xs font-black uppercase tracking-wider text-white hover:bg-[#13325b] disabled:opacity-60"
            >
              {saving ? 'Saving to Cloud...' : editIndex >= 0 ? 'Update Achievement' : 'Save Achievement'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm font-semibold text-slate-400">Loading achievements from MongoDB...</div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-sm border border-slate-100">
            <RiTrophyLine size={40} className="text-slate-300" />
          </div>
          <h4 className="text-lg font-bold text-slate-500 mb-2">No Achievements Yet</h4>
          <p className="text-slate-400 text-sm font-medium max-w-xs mx-auto mb-5">
            Click &ldquo;Add Achievement&rdquo; above to showcase your medals, certificates, and tournament highlights.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {items.map((a, idx) => (
            <div
              key={`${a.title}-${a.date}-${idx}`}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col gap-3"
              style={{ borderLeft: '6px solid #0b1f3a' }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-[10px] font-black uppercase tracking-wider mb-2">
                    {a.level || 'Achievement'}{a.position ? ` · ${a.position}` : ''}
                  </span>
                  <h4 className="text-xl font-black text-slate-900">{a.title}</h4>
                  {a.eventName && <p className="text-sm font-semibold text-slate-600">{a.eventName}</p>}
                  <p className="text-xs font-medium text-slate-400 mt-1">
                    {[a.date, a.venue].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(idx)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <RiEditLine size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(idx)}
                    disabled={saving}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <RiDeleteBinLine size={14} /> Delete
                  </button>
                </div>
              </div>
              {a.description && <p className="text-sm text-slate-600 leading-relaxed">{a.description}</p>}
              {a.proofUrl && (
                <div>
                  <a
                    href={a.proofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
                  >
                    View Proof Certificate <RiExternalLinkLine size={14} />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
