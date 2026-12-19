import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  RiMapPinLine,
  RiCheckDoubleLine,
  RiCloseCircleLine,
  RiTimeLine,
  RiCrosshair2Line,
  RiDownloadLine,
  RiTeamLine,
  RiCalendarCheckLine,
  RiShieldUserLine,
} from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import {
  HKN_NURSERY_COORDS,
  HKN_ATTENDANCE_RADIUS_M,
  HKN_OWNER_EMAILS,
  getTodayKey,
  getDistanceMeters,
  readAllAttendance,
  recordPlayerAttendance,
  getRegisteredPlayersList,
  computeAttendanceStats,
  formatDistance,
} from '../utils/attendance';
import './hknSarsaAttendance.css';

export default function AttendancePage() {
  const { user } = useAuth();
  const [allRecords, setAllRecords] = useState(() => readAllAttendance());
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(getTodayKey());
  const autoCheckedRef = useRef(false);

  const playerInfo = useMemo(() => {
    if (!user) return null;
    const reg = user.registration || {};
    const memberId = user.memberId || reg.memberId || '';
    const email = (user.email || reg.email || '').toLowerCase();
    const playerKey = String(memberId || email || user.id || '');
    return {
      playerKey,
      playerName: user.name || reg.fullName || 'HKN Player',
      memberId: memberId || 'PENDING',
      email,
    };
  }, [user]);

  const isOwner = useMemo(() => {
    if (!playerInfo?.email) return false;
    return HKN_OWNER_EMAILS.includes(playerInfo.email.toLowerCase());
  }, [playerInfo]);

  const todayKey = getTodayKey();

  const myRecords = useMemo(() => {
    if (!playerInfo) return [];
    return allRecords
      .filter((r) => r.playerKey === playerInfo.playerKey)
      .sort((a, b) => (b.date > a.date ? 1 : -1));
  }, [allRecords, playerInfo]);

  const todayRecord = useMemo(
    () => myRecords.find((r) => r.date === todayKey) || null,
    [myRecords, todayKey]
  );

  const myStats = useMemo(() => computeAttendanceStats(myRecords), [myRecords]);

  const checkLocationAndMark = useCallback(() => {
    if (!playerInfo) return;
    if (!('geolocation' in navigator)) {
      setError('Your browser does not support GPS location. Please use a modern mobile or desktop browser.');
      return;
    }

    setChecking(true);
    setError('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const distance = getDistanceMeters(
          latitude,
          longitude,
          HKN_NURSERY_COORDS.lat,
          HKN_NURSERY_COORDS.lng
        );

        recordPlayerAttendance({
          playerKey: playerInfo.playerKey,
          playerName: playerInfo.playerName,
          memberId: playerInfo.memberId,
          email: playerInfo.email,
          distanceMeters: distance,
          accuracyMeters: accuracy,
          lat: latitude,
          lng: longitude,
          dateKey: getTodayKey(),
        });

        setAllRecords(readAllAttendance());
        setChecking(false);
      },
      (err) => {
        setChecking(false);
        if (err.code === 1) {
          setError('Location permission denied. Please allow location access in your browser settings to mark automatic attendance.');
        } else if (err.code === 2) {
          setError('Could not determine your GPS location. Turn on device Location/GPS and try again.');
        } else {
          setError('Location check timed out. Please step into an open area and tap Check Location again.');
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  }, [playerInfo]);

  // Automatically check location once when a logged-in player opens this page (if not already Present today)
  useEffect(() => {
    if (!playerInfo || autoCheckedRef.current) return;
    if (todayRecord?.status === 'Present') {
      autoCheckedRef.current = true;
      return;
    }
    autoCheckedRef.current = true;
    checkLocationAndMark();
  }, [playerInfo, todayRecord, checkLocationAndMark]);

  const rosterRows = useMemo(() => {
    const players = getRegisteredPlayersList();
    return players.map((p) => {
      const rec = allRecords.find(
        (r) => r.playerKey === p.playerKey && r.date === selectedDate
      );
      return {
        ...p,
        status: rec ? rec.status : 'Not Checked',
        time: rec?.time || '—',
        distanceMeters: rec?.distanceMeters,
      };
    });
  }, [allRecords, selectedDate]);

  const exportRosterCsv = () => {
    const header = ['Date', 'Member ID', 'Player Name', 'Status', 'Time', 'Distance'];
    const rows = rosterRows.map((r) => [
      selectedDate,
      r.memberId,
      `"${String(r.name).replace(/"/g, '""')}"`,
      r.status,
      r.time,
      typeof r.distanceMeters === 'number' ? formatDistance(r.distanceMeters) : '',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hkn-sarsa-attendance-${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="hkn-att-page">
      <div className="hkn-att-hero">
        <div>
          <div className="hkn-att-eyebrow">
            <RiMapPinLine /> Geofence Tracking
          </div>
          <h1>
            Daily <span>Attendance.</span>
          </h1>
          <p>
            Automatic location-based attendance for HKN Sarsa regular players. Turn on GPS —
            within {HKN_ATTENDANCE_RADIUS_M}m of the nursery marks you Present, otherwise Absent.
          </p>
        </div>
      </div>

      {!user ? (
        <div className="hkn-att-login-box">
          <RiShieldUserLine size={40} color="#0e4a7b" />
          <h2 style={{ margin: '10px 0 6px', color: '#061829' }}>Login Required</h2>
          <p style={{ margin: 0, color: '#475569', fontSize: 14 }}>
            Please sign in with your registered HKN Sarsa player account to mark and view attendance.
          </p>
          <Link to="/login" className="hkn-att-login-btn">
            Login to Mark Attendance
          </Link>
        </div>
      ) : (
        <>
          <div className="hkn-att-status-card">
            <div>
              <div
                className={`hkn-att-badge ${
                  todayRecord?.status === 'Present'
                    ? 'hkn-att-badge-present'
                    : todayRecord?.status === 'Absent'
                    ? 'hkn-att-badge-absent'
                    : 'hkn-att-badge-idle'
                }`}
              >
                {todayRecord?.status === 'Present' ? (
                  <>
                    <RiCheckDoubleLine /> Present Today
                  </>
                ) : todayRecord?.status === 'Absent' ? (
                  <>
                    <RiCloseCircleLine /> Absent Today
                  </>
                ) : (
                  <>
                    <RiTimeLine /> {checking ? 'Checking Location...' : 'Pending Check'}
                  </>
                )}
              </div>

              <h2 className="hkn-att-status-title">{playerInfo.playerName}</h2>
              <div className="hkn-att-status-meta">
                <span>ID: {playerInfo.memberId}</span>
                <span>
                  <RiMapPinLine /> {HKN_NURSERY_COORDS.name}
                </span>
                {todayRecord && (
                  <>
                    <span>
                      <RiCrosshair2Line /> Distance: {formatDistance(todayRecord.distanceMeters)}
                    </span>
                    <span>
                      <RiTimeLine /> Checked: {todayRecord.time}
                    </span>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              className="hkn-att-check-btn"
              onClick={checkLocationAndMark}
              disabled={checking}
            >
              <RiCrosshair2Line size={18} />
              {checking
                ? 'Verifying GPS...'
                : todayRecord?.status === 'Present'
                ? 'Verified Present'
                : todayRecord?.status === 'Absent'
                ? 'Re-verify Location'
                : 'Check Location & Mark'}
            </button>
          </div>

          {error && <div className="hkn-att-alert hkn-att-alert-err">{error}</div>}
          {!error && todayRecord?.status === 'Absent' && (
            <div className="hkn-att-alert hkn-att-alert-info">
              You are currently {formatDistance(todayRecord.distanceMeters)} away from HKN Sarsa (limit:{' '}
              {HKN_ATTENDANCE_RADIUS_M} m). Once you reach the nursery ground, tap{' '}
              <strong>Re-verify Location</strong> to mark yourself Present.
            </div>
          )}

          <div className="hkn-att-kpis">
            <div className="hkn-att-kpi">
              <div className="hkn-att-kpi-label">Present Days</div>
              <div className="hkn-att-kpi-val" style={{ color: '#16a34a' }}>
                {myStats.present}
              </div>
            </div>
            <div className="hkn-att-kpi">
              <div className="hkn-att-kpi-label">Absent Days</div>
              <div className="hkn-att-kpi-val" style={{ color: '#dc2626' }}>
                {myStats.absent}
              </div>
            </div>
            <div className="hkn-att-kpi">
              <div className="hkn-att-kpi-label">Attendance Rate</div>
              <div className="hkn-att-kpi-val" style={{ color: '#0284c7' }}>
                {myStats.pct}%
              </div>
            </div>
            <div className="hkn-att-kpi">
              <div className="hkn-att-kpi-label">Total Checked</div>
              <div className="hkn-att-kpi-val">{myStats.total}</div>
            </div>
          </div>

          <div className="hkn-att-panel">
            <div className="hkn-att-panel-head">
              <h2>
                <RiCalendarCheckLine /> My Attendance History
              </h2>
            </div>
            <div className="hkn-att-table-wrap">
              {myRecords.length === 0 ? (
                <div className="hkn-att-empty">No attendance records yet. Allow GPS above to record today.</div>
              ) : (
                <table className="hkn-att-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Time</th>
                      <th>Distance from Nursery</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myRecords.map((r) => (
                      <tr key={r.id}>
                        <td>{r.date}</td>
                        <td>
                          <span
                            className={`hkn-att-pill ${
                              r.status === 'Present' ? 'hkn-att-pill-present' : 'hkn-att-pill-absent'
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td>{r.time}</td>
                        <td>{formatDistance(r.distanceMeters)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {isOwner && (
            <div className="hkn-att-panel">
              <div className="hkn-att-panel-head">
                <h2>
                  <RiTeamLine /> Coach / Owner Roster
                </h2>
                <div className="hkn-att-controls">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                  <button type="button" className="hkn-att-export-btn" onClick={exportRosterCsv}>
                    <RiDownloadLine /> Export CSV
                  </button>
                </div>
              </div>
              <div className="hkn-att-table-wrap">
                {rosterRows.length === 0 ? (
                  <div className="hkn-att-empty">No registered players found on this device.</div>
                ) : (
                  <table className="hkn-att-table">
                    <thead>
                      <tr>
                        <th>Member ID</th>
                        <th>Player</th>
                        <th>Status</th>
                        <th>Time</th>
                        <th>Distance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rosterRows.map((row) => (
                        <tr key={row.playerKey}>
                          <td>{row.memberId}</td>
                          <td>{row.name}</td>
                          <td>
                            <span
                              className={`hkn-att-pill ${
                                row.status === 'Present'
                                  ? 'hkn-att-pill-present'
                                  : row.status === 'Absent'
                                  ? 'hkn-att-pill-absent'
                                  : 'hkn-att-pill-pending'
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                          <td>{row.time}</td>
                          <td>
                            {typeof row.distanceMeters === 'number'
                              ? formatDistance(row.distanceMeters)
                              : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
