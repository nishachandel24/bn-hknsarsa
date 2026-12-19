import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { RiArrowLeftLine, RiCheckDoubleLine, RiLoader4Line } from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import api from '../api/apiConfig';
import MemberIDCard from '../components/IDCard/MemberIDCard';

const IDCardPage = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [eventRegistration, setEventRegistration] = useState(location.state?.eventRegistration || null);

  useEffect(() => {
    if (!user || eventRegistration?.event?.title) return;
    api.get('/user-events/my-registrations')
      .then(({ data }) => setEventRegistration(data?.[data.length - 1] || null))
      .catch(() => {});
  }, [user, eventRegistration]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center"><RiLoader4Line className="animate-spin text-blue-600" size={36} /></div>;
  }
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-20 font-sans">
      <div className="mx-auto max-w-3xl">
        <Link to="/profile" className="mb-8 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-blue-600"><RiArrowLeftLine /> Back to profile</Link>
        <div className="mb-8 rounded-[2rem] border border-emerald-100 bg-emerald-50 p-6 text-emerald-800">
          <div className="flex items-start gap-4"><RiCheckDoubleLine className="mt-1 shrink-0 text-emerald-600" size={24} /><div><h1 className="text-xl font-black">Registration successful</h1><p className="mt-1 text-sm font-medium">Your academy account is ready. Download your member ID card below.</p></div></div>
        </div>
        <MemberIDCard user={user} eventRegistration={eventRegistration} />
      </div>
    </div>
  );
};

export default IDCardPage;
