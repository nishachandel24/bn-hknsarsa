import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { RiArrowLeftLine, RiCheckLine, RiEyeLine, RiEyeOffLine, RiLockPasswordLine, RiMailSendLine, RiShieldCheckLine } from 'react-icons/ri'
import api from '../api/apiConfig'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [identity, setIdentity] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const sendOtp = async (e) => {
    e?.preventDefault()
    const id = identity.trim().toLowerCase()
    if (!id) { setErr('Please enter your registered email or username.'); return }
    setBusy(true); setErr(''); setMsg('')
    try {
      const { data } = await api.post('/auth/forgot-password-request', { identity: id })
      setStep(2); setCooldown(30)
      setMsg(data?.message || 'OTP sent to your registered email.')
    } catch (error) { setErr(error.response?.data?.message || 'Could not send OTP. Please try again.') }
    finally { setBusy(false) }
  }

  const resetPw = async (e) => {
    e.preventDefault()
    setErr(''); setMsg('')
    if (otp.trim().length !== 6) { setErr('Please enter the 6-digit OTP.'); return }
    if (newPassword.length < 6) { setErr('Password must be at least 6 characters.'); return }
    if (newPassword !== confirmPassword) { setErr('Passwords do not match.'); return }
    setBusy(true)
    try {
      await api.post('/auth/forgot-password-reset', { identity: identity.trim().toLowerCase(), otp: otp.trim(), newPassword })
      setStep(3); setMsg('Password reset successfully! You can now sign in.')
    } catch (error) { setErr(error.response?.data?.message || 'Invalid or expired OTP.') }
    finally { setBusy(false) }
  }

  return (
    <main className="min-h-[82vh] bg-[#f8fafc] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-3xl overflow-hidden shadow-xl border border-slate-200 bg-white">
        <div className="bg-gradient-to-br from-[#0b223d] to-[#10375c] text-white p-8 md:p-10 flex flex-col justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-[#f7d229]/20 text-[#f7d229]"><RiShieldCheckLine size={14} /> HKN Sarsa Recovery</span>
            <h1 className="text-3xl md:text-4xl font-black mt-4 leading-tight">Reset Your <span className="text-[#f7d229]">Password.</span></h1>
            <p className="text-sm text-slate-300 mt-3 leading-relaxed">Verify your identity using a 6-digit OTP sent to your registered email address and create a new password in seconds.</p>
          </div>
          <div className="text-xs text-slate-300 space-y-2 border-t border-white/10 pt-4">
            <p className="flex items-center gap-2"><RiMailSendLine className="text-[#f7d229]" /> Instant Email OTP (valid 10 min)</p>
            <p className="flex items-center gap-2"><RiLockPasswordLine className="text-[#f7d229]" /> Works for Players, Clubs &amp; Open Players</p>
          </div>
        </div>
        <div className="p-8 md:p-10 flex flex-col justify-center">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0b223d] hover:underline mb-5"><RiArrowLeftLine /> Back to Sign In</Link>
          {err && <div className="mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3.5 py-2.5">{err}</div>}
          {msg && step !== 3 && <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold px-3.5 py-2.5">{msg}</div>}
          {step === 1 && (
            <form onSubmit={sendOtp} className="space-y-4">
              <div><label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">Registered Email or Username</label><input type="text" required value={identity} onChange={(e) => setIdentity(e.target.value)} placeholder="player@gmail.com" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0b223d]" /></div>
              <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#0b223d] hover:bg-[#10375c] text-[#f7d229] font-black text-sm py-3 transition disabled:opacity-60">{busy ? 'Sending OTP...' : 'Send Verification OTP'}</button>
            </form>
          )}
          {step === 2 && (
            <form onSubmit={resetPw} className="space-y-3.5">
              <div><label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">6-Digit OTP</label><input type="text" inputMode="numeric" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="123456" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tracking-[0.3em] font-bold" /></div>
              <div className="relative"><label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">New Password</label><input type={showPw ? 'text' : 'password'} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 6 characters" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm" /><button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-8 text-slate-500">{showPw ? <RiEyeOffLine size={18} /> : <RiEyeLine size={18} />}</button></div>
              <div><label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1">Confirm New Password</label><input type={showPw ? 'text' : 'password'} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter password" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" /></div>
              <button type="submit" disabled={busy} className="w-full rounded-xl bg-[#0b223d] hover:bg-[#10375c] text-[#f7d229] font-black text-sm py-3 disabled:opacity-60">{busy ? 'Resetting...' : 'Reset Password'}</button>
              <button type="button" disabled={busy || cooldown > 0} onClick={sendOtp} className="w-full text-xs font-bold text-slate-600 hover:text-[#0b223d] disabled:opacity-50">{cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}</button>
            </form>
          )}
          {step === 3 && (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center"><RiCheckLine size={30} /></div>
              <h2 className="text-xl font-black text-[#0b223d]">Password Updated!</h2>
              <p className="text-sm text-slate-600">Your password has been reset securely. You can now log in with your new password.</p>
              <button type="button" onClick={() => navigate('/login')} className="w-full rounded-xl bg-[#f7d229] text-[#0b223d] font-black text-sm py-3">Go to Sign In</button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
