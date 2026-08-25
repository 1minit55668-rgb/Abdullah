import React, { useState } from 'react';
import {
  Lock,
  User,
  ShieldCheck,
  Sparkles,
  HeartPulse,
  Phone,
  MapPin,
  LogIn
} from 'lucide-react';
import { CenterInfo } from '../../types';

interface LoginViewProps {
  onLogin: (username: string, role: 'ADMIN' | 'THERAPIST') => void;
  centerInfo: CenterInfo;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin, centerInfo }) => {
  const [username, setUsername] = useState('abdullah');
  const [password, setPassword] = useState('123456');
  const [role, setRole] = useState<'ADMIN' | 'THERAPIST'>('ADMIN');
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      alert('অনুগ্রহ করে ইউজারনেম লিখুন।');
      return;
    }
    onLogin(username, role);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 sm:p-6 select-none relative overflow-hidden">
      {/* Subtle Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-700/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-600/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Top Center Branding Header */}
        <div className="bg-linear-to-br from-emerald-800 via-teal-900 to-emerald-950 text-white p-8 text-center relative">
          <div className="w-20 h-20 rounded-2xl bg-white text-emerald-900 flex items-center justify-center text-4xl font-bold font-arabic shadow-xl mx-auto mb-3 overflow-hidden ring-4 ring-white/20">
            {centerInfo.logoUrl ? (
              <img
                src={centerInfo.logoUrl}
                alt={centerInfo.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              'ح'
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-black tracking-tight">
            {centerInfo.name}
          </h1>
          <p className="text-emerald-200 text-xs font-semibold mt-1">
            থেরাপিস্ট: {centerInfo.therapistName} ({centerInfo.therapistTitle})
          </p>
          <div className="mt-3 inline-block bg-emerald-700/60 text-emerald-100 text-[11px] px-3 py-1 rounded-full border border-emerald-500/30">
            ক্লিনিক্যাল ডিসিশন সাপোর্ট ও পেশেন্ট পোর্টাল
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                ইউজার আইডি / ইউজারনেম
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="abdullah"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 font-medium"
                  required
                />
              </div>
            </div>

            {/* Role Switcher */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                লগইন রোল
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('ADMIN')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    role === 'ADMIN'
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  থেরাপিস্ট / অ্যাডমিন
                </button>
                <button
                  type="button"
                  onClick={() => setRole('THERAPIST')}
                  className={`py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    role === 'THERAPIST'
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  স্টাফ / সহকারী
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span>আমাকে মনে রাখুন</span>
            </label>
            <span className="text-emerald-700 font-semibold cursor-pointer">
              সহায়তা প্রয়োজন?
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-linear-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-700/25 transition-all cursor-pointer active:scale-98 flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>সিস্টেমে প্রবেশ করুন</span>
          </button>
        </form>

        {/* Footer address info */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500 space-y-0.5">
          <p className="font-semibold text-slate-700">{centerInfo.address}</p>
          <p>মোবাইল: {centerInfo.phone}</p>
        </div>
      </div>
    </div>
  );
};
