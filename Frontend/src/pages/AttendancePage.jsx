import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  RiMapPinLine,
  RiCheckDoubleLine,
  RiCloseCircleLine,
  RiCrosshair2Line,
  RiTeamLine,
  RiCalendarCheckLine,
  RiShieldUserLine,
  RiLockLine,
  RiLockUnlockLine,
  RiEdit2Line,
  RiSearchLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
} from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import {
  HKN_NURSERY_COORDS,
  HKN_ATTENDANCE_RADIUS_M,
  getTodayKey,
  getDistanceMeters,
  formatDistance,
} from '../utils/attendance';
import './hknSarsaAttendance.css';

const rawBase = (import.meta.env.VITE_API_URL || 'https://bn-hknsarsa-backend.onrender.com/api').replace(/\/+$/, '');
const API_BASE = rawBase.endsWith('/api') ? rawBase : `${rawBase}/api`;

const getToken = () => window.localStorage.getItem('token') || '';

const shiftDateKey = (dateKey, delta) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
};

export default function AttendancePage() {
  const todayMax = getTodayKey();
  const { user } = useAuth();
  const role = String(user?.role || '').toLowerCase();
  const isCoachView = ['coach', 'owner', 'admin'].includes(role);
  const isVisitor = role === 'visitor';

  // Player state
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({ present: 0, absent: 0, total: 0, pct: 0 });
  const [allowCoach, setAllowCoach] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [togglingPerm, setTogglingPerm] = useState(false);
  const [lastDistance, setLastDistance] = useState(null);
  const [todayKey, setTodayKey] = useState(getTodayKey());

  // Coach state
  const [selectedDate, setSelectedDate] = useState(getTodayKey());
  const [roster, setRoster] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [savingId, setSavingId] = useState('');
  const [openEditId, setOpenEditId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [permFilter, setPermFilter] = useState('all');

  // Feedback message
  const [notice, setNotice] = useState(null);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 5000);
  };

  const fetchMyAttendance = useCallback(async () => {
    const token = getToken();
    if (!user || !token || isCoachView || isVisitor) return;
    try {
      const res = await fetch(`${API_BASE}/attendance/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setRecords(Array.isArray(data.records) ? data.records : []);
      setStats(data.stats || { present: 0, absent: 0, total: 0, pct: 0 });
      setAllowCoach(Boolean(data.allowCoachAttendance));
      if (data.today) setTodayKey(data.today);
    } catch {
      // ignore transient errors
    }
  }, [user, isCoachView, isVisitor]);

  const fetchRoster = useCallback(async (dateVal) => {
    const token = getToken();
    if (!user || !token || !isCoachView) return;
    setLoadingRoster(true);
    try {
      const res = await fetch(`${API_BASE}/attendance/roster?date=${encodeURIComponent(dateVal)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice('error', data.message || 'Could not load attendance roster.');
        return;
      }
      setRoster(Array.isArray(data.roster) ? data.roster : []);
    } catch {
      showNotice('error', 'Failed to reach server. Please try again.');
    } finally {
      setLoadingRoster(false);
    }
  }, [user, isCoachView]);

  useEffect(() => {
    if (!user) return;
    if (isCoachView) fetchRoster(selectedDate);
    else if (!isVisitor) fetchMyAttendance();
  }, [user, isCoachView, isVisitor, selectedDate, fetchMyAttendance, fetchRoster]);

  const todayRecord = useMemo(
    () => records.find((r) => r.date === todayKey) || null,
    [records, todayKey]
  );

  const handleCheckIn = () => {
    if (!navigator.geolocation) {
      showNotice('error', 'Geolocation is not supported on this device/browser.');
      return;
    }
    setCheckingIn(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracyMeters = pos.coords.accuracy || 0;
        const approxDist = getDistanceMeters(lat, lng, HKN_NURSERY_COORDS.lat, HKN_NURSERY_COORDS.lng);
        setLastDistance(approxDist);

        try {
          const res = await fetch(`${API_BASE}/attendance/check-in`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${getToken()}`,
            },
            body: JSON.stringify({ lat, lng, accuracyMeters }),
          });
          const data = await res.json();
          if (!res.ok) {
            showNotice('error', data.message || 'Check-in failed.');
          } else {
            showNotice(
              data.status === 'Present' ? 'success' : 'warn',
              data.status === 'Present'
                ? `Present marked! (${formatDistance(data.distanceMeters)} from nursery)`
                : `Outside nursery radius (${formatDistance(data.distanceMeters)} away, limit ${HKN_ATTENDANCE_RADIUS_M} m). Marked Absent.`
            );
            fetchMyAttendance();
          }
        } catch {
          showNotice('error', 'Network error while marking attendance.');
        } finally {
          setCheckingIn(false);
        }
      },
      (err) => {
        setCheckingIn(false);
        showNotice('error', err.message || 'Please allow location access to mark attendance.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleTogglePermission = async () => {
    const nextVal = !allowCoach;
    setTogglingPerm(true);
    try {
      const res = await fetch(`${API_BASE}/attendance/permission`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ allowCoachAttendance: nextVal }),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice('error', data.message || 'Could not update permission.');
      } else {
        setAllowCoach(Boolean(data.allowCoachAttendance));
        showNotice('success', data.message || 'Permission updated.');
      }
    } catch {
      showNotice('error', 'Network error updating permission.');
    } finally {
      setTogglingPerm(false);
    }
  };

  const handleCoachMark = async (player, status) => {
    if (!player.allowCoachAttendance) {
      showNotice('error', 'This player has not enabled coach attendance permission.');
      return;
    }
    setSavingId(`${player.playerId}-${status}`);
    setOpenEditId('');
    try {
      const res = await fetch(`${API_BASE}/attendance/coach-mark`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ playerId: player.playerId, date: selectedDate, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice('error', data.message || 'Failed to update attendance.');
      } else {
        showNotice('success', data.message || `Updated to ${status}.`);
        setRoster((prev) =>
          prev.map((row) =>
            row.playerId === player.playerId
              ? {
                  ...row,
                  status: data.record.status,
                  time: data.record.time,
                  markedBy: data.record.markedBy,
                  markedByName: data.record.markedByName,
                }
              : row
          )
        );
      }
    } catch {
      showNotice('error', 'Network error updating attendance.');
    } finally {
      setSavingId('');
    }
  };

  const rosterSummary = useMemo(() => {
    const total = roster.length;
    const present = roster.filter((r) => r.status === 'Present').length;
    const absent = roster.filter((r) => r.status === 'Absent').length;
    const allowed = roster.filter((r) => r.allowCoachAttendance).length;
    return { total, present, absent, allowed };
  }, [roster]);

  const filteredRoster = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return roster.filter((p) => {
      if (permFilter === 'allowed' && !p.allowCoachAttendance) return false;
      if (!q) return true;
      return (
        String(p.playerName || '').toLowerCase().includes(q) ||
        String(p.memberId || '').toLowerCase().includes(q)
      );
    });
  }, [roster, searchTerm, permFilter]);

  const cardStyle = {
    background: '#ffffff',
    borderRadius: '18px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 10px 28px rgba(11, 34, 61, 0.06)',
    padding: '24px',
  };

  return (
    <main style={{ background: '#f8fafc', minHeight: '80vh', padding: '48px 20px 80px' }}>
      <div style={{ maxWidth: '1160px', margin: '0 auto' }}>
        <div style={{ marginBottom: '28px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#10375c' }}>
            — HKN SARSA ATTENDANCE
          </p>
          <h1 style={{ margin: 0, fontSize: 'clamp(1.9rem, 3.2vw, 2.7rem)', fontWeight: 800, color: '#0b223d' }}>
            {isCoachView ? 'Daily Attendance Roster' : 'My Nursery Attendance'}
          </h1>
          <p style={{ margin: '8px 0 0', fontSize: '15px', color: '#475569' }}>
            {isCoachView
              ? 'View day-wise attendance records. You can edit Present / Absent only for players who have granted permission.'
              : `Mark your attendance inside the ${HKN_ATTENDANCE_RADIUS_M}m geofence around ${HKN_NURSERY_COORDS.name}.`}
          </p>
        </div>

        {notice && (
          <div
            style={{
              marginBottom: '20px',
              padding: '13px 18px',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: 600,
              background: notice.type === 'success' ? '#ecfdf5' : notice.type === 'warn' ? '#fffbeb' : '#fef2f2',
              color: notice.type === 'success' ? '#065f46' : notice.type === 'warn' ? '#92400e' : '#991b1b',
              border: `1px solid ${notice.type === 'success' ? '#a7f3d0' : notice.type === 'warn' ? '#fde68a' : '#fecaca'}`,
            }}
          >
            {notice.text}
          </div>
        )}

        {!user ? (
          <div style={{ ...cardStyle, textAlign: 'center', padding: '48px 24px' }}>
            <RiShieldUserLine size={42} color="#0b223d" />
            <h2 style={{ margin: '14px 0 8px', color: '#0b223d' }}>Login required</h2>
            <p style={{ margin: '0 0 22px', color: '#475569' }}>
              Please log in to mark your nursery attendance or view your day-wise records.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/login" style={{ background: '#0b223d', color: '#fff', padding: '11px 24px', borderRadius: '999px', fontWeight: 700, textDecoration: 'none' }}>
                Log In
              </Link>
              <Link to="/register" style={{ background: '#f7d229', color: '#0b223d', padding: '11px 24px', borderRadius: '999px', fontWeight: 800, textDecoration: 'none' }}>
                Register
              </Link>
            </div>
          </div>
        ) : isVisitor ? (
          <div style={{ ...cardStyle, textAlign: 'center', padding: '44px 24px' }}>
            <h2 style={{ margin: '0 0 8px', color: '#0b223d' }}>Players &amp; Coaches Only</h2>
            <p style={{ margin: 0, color: '#475569' }}>
              Visitor accounts do not have attendance tracking. Register as a Player to track your nursery sessions.
            </p>
          </div>
        ) : isCoachView ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '14px', marginBottom: '22px' }}>
              <div style={{ ...cardStyle, padding: '18px 20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b' }}>VERIFIED PLAYERS</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#0b223d', marginTop: '4px' }}>{rosterSummary.total}</div>
              </div>
              <div style={{ ...cardStyle, padding: '18px 20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#059669' }}>PRESENT</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>{rosterSummary.present}</div>
              </div>
              <div style={{ ...cardStyle, padding: '18px 20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#dc2626' }}>ABSENT</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#dc2626', marginTop: '4px' }}>{rosterSummary.absent}</div>
              </div>
              <div style={{ ...cardStyle, padding: '18px 20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0369a1' }}>EDIT ALLOWED</div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#0369a1', marginTop: '4px' }}>{rosterSummary.allowed}</div>
              </div>
            </div>

            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <RiTeamLine size={20} color="#0b223d" />
                  <h2 style={{ margin: 0, fontSize: '19px', color: '#0b223d' }}>Day-wise Roster</h2>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    aria-label="Previous day"
                    onClick={() => setSelectedDate((cur) => shiftDateKey(cur, -1))}
                    style={{
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      width: '36px', height: '36px', borderRadius: '10px',
                      border: '1px solid #cbd5e1', background: '#ffffff', color: '#0b223d', cursor: 'pointer',
                    }}
                  >
                    <RiArrowLeftSLine size={20} />
                  </button>
                  <input
                    type="date"
                    value={selectedDate}
                    max={todayMax}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) return;
                      if (val > todayMax) {
                        showNotice('error', 'Future dates are not allowed.');
                        return;
                      }
                      setSelectedDate(val);
                    }}
                    style={{ padding: '7px 10px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '13.5px', fontWeight: 600, color: '#0b223d' }}
                  />
                  <button
                    type="button"
                    aria-label="Next day"
                    disabled={selectedDate >= todayMax}
                    onClick={() => setSelectedDate((cur) => {
                      const next = shiftDateKey(cur, 1);
                      return next <= todayMax ? next : cur;
                    })}
                    style={{
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      width: '36px', height: '36px', borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      background: selectedDate >= todayMax ? '#f1f5f9' : '#ffffff',
                      color: selectedDate >= todayMax ? '#94a3b8' : '#0b223d',
                      cursor: selectedDate >= todayMax ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <RiArrowRightSLine size={20} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
                <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '340px' }}>
                  <RiSearchLine size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search player name or Member ID..."
                    style={{
                      width: '100%', padding: '9px 32px 9px 36px', borderRadius: '10px',
                      border: '1px solid #cbd5e1', fontSize: '13.5px', color: '#0b223d',
                      outline: 'none', boxSizing: 'border-box',
                    }}
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchTerm('')}
                      style={{
                        position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                        border: 'none', background: 'transparent', color: '#64748b', cursor: 'pointer', fontSize: '15px', fontWeight: 700,
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>
                <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: '4px', borderRadius: '999px', gap: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setPermFilter('all')}
                    style={{
                      border: 'none', borderRadius: '999px', padding: '7px 14px',
                      fontSize: '12.5px', fontWeight: 700, cursor: 'pointer',
                      background: permFilter === 'all' ? '#0b223d' : 'transparent',
                      color: permFilter === 'all' ? '#ffffff' : '#475569',
                    }}
                  >
                    All Players ({rosterSummary.total})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPermFilter('allowed')}
                    style={{
                      border: 'none', borderRadius: '999px', padding: '7px 14px',
                      fontSize: '12.5px', fontWeight: 700, cursor: 'pointer',
                      background: permFilter === 'allowed' ? '#059669' : 'transparent',
                      color: permFilter === 'allowed' ? '#ffffff' : '#475569',
                    }}
                  >
                    Edit Allowed ({rosterSummary.allowed})
                  </button>
                </div>
              </div>

              {loadingRoster ? (
                <p style={{ color: '#64748b', margin: '12px 0' }}>Loading players...</p>
              ) : filteredRoster.length === 0 ? (
                <p style={{ color: '#64748b', margin: '12px 0' }}>{searchTerm || permFilter === 'allowed' ? 'No players match the current filter.' : 'No verified players found yet.'}</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '680px' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b' }}>
                        <th style={{ padding: '12px 10px' }}>Player</th>
                        <th style={{ padding: '12px 10px' }}>Member ID</th>
                        <th style={{ padding: '12px 10px' }}>Status</th>
                        <th style={{ padding: '12px 10px' }}>Marked By</th>
                        <th style={{ padding: '12px 10px' }}>Coach Edit Permission</th>
                        <th style={{ padding: '12px 10px' }}>Mark / Edit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRoster.map((p) => (
                        <tr key={p.playerId} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '14px' }}>
                          <td style={{ padding: '12px 10px', fontWeight: 700, color: '#0b223d' }}>{p.playerName}</td>
                          <td style={{ padding: '12px 10px', color: '#475569' }}>{p.memberId}</td>
                          <td style={{ padding: '12px 10px' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '12px',
                                fontWeight: 700,
                                background: p.status === 'Present' ? '#dcfce7' : p.status === 'Absent' ? '#fee2e2' : '#f1f5f9',
                                color: p.status === 'Present' ? '#166534' : p.status === 'Absent' ? '#991b1b' : '#475569',
                              }}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td style={{ padding: '12px 10px', color: '#64748b', fontSize: '13px' }}>
                            {p.markedByName || '—'}{p.time ? ` · ${p.time}` : ''}
                          </td>
                          <td style={{ padding: '12px 10px' }}>
                            {p.allowCoachAttendance ? (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#065f46', fontSize: '12.5px', fontWeight: 700 }}>
                                <RiLockUnlockLine size={15} /> Allowed
                              </span>
                            ) : (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#64748b', fontSize: '12.5px', fontWeight: 600 }}>
                                <RiLockLine size={15} /> Locked
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '12px 10px' }}>
                            {p.allowCoachAttendance ? (
                              <div style={{ position: 'relative', display: 'inline-block' }}>
                                <button
                                  type="button"
                                  aria-label={`Edit attendance for ${p.playerName}`}
                                  onClick={() => setOpenEditId((cur) => (cur === p.playerId ? '' : p.playerId))}
                                  disabled={savingId.startsWith(`${p.playerId}-`)}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    width: '34px',
                                    height: '34px',
                                    borderRadius: '10px',
                                    border: '1px solid #cbd5e1',
                                    background: openEditId === p.playerId ? '#0b223d' : '#ffffff',
                                    color: openEditId === p.playerId ? '#f7d229' : '#0b223d',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <RiEdit2Line size={16} />
                                </button>
                                {openEditId === p.playerId && (
                                  <div
                                    style={{
                                      position: 'absolute',
                                      right: 0,
                                      top: '40px',
                                      minWidth: '142px',
                                      background: '#ffffff',
                                      border: '1px solid #e2e8f0',
                                      borderRadius: '12px',
                                      boxShadow: '0 14px 30px rgba(11, 34, 61, 0.16)',
                                      padding: '6px',
                                      zIndex: 40,
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: '3px',
                                    }}
                                  >
                                    {[
                                      { label: 'Present', value: 'Present', bg: '#dcfce7', color: '#166534', dot: '#16a34a' },
                                      { label: 'Absent', value: 'Absent', bg: '#fee2e2', color: '#991b1b', dot: '#dc2626' },
                                      { label: 'Unmarked', value: 'Unmarked', bg: '#f1f5f9', color: '#475569', dot: '#94a3b8' },
                                    ].map((opt) => {
                                      const active = (opt.value === 'Unmarked' && p.status === 'Not Marked') || p.status === opt.value;
                                      return (
                                        <button
                                          key={opt.value}
                                          type="button"
                                          onClick={() => handleCoachMark(p, opt.value)}
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            width: '100%',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '8px 10px',
                                            fontSize: '13px',
                                            fontWeight: active ? 800 : 600,
                                            background: active ? opt.bg : 'transparent',
                                            color: opt.color,
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                          }}
                                        >
                                          <span style={{ width: '8px', height: '8px', borderRadius: '999px', background: opt.dot, flexShrink: 0 }} />
                                          {opt.label}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span style={{ fontSize: '12px', color: '#94a3b8' }}>No permission</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '20px', marginBottom: '22px' }}>
              <div style={{ ...cardStyle, background: 'linear-gradient(135deg, #0b223d 0%, #10375c 100%)', color: '#fff', border: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 800, color: '#f7d229', letterSpacing: '0.1em' }}>
                  <RiMapPinLine size={16} /> TODAY · {todayKey}
                </div>
                <h2 style={{ margin: '10px 0 6px', fontSize: '24px', color: '#fff' }}>
                  {todayRecord ? `Marked: ${todayRecord.status}` : 'Ready to Check In'}
                </h2>
                <p style={{ margin: '0 0 18px', fontSize: '13.5px', color: '#cbd5e1' }}>
                  {todayRecord
                    ? `${todayRecord.markedByName || 'Recorded'} at ${todayRecord.time || '—'}${todayRecord.distanceMeters ? ` · ${formatDistance(todayRecord.distanceMeters)}` : ''}`
                    : `Must be within ${HKN_ATTENDANCE_RADIUS_M}m of ${HKN_NURSERY_COORDS.address}.`}
                </p>
                <button
                  type="button"
                  disabled={checkingIn}
                  onClick={handleCheckIn}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: '#f7d229',
                    color: '#0b223d',
                    border: 'none',
                    borderRadius: '999px',
                    padding: '11px 22px',
                    fontSize: '13.5px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  <RiCrosshair2Line size={17} />
                  {checkingIn ? 'Checking Location...' : 'Check In with GPS'}
                </button>
                {lastDistance !== null && (
                  <p style={{ margin: '10px 0 0', fontSize: '12px', color: '#93c5fd' }}>
                    Last measured distance: {formatDistance(lastDistance)}
                  </p>
                )}
              </div>

              <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 800, color: '#0369a1', letterSpacing: '0.08em' }}>
                    {allowCoach ? <RiLockUnlockLine size={16} /> : <RiLockLine size={16} />} COACH ACCESS PERMISSION
                  </div>
                  <h2 style={{ margin: '10px 0 8px', fontSize: '20px', color: '#0b223d' }}>
                    Allow Coaches to Mark/Edit My Attendance
                  </h2>
                  <p style={{ margin: '0 0 18px', fontSize: '13.5px', color: '#475569', lineHeight: 1.55 }}>
                    {allowCoach
                      ? 'ON: Coaches can mark or update your Present/Absent record if GPS check-in has an issue.'
                      : 'OFF: Only you can mark your own attendance via nursery GPS. Coaches cannot edit it.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={togglingPerm}
                  onClick={handleTogglePermission}
                  style={{
                    alignSelf: 'flex-start',
                    border: allowCoach ? '1px solid #059669' : '1px solid #0b223d',
                    background: allowCoach ? '#059669' : '#0b223d',
                    color: '#fff',
                    borderRadius: '999px',
                    padding: '10px 20px',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {togglingPerm
                    ? 'Saving...'
                    : allowCoach
                    ? 'Permission ON (Click to Turn OFF)'
                    : 'Permission OFF (Click to Allow Coach)'}
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '14px', marginBottom: '22px' }}>
              <div style={{ ...cardStyle, padding: '18px 20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#059669', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <RiCheckDoubleLine /> PRESENT
                </div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>{stats.present}</div>
              </div>
              <div style={{ ...cardStyle, padding: '18px 20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#dc2626', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <RiCloseCircleLine /> ABSENT
                </div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#dc2626', marginTop: '4px' }}>{stats.absent}</div>
              </div>
              <div style={{ ...cardStyle, padding: '18px 20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#0b223d', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <RiCalendarCheckLine /> ATTENDANCE %
                </div>
                <div style={{ fontSize: '28px', fontWeight: 800, color: '#0b223d', marginTop: '4px' }}>{stats.pct}%</div>
              </div>
            </div>

            <div style={cardStyle}>
              <h2 style={{ margin: '0 0 14px', fontSize: '19px', color: '#0b223d' }}>My Attendance History</h2>
              {records.length === 0 ? (
                <p style={{ margin: 0, color: '#64748b' }}>No attendance records yet. Use GPS Check In at the nursery!</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '520px' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', fontSize: '11.5px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b' }}>
                        <th style={{ padding: '10px' }}>Date</th>
                        <th style={{ padding: '10px' }}>Time</th>
                        <th style={{ padding: '10px' }}>Status</th>
                        <th style={{ padding: '10px' }}>Distance</th>
                        <th style={{ padding: '10px' }}>Marked By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((r) => (
                        <tr key={`${r.memberId}-${r.date}`} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '14px' }}>
                          <td style={{ padding: '10px', fontWeight: 700, color: '#0b223d' }}>{r.date}</td>
                          <td style={{ padding: '10px', color: '#475569' }}>{r.time || '—'}</td>
                          <td style={{ padding: '10px' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '3px 10px',
                                borderRadius: '999px',
                                fontSize: '12px',
                                fontWeight: 700,
                                background: r.status === 'Present' ? '#dcfce7' : '#fee2e2',
                                color: r.status === 'Present' ? '#166534' : '#991b1b',
                              }}
                            >
                              {r.status}
                            </span>
                          </td>
                          <td style={{ padding: '10px', color: '#475569' }}>
                            {r.markedBy === 'coach' ? '—' : formatDistance(r.distanceMeters)}
                          </td>
                          <td style={{ padding: '10px', color: '#64748b', fontSize: '13px' }}>{r.markedByName || 'Self (GPS)'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
