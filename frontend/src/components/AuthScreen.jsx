import React, { useState, useEffect } from 'react';
import { auth } from '../services/api';
import { useApp } from '../context/AppContext';

const AuthScreen = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    monthly_income: 50000,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const { setUser, loadData, addToast } = useApp();

  useEffect(() => {
    setIsVisible(true);
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      let response;
      if (isLogin) {
        response = await auth.login({ email: formData.email, password: formData.password });
      } else {
        response = await auth.register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          monthly_income: formData.monthly_income,
        });
      }
      localStorage.setItem('token', response.data.access_token);
      setUser(response.data.user);
      await loadData();
      addToast(isLogin ? 'Welcome back!' : 'Account created!', 'success');
    } catch (error) {
      addToast(error.response?.data?.error || 'Authentication failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950">
      {/* Animated gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Primary gradient mesh */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <filter id="gooey">
              <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#1e40af" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="grad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0.03" />
            </linearGradient>
          </defs>
          
          {/* Animated blobs */}
          <circle cx="10%" cy="20%" r="250" fill="url(#grad1)" filter="url(#gooey)" className="animate-blob" />
          <circle cx="90%" cy="80%" r="300" fill="url(#grad2)" filter="url(#gooey)" className="animate-blob" style={{ animationDelay: '2s' }} />
          <circle cx="80%" cy="10%" r="200" fill="url(#grad1)" filter="url(#gooey)" className="animate-blob" style={{ animationDelay: '4s' }} />
        </svg>

        {/* Animated grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.08)_1px,transparent_1px)] bg-[size:40px_40px] animate-pulse" style={{ animationDuration: '6s' }} />
      </div>

      {/* Magnetic cursor effect */}
      <div
        className="fixed w-8 h-8 pointer-events-none z-50 hidden lg:block"
        style={{
          left: `${mousePosition.x - 16}px`,
          top: `${mousePosition.y - 16}px`,
          transform: 'translate(0, 0)',
        }}
      >
        <div className="absolute inset-0 rounded-full border-2 border-blue-500/30 animate-pulse" />
        <div className="absolute inset-1 rounded-full border border-blue-400/20" />
      </div>

      {/* Main container */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-8 sm:px-6 lg:px-8">
        <div className={`w-full max-w-6xl transition-all duration-1000 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-3xl overflow-hidden">
            {/* Premium glassmorphism card */}
            <div className="absolute inset-0 lg:col-span-2 rounded-3xl backdrop-blur-2xl bg-white/8 border border-white/15 shadow-2xl" style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
              backdropFilter: 'blur(20px)',
            }} />

            {/* Left Section - Premium Hero */}
            <div className="relative z-20 hidden lg:flex flex-col justify-between p-16 overflow-hidden">
              {/* Animated gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-slate-900/10 to-emerald-600/10" />

              {/* Floating elements */}
              <div className="absolute top-20 right-20 w-40 h-40 rounded-full bg-blue-500/5 blur-3xl animate-float" />
              <div className="absolute bottom-40 left-10 w-56 h-56 rounded-full bg-emerald-500/5 blur-3xl animate-float" style={{ animationDelay: '2s' }} />

              <div className="relative z-10">
                {/* Animated brand badge */}
                <div className={`inline-flex items-center gap-3 mb-12 transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 via-blue-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 group hover:shadow-blue-500/50 transition-all duration-300">
                    <span className="text-xl font-black text-white">₹</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-white">FinSight</p>
                    <p className="text-xs text-blue-300/60">Financial Intelligence</p>
                  </div>
                </div>

                {/* Main heading with staggered animation */}
                <div className={`mb-8 transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`} style={{ transitionDelay: '100ms' }}>
                  <h1 className="text-6xl lg:text-7xl font-black text-white leading-tight mb-4 tracking-tight">
                    <span className="block">Master Your</span>
                    <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-emerald-400 bg-clip-text text-transparent">Financial Future</span>
                  </h1>
                  <p className="text-lg text-slate-300 font-light leading-relaxed max-w-md mt-6">
                    Intelligent insights, real-time tracking, and AI-powered recommendations powered by advanced machine learning algorithms.
                  </p>
                </div>

                {/* Feature list with hover effects */}
                <div className="space-y-4 mt-12">
                  {[
                    { icon: '📊', label: 'Advanced Analytics', desc: 'Deep insights into spending patterns', delay: '200ms' },
                    { icon: '🎯', label: 'Smart Budgets', desc: 'Automatic alerts on limit breaches', delay: '300ms' },
                    { icon: '🤖', label: 'AI Assistant', desc: 'Personalized financial advice', delay: '400ms' },
                    { icon: '🔐', label: 'Bank-Grade Security', desc: 'Military-grade encryption', delay: '500ms' },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-4 group cursor-pointer transition-all duration-1000 ${
                        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'
                      }`}
                      style={{ transitionDelay: item.delay }}
                    >
                      <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500/20 to-emerald-500/10 border border-blue-400/20 flex items-center justify-center text-2xl group-hover:from-blue-500/30 group-hover:to-emerald-500/20 group-hover:border-blue-400/40 group-hover:scale-110 transition-all duration-300">
                        {item.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors duration-300">
                          {item.label}
                        </h3>
                        <p className="text-xs text-slate-400 mt-1 group-hover:text-slate-300 transition-colors duration-300">
                          {item.desc}
                        </p>
                      </div>
                      <div className="w-5 h-5 rounded-full bg-blue-500/0 group-hover:bg-blue-500/20 transition-all duration-300 flex items-center justify-center">
                        <span className="text-xs text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">→</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer with animation */}
              <div className={`relative z-10 pt-8 border-t border-white/10 transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '600ms' }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-black text-white uppercase tracking-wider">Join 10,000+ Users</p>
                    <p className="text-xs text-slate-400 mt-1">Growing community of financial experts</p>
                  </div>
                  <div className="flex -space-x-3">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-emerald-400 border-2 border-slate-950 flex items-center justify-center text-xs font-bold text-slate-900 hover:scale-110 hover:z-10 transition-all duration-300"
                      >
                        {i}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Section - Premium Form */}
            <div className={`relative z-20 p-8 sm:p-10 lg:p-12 flex flex-col justify-center transition-all duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`} style={{ transitionDelay: '300ms' }}>
              {/* Animated tab container */}
              <div className="mb-10 p-1.5 rounded-xl bg-white/8 border border-white/15 backdrop-blur-sm inline-flex gap-2 w-full">
                {['Sign In', 'Create Account'].map((label, idx) => (
                  <button
                    key={idx}
                    onClick={() => setIsLogin(idx === 0)}
                    className={`flex-1 px-4 py-3 rounded-lg text-sm font-bold uppercase tracking-wider transition-all duration-500 relative overflow-hidden group ${
                      (idx === 0 ? isLogin : !isLogin)
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-500 ${
                      (idx === 0 ? isLogin : !isLogin) ? 'opacity-100' : 'opacity-0'
                    }`} />
                    <span className="relative flex items-center justify-center gap-2">
                      {label}
                      {(idx === 0 ? isLogin : !isLogin) && (
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      )}
                    </span>
                  </button>
                ))}
              </div>

              {/* Form heading */}
              <div className="mb-10">
                <h2 className="text-3xl font-black text-white mb-3">
                  {isLogin ? 'Welcome back' : 'Create your account'}
                </h2>
                <div className="h-1 w-16 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full" />
                <p className="text-sm text-slate-400 mt-4">
                  {isLogin 
                    ? 'Access your financial dashboard and track your progress' 
                    : 'Join thousands of users managing their finances smarter'
                  }
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name fields - only on signup */}
                {!isLogin && (
                  <div className="grid grid-cols-2 gap-4">
                    {['First Name', 'Last Name'].map((label, idx) => (
                      <div key={idx} className="group">
                        <label className="block text-xs font-black text-slate-300 mb-2.5 uppercase tracking-wider">
                          {label}
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            placeholder={idx === 0 ? 'John' : 'Doe'}
                            className="w-full px-4 py-3.5 bg-white/8 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:bg-white/12 focus:ring-2 focus:ring-blue-400/30 transition-all duration-300 backdrop-blur-sm"
                            value={idx === 0 ? formData.name.split(' ')[0] : (formData.name.split(' ')[1] || '')}
                            onChange={e => idx === 0 
                              ? setFormData({ ...formData, name: e.target.value + ' ' + (formData.name.split(' ')[1] || '') })
                              : setFormData({ ...formData, name: (formData.name.split(' ')[0] || '') + ' ' + e.target.value })
                            }
                            onFocus={() => setFocusedField(idx === 0 ? 'firstName' : 'lastName')}
                            onBlur={() => setFocusedField(null)}
                            required={!isLogin}
                          />
                          <div className={`absolute right-4 top-1/2 -translate-y-1/2 text-lg transition-all duration-300 ${focusedField === (idx === 0 ? 'firstName' : 'lastName') ? 'text-blue-400 scale-110' : 'text-slate-500 scale-100'}`}>
                            {idx === 0 ? '👤' : '👤'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Email field */}
                <div className="group">
                  <label className="block text-xs font-black text-slate-300 mb-2.5 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      placeholder="hello@example.com"
                      className="w-full pl-12 pr-4 py-3.5 bg-white/8 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:bg-white/12 focus:ring-2 focus:ring-blue-400/30 transition-all duration-300 backdrop-blur-sm"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      required
                    />
                    <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-lg transition-all duration-300 ${focusedField === 'email' ? 'text-blue-400 scale-110' : 'text-slate-500 scale-100'}`}>
                      ✉️
                    </span>
                  </div>
                </div>

                {/* Monthly income - only on signup */}
                {!isLogin && (
                  <div className="group">
                    <label className="block text-xs font-black text-slate-300 mb-2.5 uppercase tracking-wider">
                      Monthly Income
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="50000"
                        className="w-full pl-12 pr-4 py-3.5 bg-white/8 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:bg-white/12 focus:ring-2 focus:ring-blue-400/30 transition-all duration-300 backdrop-blur-sm"
                        value={formData.monthly_income}
                        onChange={e => setFormData({ ...formData, monthly_income: Number(e.target.value) })}
                        onFocus={() => setFocusedField('income')}
                        onBlur={() => setFocusedField(null)}
                        required={!isLogin}
                      />
                      <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-lg transition-all duration-300 ${focusedField === 'income' ? 'text-emerald-400 scale-110' : 'text-slate-500 scale-100'}`}>
                        ₹
                      </span>
                    </div>
                  </div>
                )}

                {/* Password field */}
                <div className="group">
                  <label className="block text-xs font-black text-slate-300 mb-2.5 uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="••••••••••••"
                      className="w-full pl-12 pr-4 py-3.5 bg-white/8 border border-white/20 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:bg-white/12 focus:ring-2 focus:ring-blue-400/30 transition-all duration-300 backdrop-blur-sm"
                      value={formData.password}
                      onChange={e => setFormData({ ...formData, password: e.target.value })}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      required
                      minLength={8}
                    />
                    <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-lg transition-all duration-300 ${focusedField === 'password' ? 'text-blue-400 scale-110' : 'text-slate-500 scale-100'}`}>
                      🔒
                    </span>
                  </div>
                  {!isLogin && (
                    <p className="text-xs text-slate-400 mt-2.5 font-medium">
                      ✓ Minimum 8 characters required
                    </p>
                  )}
                </div>

                {/* Submit button with premium effects */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-10 py-4 px-6 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:via-blue-700 hover:to-blue-800 text-white font-black text-sm uppercase tracking-wider rounded-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 active:scale-95 active:translate-y-0 shadow-lg shadow-blue-500/50 hover:shadow-blue-500/70 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-lg relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <span className="relative flex items-center justify-center gap-2">
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <circle className="opacity-25" cx="12" cy="12" r="10" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                      </>
                    ) : (
                      <>
                        <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                        <span className="text-base">→</span>
                      </>
                    )}
                  </span>
                </button>
              </form>

              {/* Demo section */}
              {isLogin && (
                <div className="mt-10 pt-10 border-t border-white/10">
                  <p className="text-xs font-black text-slate-300 uppercase tracking-wider mb-4">Demo Credentials</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/8 transition-all duration-300 group">
                      <span className="text-lg">📧</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-400">Email</p>
                        <p className="text-sm text-blue-300 font-mono font-semibold truncate group-hover:text-blue-200">demo@finsight.com</p>
                      </div>
                      <span className="text-slate-600 group-hover:text-slate-400 transition-colors">→</span>
                    </div>
                    <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/8 transition-all duration-300 group">
                      <span className="text-lg">🔑</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-400">Password</p>
                        <p className="text-sm text-emerald-300 font-mono font-semibold truncate group-hover:text-emerald-200">demo1234</p>
                      </div>
                      <span className="text-slate-600 group-hover:text-slate-400 transition-colors">→</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Mobile hero */}
              <div className="mt-8 lg:hidden text-center">
                <p className="text-xl font-black text-white mb-2">Master Your Finances</p>
                <p className="text-xs text-slate-400 font-medium">
                  📊 Analytics • 🤖 AI Insights • 🔐 Secure
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default AuthScreen;