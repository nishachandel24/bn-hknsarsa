import { Link, useLocation } from 'react-router-dom'
import { RiArrowRightLine, RiCloseCircleLine, RiHomeLine, RiLoginBoxLine, RiShieldCheckLine, RiTimeLine } from 'react-icons/ri'

export default function VerificationPendingPage({ status = 'pending', note = '', flaggedDocuments = [], memberId = '' }) {
  const location = useLocation()
  const state = location?.state || {}
  const finalStatus = state.status || status || 'pending'
  const finalNote = state.note || note || ''
  const finalFlags = Array.isArray(state.flaggedDocuments) && state.flaggedDocuments.length > 0
    ? state.flaggedDocuments
    : Array.isArray(flaggedDocuments) ? flaggedDocuments : []
  const finalMemberId = state.memberId || memberId || ''
  const isRejected = finalStatus === 'rejected'

  return (
    <section style={{ minHeight: '72vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 16px', background: '#f8fafc' }}>
      <div style={{ maxWidth: '560px', width: '100%', textAlign: 'center', background: '#fff', borderRadius: '28px', padding: '48px 32px', boxShadow: '0 18px 48px rgba(11,31,58,0.08)', border: '1px solid #e2e8f0' }}>
        <div style={{
          width: '84px',
          height: '84px',
          margin: '0 auto 22px auto',
          borderRadius: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: isRejected ? '#ffe4e6' : '#fef3c7',
          color: isRejected ? '#be123c' : '#b45309',
        }}>
          {isRejected ? <RiCloseCircleLine size={44} /> : <RiTimeLine size={44} />}
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#eff6ff', color: '#1e3a8a', padding: '5px 14px', borderRadius: '999px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '14px' }}>
          <RiShieldCheckLine size={14} /> HKN Sarsa Verification
        </div>

        <h1 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.15rem)', fontWeight: 900, color: '#0b1f3a', margin: '0 0 12px 0', letterSpacing: '-0.02em' }}>
          {isRejected ? 'Verification Needs Correction' : 'Registration Verification Pending'}
        </h1>

        <p style={{ fontSize: '15px', color: '#475569', lineHeight: 1.65, margin: '0 auto 20px auto', maxWidth: '430px' }}>
          {isRejected
            ? 'Coach / Owner reviewed your registration and flagged issue(s) below. Please contact the nursery or re-submit with the corrected documents.'
            : 'Your registration has been submitted to the Coach & Owner for verification. Your Player Profile and ID Card will unlock as soon as it is approved.'}
        </p>

        {finalMemberId && (
          <div style={{ display: 'inline-block', background: '#f1f5f9', color: '#0b1f3a', padding: '8px 16px', borderRadius: '12px', fontSize: '13px', fontWeight: 800, marginBottom: '20px' }}>
            Reference ID: {finalMemberId}
          </div>
        )}

        {isRejected && (finalFlags.length > 0 || finalNote) && (
          <div style={{ textAlign: 'left', background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: '16px', padding: '16px 18px', marginBottom: '24px' }}>
            <strong style={{ display: 'block', fontSize: '12px', color: '#9f1239', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
              Flagged by Coach / Owner
            </strong>
            {finalFlags.length > 0 && (
              <ul style={{ margin: '0 0 8px 18px', padding: 0, color: '#881337', fontSize: '13px', fontWeight: 700, lineHeight: 1.6 }}>
                {finalFlags.map((f) => <li key={f}>{f}</li>)}
              </ul>
            )}
            {finalNote && <p style={{ margin: 0, fontSize: '13px', color: '#9f1239' }}>{finalNote}</p>}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px', marginTop: '8px' }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#0b1f3a', color: '#fff', padding: '12px 24px', borderRadius: '999px', fontSize: '13px', fontWeight: 800, textDecoration: 'none' }}>
            <RiLoginBoxLine size={16} /> Go to Login <RiArrowRightLine size={15} />
          </Link>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#f1f5f9', color: '#0b1f3a', padding: '12px 22px', borderRadius: '999px', fontSize: '13px', fontWeight: 800, textDecoration: 'none' }}>
            <RiHomeLine size={16} /> Back to Home
          </Link>
        </div>
      </div>
    </section>
  )
}
