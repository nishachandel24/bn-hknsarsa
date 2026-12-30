import { useState, useEffect } from 'react';
import { RiCheckLine, RiDownload2Line, RiPrinterLine, RiUserLine } from 'react-icons/ri'
import './hknSarsaIDCard.css'
import QRCode from 'qrcode';

const escapeXml = (value) => String(value || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;')

const wrapText = (value, maxChars, maxLines = 2) => String(value || '')
  .match(new RegExp(`.{1,${maxChars}}(?:\\s|$)`, 'g'))
  ?.map((line) => line.trim())
  .filter(Boolean)
  .slice(0, maxLines) || []

const toDataUrl = async (source) => {
  if (!source || source.startsWith('data:')) return source
  const response = await fetch(source)
  if (!response.ok) return ''
  const blob = await response.blob()
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => resolve('')
    reader.readAsDataURL(blob)
  })
}

// Deterministic offline QR-style visual derived from memberId
const buildQrMatrix = (seed = 'HKN-SARSA') => {
  const size = 15
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  const grid = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const inTL = r < 5 && c < 5
      const inTR = r < 5 && c >= size - 5
      const inBL = r >= size - 5 && c < 5
      if (inTL || inTR || inBL) {
        const lr = r >= size - 5 ? r - (size - 5) : r
        const lc = c >= size - 5 ? c - (size - 5) : c
        return lr === 0 || lr === 4 || lc === 0 || lc === 4 || (lr === 2 && lc === 2)
      }
      hash = (hash * 1664525 + 1013904223 + r * 17 + c * 31) >>> 0
      return (hash % 3) === 0
    })
  )
  return grid
}

const getPublicProfileUrl = (memberId) => {
  const id = encodeURIComponent(String(memberId || 'HKN-SARSA').trim())
  const base = (typeof window !== 'undefined' && window.location?.origin && !window.location.origin.includes('localhost'))
    ? window.location.origin
    : 'https://bnhknsarsa.netlify.app'
  return `${base}/players/${id}`
}

const QrSvg = ({ value, size = 76 }) => {
  const [dataUrl, setDataUrl] = useState('')
  const targetUrl = String(value || '').startsWith('http') ? value : getPublicProfileUrl(value)
  useEffect(() => {
    let active = true
    QRCode.toDataURL(targetUrl, {
      width: 280,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#071521', light: '#ffffff' }
    }).then((url) => {
      if (active) setDataUrl(url)
    }).catch(() => {})
    return () => { active = false }
  }, [targetUrl])
  return dataUrl
    ? <img src={dataUrl} width={size} height={size} alt={`QR code for ${value}`} style={{ borderRadius: '6px', background: '#fff', display: 'block' }} />
    : <div style={{ width: size, height: size, background: '#fff', borderRadius: '6px' }} />
}

const HknSarsaIDCard = ({ canDownload = true, registration, logo }) => {
  if (!registration) return null

  const roleLabel = registration.role === 'coach'
    ? 'Coach'
    : registration.role === 'club'
      ? 'Club / Team'
      : registration.role === 'owner'
        ? 'Owner'
        : (registration.eventName?.includes('Admission') ? 'Regular Player' : 'Event Player')

  const dobRaw = registration.dob || registration.personalInfo?.dob || registration.personalInfo?.birthDate || registration.dateOfBirth || registration.date_of_birth || ''
  const dob = dobRaw ? String(dobRaw).split('T')[0].split('-').reverse().join('/') : '—'
  const photo = registration.photo || registration.photoPreview || registration.personalInfo?.photo || registration.documents?.photograph || registration.documents?.photo || ''
  const fatherName = registration.fatherName || registration.father || registration.father_name || '—'
  const phone = registration.phone || registration.clubPhone || ''
  const address = registration.address || [registration.villageCity, registration.district, registration.state, registration.pincode].filter(Boolean).join(', ') || 'VPO Sarsa, Kurukshetra, Haryana'
  const calcAgeFromDob = (raw) => {
    if (!raw) return '';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '';
    const t = new Date();
    let a = t.getFullYear() - d.getFullYear();
    if (t < new Date(t.getFullYear(), d.getMonth(), d.getDate())) a -= 1;
    return a > 0 && a < 120 ? a : '';
  };
  const resolvedAge = registration.age || calcAgeFromDob(dobRaw);
  const isCoach = String(registration.role || '').toLowerCase() === 'coach'
  const ageGender = [resolvedAge ? `${resolvedAge} yrs` : '', registration.gender || ''].filter(Boolean).join(' · ') || '—'
  const bloodGroup = registration.bloodGroup || registration.blood_group || '—'
  const memberId = registration.memberId || 'HKN-SARSA-ID'
  let resolvedPhoto = registration.photo || registration.documents?.photo || registration.personalInfo?.photo || registration.photoPreview || ''
  if (!resolvedPhoto) {
    try {
      const latest = JSON.parse(window.localStorage.getItem('hknSarsaLatestRegistration') || 'null')
      if (latest?.photo && (!latest.memberId || latest.memberId === memberId)) {
        resolvedPhoto = latest.photo
      }
    } catch {}
  }
  const qrTargetUrl = getPublicProfileUrl(memberId)
  const [realQrDataUrl, setRealQrDataUrl] = useState('')
  useEffect(() => {
    let active = true
    QRCode.toDataURL(qrTargetUrl, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#071521', light: '#ffffff' }
    }).then((url) => {
      if (active) setRealQrDataUrl(url)
    }).catch(() => {})
    return () => { active = false }
  }, [qrTargetUrl])

  const createDownloadSvg = ({ logoSource = '', photoSource = '', qrSource = '' }) => {
    const activeQr = qrSource || realQrDataUrl
    const qrRects = activeQr
      ? `<rect x="122" y="330" width="96" height="96" rx="6" fill="#ffffff" stroke="#e2e8f0" stroke-width="1"/><image href="${escapeXml(activeQr)}" x="126" y="334" width="88" height="88" preserveAspectRatio="xMidYMid meet"/>`
      : `<rect x="122" y="330" width="96" height="96" rx="6" fill="#ffffff" stroke="#e2e8f0"/>`
    const addrLines = wrapText(address, 34, 2)
    return `
    <svg xmlns="http://www.w3.org/2000/svg" width="700" height="520" viewBox="0 0 700 520">
      <defs>
        <linearGradient id="hknWave" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#071521"/>
          <stop offset="60%" stop-color="#0f2f46"/>
          <stop offset="100%" stop-color="#155e95"/>
        </linearGradient>
        <clipPath id="photoClip"><circle cx="170" cy="196" r="46"/></clipPath>
        <clipPath id="frontClip"><rect x="34" y="42" width="272" height="440" rx="14"/></clipPath>
        <clipPath id="backClip"><rect x="394" y="42" width="272" height="440" rx="14"/></clipPath>
      </defs>
      <rect width="700" height="520" fill="#eef2f6"/>
      <!-- Front Shell -->
      <rect x="20" y="18" width="300" height="480" rx="24" fill="#f8fafc" stroke="#cbd5e1"/>
      <rect x="142" y="27" width="56" height="9" rx="5" fill="#cbd5e1"/>
      <g clip-path="url(#frontClip)">
        <rect x="34" y="42" width="272" height="440" fill="#ffffff"/>
        <rect x="34" y="42" width="272" height="162" fill="${isCoach ? '#f7d229' : 'url(#hknWave)'}"/>
        <ellipse cx="170" cy="212" rx="170" ry="30" fill="#ffffff"/>
        ${logoSource ? `<image href="${escapeXml(logoSource)}" x="146" y="60" width="48" height="48" preserveAspectRatio="xMidYMid meet"/>` : ''}
        <text x="170" y="124" text-anchor="middle" fill="${isCoach ? '#0b223d' : '#f7d229'}" font-family="Arial,sans-serif" font-size="15" font-weight="800" letter-spacing="2">HKN SARSA</text>
        <circle cx="170" cy="196" r="52" fill="#ffffff"/>
        <circle cx="170" cy="196" r="46" fill="#e2e8f0" stroke="#0f2f46" stroke-width="2.5"/>
        ${photoSource ? `<image href="${escapeXml(photoSource)}" x="124" y="150" width="92" height="92" clip-path="url(#photoClip)" preserveAspectRatio="xMidYMid slice"/>` : ''}
        <text x="170" y="276" text-anchor="middle" fill="#0b1421" font-family="Arial,sans-serif" font-size="16" font-weight="800">${escapeXml((registration.name || 'PLAYER').toUpperCase())}</text>
        <rect x="108" y="288" width="124" height="20" rx="10" fill="#e8f3ff"/>
        <text x="170" y="302" text-anchor="middle" fill="#0f4c81" font-family="Arial,sans-serif" font-size="9.5" font-weight="700" letter-spacing="1">${escapeXml(roleLabel.toUpperCase())}</text>
        ${qrRects}
        <text x="170" y="440" text-anchor="middle" fill="#0f2f46" font-family="Arial,sans-serif" font-size="10.5" font-weight="800" letter-spacing="1">${escapeXml(memberId)}</text>
        <circle cx="30" cy="482" r="34" fill="#1595ff"/>
        <circle cx="310" cy="482" r="34" fill="#f7d229"/>
      </g>
      <!-- Back Shell -->
      <rect x="380" y="18" width="300" height="480" rx="24" fill="#f8fafc" stroke="#cbd5e1"/>
      <rect x="502" y="27" width="56" height="9" rx="5" fill="#cbd5e1"/>
      <g clip-path="url(#backClip)">
        <rect x="394" y="42" width="272" height="440" fill="#ffffff"/>
        <text x="414" y="84" fill="#0b1421" font-family="Arial,sans-serif" font-size="11" font-weight="700">ID: <tspan fill="#334155" font-weight="400">${escapeXml(memberId)}</tspan></text>
        <line x1="414" y1="94" x2="646" y2="94" stroke="#e2e8f0"/>
        <text x="414" y="118" fill="#0b1421" font-family="Arial,sans-serif" font-size="11" font-weight="700">Father: <tspan fill="#334155" font-weight="400">${escapeXml(fatherName)}</tspan></text>
        <line x1="414" y1="128" x2="646" y2="128" stroke="#e2e8f0"/>
        <text x="414" y="152" fill="#0b1421" font-family="Arial,sans-serif" font-size="11" font-weight="700">DOB: <tspan fill="#334155" font-weight="400">${escapeXml(dob)}</tspan></text>
        <line x1="414" y1="162" x2="646" y2="162" stroke="#e2e8f0"/>
        <text x="414" y="182" fill="#0b1421" font-family="Arial,sans-serif" font-size="11" font-weight="700">Age / Gender: <tspan fill="#334155" font-weight="400">${escapeXml(ageGender)}</tspan></text>
        <line x1="414" y1="191" x2="646" y2="191" stroke="#e2e8f0"/>
        <text x="414" y="213" fill="#0b1421" font-family="Arial,sans-serif" font-size="11" font-weight="700">Blood Group: <tspan fill="#dc2626" font-weight="700">${escapeXml(bloodGroup)}</tspan></text>
        <line x1="414" y1="222" x2="646" y2="222" stroke="#e2e8f0"/>
        <text x="414" y="244" fill="#0b1421" font-family="Arial,sans-serif" font-size="11" font-weight="700">Phone: <tspan fill="#334155" font-weight="400">${escapeXml(phone)}</tspan></text>
        <line x1="414" y1="253" x2="646" y2="253" stroke="#e2e8f0"/>
        <text x="414" y="275" fill="#0b1421" font-family="Arial,sans-serif" font-size="10" font-weight="700">If this card is found, please inform:</text>
        <text x="414" y="292" fill="#334155" font-family="Arial,sans-serif" font-size="9.5">Office Email: hknsarsa@gmail.com</text>
        <text x="414" y="307" fill="#334155" font-family="Arial,sans-serif" font-size="9.5">Office Contact: +91 98964 50005</text>
        <rect x="394" y="352" width="272" height="130" fill="${isCoach ? '#f7d229' : 'url(#hknWave)'}"/>
        <ellipse cx="530" cy="348" rx="170" ry="26" fill="#ffffff"/>
        ${logoSource ? `<image href="${escapeXml(logoSource)}" x="508" y="378" width="44" height="44" preserveAspectRatio="xMidYMid meet"/>` : ''}
        <text x="530" y="438" text-anchor="middle" fill="${isCoach ? '#0b223d' : '#f7d229'}" font-family="Arial,sans-serif" font-size="14" font-weight="800" letter-spacing="2">HKN SARSA</text>
        <text x="530" y="454" text-anchor="middle" fill="${isCoach ? '#0b223d' : '#e2e8f0'}" font-family="Arial,sans-serif" font-size="8.5">VPO Sarsa, Pehowa,</text>
        <text x="530" y="467" text-anchor="middle" fill="${isCoach ? '#0b223d' : '#e2e8f0'}" font-family="Arial,sans-serif" font-size="8.5">Kurukshetra, Haryana 136128</text>
      </g>
    </svg>`
  }

  const downloadCard = async () => {
    try {
      const [logoSource, photoSource] = await Promise.all([
        toDataUrl(logo),
        toDataUrl(resolvedPhoto),
      ])
      const qrSource = realQrDataUrl || await QRCode.toDataURL(qrTargetUrl, { width: 320, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#071521', light: '#ffffff' } }).catch(() => '');
      const blob = new Blob([createDownloadSvg({ qrSource, logoSource, photoSource })], { type: 'image/svg+xml;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      const safeName = String(registration.fullName || registration.name || [registration.firstName, registration.lastName].filter(Boolean).join(' ') || memberId).replace(/[^a-zA-Z0-9 _-]+/g, '').trim() || 'Player'
      anchor.download = `${safeName} - ID Card - HKN Sarsa.svg`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Unable to download ID card:', error)
    }
  }

  return (
    <div className={`hkn-id-wrap${isCoach ? " hkn-id-coach" : ""}`}>
      <div className="hkn-id-head">
        <h2>Your HKN Sarsa ID Card</h2>
        <p>Preview both sides below. Download or print to bring for academy sessions and trial verification.</p>
      </div>

      <div className="hkn-id-badge-row">
        {/* FRONT */}
        <article className="hkn-id-card" aria-label="ID card front">
          <div className="hkn-id-slot" />
          <div className="hkn-id-inner">
            <div className="hkn-id-front-top">
              <div className="hkn-id-dots hkn-id-dots--tr" />
              <div className="hkn-id-dots hkn-id-dots--bl" />
              <img className="hkn-id-brand-logo" src={logo} alt="HKN Sarsa logo" />
              <h3 className="hkn-id-brand-title">HKN SARSA</h3>
            </div>

            <div className="hkn-id-photo-ring">
              <div className="hkn-id-photo-circle">
                {resolvedPhoto ? (
                  <img src={resolvedPhoto} alt={`${registration.name} photo`} />
                ) : (
                  <RiUserLine size={38} />
                )}
              </div>
            </div>

            <div className="hkn-id-front-body">
              <div>
                <h4 className="hkn-id-name">{registration.name || 'Registered Player'}</h4>
                <span className="hkn-id-role">{roleLabel}</span>
              </div>

              <div className="hkn-id-qr-box">
                <HknScannableQR value={memberId} size={74} />
                <span className="hkn-id-member-id">{memberId}</span>
              </div>
            </div>

            <div className="hkn-id-corner hkn-id-corner--left" />
            <div className="hkn-id-corner hkn-id-corner--right" />
          </div>
        </article>

        {/* BACK */}
        <article className="hkn-id-card" aria-label="ID card back">
          <div className="hkn-id-slot" />
          <div className="hkn-id-inner">
            <div className="hkn-id-back-top">
              <div className="hkn-id-row"><b>ID:</b> {memberId}</div>
              {fatherName !== '—' && <div className="hkn-id-row"><b>Father:</b> {fatherName}</div>}
              {dob !== '—' && <div className="hkn-id-row"><b>DOB:</b> {dob}</div>}
              <div className="hkn-id-row"><b>Age / Gender:</b> {ageGender}</div>
              <div className="hkn-id-row"><b>Blood Group:</b> <span style={{ color: '#dc2626', fontWeight: 700 }}>{bloodGroup}</span></div>
              {phone && <div className="hkn-id-row"><b>Phone:</b> {phone}</div>}
              <div className="hkn-id-found">
                <strong>If this card is found, please inform:</strong>
                Office Email: hknsarsa@gmail.com
                <br />Office Contact: +91 98964 50005
              </div>
            </div>

            <div className="hkn-id-back-wave">
              <div className="hkn-id-dots hkn-id-dots--tr" />
              <img className="hkn-id-brand-logo" src={logo} alt="HKN Sarsa logo" />
              <h3 className="hkn-id-brand-title">HKN SARSA</h3>
              <span className="hkn-id-back-url">VPO Sarsa, Pehowa,<br />Kurukshetra, Haryana 136128</span>
            </div>
          </div>
        </article>
      </div>

      {canDownload ? (
          <div className="hkn-id-actions">
        <button type="button" className="hkn-id-btn hkn-id-btn--primary" onClick={downloadCard}>
          <RiDownload2Line size={16} /> Download ID Card
        </button>
        <button type="button" className="hkn-id-btn hkn-id-btn--secondary" onClick={async () => {
          const prev = document.title
          const safe = String(registration.fullName || registration.name || [registration.firstName, registration.lastName].filter(Boolean).join(' ') || memberId).replace(/[^a-zA-Z0-9 _-]+/g, '').trim() || 'Player'
          const [logoSource, photoSource] = await Promise.all([toDataUrl(logo), toDataUrl(resolvedPhoto)])
          const qrSource = realQrDataUrl || await QRCode.toDataURL(qrTargetUrl, { width: 320, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#071521', light: '#ffffff' } }).catch(() => '')
          document.getElementById('hkn-id-print-root')?.remove()
          const host = document.createElement('div')
          host.id = 'hkn-id-print-root'
          host.innerHTML = createDownloadSvg({ qrSource, logoSource, photoSource })
          document.body.appendChild(host)
          document.body.classList.add('hkn-printing-id')
          document.title = `${safe} - ID Card - HKN Sarsa`
          const cleanup = () => { document.body.classList.remove('hkn-printing-id'); host.remove(); document.title = prev; window.removeEventListener('afterprint', cleanup) }
          window.addEventListener('afterprint', cleanup)
          setTimeout(() => window.print(), 80)
        }}>
          <RiPrinterLine size={16} /> Print / Save PDF
        </button>
      </div>
        ) : (
          <div style={{
            marginTop: '14px', padding: '12px 18px', borderRadius: '12px',
            background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e',
            fontSize: '13px', fontWeight: 600, textAlign: 'center', maxWidth: '420px', marginLeft: 'auto', marginRight: 'auto'
          }}>
            ID card download &amp; printing unlock after Coach/Owner verification.
          </div>
        )}

      <div className="hkn-id-note">
        <span><RiCheckLine /> Show at the nursery / trial venue</span>
        <span><RiCheckLine /> Bring original documents for verification</span>
      </div>
    </div>
  )
}


function HknScannableQR({ value, size = 104 }) {
  const [dataUrl, setDataUrl] = useState('');
  const cleanId = String(value || '').trim();
  const profileUrl =
    typeof window !== 'undefined' && cleanId
      ? `${window.location.origin}/players/${encodeURIComponent(cleanId)}`
      : '';

  useEffect(() => {
    if (!profileUrl) return;
    let active = true;
    QRCode.toDataURL(profileUrl, {
      width: Math.max(240, size * 2),
      margin: 1,
      color: { dark: '#061829', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [profileUrl, size]);

  if (!profileUrl || !dataUrl) return null;

  return (
    <a
      href={profileUrl}
      target="_blank"
      rel="noreferrer"
      title={`Open public profile: ${profileUrl}`}
      style={{ display: 'inline-block', lineHeight: 0, borderRadius: 8, overflow: 'hidden' }}
    >
      <img
        src={dataUrl}
        alt={`Scan to view ${cleanId} public profile`}
        width={size}
        height={size}
        style={{ display: 'block', width: size, height: size }}
      />
    </a>
  );
}

export default HknSarsaIDCard
