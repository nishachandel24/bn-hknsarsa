import React from 'react';
import { RiDownload2Line, RiPrinterLine } from 'react-icons/ri';

const escapeXml = (value) => String(value || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const getMemberName = (user) => {
  if (user.role === 'club') return user.clubInfo?.clubName || user.username;
  return [user.personalInfo?.firstName, user.personalInfo?.lastName].filter(Boolean).join(' ') || user.username;
};

const getMemberId = (user) => user.memberId || `HKCA-${String(user._id || user.username).slice(-8).toUpperCase()}`;

const MemberIDCard = ({ user, eventRegistration }) => {
  const memberName = getMemberName(user);
  const memberId = getMemberId(user);
  const eventName = eventRegistration?.event?.title || 'Academy Member';
  const photo = user.documents?.photograph || '';

  const createSvg = () => `
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="560" viewBox="0 0 900 560">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#0f172a"/><stop offset="1" stop-color="#1d4ed8"/>
        </linearGradient>
      </defs>
      <rect width="900" height="560" rx="36" fill="#f8fafc"/>
      <rect width="900" height="190" rx="36" fill="url(#bg)"/>
      <rect y="155" width="900" height="35" fill="#1d4ed8"/>
      <text x="52" y="72" fill="#93c5fd" font-family="Arial,sans-serif" font-size="20" font-weight="700" letter-spacing="4">HARYANA KAYAKING &amp; CANOEING ASSOCIATION</text>
      <text x="52" y="135" fill="#ffffff" font-family="Arial,sans-serif" font-size="42" font-weight="800">MEMBER ID CARD</text>
      ${photo ? `<image href="${escapeXml(photo)}" x="52" y="230" width="170" height="210" preserveAspectRatio="xMidYMid slice"/>` : '<rect x="52" y="230" width="170" height="210" rx="16" fill="#dbeafe"/><text x="137" y="342" text-anchor="middle" fill="#1d4ed8" font-family="Arial,sans-serif" font-size="22" font-weight="700">HKCA</text>'}
      <text x="270" y="266" fill="#64748b" font-family="Arial,sans-serif" font-size="18" font-weight="700">MEMBER NAME</text>
      <text x="270" y="306" fill="#0f172a" font-family="Arial,sans-serif" font-size="34" font-weight="800">${escapeXml(memberName)}</text>
      <text x="270" y="362" fill="#64748b" font-family="Arial,sans-serif" font-size="18" font-weight="700">MEMBER ID</text>
      <text x="270" y="398" fill="#1d4ed8" font-family="Arial,sans-serif" font-size="28" font-weight="800">${escapeXml(memberId)}</text>
      <text x="270" y="448" fill="#64748b" font-family="Arial,sans-serif" font-size="18" font-weight="700">CATEGORY</text>
      <text x="270" y="480" fill="#0f172a" font-family="Arial,sans-serif" font-size="24" font-weight="700">${escapeXml(user.role)} · ${escapeXml(eventName)}</text>
      <text x="52" y="510" fill="#64748b" font-family="Arial,sans-serif" font-size="16">This card confirms academy registration. Event participation is subject to verification.</text>
    </svg>`;

  const downloadCard = () => {
    const blob = new Blob([createSvg()], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${memberId}-id-card.svg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-slate-50 shadow-2xl shadow-slate-200/60">
        <div className="bg-gradient-to-br from-slate-900 to-blue-700 px-6 py-8 text-white sm:px-10">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-blue-200">Haryana Kayaking &amp; Canoeing Association</p>
          <h2 className="mt-4 text-3xl font-black tracking-tight">Member ID Card</h2>
        </div>
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:p-10">
          {photo ? (
            <img src={photo} alt={memberName} className="h-48 w-36 rounded-2xl object-cover shadow-lg" />
          ) : (
            <div className="flex h-48 w-36 items-center justify-center rounded-2xl bg-blue-100 font-black text-blue-700">HKCA</div>
          )}
          <div className="space-y-5">
            <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Member name</p><p className="text-2xl font-black text-slate-900">{memberName}</p></div>
            <div className="flex flex-wrap gap-8">
              <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Member ID</p><p className="font-black text-blue-600">{memberId}</p></div>
              <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Category</p><p className="font-black capitalize text-slate-800">{user.role}</p></div>
            </div>
            <div><p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Event registration</p><p className="font-bold text-slate-700">{eventName}</p></div>
            <p className="text-xs font-medium text-slate-500">Keep this card available when attending HKCA activities. Your documents may still require admin verification.</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={downloadCard} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 text-xs font-black uppercase tracking-widest text-white transition hover:bg-blue-700">
          <RiDownload2Line size={18} /> Download ID Card
        </button>
        <button type="button" onClick={() => window.print()} className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-xs font-black uppercase tracking-widest text-slate-700 transition hover:border-blue-200 hover:text-blue-600">
          <RiPrinterLine size={18} /> Print / Save PDF
        </button>
      </div>
    </div>
  );
};

export default MemberIDCard;
