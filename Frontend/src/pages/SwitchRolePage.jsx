import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/apiConfig';
import { useAuth } from '../context/AuthContext';

const APPROVED_EMAILS = ['hknsarsa@gmail.com', 'nisha070706@gmail.com'];

export default function SwitchRolePage() {
  const authCtx = useAuth() || {};
  const user = authCtx.user;
  const onLogout = authCtx.logout;
  const onUserUpdate = authCtx.setUser || authCtx.updateUser;
  const navigate = useNavigate();
  const [targetRole, setTargetRole] = useState('athlete');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    dob: '',
    gender: 'Female',
    bloodGroup: '',
    weight: '',
    schoolName: '',
    fatherName: '',
    motherName: '',
    street: '',
    city: '',
    district: 'Kurukshetra',
    state: 'Haryana',
    pincode: '',
    aadhaarNumber: '',
  });
  const [files, setFiles] = useState({});

  if (!user) {
    return (
      <section style={{ maxWidth: '520px', margin: '64px auto', padding: '32px', textAlign: 'center', background: '#fff', borderRadius: '20px', border: '1px solid #e2e8f0' }}>
        <h2 style={{ marginBottom: '8px' }}>Sign in required</h2>
        <p style={{ color: '#64748b' }}>Please log in to switch your role.</p>
        <button onClick={() => navigate('/login')} style={{ marginTop: '16px', padding: '10px 22px', borderRadius: '10px', border: 'none', background: '#0b1f3a', color: '#fff', cursor: 'pointer' }}>Go to Login</button>
      </section>
    );
  }

  const emailLower = String(user.email || '').trim().toLowerCase();
  const isApprovedAccount = APPROVED_EMAILS.includes(emailLower);

  const uploadOne = async (file) => {
    if (!file) return '';
    const fd = new FormData();
    fd.append('file', file);
    const res = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    return res.data?.url || res.data?.secure_url || '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if ((targetRole === 'coach' || targetRole === 'owner') && !isApprovedAccount) {
      setError('Coach and Owner roles are restricted only to the two approved HKN Sarsa accounts.');
      return;
    }

    if (targetRole === 'athlete') {
      if (!form.dob || !form.gender || !form.city || !form.pincode) {
        setError('Please fill DOB, Gender, City/Village, and Pincode to apply as a Player.');
        return;
      }
    }

    setSubmitting(true);
    try {
      let payload = { targetRole };
      if (targetRole === 'athlete') {
        const [photo, aadhaarFront, aadhaarBack, birthCertificate, familyId] = await Promise.all([
          uploadOne(files.photo),
          uploadOne(files.aadhaarFront),
          uploadOne(files.aadhaarBack),
          uploadOne(files.birthCertificate),
          uploadOne(files.familyId),
        ]);
        payload = {
          targetRole: 'athlete',
          personalInfo: {
            dob: form.dob,
            gender: form.gender,
            bloodGroup: form.bloodGroup,
            weight: form.weight,
            schoolName: form.schoolName,
            fatherName: form.fatherName,
            motherName: form.motherName,
            photo: photo || undefined,
          },
          contactInfo: {
            address: {
              street: form.street,
              city: form.city,
              district: form.district,
              state: form.state,
              pincode: form.pincode,
            },
          },
          documents: {
            aadhaarNumber: form.aadhaarNumber || '',
            ...(photo ? { photo } : {}),
            ...(aadhaarFront ? { aadhaarFront } : {}),
            ...(aadhaarBack ? { aadhaarBack } : {}),
            ...(birthCertificate ? { birthCertificate } : {}),
            ...(familyId ? { familyId } : {}),
          },
        };
      }

      const res = await api.post('/auth/convert-role', payload);
      if (targetRole === 'athlete') {
        localStorage.removeItem('token');
        localStorage.removeItem('hknToken');
        if (onLogout) onLogout();
        navigate('/verification-pending', { state: { status: 'pending', memberId: res.data?.user?.memberId || '' } });
      } else {
        if (onUserUpdate && res.data?.user) onUserUpdate(res.data.user);
        alert(`Role updated to ${targetRole}! Redirecting to Verifications.`);
        navigate('/verifications');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not convert role. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inp = { width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', boxSizing: 'border-box' };
  const lbl = { display: 'block', fontSize: '12px', fontWeight: 600, color: '#334155', marginBottom: '4px' };

  return (
    <section style={{ maxWidth: '640px', margin: '40px auto', padding: '0 16px' }}>
      <div style={{ background: '#fff', borderRadius: '24px', padding: '32px', border: '1px solid #e2e8f0', boxShadow: '0 14px 36px rgba(15,23,42,0.06)' }}>
        <span style={{ display: 'inline-block', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#2563eb', background: '#eff6ff', padding: '4px 10px', borderRadius: '999px' }}>
          Current Role: {user.role}
        </span>
        <h1 style={{ fontSize: '26px', margin: '12px 0 6px', color: '#0f172a' }}>Switch Your Role</h1>
        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px' }}>
          Convert your Visitor account into a Player (requires Coach/Owner verification) or an approved Coach/Owner account.
        </p>

        {error && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', padding: '12px 14px', borderRadius: '12px', fontSize: '13px', marginBottom: '16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '18px' }}>
            <label style={lbl}>Choose New Role *</label>
            <select value={targetRole} onChange={(e) => { setTargetRole(e.target.value); setError(''); }} style={inp}>
              <option value="athlete">Player (Athlete) — Requires Coach/Owner Verification</option>
              <option value="coach">Coach — Approved Accounts Only</option>
              <option value="owner">Owner — Approved Accounts Only</option>
            </select>
          </div>

          {(targetRole === 'coach' || targetRole === 'owner') && !isApprovedAccount && (
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '12px 14px', borderRadius: '12px', fontSize: '13px', marginBottom: '16px' }}>
              Your email (<strong>{user.email}</strong>) is not authorized for Coach or Owner access. Only the two approved HKN Sarsa accounts can switch to this role.
            </div>
          )}

          {targetRole === 'athlete' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              <div><label style={lbl}>Date of Birth *</label><input type="date" style={inp} value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} required /></div>
              <div><label style={lbl}>Gender *</label><select style={inp} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}><option>Female</option><option>Male</option><option>Other</option></select></div>
              <div><label style={lbl}>Blood Group</label><input style={inp} placeholder="e.g. O+" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} /></div>
              <div><label style={lbl}>Weight (kg)</label><input style={inp} placeholder="e.g. 48" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} /></div>
              <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>School / College Name</label><input style={inp} value={form.schoolName} onChange={(e) => setForm({ ...form, schoolName: e.target.value })} /></div>
              <div><label style={lbl}>Father's Name</label><input style={inp} value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} /></div>
              <div><label style={lbl}>Mother's Name</label><input style={inp} value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} /></div>
              <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Street / Locality</label><input style={inp} value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} /></div>
              <div><label style={lbl}>Village / City *</label><input style={inp} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required /></div>
              <div><label style={lbl}>Pincode *</label><input style={inp} value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} required /></div>
              <div style={{ gridColumn: '1 / -1' }}><label style={lbl}>Aadhaar Number</label><input style={inp} value={form.aadhaarNumber} onChange={(e) => setForm({ ...form, aadhaarNumber: e.target.value })} /></div>
              <div><label style={lbl}>Player Photo</label><input type="file" accept="image/*" onChange={(e) => setFiles({ ...files, photo: e.target.files?.[0] })} /></div>
              <div><label style={lbl}>Aadhaar Front</label><input type="file" accept="image/*,.pdf" onChange={(e) => setFiles({ ...files, aadhaarFront: e.target.files?.[0] })} /></div>
              <div><label style={lbl}>Aadhaar Back</label><input type="file" accept="image/*,.pdf" onChange={(e) => setFiles({ ...files, aadhaarBack: e.target.files?.[0] })} /></div>
              <div><label style={lbl}>Birth Certificate</label><input type="file" accept="image/*,.pdf" onChange={(e) => setFiles({ ...files, birthCertificate: e.target.files?.[0] })} /></div>
              <div><label style={lbl}>Family ID / PPP</label><input type="file" accept="image/*,.pdf" onChange={(e) => setFiles({ ...files, familyId: e.target.files?.[0] })} /></div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || ((targetRole === 'coach' || targetRole === 'owner') && !isApprovedAccount)}
            style={{
              width: '100%', padding: '12px 18px', borderRadius: '12px', border: 'none',
              background: submitting ? '#64748b' : '#0b1f3a', color: '#fff',
              fontSize: '15px', fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer'
            }}
          >
            {submitting ? 'Submitting...' : targetRole === 'athlete' ? 'Submit Player Application for Verification' : `Switch to ${targetRole === 'coach' ? 'Coach' : 'Owner'}`}
          </button>
        </form>
      </div>
    </section>
  );
}
