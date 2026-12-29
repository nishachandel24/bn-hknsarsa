import VerificationPendingPage from './VerificationPendingPage'
import PlayerAchievementsManager from '../components/Achievements/PlayerAchievementsManager'
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import HknSarsaIDCard from '../components/IDCard/HknSarsaIDCard';
import logo from '../assets/HKNSarsa/brand/logo.png';
import './hknSarsaProfileFixes.css';
import EventRegistrationModal from '../components/Events/EventRegistrationModal';
import { 
  RiUserLine, 
  RiMailLine, 
  RiPhoneLine, 
  RiMapPinLine, 
  RiEditLine, 
  RiCheckLine,
  RiInformationLine,
  RiShieldUserLine,
  RiParentLine,
  RiFileTextLine,
  RiLoader4Line,
  RiLockPasswordLine,
  RiEyeLine,
  RiEyeOffLine,
  RiKeyLine,
  RiCalendarCheckLine,
  RiExternalLinkLine,
  RiUploadCloud2Line,
  RiErrorWarningLine,
  RiTrophyLine,
  RiMedalLine,
  RiAddLine,
  RiDeleteBinLine,
  RiDownload2Line,
  RiLogoutBoxLine
} from 'react-icons/ri';
import api from '../api/apiConfig';
import { uploadToCloudinary } from '../utils/cloudinaryHelper';

const SelectField = ({ label, value, onChange, options, readOnly, info }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between ml-0.5">
      <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
        {label}
      </label>
      {info && (
        <span className="text-[10px] font-extrabold text-[#0b223d] bg-[#fffbea] border border-amber-200 px-2.5 py-1 rounded-full whitespace-nowrap">
          {info}
        </span>
      )}
    </div>
    <select
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={readOnly}
      className={`w-full px-5 py-4 rounded-2xl border transition-all duration-200 font-bold text-slate-700 appearance-none bg-no-repeat bg-position-[right_1.25rem_center] bg-size-[1em_1em] ${
        readOnly
          ? 'bg-slate-50/70 border-slate-100 text-slate-500 cursor-not-allowed'
          : 'bg-white border-blue-400 ring-4 ring-blue-500/10 outline-none cursor-pointer'
      }`}
      style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")` }}
    >
      <option value="">Select {label}</option>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

const InputField = ({ label, value, onChange, type = "text", readOnly, placeholder, info, maskToggle = false, revealed = false, onToggleReveal }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between ml-1">
      <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
        {label}
      </label>
      {info && (
        <span className="text-[10px] font-extrabold text-[#0b223d] bg-[#fffbea] border border-amber-200 px-2.5 py-1 rounded-full whitespace-nowrap">
          {info}
        </span>
      )}
    </div>
    <div className="relative">
      <input
        type={maskToggle && !revealed ? 'password' : type}
        value={value || ''}
        maxLength={label.toLowerCase().includes('aadhaar') ? 12 : (label.toLowerCase().includes('phone') ? 10 : (label.toLowerCase().includes('pin code') ? 6 : undefined))}
        onInput={(e) => {
          const isNumeric = label.toLowerCase().includes('aadhaar') ||
                            label.toLowerCase().includes('phone') ||
                            label.toLowerCase().includes('pin code');
          if (isNumeric) e.target.value = e.target.value.replace(/\D/g, '');
        }}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        placeholder={placeholder}
        className={`w-full px-5 py-4 rounded-2xl border transition-all duration-200 font-bold text-slate-700 ${maskToggle ? 'pr-14' : ''} ${
          readOnly
            ? 'bg-slate-50/70 border-slate-100 text-slate-500 cursor-not-allowed'
            : 'bg-white border-blue-400 ring-4 ring-blue-500/10 outline-none'
        }`}
      />
      {maskToggle && (
        <button
          type="button"
          onClick={onToggleReveal}
          aria-label={revealed ? 'Hide Aadhaar number' : 'Show Aadhaar number'}
          aria-pressed={revealed}
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 hover:bg-amber-50 hover:text-[#0b223d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b223d]"
        >
          {revealed ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}
        </button>
      )}
    </div>
  </div>
);

// ─── Achievement preset titles (admin-curated) ───────────────────────────────
const ACHIEVEMENT_PRESETS = [
  'State Championship Winner',
  'District Championship Winner',
  'Gold Medal – State Games',
  'Silver Medal – State Games',
  'Bronze Medal – State Games',
  'National Championship Participant',
  'Best Player Award',
  'Outstanding Athlete Recognition',
  'Club Level Championship Winner',
  'Inter-District Tournament Winner',
  'Junior Category Champion',
  'Senior Category Champion',
  'Other',
];

// ─── Proof type options for achievements ─────────────────────────────────────
const PROOF_TYPE_OPTIONS = [
  { value: 'certificate', label: '📜 Certificate', color: 'border-amber-200 text-amber-600 bg-amber-50 hover:bg-amber-100' },
  { value: 'trophy', label: '🏆 Trophy Photo', color: 'border-orange-200 text-orange-600 bg-orange-50 hover:bg-orange-100' },
  { value: 'participation', label: '🎖️ Proof of Participation', color: 'border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100' },
  { value: 'medal', label: '🥇 Medal Photo', color: 'border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100' },
  { value: 'other', label: '📎 Other Document', color: 'border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-100' },
];

const PROOF_TYPE_CONFIG = {
  certificate: { icon: 'RiFileTextLine', gradient: 'from-amber-400 to-amber-600', badge: '📜 CERTIFICATE', colorClass: 'text-amber-600 border-amber-100 bg-amber-50/50' },
  trophy: { icon: 'RiTrophyLine', gradient: 'from-orange-400 to-orange-600', badge: '🏆 TROPHY WINNER', colorClass: 'text-orange-600 border-orange-100 bg-orange-50/50' },
  participation: { icon: 'RiMedalLine', gradient: 'from-emerald-400 to-emerald-600', badge: '🎖️ PARTICIPATION', colorClass: 'text-emerald-600 border-emerald-100 bg-emerald-50/50' },
  medal: { icon: 'RiMedal2Line', gradient: 'from-rose-400 to-rose-600', badge: '🥇 MEDAL ACHIEVEMENT', colorClass: 'text-rose-600 border-rose-100 bg-rose-50/50' },
  other: { icon: 'RiFileTextLine', gradient: 'from-slate-400 to-slate-600', badge: '📎 SUPPORTING DOC', colorClass: 'text-slate-600 border-slate-100 bg-slate-50/50' },
};

const HKN_EVENTS = [
  {
    id: 'open-khel-nursery-selection-trials',
    title: 'Open Khel Nursery Selection Trials',
    schedule: 'April – May',
    description: 'Open merit-based fitness and handball skill trials for boys and girls aged 8–19 at HKN Sarsa Ground, VPO Sarsa.',
  },
  {
    id: 'saturday-open-practice-talent-scrimmages',
    title: 'Saturday Open Practice & Talent Scrimmages',
    schedule: 'Every Saturday',
    description: 'Open weekend match sessions for emerging athletes and parents at HKN Sarsa Court, Pehowa.',
  },
  {
    id: 'inter-village-open-youth-handball-tournament',
    title: 'Inter-Village & Open Youth Handball Tournament',
    schedule: 'Winter Season',
    description: 'Open regional tournament for youth teams and external players at Govt. Sr. Sec. School Ground, Sarsa.',
  },
  {
    id: 'bharat-gaurav-samman-felicitation',
    title: 'Bharat Gaurav Samman Felicitation',
    schedule: 'January 31, 2025',
    description: 'Founder and Coach Rajender Kumar was honoured for grassroots youth sports mentorship (Disha Marg & SSP Patiala Honour).',
  },
  {
    id: 'haryana-state-district-handball-championships',
    title: 'Haryana State & District Handball Championships',
    schedule: '2024 – 2025 Season',
    description: 'HKN Sarsa athletes represented Sarsa at district and state-level handball championships in Kurukshetra & Haryana.',
  },
];

const AchievementAddForm = ({ setFormData }) => {
  const [selectedTitle, setSelectedTitle] = useState('');
  const [customTitle, setCustomTitle]     = useState('');
  const [achDate, setAchDate]             = useState('');
  const [achDesc, setAchDesc]             = useState('');
  const [selectedEvent, setSelectedEvent] = useState('');
  const [proofUrl, setProofUrl]           = useState('');
  const [proofName, setProofName]         = useState('');
  const [proofType, setProofType]         = useState('');
  const [added, setAdded]                 = useState(false);

  const handleProofChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert('Proof file must be 5 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProofUrl(reader.result || '');
      setProofName(file.name);
      setProofType(file.type || '');
    };
    reader.readAsDataURL(file);
  };

  const clearProof = () => {
    setProofUrl('');
    setProofName('');
    setProofType('');
  };

  const handleAdd = () => {
    const finalTitle = selectedTitle === 'Other' ? customTitle.trim() : selectedTitle;
    if (!finalTitle || !achDate) {
      alert('Achievement title and date are required.');
      return;
    }

    const newAch = {
      title: finalTitle,
      date: achDate,
      description: achDesc,
      stamp: 'HKN SARSA',
      ...(selectedEvent ? { eventName: selectedEvent } : {}),
      ...(proofUrl ? { proofUrl, proofName, proofType } : {}),
    };
    setFormData(prev => ({
      ...prev,
      achievements: [...(prev.achievements || []), newAch]
    }));

    // Reset form
    setSelectedTitle('');
    setCustomTitle('');
    setAchDate('');
    setAchDesc('');
    setSelectedEvent('');
    clearProof();

    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };


  return (
    <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 border-2 border-indigo-100 rounded-[3rem] p-8 sm:p-12 space-y-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-200/30 rounded-full blur-3xl -mr-16 -mt-16" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-200/30 rounded-full blur-3xl -ml-16 -mb-16" />

      <div className="relative z-10 flex items-center gap-4 mb-2">
        <div className="w-14 h-14 bg-indigo-600 text-white rounded-[2rem] flex items-center justify-center shadow-xl shadow-indigo-500/30 transform rotate-6 hover:rotate-0 transition-transform duration-300">
          <RiAddLine size={24} />
        </div>
        <div>
          <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">Add Your Achievement</h4>
          <p className="text-[10px] text-slate-400 font-bold mt-0.5">Will be saved when you click Save Changes</p>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-2">
          <label className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 ml-0.5">Achievement Title</label>
          <select
            value={selectedTitle}
            onChange={(e) => { setSelectedTitle(e.target.value); setCustomTitle(''); }}
            className="w-full px-6 py-5 rounded-2xl border-2 border-indigo-100 bg-white text-slate-800 font-black outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 transition-all appearance-none cursor-pointer"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1.5rem center', backgroundSize: '1.2em 1.2em' }}
          >
            <option value="">— Select an Achievement —</option>
            {ACHIEVEMENT_PRESETS.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Custom title if "Other" selected */}
        {selectedTitle === 'Other' && (
          <div className="space-y-2 md:col-span-2">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Custom Title</label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="e.g. Regional Karate Championship Winner 2024"
              className="w-full px-5 py-4 rounded-2xl border border-blue-100 bg-white text-slate-700 font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 transition-all"
            />
          </div>
        )}

        {/* Event (auto-fills description) */}
        <div className="space-y-2 md:col-span-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">
            Event <span className="normal-case text-slate-300">(optional · auto-fills event description)</span>
          </label>
          <select
            value={selectedEvent}
            onChange={(e) => {
              const title = e.target.value;
              setSelectedEvent(title);
              const ev = HKN_EVENTS.find((item) => item.title === title);
              if (ev) {
                if (!achDesc) setAchDesc(ev.description);
                if (!achDate) setAchDate(ev.schedule);
              }
            }}
            className="w-full px-5 py-4 rounded-2xl border border-blue-100 bg-white text-slate-700 font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 transition-all"
          >
            <option value="">— Link to an HKN Sarsa Event (optional) —</option>
            {HKN_EVENTS.map((ev) => (
              <option key={ev.id} value={ev.title}>{ev.title}</option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Date / Year</label>
          <input
            type="text"
            value={achDate}
            onChange={(e) => setAchDate(e.target.value)}
            placeholder="e.g. March 2024"
            className="w-full px-5 py-4 rounded-2xl border border-blue-100 bg-white text-slate-700 font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 transition-all"
          />
        </div>

        {/* Description */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Description <span className="normal-case text-slate-300">(optional)</span></label>
          <input
            type="text"
            value={achDesc}
            onChange={(e) => setAchDesc(e.target.value)}
            placeholder="Brief detail about this achievement..."
            className="w-full px-5 py-4 rounded-2xl border border-blue-100 bg-white text-slate-700 font-bold outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-400 transition-all"
          />
        </div>

        {/* Optional Proof Upload */}
        <div className="space-y-2 md:col-span-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">
            Certificate / Highlight Proof <span className="normal-case text-slate-300">(optional · Image or PDF, max 5 MB)</span>
          </label>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={handleProofChange}
            className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-dashed border-blue-200 bg-white text-slate-600 text-xs font-bold outline-none file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:tracking-wider file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100 cursor-pointer"
          />
          {proofUrl && (
            <div className="flex items-center justify-between gap-3 mt-2 p-3 bg-white rounded-2xl border border-blue-100">
              <div className="flex items-center gap-3 min-w-0">
                {proofType.startsWith('image/') ? (
                  <img src={proofUrl} alt="Achievement proof preview" className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <RiFileTextLine size={20} />
                  </div>
                )}
                <span className="text-xs font-bold text-slate-700 truncate">{proofName}</span>
              </div>
              <button type="button" onClick={clearProof} className="text-xs font-black text-red-500 hover:text-red-700 uppercase tracking-wider shrink-0 px-2">
                Remove
              </button>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className={`flex items-center justify-center gap-2 w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 ${
          added
            ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200'
            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 hover:shadow-blue-300'
        }`}
      >
        {added ? <><RiCheckLine size={18} /> Added! Save Changes to Confirm</> : <><RiAddLine size={18} /> Add Achievement</>}
      </button>
    </div>
  );
};

const ProfilePage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, setUser, logout } = useAuth();
  const _hknRole = String(user?.role || '').toLowerCase();
  const _isBlockedProfileRole = ['visitor', 'coach', 'owner'].includes(_hknRole);
  useEffect(() => {
    if (_isBlockedProfileRole) {
      navigate(_hknRole === 'visitor' ? '/' : '/verifications', { replace: true });
    }
  }, [_isBlockedProfileRole, _hknRole, navigate]);
  const isUnverifiedPlayer = Boolean(
    user &&
    !['coach', 'owner', 'admin', 'visitor'].includes(user.role) &&
    !user.isVerified &&
    user.verificationStatus !== 'approved' &&
    user.verificationStatus !== 'verified'
  );
  const [isEditing, setIsEditing] = useState(false);
  const initialTab = searchParams.get('tab') || (searchParams.has('tab-id-card') ? 'id-card' : 'personal');
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [formData, setFormData] = useState({
    bio: user?.bio || '',
    skillsText: Array.isArray(user?.skills) ? user.skills.join(', ') : '',});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [registrations, setRegistrations] = useState([]);
  const [uploadingStates, setUploadingStates] = useState({}); // { field: 'loading' | 'success' | 'error' }
  const [uploadErrors, setUploadErrors] = useState({}); // { field: errorMessage }

  const [showComingSoon, setShowComingSoon] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: '',
    otp: ''
  });
  const [otpSent, setOtpSent] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [selectedReg, setSelectedReg] = useState(null);

  // Password Visibility Toggles
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  
  // Custom Doc State
  const [customDocName, setCustomDocName] = useState('');
  const [customDocFile, setCustomDocFile] = useState(null);
  const [payingReg, setPayingReg] = useState(null);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const upcomingRegistrationCount = registrations.filter((reg) => {
    const eventDate = reg.event?.date ? new Date(reg.event.date) : null;
    return String(reg.status || '').toLowerCase() !== 'cancelled' && eventDate && !Number.isNaN(eventDate.getTime()) && eventDate >= todayStart;
  }).length;
  const pastRegistrationCount = registrations.filter((reg) => {
    const eventDate = reg.event?.date ? new Date(reg.event.date) : null;
    return String(reg.status || '').toLowerCase() === 'cancelled' || (eventDate && !Number.isNaN(eventDate.getTime()) && eventDate < todayStart);
  }).length;

  const allTabs = [
    { id: 'personal', label: 'Personal', icon: <RiUserLine />, roles: ['admin', 'athlete', 'player', 'coach', 'owner', 'viewer', 'user'] },
    { id: 'club', label: 'Club Info', icon: <RiShieldUserLine />, roles: ['club', 'admin'] },
    { id: 'contact', label: 'Contact', icon: <RiMapPinLine />, roles: ['admin', 'athlete', 'player', 'coach', 'club', 'owner', 'viewer', 'user'] },
    { id: 'documents', label: 'Documents', icon: <RiFileTextLine />, roles: ['admin', 'athlete', 'player', 'coach', 'owner', 'viewer', 'user'] },
    { id: 'events', label: 'Events Hub', icon: <RiCalendarCheckLine />, roles: ['admin', 'athlete', 'player', 'coach', 'club', 'owner', 'viewer', 'user'] },
    { id: 'achievements', label: 'Achievements', icon: <RiTrophyLine />, roles: ['admin', 'athlete', 'player', 'coach', 'club', 'owner', 'viewer', 'user'] },
    { id: 'id-card', label: 'ID Card', icon: <RiDownload2Line />, roles: ['admin', 'athlete', 'player', 'coach', 'owner', 'viewer', 'user'] },
    { id: 'security', label: 'Security', icon: <RiLockPasswordLine />, roles: ['admin', 'athlete', 'player', 'coach', 'club', 'owner', 'viewer', 'user'] },
  ];

  const tabs = allTabs.filter(tab => tab.roles.includes(user?.role));

  useEffect(() => {
    if (!user) return;
    const fallbackTab = tabs[0]?.id || 'personal';
    const requestedTab = searchParams.get('tab') || (searchParams.has('tab-id-card') ? 'id-card' : fallbackTab);
    const nextTab = tabs.some((tab) => tab.id === requestedTab) ? requestedTab : fallbackTab;
    if (activeTab !== nextTab) setActiveTab(nextTab);
    if (searchParams.get('tab') !== nextTab || searchParams.has('tab-id-card')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('tab', nextTab);
      nextParams.delete('tab-id-card');
      setSearchParams(nextParams, { replace: true });
    }
  }, [user, activeTab, searchParams, setSearchParams, tabs]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', tabId);
    nextParams.delete('tab-id-card');
    setSearchParams(nextParams, { replace: true });
  };

  useEffect(() => {
    if (user) {
      setFormData(user);
      if (!user.isLocalHknUser) {
        fetchRegistrations();
      }
    }
  }, [user]);

  const fetchRegistrations = async () => {
    try {
      const response = await api.get('/user-events/my-registrations');
      setRegistrations(Array.isArray(response.data) ? response.data : (response.data?.registrations || []));
    } catch (error) {
      console.error('Error fetching registrations:', error);
    }
  };

  const handleUserCancel = async () => {
    if (!cancelReason.trim()) {
      alert('Please provide a reason for cancellation');
      return;
    }
    setLoading(true);
    try {
      await api.post(`/user-events/cancel/${selectedReg._id}`, { reason: cancelReason });
      setShowCancelModal(false);
      setCancelReason('');
      fetchRegistrations();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel registration');
    } finally {
      setLoading(false);
    }
  };

  const handleReapply = async (eventId, role) => {
    setLoading(true);
    try {
      const response = await api.post(`/user-events/register/${eventId}`, { role });
      alert(response.data.message);
      fetchRegistrations();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to re-apply');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const idCardRegistration = user ? {
    ...(user.registration || {}),
    memberId: user.registration?.memberId || user.memberId || `HKN-${String(user._id || 'USER').slice(-6).toUpperCase()}`,
    role: user.role || user.registration?.role || 'player',
    name: user.registration?.name || `${user.personalInfo?.firstName || ''} ${user.personalInfo?.lastName || ''}`.trim() || user.username,
    dob: user.registration?.dob || (user.personalInfo?.dob ? String(user.personalInfo.dob).split('T')[0] : '') || (user.personalInfo?.birthDate ? String(user.personalInfo.birthDate).split('T')[0] : '') || (user.dob ? String(user.dob).split('T')[0] : ''),
    age: user.registration?.age || user.personalInfo?.age || '',
    fatherName: user.registration?.fatherName || user.guardianInfo?.fatherName || '',
    bloodGroup: user.registration?.bloodGroup || user.personalInfo?.bloodGroup || '',
    gender: user.registration?.gender || user.personalInfo?.gender || '',
    phone: user.registration?.phone || user.contactInfo?.phone || user.contactInfo?.whatsapp || user.phone || '',
    address: user.registration?.address || [
      user.contactInfo?.address?.line1,
      user.contactInfo?.address?.city,
      user.contactInfo?.address?.district,
      user.contactInfo?.address?.state,
      user.contactInfo?.address?.pinCode,
    ].filter(Boolean).join(', '),
    eventName: user.registration?.eventName || 'HKN Sarsa Academy Registration',
    photo: user.registration?.photo || user.personalInfo?.photo || user.documents?.photograph || user.documents?.photo || user.documents?.profilePhoto || user.photo || user.avatar || '',
  } : null;

  if (!user) {
  if (_isBlockedProfileRole) return null;
    return (
      <div className="hkn-profile-page min-h-screen flex items-center justify-center bg-[#f8fafc] px-6">
        <div className="text-center p-10 bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 max-w-md w-full">
          <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <RiInformationLine size={40} />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Not Logged In</h2>
          <p className="text-slate-500 mb-8 font-medium leading-relaxed">Please login or register to access and manage your member profile details.</p>
          <div className="space-y-3">
            <Link to="/login" className="block w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-black transition-all">
              Login
            </Link>
            <Link to="/register" className="block w-full bg-blue-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleNestedChange = (category, field, value) => {
    setFormData(prev => ({
      ...prev,
      [category]: {
        ...(prev[category] || {}),
        [field]: value
      }
    }));
  };

  const handleAddressChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      contactInfo: {
        ...(prev.contactInfo || {}),
        address: {
          ...(prev.contactInfo?.address || {}),
          [field]: value
        }
      }
    }));

    // Auto-fill from PIN code
    if (field === 'pinCode' && value.length === 6) {
      fetch(`https://api.postalpincode.in/pincode/${value}`)
        .then(res => res.json())
        .then(data => {
          if (data[0].Status === 'Success') {
            const postOffice = data[0].PostOffice[0];
            setFormData(prev => ({
              ...prev,
              contactInfo: {
                ...(prev.contactInfo || {}),
                address: {
                  ...(prev.contactInfo?.address || {}),
                  city: postOffice.Block || postOffice.Name,
                  district: postOffice.District,
                  state: postOffice.State,
                  village: postOffice.Block || '',
                  postOffice: postOffice.Name || '',
                  pinCode: value
                }
              }
            }));
          }
        })
        .catch(err => console.error('PIN code lookup failed:', err));
    }
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({ ...prev, [field]: value }));
  };

  const updatePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      alert('New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/change-password', {
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
        otp: passwordData.otp
      });
      alert('Password updated successfully!');
      setPasswordData({ oldPassword: '', newPassword: '', confirmNewPassword: '', otp: '' });
      setOtpSent(false);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const handleDocumentChange = async (field, file) => {
    if (!file) return;

    // Reject PDFs — only JPG/PNG allowed
    const allowedTypes = ['image/jpeg', 'image/png'];
    if (!allowedTypes.includes(file.type)) {
      setUploadErrors(prev => ({ ...prev, [field]: '❌ PDF not allowed. Please upload a JPG or PNG image.' }));
      // Reset the input
      return;
    }

    // Clear any previous error
    setUploadErrors(prev => ({ ...prev, [field]: null }));
    setUploadingStates(prev => ({ ...prev, [field]: 'loading' }));

    try {
      const secureUrl = await uploadToCloudinary(file);
      
      setFormData(prev => ({
        ...prev,
        documents: {
          ...(prev.documents || {}),
          [field]: secureUrl
        }
      }));
      setUploadingStates(prev => ({ ...prev, [field]: 'success' }));
    } catch (error) {
      console.error(`Error uploading ${field}:`, error);
      setUploadingStates(prev => ({ ...prev, [field]: 'error' }));
      setUploadErrors(prev => ({ ...prev, [field]: `Upload failed: ${error.message}` }));
    }
  };

  const handleUpdateProfile = async () => {
    setLoading(true);
    setSuccess(false);

    // Check if any uploads are still in progress
    const isStillUploading = Object.values(uploadingStates).some(state => state === 'loading');
    if (isStillUploading) {
      alert("Please wait for all document uploads to complete before saving.");
      setLoading(false);
      return;
    }

    const saveLocally = () => {
      const firstName = formData.personalInfo?.firstName ?? user.personalInfo?.firstName ?? '';
      const lastName = formData.personalInfo?.lastName ?? user.personalInfo?.lastName ?? '';
      const fullName = `${firstName} ${lastName}`.trim() || user.username;
      const addrObj = formData.contactInfo?.address || user.contactInfo?.address || {};
      const mergedAddress = [addrObj.line1, addrObj.city, addrObj.district, addrObj.state, addrObj.pinCode]
        .filter(Boolean)
        .join(', ');

      const updatedRegistration = {
        ...(user.registration || {}),
        ...(formData.registration || {}),
        name: fullName,
        gender: formData.personalInfo?.gender ?? user.registration?.gender ?? '',
        bloodGroup: formData.personalInfo?.bloodGroup ?? user.registration?.bloodGroup ?? '',
        dob: formData.personalInfo?.birthDate
          ? String(formData.personalInfo.birthDate).split('T')[0]
          : (user.registration?.dob || ''),
        fatherName: formData.guardianInfo?.fatherName ?? user.registration?.fatherName ?? '',
        motherName: formData.guardianInfo?.motherName ?? user.registration?.motherName ?? '',
        phone: formData.contactInfo?.phone ?? user.registration?.phone ?? '',
        address: mergedAddress || user.registration?.address || '',
        photo: formData.documents?.photograph || user.registration?.photo || user.documents?.photograph || '',
      };

      const updatedUser = {
        ...user,
        ...formData,
        username: fullName,
        registration: updatedRegistration,
      };

      try {
        localStorage.setItem('hknSarsaActiveUser', JSON.stringify(updatedUser));
        localStorage.setItem('hknSarsaLatestRegistration', JSON.stringify(updatedRegistration));
        const users = JSON.parse(localStorage.getItem('hknSarsaUsers') || '[]');
        const emailKey = (updatedUser.email || updatedUser.contactInfo?.email || '').trim().toLowerCase();
        const nextUsers = users.map((u) =>
          (u.email || '').trim().toLowerCase() === emailKey
            ? { ...updatedUser, password: u.password }
            : u
        );
        localStorage.setItem('hknSarsaUsers', JSON.stringify(nextUsers));
      } catch (storageErr) {
        console.warn('Could not persist full profile locally:', storageErr);
      }

      setUser(updatedUser);
      setFormData(updatedUser);
      setIsEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setUploadingStates({});
    };

    try {
      if (user.isLocalHknUser) {
        saveLocally();
        return;
      }
      const response = await api.put('/auth/profile', formData);
      setUser(response.data);
      setIsEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      setUploadingStates({}); // Clear upload states after success
    } catch (error) {
      console.warn('Backend update failed, saving profile changes locally:', error);
      saveLocally();
    } finally {
      setLoading(false);
    }
  };
return (
    <div className="hkn-profile-page min-h-screen bg-[#f8fafc] py-16 lg:py-24 font-sans">
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 gap-8">
          <div className="space-y-4 w-full">
            <div className="flex flex-wrap items-center gap-3">
              <span className="bg-slate-900 text-white text-[10px] font-black px-4 py-1.5 rounded-xl uppercase tracking-widest flex items-center gap-2">
                <RiShieldUserLine size={14} className="text-blue-400" />
                {user.role} Member
              </span>
              
              {/* Verification Badge */}
              {user.isVerified ? (
                <span className="bg-emerald-500 text-white text-[10px] font-black px-4 py-1.5 rounded-xl uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-emerald-500/20">
                  <RiCheckLine size={14} /> Verified Profile
                </span>
              ) : (
                <span className={`text-[10px] font-black px-4 py-1.5 rounded-xl uppercase tracking-widest flex items-center gap-2 border-2 ${
                  user.verificationStatus === 'rejected' 
                  ? 'bg-red-50 text-red-600 border-red-100' 
                  : 'bg-amber-50 text-amber-600 border-amber-100'
                }`}>
                  {user.verificationStatus === 'rejected' ? <RiErrorWarningLine size={14} /> : <RiLoader4Line className="animate-spin" size={14} />}
                  {user.verificationStatus === 'rejected' ? 'Rejected' : 'Verification Pending'}
                </span>
              )}

              {success && (
                <span className="flex items-center gap-1.5 text-blue-600 text-[10px] font-black uppercase tracking-widest animate-pulse ml-2">
                  <RiCheckLine size={16} /> Changes Saved Successfully
                </span>
              )}
            </div>
            <h1 className="text-5xl lg:text-7xl font-black text-slate-900 tracking-tight leading-[0.9]">
              Member <span className="text-blue-600">Profile.</span>
            </h1>
            <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-xs">
              Manage your HKN Sarsa registration details
            </p>
          </div>
          
          <div className="flex items-center gap-4 w-full lg:w-auto">
            
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          
          <div className="lg:col-span-1 self-start space-y-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-[2.5rem] p-4 shadow-xl shadow-slate-200/40 border border-slate-100">
              <div className="flex flex-col gap-2">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    aria-current={activeTab === tab.id ? 'page' : undefined}
                    className={`flex items-center gap-4 px-6 py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all duration-300 ${
                      activeTab === tab.id 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                        : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-lg">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 rounded-4xl p-12 text-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-blue-600/20 transition-all duration-700" />
              
              <div className="relative z-10 mb-6">
                {user.documents?.photograph ? (
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-blue-500/30 shadow-2xl shadow-blue-500/20 group-hover:scale-105 transition-transform duration-500">
                    <img 
                      src={user.documents.photograph} 
                      alt={user.username} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center text-blue-400">
                    <RiShieldUserLine size={32} />
                  </div>
                )}
              </div>

              <h4 className="text-lg font-black leading-tight mb-2 relative z-10">Member Status</h4>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-6 relative z-10">Registered since {new Date(user.createdAt).toLocaleDateString()}</p>
              <div className="flex items-center gap-2 relative z-10">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-green-400">Active Account</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            {/* Status Alert Banner */}
            {(user.verificationStatus === 'pending' || user.verificationStatus === 'rejected') && (
                <div className={`mb-10 p-8 rounded-[2rem] border flex items-center gap-6 animate-fade-in ${
                user.verificationStatus === 'rejected' 
                ? 'bg-red-50 border-red-100 text-red-900' 
                : 'bg-amber-50 border-amber-100 text-amber-900'
              }`}>
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-xl ${
                   user.verificationStatus === 'rejected' ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'
                }`}>
                  <RiInformationLine size={32} />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-black uppercase tracking-tight leading-tight mb-1">
                    {user.verificationStatus === 'rejected' ? 'Profile Verification Rejected' : 'Profile Verification in Progress'}
                  </h4>
                  <p className="text-sm font-bold opacity-70 leading-relaxed">
                    {user.verificationStatus === 'rejected' 
                      ? 'Admin has rejected your profile. Please check your documents and re-submit for review.' 
                      : 'Your profile is currently waiting for Admin verification. You will be able to join events once verified.'}
                  </p>
                  
                  {user.adminMessage && (
                    <div className="mt-4 p-4 bg-white/50 rounded-2xl border border-amber-200">
                      <p className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-1">Note from Admin:</p>
                      <p className="text-xs font-bold text-amber-900 leading-relaxed">"{user.adminMessage}"</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className={`bg-white rounded-3xl lg:rounded-[2.5rem] p-4 sm:p-6 lg:p-10 shadow-2xl shadow-slate-200/40 border border-slate-100 ${activeTab === 'events' ? '' : 'lg:min-h-[600px]'}`}>
              {activeTab === 'id-card' && idCardRegistration && (
                <div className="hkn-profile-id-embed animate-in fade-in duration-500">
                  <HknSarsaIDCard canDownload={!isUnverifiedPlayer} registration={idCardRegistration} logo={logo} />
                </div>
              )}
              
              {['personal', 'contact', 'club'].includes(activeTab) && (
                <div className="sticky top-[64px] z-20 -mx-4 sm:-mx-6 lg:mx-0 px-4 sm:px-6 lg:px-0 py-3 mb-5 bg-white/95 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 rounded-t-3xl">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">
                      {activeTab === 'personal' ? 'Personal Details' : activeTab === 'contact' ? 'Contact & Address' : 'Club Information'}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      {isEditing ? 'Make your changes below, then save or discard.' : 'Click Edit to update any detail in this section.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {success && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
                        <RiCheckLine size={14} /> Saved
                      </span>
                    )}
                    {!isEditing ? (
                      <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#061829] hover:bg-[#0e4a7b] text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                      >
                        <RiEditLine size={14} /> Edit
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => { setFormData(user); setIsEditing(false); }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                        >
                          Discard
                        </button>
                        <button
                          type="button"
                          onClick={handleUpdateProfile}
                          disabled={loading}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-60 shadow-sm"
                        >
                          {loading ? <RiLoader4Line className="animate-spin" size={14} /> : <RiCheckLine size={15} />}
                          {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'personal' && (
                <div className="space-y-5 animate-in fade-in duration-500">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5">
                    <InputField 
                      label="First Name" 
                      value={formData.personalInfo?.firstName} 
                      onChange={(val) => handleNestedChange('personalInfo', 'firstName', val)}
                      readOnly={!isEditing}
                      info={user.isVerified ? "Editable (verified)" : null}
                    />
                    <InputField 
                      label="Last Name (Optional)" 
                      value={formData.personalInfo?.lastName} 
                      onChange={(val) => handleNestedChange('personalInfo', 'lastName', val)}
                      readOnly={!isEditing}
                      info={user.isVerified ? "Editable (verified)" : null}
                    />
                    <SelectField 
                      label="Gender" 
                      value={formData.personalInfo?.gender} 
                      onChange={(val) => handleNestedChange('personalInfo', 'gender', val)}
                      options={[
                        { label: 'Male', value: 'Male' },
                        { label: 'Female', value: 'Female' },
                        { label: 'Other', value: 'Other' }
                      ]}
                      readOnly={!isEditing}
                      info={user.isVerified ? "Editable (verified)" : "Editable"}
                    />
                    {(user.role === 'athlete' || user.role === 'coach' || user.role === 'admin') && (
                        <SelectField 
                            label="Blood Group" 
                            value={formData.personalInfo?.bloodGroup} 
                            onChange={(val) => handleNestedChange('personalInfo', 'bloodGroup', val)}
                            options={[
                                { label: 'A +', value: 'A+' },
                                { label: 'A -', value: 'A-' },
                                { label: 'B +', value: 'B+' },
                                { label: 'B -', value: 'B-' },
                                { label: 'O +', value: 'O+' },
                                { label: 'O -', value: 'O-' },
                                { label: 'AB +', value: 'AB+' },
                                { label: 'AB -', value: 'AB-' },
                                { label: 'Unknown', value: 'Unknown' }
                            ]}
                            readOnly={!isEditing}
                            info={user.isVerified ? "Editable (verified)" : null}
                        />
                    )}
                    <div className="md:col-span-2 mt-2 p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[10px] font-black uppercase tracking-widest text-[#0b223d]">About Me (Public Profile)</label>
                          <span className="text-[10px] font-bold text-slate-400">{(formData.bio || '').length}/140</span>
                        </div>
                        <textarea
                          rows={2}
                          maxLength={140}
                          readOnly={!isEditing}
                          value={formData.bio || ''}
                          onChange={(e) => setFormData({ ...formData, bio: e.target.value.slice(0, 140) })}
                          placeholder="Short intro (max 20 words) shown beside your photo"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0b223d] resize-none focus:border-[#0b223d] focus:outline-none disabled:opacity-70"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-[#0b223d] mb-1">Skills (max 4, comma-separated)</label>
                        <input
                          type="text"
                          readOnly={!isEditing}
                          value={formData.skillsText !== undefined ? formData.skillsText : (Array.isArray(formData.skills) ? formData.skills.join(', ') : '')}
                          onChange={(e) => {
                            const txt = e.target.value;
                            const arr = txt.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 4);
                            setFormData({ ...formData, skillsText: txt, skills: arr });
                          }}
                          placeholder="e.g. Speed, Passing, Shooting, Defense"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0b223d] focus:border-[#0b223d] focus:outline-none"
                        />
                      </div>
                    </div>
                    <InputField 
                        label="Birth Date" 
                        type="date"
                        value={formData.personalInfo?.birthDate ? formData.personalInfo.birthDate.split('T')[0] : ''} 
                        onChange={(val) => handleNestedChange('personalInfo', 'birthDate', val)}
                        readOnly={!isEditing}
                        info={user.isVerified ? "Editable (verified)" : null}
                    />
                    <InputField 
                        label="Aadhaar Number" 
                        value={formData.personalInfo?.aadhaarNumber} 
                        onChange={(val) => handleNestedChange('personalInfo', 'aadhaarNumber', val)}
                        readOnly={!isEditing}
                        info={user.isVerified ? "Editable (verified)" : null}
                        placeholder="12-digit Aadhaar Number"
                        maxLength={12}
                        maskToggle
                        revealed={showAadhaar}
                        onToggleReveal={() => setShowAadhaar((visible) => !visible)}
                    />
                    {(user.role === 'athlete' || user.role === 'admin') && (
                      <>
                        <InputField 
                          label="Father's Name" 
                          value={formData.guardianInfo?.fatherName} 
                          onChange={(val) => handleNestedChange('guardianInfo', 'fatherName', val)}
                          readOnly={!isEditing}
                          info={user.isVerified ? "Editable (verified)" : null}
                        />
                        <InputField 
                          label="Mother's Name" 
                          value={formData.guardianInfo?.motherName} 
                          onChange={(val) => handleNestedChange('guardianInfo', 'motherName', val)}
                          readOnly={!isEditing}
                          info={user.isVerified ? "Editable (verified)" : null}
                        />
                        <InputField 
                          label="Guardian Name" 
                          value={formData.guardianInfo?.guardianName} 
                          onChange={(val) => handleNestedChange('guardianInfo', 'guardianName', val)}
                          readOnly={!isEditing}
                          info={user.isVerified ? "Editable (verified)" : null}
                          placeholder="If not Father/Mother"
                        />
                      </>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'club' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="rounded-3xl bg-gradient-to-br from-[#0b223d] to-[#10375c] text-white p-6 md:p-8 shadow-lg">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#f7d229]">Registered Club / Team</p>
                        <h4 className="text-2xl md:text-3xl font-black tracking-tight mt-1">{formData.clubInfo?.clubName || 'Club / Team'}</h4>
                        <p className="text-xs font-medium text-slate-200 mt-1">
                          Representative: <span className="font-bold text-white">{formData.clubInfo?.contactPerson || 'Not provided'}</span>
                        </p>
                      </div>
                      <span className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${user?.isVerified || user?.verificationStatus === 'approved' ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/30' : 'bg-[#f7d229]/20 text-[#f7d229] border border-[#f7d229]/40'}`}>
                        {user?.isVerified || user?.verificationStatus === 'approved' ? 'Verified' : 'Pending Verification'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-5">
                      {formData.clubInfo?.category && (
                        <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-bold">{formData.clubInfo.category}</span>
                      )}
                      {formData.clubInfo?.genderCategory && (
                        <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-bold">{formData.clubInfo.genderCategory === 'Male' ? 'Boys / Men' : formData.clubInfo.genderCategory === 'Female' ? 'Girls / Women' : formData.clubInfo.genderCategory}</span>
                      )}
                      {formData.clubInfo?.teamSize && (
                        <span className="px-3 py-1 rounded-full bg-[#f7d229]/20 text-[#f7d229] text-xs font-bold">{formData.clubInfo.teamSize} Players</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <InputField
                      label="Club / Team Name"
                      value={formData.clubInfo?.clubName}
                      onChange={(val) => handleNestedChange('clubInfo', 'clubName', val)}
                      readOnly={!isEditing}
                      placeholder="Enter Club Name"
                    />
                    <InputField
                      label="Contact Person"
                      value={formData.clubInfo?.contactPerson}
                      onChange={(val) => handleNestedChange('clubInfo', 'contactPerson', val)}
                      readOnly={!isEditing}
                      placeholder="Full Name of Representative"
                    />
                    <div><label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1 ml-0.5">Age Category</label><select disabled={!isEditing} value={formData.clubInfo?.category || ''} onChange={(e) => handleNestedChange('clubInfo', 'category', e.target.value)} className={`w-full rounded-xl border px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold transition ${isEditing ? 'border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#10375c]/20' : 'border-slate-100 bg-slate-50 text-slate-700 cursor-default'}`}><option value="">Select Age Category</option><option value="Under-14">Under-14</option><option value="Under-17">Under-17</option><option value="Under-19">Under-19</option><option value="Senior / Open">Senior / Open</option><option value="Mixed">Mixed</option></select></div>
                    <div><label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1 ml-0.5">Gender Category</label><select disabled={!isEditing} value={formData.clubInfo?.genderCategory || ''} onChange={(e) => handleNestedChange('clubInfo', 'genderCategory', e.target.value)} className={`w-full rounded-xl border px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold transition ${isEditing ? 'border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#10375c]/20' : 'border-slate-100 bg-slate-50 text-slate-700 cursor-default'}`}><option value="">Select Gender Category</option><option value="Male">Boys / Men</option><option value="Female">Girls / Women</option><option value="Mixed">Mixed</option></select></div>
                    <InputField
                      label="Approx. Team Size"
                      value={formData.clubInfo?.teamSize || ''}
                      onChange={(val) => handleNestedChange('clubInfo', 'teamSize', val)}
                      readOnly={!isEditing}
                      placeholder="Number of players"
                    />
                    <InputField
                      label="Club Phone / WhatsApp"
                      value={formData.clubInfo?.phone || formData.contactInfo?.phone || ''}
                      onChange={(val) => handleNestedChange('clubInfo', 'phone', val)}
                      readOnly={!isEditing}
                      placeholder="10-digit mobile number"
                    />
                    <InputField
                      label="Official Email"
                      value={formData.contactInfo?.email || user?.email || ''}
                      onChange={() => {}}
                      readOnly
                      placeholder="club@example.com"
                    />
                    <div className="md:col-span-2 rounded-2xl bg-slate-50 border border-slate-100 p-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Club Address / Location</p>
                      <p className="text-sm font-bold text-slate-800 break-words leading-relaxed">
                        {formData.contactInfo?.address?.street || [formData.contactInfo?.city || formData.contactInfo?.address?.city, formData.contactInfo?.district || formData.contactInfo?.address?.district, formData.contactInfo?.state || formData.contactInfo?.address?.state, formData.contactInfo?.pincode || formData.contactInfo?.address?.pincode].filter(Boolean).join(', ') || 'Not provided'}
                      </p>
                    </div>
                  </div>
                </div>
              )}


              {activeTab === 'contact' && (
                <div className="space-y-5 animate-in fade-in duration-500">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5 border-b border-slate-50 pb-5">
                    <InputField 
                      label="Primary Email" 
                      value={formData.contactInfo?.email} 
                      onChange={(val) => handleNestedChange('contactInfo', 'email', val)}
                      readOnly={!isEditing}
                      info="Editable anytime"
                    />
                    <InputField 
                      label="Primary Phone" 
                      value={formData.contactInfo?.phone} 
                      onChange={(val) => handleNestedChange('contactInfo', 'phone', val)}
                      readOnly={!isEditing}
                      info="Editable anytime"
                    />
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-300">{String(user?.role || "").toLowerCase() === "club" ? "Club Address" : "Residential Address"}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InputField
                        label={String(user?.role || '').toLowerCase() === 'club' ? 'Club Village / City' : 'Village / City'}
                        value={formData.contactInfo?.address?.city || formData.contactInfo?.address?.village || formData.contactInfo?.city || ''}
                        onChange={(val) => handleAddressChange('city', val)}
                        readOnly={!isEditing}
                        placeholder="Village or city name"
                      />
                      <InputField
                        label="P.O. (Post Office)"
                        value={formData.contactInfo?.address?.postOffice || ''}
                        onChange={(val) => handleAddressChange('postOffice', val)}
                        readOnly={!isEditing}
                        placeholder="Post office name"
                      />
                      <InputField
                        label="Teh. (Tehsil)"
                        value={formData.contactInfo?.address?.tehsil || ''}
                        onChange={(val) => handleAddressChange('tehsil', val)}
                        readOnly={!isEditing}
                        placeholder="Tehsil name"
                      />
                      <InputField
                        label="District"
                        value={formData.contactInfo?.address?.district || formData.contactInfo?.district || ''}
                        onChange={(val) => handleAddressChange('district', val)}
                        readOnly={!isEditing}
                        placeholder="District name"
                      />
                      <InputField
                        label="State"
                        value={formData.contactInfo?.address?.state || formData.contactInfo?.state || ''}
                        onChange={(val) => handleAddressChange('state', val)}
                        readOnly={!isEditing}
                        placeholder="State name"
                      />
                      <InputField
                        label="PIN Code"
                        value={formData.contactInfo?.address?.pincode || formData.contactInfo?.address?.pinCode || formData.contactInfo?.pincode || ''}
                        onChange={(val) => handleAddressChange('pincode', val)}
                        readOnly={!isEditing}
                        placeholder="6-digit PIN code"
                      />
                    </div>
                  </div>
                </div>
              )}
               {activeTab === 'documents' && (
                <div className="space-y-5 animate-in fade-in duration-500">
                  {!(['photograph', 'aadhaarFront', 'aadhaarBack', 'dobProof'].every(k => formData.documents?.[k])) && (
                  <div className="bg-amber-50 border border-amber-100 p-6 rounded-3xl mb-8 flex items-start gap-4">
                    <RiInformationLine size={24} className="text-amber-600 shrink-0 mt-1" />
                    <div>
                      <h4 className="text-amber-900 font-black text-sm uppercase tracking-wider mb-1">Compulsory Documents</h4>
                      <p className="text-[11px] text-amber-700 font-bold leading-relaxed">
                        To join tournaments and be verified, you MUST upload all 5 documents below. 
                        Files must be in <span className="underline font-black text-amber-900">JPG or PNG only</span> — PDFs are not accepted. Maximum size: <span className="underline">2MB</span>.
                      </p>
                    </div>
                  </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {(['player', 'athlete', 'coach', 'admin', 'user'].includes(user.role) ? [
                      { key: 'photo', altKey: 'photograph', label: 'Player Photo', required: true, isPhoto: true },
                      { key: 'aadhaarFront', label: 'Aadhaar Card (Front)', required: true },
                      { key: 'aadhaarBack', label: 'Aadhaar Card (Back)', required: true },
                      { key: 'birthCertificate', altKey: 'dobProof', label: 'Birth Certificate', required: true },
                      { key: 'familyId', label: 'Family ID', required: false }
                    ] : []).map((doc) => {
                      const url = formData.documents?.[doc.key] || (doc.altKey ? formData.documents?.[doc.altKey] : '');
                      const uploadStatus = uploadingStates[doc.key];
                      const canEditDoc = doc.isPhoto || !url;
                      
                      return (
                        <div key={doc.key} className={`p-4 sm:p-5 rounded-3xl border flex flex-col gap-4 group hover:shadow-xl transition-all duration-500 ${
                          url ? 'bg-white border-slate-100' : 'bg-slate-50 border-blue-100/50'
                        }`}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-3 min-w-0">
                               <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${
                                 url ? 'bg-emerald-50 text-emerald-500' : 'bg-white text-blue-500'
                               }`}>
                                 {uploadStatus === 'loading' ? (
                                   <RiLoader4Line className="animate-spin" size={24} />
                                 ) : url ? (
                                   <RiCheckLine size={24} />
                                 ) : (
                                   <RiFileTextLine size={24} />
                                 )}
                               </div>
                               <div>
                                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                                   {doc.label} {doc.required && <span className="text-red-500">*</span>}
                                 </p>
                                 <div className="flex items-center gap-1.5 shrink-0">
                                   <p className="font-bold text-slate-700 text-sm">
                                     {uploadStatus === 'loading' ? 'Uploading...' : 
                                      url ? 'Completed' : 'Missing Requirement'}
                                   </p>
                                 </div>
                               </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {url && (
                                  <a 
                                    href={url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                  >
                                    View
                                  </a>
                                )}
                                {canEditDoc && url && (
                                  <label
                                    title="Edit Photo"
                                    aria-label="Edit Photo"
                                    className="relative w-8 h-8 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-[#0b223d] hover:bg-[#0b223d] hover:text-[#f7d229] transition-all shadow-sm cursor-pointer shrink-0"
                                  >
                                    <input
                                      type="file"
                                      accept="image/jpeg,image/png"
                                      disabled={uploadStatus === 'loading'}
                                      className="hidden"
                                      onChange={(e) => handleDocumentChange(doc.key, e.target.files[0])}
                                    />
                                    {uploadStatus === 'loading' ? (
                                      <RiLoader4Line className="animate-spin" size={16} />
                                    ) : (
                                      <RiEditLine size={15} />
                                    )}
                                  </label>
                                )}
                            </div>
                          </div>

                          {canEditDoc && !url && (
                            <div className="space-y-2">
                              <div className="relative">
                                <input 
                                  type="file"
                                  accept="image/jpeg,image/png"
                                  disabled={uploadStatus === 'loading'}
                                  className="absolute inset-0 opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
                                  onChange={(e) => handleDocumentChange(doc.key, e.target.files[0])}
                                />
                                <div className={`flex items-center justify-center gap-2 py-4 bg-white border-2 border-dashed rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                  uploadStatus === 'loading' ? 'border-blue-200 text-blue-400' :
                                  uploadErrors[doc.key] ? 'border-red-200 text-red-400' :
                                  url ? 'border-slate-100 text-slate-400 hover:border-blue-500 hover:text-blue-600' :
                                  'border-blue-200 text-blue-500 hover:bg-blue-50'
                                }`}>
                                  {uploadStatus === 'loading' ? (
                                    <>
                                      <RiLoader4Line className="animate-spin" size={18} />
                                      Uploading...
                                    </>
                                  ) : (
                                    <>
                                      <RiUploadCloud2Line size={18} />
                                      {url ? 'Update (JPG/PNG)' : 'Upload JPG or PNG'}
                                    </>
                                  )}
                                </div>
                              </div>
                              {uploadErrors[doc.key] && (
                                <p className="text-[10px] font-black text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">
                                  {uploadErrors[doc.key]}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {/* Show other existing documents if any (non-primary) */}
                    {Object.keys(formData.documents || {})
                      .filter(() => false)
                      .map((key) => {
                      const url = formData.documents?.[key];
                      const uploadStatus = uploadingStates[key];
                      
                      return (
                        <div key={key} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 flex flex-col gap-6 group hover:bg-white hover:shadow-xl transition-all duration-500">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                               <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-500 shadow-sm">
                                 {uploadStatus === 'loading' ? (
                                   <RiLoader4Line className="animate-spin" size={24} />
                                 ) : (
                                   <RiFileTextLine size={24} />
                                 )}
                               </div>
                               <div>
                                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{key.replace(/([A-Z])/g, ' $1')}</p>
                                 <div className="flex items-center gap-2">
                                   <p className="font-bold text-slate-700 text-sm">
                                     {uploadStatus === 'loading' ? 'Uploading...' : 
                                      uploadStatus === 'success' ? 'Uploaded ✅' :
                                      uploadStatus === 'error' ? 'Upload Failed ❌' :
                                      (url ? 'Registered Document' : 'Not Uploaded')}
                                   </p>
                                 </div>
                               </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {url && typeof url === 'string' && (
                                  <a 
                                    href={url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl font-black text-[10px] uppercase tracking-widest text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                                  >
                                    View
                                  </a>
                                )}
                                {isEditing && !user.isVerified && !['photograph', 'dobProof', 'idProof', 'addressProof', 'signature'].includes(key) && (
                                    <button 
                                        onClick={() => {
                                            const newDocs = { ...formData.documents };
                                            delete newDocs[key];
                                            setFormData({ ...formData, documents: newDocs });
                                        }}
                                        className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                                    >
                                        <RiDeleteBinLine size={16} />
                                    </button>
                                )}
                            </div>
                          </div>

                          {isEditing && !user.isVerified && (
                            <div className="relative">
                              <input 
                                type="file" 
                                disabled={uploadStatus === 'loading'}
                                className="absolute inset-0 opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
                                onChange={(e) => handleDocumentChange(key, e.target.files[0])}
                              />
                              <div className={`flex items-center justify-center gap-2 py-4 bg-white border-2 border-dashed rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                uploadStatus === 'loading' ? 'border-blue-200 text-blue-400' :
                                uploadStatus === 'success' ? 'border-green-200 text-green-600' :
                                'border-slate-200 text-slate-400 hover:border-blue-500 hover:text-blue-600'
                              }`}>
                                {uploadStatus === 'loading' ? (
                                  <>
                                    <RiLoader4Line className="animate-spin" size={18} />
                                    Uploading...
                                  </>
                                ) : (
                                  <>
                                    <RiUploadCloud2Line size={18} />
                                    {uploadStatus === 'success' ? 'Change Again' : 'Change Document'}
                                  </>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    
                    {/* Empty State for documents tab */}
                    {Object.keys(formData.documents || {}).length === 0 && (
                        <div className="col-span-full py-20 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100">
                             <RiFileTextLine className="mx-auto text-slate-200 mb-4" size={48} />
                             <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">No documents uploaded yet</p>
                        </div>
                    )}
                  </div>

                  {/* Add Custom Document Section */}
                  {isEditing && (
                    <div className="mt-12 pt-10 border-t border-slate-100 animate-in slide-in-from-bottom-4 duration-500">
                        <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                            <RiUploadCloud2Line size={20} />
                        </div>
                        <div>
                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Add Additional Documents</h4>
                            <p className="text-[10px] text-slate-400 font-bold tracking-widest">UPLOAD ANY OTHER SUPPORTING FILES</p>
                        </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                            <InputField 
                            label="Document Name" 
                            placeholder="e.g. PAN Card, Medical Certificate..." 
                            value={customDocName}
                            onChange={setCustomDocName}
                            />
                        </div>
                        <div className="sm:w-1/3 pt-6 sm:pt-0">
                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 ml-1">Upload File</label>
                            <div className="relative">
                            <input 
                                type="file" 
                                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                onChange={(e) => setCustomDocFile(e.target.files[0])}
                                disabled={!customDocName.trim()}
                            />
                            <div className={`px-6 py-4 rounded-2xl border-2 border-dashed transition-all flex items-center justify-center gap-2 ${
                                !customDocName.trim() ? 'bg-slate-50 border-slate-100 text-slate-300' : 
                                customDocFile ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-white border-blue-100 text-blue-500 hover:border-blue-300'
                            }`}>
                                {uploadingStates['CUSTOM'] === 'loading' ? (
                                <RiLoader4Line className="animate-spin" size={18} />
                                ) : customDocFile ? (
                                <><RiCheckLine size={18} /> {customDocFile.name.slice(0, 10)}...</>
                                ) : (
                                <><RiUploadCloud2Line size={18} /> Select File</>
                            )}
                            </div>
                            </div>
                        </div>
                        <div className="sm:pt-6">
                            <button 
                            onClick={async () => {
                                if (!customDocName.trim() || !customDocFile) return;
                                setUploadingStates(prev => ({ ...prev, ['CUSTOM']: 'loading' }));
                                try {
                                    const url = await uploadToCloudinary(customDocFile);
                                    const docKey = customDocName.toLowerCase().replace(/\s/g, '');
                                    setFormData(prev => ({
                                        ...prev,
                                        documents: { ...(prev.documents || {}), [docKey]: url }
                                    }));
                                    setCustomDocName('');
                                    setCustomDocFile(null);
                                    setUploadingStates({});
                                } catch (err) {
                                    alert('Failed to upload custom document: ' + err.message);
                                }
                            }}
                            disabled={!customDocName.trim() || !customDocFile || uploadingStates['CUSTOM'] === 'loading'}
                            className="h-[60px] px-8 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-600 transition-all disabled:opacity-50"
                            >
                            Add Record
                            </button>
                        </div>
                        </div>
                    </div>
                  )}
                  
                  {!isEditing && (
                    <div className="p-8 bg-blue-50/50 rounded-3xl border border-blue-100 mt-4">
                      <p className="text-xs font-bold text-blue-600 leading-relaxed text-center">
                        Document updates are currently tracked. To change documents, click "Edit Profile" above.
                      </p>
                    </div>
                  )}
                </div>
               )}

              {activeTab === 'security' && (
                <div className="space-y-12 animate-in fade-in duration-500 max-w-2xl">
                  <div className="bg-blue-50 border border-blue-100 rounded-3xl p-8 mb-4">
                    <div className="flex gap-4 items-start">
                      <RiKeyLine className="text-blue-600 shrink-0" size={24} />
                      <div>
                        <h4 className="text-blue-900 font-black text-sm uppercase tracking-wider mb-1">Update Your Security</h4>
                        <p className="text-[11px] text-blue-700 font-bold leading-relaxed">Enter your current password to update immediately. If you've forgotten it, you can request an OTP below.</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="relative">
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 ml-1">Current Password</label>
                      <div className="relative">
                         <input 
                           type={showOldPass ? "text" : "password"} 
                           className="w-full px-6 py-5 bg-white border border-slate-200 rounded-2xl font-bold shadow-sm outline-none focus:border-blue-500 transition-all pr-16"
                           value={passwordData.oldPassword}
                           onChange={(e) => handlePasswordChange('oldPassword', e.target.value)}
                         />
                         <button onClick={() => setShowOldPass(!showOldPass)} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300">
                           {showOldPass ? <RiEyeOffLine size={20} /> : <RiEyeLine size={20} />}
                         </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5">
                      <div className="relative">
                        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 ml-1">New Password</label>
                        <div className="relative">
                          <input 
                            type={showNewPass ? "text" : "password"} 
                            className="w-full px-6 py-5 bg-white border border-slate-200 rounded-2xl font-bold shadow-sm outline-none focus:border-blue-500 transition-all pr-12"
                            value={passwordData.newPassword}
                            onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                          />
                          <button onClick={() => setShowNewPass(!showNewPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                            {showNewPass ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}
                          </button>
                        </div>
                      </div>
                      <div className="relative">
                        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 ml-1">Confirm New Password</label>
                        <div className="relative">
                          <input 
                            type={showConfirmPass ? "text" : "password"} 
                            className="w-full px-6 py-5 bg-white border border-slate-200 rounded-2xl font-bold shadow-sm outline-none focus:border-blue-500 transition-all pr-12"
                            value={passwordData.confirmNewPassword}
                            onChange={(e) => handlePasswordChange('confirmNewPassword', e.target.value)}
                          />
                          <button onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                            {showConfirmPass ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 space-y-8">
                       <button 
                        onClick={updatePassword}
                        disabled={loading || !passwordData.oldPassword || !passwordData.newPassword}
                        className="w-full py-6 bg-slate-900 text-white rounded-3xl font-black uppercase tracking-[0.3em] text-xs shadow-xl shadow-slate-500/20 hover:bg-black transition-all active:scale-[0.98] disabled:opacity-50"
                      >
                        {loading ? 'Processing...' : 'Update Password Now'}
                      </button>

                      <div className="relative flex items-center justify-center py-4">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-slate-100"></div>
                        </div>
                        <span className="relative bg-white px-6 text-[9px] font-black text-slate-300 uppercase tracking-[0.3em]">OR USE OTP VERIFICATION</span>
                      </div>

                      {otpSent ? (
                        <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
                          <div className="relative">
                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 mb-3 ml-1">One-time verification code</label>
                            <input 
                              type="text" 
                              placeholder="Enter 6-digit OTP"
                              className="w-full px-6 py-6 bg-blue-50/30 border-2 border-blue-100 rounded-3xl font-black text-2xl tracking-[0.5em] text-center outline-none focus:border-blue-500 transition-all"
                              value={passwordData.otp}
                              onChange={(e) => handlePasswordChange('otp', e.target.value)}
                              maxLength={6}
                            />
                          </div>
                          <button 
                            onClick={updatePassword}
                            disabled={loading || !passwordData.otp}
                            className="w-full py-6 bg-blue-600 text-white rounded-3xl font-black uppercase tracking-[0.3em] text-xs shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-[0.98] disabled:opacity-50"
                          >
                            Verify & Update via OTP
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => setShowComingSoon(true)}
                          className="w-full py-5 bg-slate-50 border border-slate-100 text-slate-400 rounded-3xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-white hover:text-blue-600 hover:border-blue-100 transition-all active:scale-[0.98]"
                        >
                          Need help changing your password?
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'events' && (
                <div className="space-y-5 animate-in fade-in duration-500">
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="text-2xl font-black text-[#0b223d] mb-1">Your Events</h3>
                      <p className="text-sm font-medium text-slate-500">Your registrations, upcoming sessions, and past events.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                    {[
                      { label: 'Total registrations', value: registrations.length },
                      { label: 'Upcoming', value: upcomingRegistrationCount },
                      { label: 'Past or cancelled', value: pastRegistrationCount },
                    ].map((item) => (
                      <div key={item.label} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{item.label}</p>
                        <p className="mt-1 text-2xl font-black text-[#0b223d]">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  {registrations.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-amber-300 bg-[#fffdf3] px-6 py-9 sm:py-11 text-center">
                      <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#0b223d] text-[#f7d229]">
                        <RiCalendarCheckLine size={24} />
                      </span>
                      <h4 className="text-lg font-black text-[#0b223d] mb-1">No event registrations yet</h4>
                      <p className="text-sm text-slate-600 mb-5">Browse HKN Sarsa events to find your next opportunity.</p>
                      <Link to="/events" className="inline-flex items-center justify-center rounded-xl bg-[#0b223d] px-5 py-3 font-black uppercase text-[10px] tracking-widest text-[#f7d229] hover:bg-[#123d5d] transition-colors">
                        Browse Events
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6">
                      {registrations.map((reg) => (
                        <div key={reg._id} className="group p-5 sm:p-6 bg-white rounded-2xl border border-slate-200 border-l-4 border-l-[#0b223d] shadow-sm hover:shadow-lg transition-all duration-300">
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex items-center gap-4 w-full">
                               <div>
                                 <div className="flex items-center gap-3 mb-2">
                                   <span className="px-3 py-1 bg-blue-100 text-blue-600 text-[9px] font-black uppercase tracking-[0.2em] rounded-lg">
                                     {reg.role}
                                   </span>
                                   <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                                     Joined on {new Date(reg.registrationDate).toLocaleDateString()}
                                   </span>
                                 </div>
                                 <h4 className="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors cursor-pointer">
                                   {reg.event?.title || 'Event Name Unavailable'}
                                 </h4>
                                 <p className="text-sm font-bold text-slate-500 mt-1">{reg.event?.location || 'Location Unavailable'}</p>
                               </div>
                            </div>
                            
                            <div className="flex flex-wrap items-center justify-center lg:justify-end w-full gap-3 mt-4 lg:mt-0 xl:gap-4">
                              <div className={`px-4 py-2 border rounded-xl font-bold text-[10px] uppercase tracking-wider text-center min-w-[110px] shadow-sm ${
                                reg.status === 'confirmed' 
                                  ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                  : reg.status === 'cancelled' 
                                  ? 'bg-red-50/50 text-red-600 border-red-100' 
                                  : 'bg-slate-50 text-slate-500 border-slate-100'
                              }`}>
                                {reg.status || 'Pending'}
                              </div>

                              <a 
                                href={`/events/${reg.event?._id}`}
                                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-[10px] uppercase tracking-wider text-slate-500 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
                              >
                                Event Info <RiExternalLinkLine size={14} />
                              </a>

                              {/* Action Buttons: Cancel or Re-apply/Re-book */}
                              {reg.status !== 'confirmed' && reg.status !== 'cancelled' && (
                                <button 
                                  onClick={() => setPayingReg(reg)}
                                  className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-[10px] uppercase tracking-wider hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                                >
                                  Pay Now
                                </button>
                              )}
                              {reg.status !== 'cancelled' && reg.event?.registrationDeadline && (new Date() < new Date(reg.event?.registrationDeadline)) && (
                                <button 
                                  onClick={() => {
                                    setSelectedReg(reg);
                                    setShowCancelModal(true);
                                  }}
                                  className="px-5 py-2.5 bg-white border border-red-200 text-red-600 rounded-xl font-bold text-[10px] uppercase tracking-wider hover:bg-red-50 hover:text-red-700 transition-all"
                                >
                                  Cancel Registration
                                </button>
                              )}
                            </div>
                          </div>

                          {reg.status === 'cancelled' && (
                            <div className="mt-8 pt-8 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                              <div className="bg-red-50/50 border border-red-100 p-4 rounded-2xl flex-1">
                                <div className="flex items-center gap-2 text-red-600 text-[10px] font-black uppercase tracking-widest mb-1">
                                  <RiInformationLine /> Cancellation Reason
                                </div>
                                <p className="text-sm text-slate-600 font-bold italic">{reg.cancellationReason || 'No reason provided.'}</p>
                              </div>
                              
                              <div className="flex flex-col sm:flex-row gap-3">
                                {reg.allowReapply ? (
                                  <button
                                    onClick={() => handleReapply(reg.event?._id, reg.role)}
                                    disabled={
                                      loading || 
                                      reg.event?.registrationOpen === false ||
                                      (reg.event?.registrationDeadline && new Date() > new Date(reg.event?.registrationDeadline))
                                    }
                                    className="px-8 py-4 bg-blue-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-500/20 transition-all disabled:opacity-50 shrink-0"
                                  >
                                    {loading ? 'Processing...' : 
                                     (reg.event?.registrationOpen === false || (reg.event?.registrationDeadline && new Date() > new Date(reg.event?.registrationDeadline)))
                                       ? 'Closed'
                                       : 'Fix & Re-Apply'}
                                  </button>
                                ) : (
                                  <a
                                    href={`/events/${reg.event?._id}`}
                                    className="px-8 py-4 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-black shadow-xl shadow-slate-900/20 transition-all text-center"
                                  >
                                    Start New Booking
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'achievements' && (
                isUnverifiedPlayer ? <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '12px', color: '#64748b', fontSize: '14px' }}>Achievements management is locked until your registration is verified by the Coach/Owner.</div> : <PlayerAchievementsManager user={user} />
              )}
            </div>
          </div>
        </div>
      </div>
      {/* User Cancellation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 animate-in slide-in-from-bottom-8 duration-500">
            <div className="p-10 border-b border-slate-50">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6">
                <RiErrorWarningLine size={32} />
              </div>
              <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Cancel Registration?</h2>
              <p className="text-slate-500 font-medium leading-relaxed">
                This will cancel your current booking for <span className="text-slate-900 font-bold">{selectedReg?.event?.title}</span>. Enter a reason below to confirm.
              </p>
            </div>
            
            <div className="p-10 space-y-6">
              <div className="space-y-3">
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">
                  Reason for Cancellation <span className="text-red-500">*</span>
                </label>
                <textarea 
                  rows="3"
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 outline-none focus:bg-white focus:border-red-400 transition-all resize-none"
                  placeholder="Tell us why you are cancelling..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                ></textarea>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <button 
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 py-4 border border-slate-200 rounded-2xl font-black text-[11px] uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all"
                >
                  Keep Booking
                </button>
                <button 
                  onClick={handleUserCancel}
                  disabled={loading || !cancelReason.trim()}
                  className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-red-700 shadow-xl shadow-red-200 transition-all disabled:opacity-50"
                >
                  {loading ? <RiLoader4Line className="animate-spin inline mr-2" /> : 'Confirm Cancel'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {payingReg && payingReg.event && (
        <EventRegistrationModal 
          event={payingReg.event}
          initialRole={payingReg.role}
          onClose={() => setPayingReg(null)}
          onDashboardUpdate={() => {
            fetchRegistrations();
            setPayingReg(null);
          }}
        />
      )}

      {/* Coming Soon Modal for Password Reset */}
      {showComingSoon && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 animate-in slide-in-from-bottom-8 duration-500 flex flex-col max-h-[90vh]">
            <div className="p-6 sm:p-10 border-b border-slate-50 shrink-0">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-50 text-blue-600 rounded-2xl sm:rounded-3xl flex items-center justify-center mb-4 sm:mb-6">
                <RiInformationLine size={28} className="sm:hidden" />
                <RiInformationLine size={32} className="hidden sm:block" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2 tracking-tight">Coming Soon!</h2>
              <p className="text-slate-500 font-bold text-sm sm:text-base leading-relaxed">
                Self-service OTP verification is currently under maintenance.
              </p>
            </div>
            
            <div className="p-6 sm:p-10 space-y-6 overflow-y-auto custom-scrollbar">
              <div className="bg-blue-50/50 p-5 sm:p-8 rounded-[2rem] border border-blue-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl -mr-12 -mt-12" />
                
                <h4 className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-4 flex items-center gap-2">
                   INSTRUCTIONS TO CHANGE PASSWORD
                </h4>
                
                <ul className="space-y-5">
                  <li className="flex gap-4">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white shadow-sm border border-blue-100 flex items-center justify-center shrink-0 text-blue-600 font-black text-[10px] sm:text-xs">
                      1
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-600 leading-relaxed">
                      Take a clear photo of the <span className="text-slate-900 underline decoration-blue-500 decoration-2 underline-offset-4">FRONT SIDE</span> of your Aadhaar Card.
                    </p>
                  </li>
                  <li className="flex gap-4">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white shadow-sm border border-blue-100 flex items-center justify-center shrink-0 text-blue-600 font-black text-[10px] sm:text-xs">
                      2
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-600 leading-relaxed">
                      Go to the <Link to="/contact" className="text-blue-600 hover:text-blue-800 underline underline-offset-4 transition-colors">Contact Form</Link> and raise a query.
                    </p>
                  </li>
                  <li className="flex gap-4">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white shadow-sm border border-blue-100 flex items-center justify-center shrink-0 text-blue-600 font-black text-[10px] sm:text-xs">
                      3
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-600 leading-relaxed">
                      Attach the Aadhaar photo and mention your request.
                    </p>
                  </li>
                </ul>

                <div className="mt-6 p-4 bg-white/60 rounded-2xl border border-blue-50 shadow-sm">
                   <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-slate-400 text-center leading-loose">
                    HKN Sarsa Admin will verify your identity and update your password shortly.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setShowComingSoon(false)}
                className="w-full py-4 sm:py-5 bg-slate-900 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-200 active:scale-[0.98]"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
