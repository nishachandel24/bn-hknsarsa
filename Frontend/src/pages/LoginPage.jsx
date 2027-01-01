import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/HKNSarsa/brand/logo.png';
import {
  RiUserLine,
  RiLockLine,
  RiEyeLine,
  RiEyeOffLine,
  RiArrowRightLine,
  RiInformationLine
} from 'react-icons/ri';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [accountNotRegistered, setAccountNotRegistered] = useState(false);

  const { login, user } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!user) return;
    const r = String(user.role || '').toLowerCase();
    navigate(r === 'coach' ? '/coach-dashboard' : r === 'owner' ? '/verifications' : '/', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = username.trim();
    if (!cleanEmail || !password) {
      setError('Please enter both email and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError('Please enter a valid email address (for example: player@gmail.com).');
      return;
    }

    setLoading(true);
    setError('');
    setAccountNotRegistered(false);

    const result = await login(username, password);
    if (result.success) {
      const r = String(result.user?.role || result.role || '').toLowerCase();
      navigate(r === 'coach' ? '/coach-dashboard' : '/');
    } else {
      setError(result.message);
      setAccountNotRegistered(result.code === 'ACCOUNT_NOT_REGISTERED');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center py-20 px-6 font-sans">
      <div className="max-w-[1100px] w-full grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[3rem] shadow-2xl shadow-slate-200/60 overflow-hidden border border-slate-100">

        {/* Left Side: HKN Sarsa Brand */}
        <div className="hidden lg:flex bg-[#071521] p-16 flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#f7d229]/15 rounded-full blur-[100px] -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#123d4c]/40 rounded-full blur-[100px] -ml-32 -mb-32" />

          <div className="relative z-10">
            <Link to="/" className="text-white text-2xl font-black tracking-tight flex items-center gap-3 mb-20">
              <img src={logo} alt="HKN Sarsa logo" className="w-12 h-12 object-contain" />
              <div>
                <span className="block leading-none" style={{ color: "#ffffff" }}>HKN SARSA</span>
                <small className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#f7d229]">Handball Khel Nursery</small>
              </div>
            </Link>

            <div className="space-y-6">
              <h1 className="text-5xl font-black text-white leading-[1.1] tracking-tight">
                Welcome Back to <span className="text-[#f7d229]">HKN Sarsa.</span>
              </h1>
              <p className="text-slate-300 text-lg font-medium leading-relaxed max-w-md">
                Sign in to view your player profile, download your HKN Sarsa ID card, and manage your academy updates.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-10 border-t border-white/10">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">
              VPO Sarsa, Pehowa · Kurukshetra, Haryana
            </p>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-8 md:p-16 lg:p-24 flex flex-col justify-center">
          <div className="mb-12">
            <h2 className="text-3xl font-black text-slate-900 mb-2">Sign In.</h2>
            <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Enter your HKN Sarsa credentials</p>
          </div>

          {error && (
            <div className="mb-8 p-5 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-4">
              <RiInformationLine className="text-red-500 shrink-0 mt-0.5" size={20} />
              <p className="text-red-600 text-xs font-bold leading-relaxed">
                {error}{accountNotRegistered && <>{' '}<Link to="/register" className="font-black underline underline-offset-2">Register now</Link></>}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-6">
              <div className="relative group">
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 ml-1 group-focus-within:text-[#123d4c] transition-colors">
                  Email or Username
                </label>
                <div className="relative">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#123d4c] transition-colors">
                    <RiUserLine size={20} />
                  </div>
                  <input
                    type="email"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-16 pr-8 py-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 outline-none focus:bg-white focus:border-[#123d4c] transition-all"
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div className="relative group">
                <div className="flex justify-between items-end mb-3 ml-1">
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-focus-within:text-[#123d4c] transition-colors">
                    Password
                  </label>
                  <Link to="/forgot-password" className="text-[10px] font-black uppercase tracking-[0.2em] text-[#123d4c] hover:underline transition-colors">
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-[#123d4c] transition-colors">
                    <RiLockLine size={20} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-16 pr-16 py-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 outline-none focus:bg-white focus:border-[#123d4c] transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 hover:text-[#123d4c] transition-colors"
                  >
                    {showPassword ? <RiEyeOffLine size={20} /> : <RiEyeLine size={20} />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-6 bg-[#071521] text-white rounded-3xl font-black uppercase tracking-[0.3em] text-xs shadow-2xl shadow-slate-200 hover:bg-[#123d4c] hover:-translate-y-1 transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In to HKN Sarsa <RiArrowRightLine size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-12 pt-10 border-t border-slate-100 text-center">
            <p className="text-slate-400 text-xs font-bold">
              New to HKN Sarsa?{' '}
              <Link to="/register" className="text-[#123d4c] hover:underline transition-colors">
                Register here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
