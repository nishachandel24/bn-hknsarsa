import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  RiCheckLine,
  RiCloseCircleLine,
  RiDeleteBinLine,
  RiExternalLinkLine,
  RiFileTextLine,
  RiShieldCheckLine,
  RiTimeLine,
  RiUserLine,
} from 'react-icons/ri'
import api from '../api/apiConfig'

const DOC_FLAGS = [
  'Aadhaar Front is wrong or unclear',
  'Aadhaar Back is missing or unclear',
  'Player Photo is unclear or invalid',
  'Birth Certificate mismatch',
  'Family ID / PPP missing or mismatch',
  'Personal / parent details are incorrect',
]

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Verified' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' },
]

const ROLE_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'player', label: 'Players' },
  { key: 'open_event_player', label: 'Open Players' },
  { key: 'club', label: 'Clubs' },
]

export default function VerificationRequestsPage() {
  const [tab, setTab] = useState('pending')
  const [roleFilter, setRoleFilter] = useState('all')
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [rejectOpenId, setRejectOpenId] = useState('')
  const [selectedFlags, setSelectedFlags] = useState([])
  const [rejectReason, setRejectReason] = useState('')
  const [busyId, setBusyId] = useState('')

  const loadList = async (status = tab, role = roleFilter) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get(`/verifications?status=${status}&role=${role}`)
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Only logged-in Coach or Owner accounts can view verification requests.')
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadList(tab, roleFilter)
  }, [tab, roleFilter])

  const handleApprove = async (userId, name) => {
    setBusyId(userId)
    setNotice('')
    setError('')
    try {
      await api.post(`/verifications/${userId}/approve`)
      setNotice(`${name} verified successfully! Their account is now active.`)
      await loadList(tab)
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not approve request.')
    } finally {
      setBusyId('')
    }
  }

  const toggleFlag = (flag) => {
    setSelectedFlags((prev) => prev.includes(flag) ? prev.filter((f) => f !== flag) : [...prev, flag])
  }

  const handleReject = async (userId, name) => {
    if (selectedFlags.length === 0 && !rejectReason.trim()) {
      setError('Please tick at least one incorrect document/detail or type a message.')
      return
    }
    setBusyId(userId)
    setNotice('')
    setError('')
    try {
      await api.post(`/verifications/${userId}/reject`, {
        flaggedDocuments: selectedFlags,
        reason: rejectReason.trim(),
      })
      setNotice(`Verification cancelled for ${name} with feedback saved.`)
      setRejectOpenId('')
      setSelectedFlags([])
      setRejectReason('')
      await loadList(tab)
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not cancel verification.')
    } finally {
      setBusyId('')
    }
  }

  const handleQuickReject = async (userId, name) => {
    const reason = window.prompt(`Enter rejection reason for ${name} (sent to user by email):`)
    if (reason === null) return
    if (!reason.trim()) { setError('Please enter a rejection reason.'); return }
    setBusyId(userId); setNotice(''); setError('')
    try { await api.post(`/verifications/${userId}/reject`, { reason: reason.trim() }); setNotice(`${name} marked rejected and notified by email.`); await loadList(tab) }
    catch (err) { setError(err.response?.data?.message || 'Failed to reject request') } finally { setBusyId('') }
  }
  const handleDelete = async (userId, name) => {
    if (!window.confirm(`Reject and remove ${name}'s registration request?`)) return
    setBusyId(userId)
    setNotice('')
    setError('')
    try {
      await api.delete(`/verifications/${userId}`)
      setNotice(`Deleted ${name}'s registration request.`)
      await loadList(tab)
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not delete request.')
    } finally {
      setBusyId('')
    }
  }

  return (
    <section style={{ minHeight: '75vh', background: '#f1f5f9', padding: '36px 16px 72px 16px' }}>
      <div style={{ maxWidth: '1040px', margin: '0 auto' }}>
        <div style={{ background: 'linear-gradient(135deg, #0b1f3a 0%, #15406b 100%)', color: '#fff', borderRadius: '24px', padding: '28px 30px', marginBottom: '22px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(245,196,81,0.18)', color: '#fde68a', padding: '4px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>
              <RiShieldCheckLine /> Coach &amp; Owner Workspace
            </div>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 900, margin: '0 0 6px 0' }}>Verification Requests</h1>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: '14px' }}>Review player details and Cloudinary documents before approving or flagging issues.</p>
          </div>
          <Link to="/players" style={{ background: '#fff', color: '#0b1f3a', padding: '10px 18px', borderRadius: '999px', fontWeight: 800, fontSize: '13px', textDecoration: 'none' }}>
            View Verified Players
          </Link>
        </div>

        <div style={{ marginBottom: '12px' }}><div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>Status</div><div style={{ display: 'flex', flexWrap: 'nowrap', overflowX: 'auto', gap: '6px', paddingBottom: '2px' }}>
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              style={{
                padding: '7px 13px',
                borderRadius: '999px',
                border: tab === t.key ? 'none' : '1px solid #cbd5e1',
                background: tab === t.key ? '#0b1f3a' : '#fff',
                color: tab === t.key ? '#fff' : '#334155',
                fontWeight: 800,
                fontSize: '12px',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                cursor: 'pointer',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        </div>

        <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '10px 12px', marginBottom: '18px' }}><div style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '6px' }}>Account Type</div><div style={{ display: 'flex', flexWrap: 'nowrap', overflowX: 'auto', gap: '6px' }} aria-label="Filter by account type">
          {ROLE_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setRoleFilter(filter.key)}
              aria-pressed={roleFilter === filter.key}
              style={{
                padding: '6px 12px',
                borderRadius: '999px',
                border: roleFilter === filter.key ? '1px solid #15406b' : '1px solid #e2e8f0',
                background: roleFilter === filter.key ? '#e0f2fe' : '#f8fafc',
                color: roleFilter === filter.key ? '#075985' : '#475569',
                fontWeight: 800,
                fontSize: '12px',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                cursor: 'pointer',
              }}
            >
              {filter.label}
            </button>
          ))}
        </div></div>

        {notice && (
          <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', padding: '12px 16px', borderRadius: '14px', fontSize: '13px', fontWeight: 700, marginBottom: '16px' }}>
            {notice}
          </div>
        )}
        {error && (
          <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', color: '#9f1239', padding: '12px 16px', borderRadius: '14px', fontSize: '13px', fontWeight: 700, marginBottom: '16px' }}>
            {error}{' '}
            <Link to="/login" style={{ color: '#0b1f3a', textDecoration: 'underline', marginLeft: '6px' }}>Login</Link>
          </div>
        )}

        {loading ? (
          <div style={{ background: '#fff', borderRadius: '20px', padding: '48px', textAlign: 'center', color: '#64748b', fontWeight: 700 }}>
            Loading verification requests from MongoDB...
          </div>
        ) : users.length === 0 ? (
          <div style={{ background: '#fff', borderRadius: '20px', border: '1.5px dashed #cbd5e1', padding: '48px 24px', textAlign: 'center', color: '#64748b' }}>
            <RiTimeLine size={36} color="#cbd5e1" style={{ marginBottom: '8px' }} />
            <p style={{ fontWeight: 800, color: '#0b1f3a', margin: '0 0 4px 0' }}>No {tab} requests found</p>
            <p style={{ fontSize: '13px', margin: 0 }}>New player submissions for verification will appear here live.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {users.map((u) => {
              const isClub = u.role === 'club'
              const name = isClub
                ? (u.clubInfo?.clubName || u.username || u.email || 'Club')
                : (`${u.personalInfo?.firstName || ''} ${u.personalInfo?.lastName || ''}`.trim() || u.username || u.email || 'Player')
              const photo = u.documents?.photo || u.documents?.photograph || u.personalInfo?.photo || ''
              const docs = [
                { label: 'Player Photo', url: photo },
                { label: 'Aadhaar Front', url: u.documents?.aadhaarFront },
                { label: 'Aadhaar Back', url: u.documents?.aadhaarBack },
                { label: 'Birth Certificate', url: u.documents?.birthCertificate },
                { label: 'Family ID / PPP', url: u.documents?.familyId },
              ].filter((d) => d.url)
              const status = u.verificationStatus || (u.isVerified ? 'approved' : 'pending')
              const isRejectOpen = rejectOpenId === u._id

              return (
                <article key={u._id} style={{ background: '#fff', borderRadius: '22px', border: '1px solid #e2e8f0', padding: '22px', boxShadow: '0 6px 20px rgba(11,31,58,0.05)' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '14px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ width: '64px', height: '64px', borderRadius: '50%', overflow: 'hidden', background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, border: '3px solid #0b1f3a' }}>
                        {photo ? <img src={photo} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <RiUserLine size={28} color="#64748b" />}
                      </div>
                      <div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                          <h2 style={{ fontSize: '19px', fontWeight: 900, color: '#0b1f3a', margin: 0 }}>{name}</h2>
                          <span style={{
                            padding: '3px 10px',
                            borderRadius: '999px',
                            fontSize: '11px',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            background: (status === 'approved' || status === 'verified') ? '#dcfce7' : status === 'rejected' ? '#ffe4e6' : '#fef3c7',
                            color: (status === 'approved' || status === 'verified') ? '#166534' : status === 'rejected' ? '#9f1239' : '#92400e',
                          }}>
                            {status}
                          </span>
                          <span style={{
                            padding: '3px 10px',
                            borderRadius: '999px',
                            fontSize: '11px',
                            fontWeight: 800,
                            textTransform: 'uppercase',
                            background: isClub ? '#ede9fe' : '#e0f2fe',
                            color: isClub ? '#6d28d9' : '#075985',
                          }}>
                            {isClub ? 'Club' : 'Player'}
                          </span>
                        </div>
                        <p style={{ fontSize: '12px', color: '#64748b', fontWeight: 700, margin: '4px 0 0 0' }}>
                          {u.memberId || 'Pending ID'} · {u.email} · {u.contactInfo?.phone || 'No phone'}
                        </p>
                        {u.verifiedByName && (
                          <p style={{ fontSize: '11px', color: '#0369a1', fontWeight: 700, margin: '3px 0 0 0' }}>
                            Reviewed by {u.verifiedByName}{u.verifiedAt ? ` on ${new Date(u.verifiedAt).toLocaleString()}` : ''}
                          </p>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {(status === 'approved' || status === 'verified') ? (<span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '12px', background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0', fontSize: '12px', fontWeight: 800 }}><RiCheckLine size={16} /> Confirmed &amp; Verified</span>) : (
                        <button
                          type="button"
                          disabled={busyId === u._id}
                          onClick={() => handleApprove(u._id, name)}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 15px', borderRadius: '12px', border: 'none', background: '#16a34a', color: '#fff', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          <RiCheckLine size={16} /> Confirm &amp; Verify
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => handleQuickReject(u._id, name)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '9px 13px', borderRadius: '12px', border: '1px solid #fecdd3', background: '#fff1f2', color: '#be123c', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                      >
                        <RiCloseCircleLine size={15} /> Reject
                      </button>
                    </div>
                  </div>

                  {/* Account details */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '10px', background: '#f8fafc', borderRadius: '14px', padding: '14px', marginBottom: '14px', fontSize: '12px' }}>
                    {isClub ? (
                      <>
                        <div><strong style={{ color: '#64748b', display: 'block' }}>Club Name</strong><span style={{ color: '#0f172a', fontWeight: 700 }}>{u.clubInfo?.clubName || name}</span></div>
                        <div><strong style={{ color: '#64748b', display: 'block' }}>Contact Person</strong><span style={{ color: '#0f172a', fontWeight: 700 }}>{u.clubInfo?.contactPerson || '—'}</span></div>
                        <div><strong style={{ color: '#64748b', display: 'block' }}>Category</strong><span style={{ color: '#0f172a', fontWeight: 700 }}>{[u.clubInfo?.category, u.clubInfo?.genderCategory].filter(Boolean).join(' · ') || '—'}</span></div>
                      </>
                    ) : (
                      <>
                        <div><strong style={{ color: '#64748b', display: 'block' }}>DOB / Gender</strong><span style={{ color: '#0f172a', fontWeight: 700 }}>{u.personalInfo?.dob || '—'} · {u.personalInfo?.gender || '—'}</span></div>
                        {(u.personalInfo?.bloodGroup || u.personalInfo?.weight) && <div><strong style={{ color: '#64748b', display: 'block' }}>Blood Group / Weight</strong><span style={{ color: '#0f172a', fontWeight: 700 }}>{[u.personalInfo?.bloodGroup, u.personalInfo?.weight].filter(Boolean).join(' · ')}</span></div>}
                        {(u.guardianInfo?.fatherName || u.guardianInfo?.motherName) && <div><strong style={{ color: '#64748b', display: 'block' }}>Parents</strong><span style={{ color: '#0f172a', fontWeight: 700 }}>{[u.guardianInfo?.fatherName, u.guardianInfo?.motherName].filter(Boolean).join(' / ')}</span></div>}
                      </>
                    )}
                    <div><strong style={{ color: '#64748b', display: 'block' }}>Location</strong><span style={{ color: '#0f172a', fontWeight: 700 }}>{[u.contactInfo?.address?.street, u.contactInfo?.address?.city, u.contactInfo?.address?.district, u.contactInfo?.address?.state, u.contactInfo?.address?.pincode].filter(Boolean).join(', ') || '—'}</span></div>
                  </div>

                  {/* Documents Row */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', fontWeight: 800, color: '#334155', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <RiFileTextLine /> Documents:
                    </span>
                    {docs.length === 0 ? (
                      <span style={{ fontSize: '12px', color: '#94a3b8' }}>No documents uploaded</span>
                    ) : (
                      docs.map((d) => (
                        <a key={d.label} href={d.url} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px', borderRadius: '10px', background: '#e0f2fe', color: '#0369a1', fontSize: '12px', fontWeight: 800, textDecoration: 'none' }}>
                          {d.label} <RiExternalLinkLine size={13} />
                        </a>
                      ))
                    )}
                  </div>

                  {(u.verificationNote || (Array.isArray(u.flaggedDocuments) && u.flaggedDocuments.length > 0)) && status === 'rejected' && (
                    <div style={{ marginTop: '12px', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '12px', padding: '10px 14px', fontSize: '12px', color: '#9f1239' }}>
                      <strong>Rejection Feedback:</strong>{' '}
                      {[...(u.flaggedDocuments || []), u.verificationNote].filter(Boolean).join(' · ')}
                    </div>
                  )}

                  {isRejectOpen && (
                    <div style={{ marginTop: '14px', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '16px', padding: '16px' }}>
                      <p style={{ fontSize: '13px', fontWeight: 800, color: '#9f1239', margin: '0 0 10px 0' }}>Select incorrect document(s) / details:</p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px', marginBottom: '10px' }}>
                        {DOC_FLAGS.map((flag) => (
                          <label key={flag} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700, color: '#4c0519', cursor: 'pointer' }}>
                            <input type="checkbox" checked={selectedFlags.includes(flag)} onChange={() => toggleFlag(flag)} />
                            {flag}
                          </label>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Write exact issue (e.g. Aadhaar front photo is blurry, please re-upload)..."
                        style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: '1px solid #fda4af', fontSize: '13px', marginBottom: '10px', background: '#fff' }}
                      />
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={() => setRejectOpenId('')} style={{ padding: '7px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                          Close
                        </button>
                        <button
                          type="button"
                          disabled={busyId === u._id}
                          onClick={() => handleReject(u._id, name)}
                          style={{ padding: '7px 16px', borderRadius: '10px', border: 'none', background: '#be123c', color: '#fff', fontSize: '12px', fontWeight: 800, cursor: 'pointer' }}
                        >
                          Save Rejection &amp; Cancel Verification
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
