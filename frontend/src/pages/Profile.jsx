import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { auth } from '../services/api';

export default function Profile() {
  const { user, setUser, addToast } = useApp();
  const [form, setForm] = useState({ name: '', email: '', monthly_income: 0 });
  const [loading, setLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => setIsVisible(true), []);

  useEffect(() => {
    if (user) setForm({ name: user.name || '', email: user.email || '', monthly_income: user.monthly_income || 0 });
  }, [user]);

  const handleSave = async () => {
    if (!form.name || !form.email) return addToast('Name and email are required', 'error');
    setLoading(true);
    try {
      await auth.updateProfile(form);
      setUser({ ...user, ...form });
      addToast('Profile saved ✓', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`space-y-8 transition-all duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      {/* Animated background blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 -right-1/3 w-80 h-80 bg-blue-500/8 rounded-full blur-3xl animate-blob" />
        <div className="absolute -bottom-1/2 left-1/4 w-96 h-96 bg-emerald-500/6 rounded-full blur-3xl animate-blob" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header */}
      <div className={`relative transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <h1 className="font-black text-5xl md:text-6xl leading-tight">
          <span className="bg-gradient-to-r from-blue-400 via-emerald-400 to-blue-500 bg-clip-text text-transparent">
            Profile Settings
          </span>
        </h1>
        <p className="text-slate-400 text-lg mt-4 flex items-center gap-3">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Manage your account
        </p>
        <div className="absolute bottom-0 left-0 w-32 h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-transparent rounded-full opacity-60" />
      </div>

      {/* Profile Form Card */}
      <div className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl max-w-lg">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="relative z-10 p-8">
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({...form, name: e.target.value})}
                className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({...form, email: e.target.value})}
                className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Monthly Income (₹)</label>
              <input
                type="number"
                value={form.monthly_income}
                onChange={(e) => setForm({...form, monthly_income: Number(e.target.value)})}
                className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Currency Symbol</label>
              <select className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium">
                <option>₹ Indian Rupee</option>
                <option>$ US Dollar</option>
                <option>€ Euro</option>
                <option>£ British Pound</option>
              </select>
            </div>
            <button
              onClick={handleSave}
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-500 via-blue-600 to-emerald-500 hover:from-blue-600 hover:via-blue-700 hover:to-emerald-600 py-3.5 rounded-xl font-black text-white text-sm uppercase tracking-wider transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/40 disabled:opacity-70"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob { animation: blob 8s infinite; }
      `}</style>
    </div>
  );
}