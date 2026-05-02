import React from 'react';
import { useApp } from '../context/AppContext';

const Sidebar = ({ currentPage, setCurrentPage }) => {
  const { user, setUser } = useApp();
  
  const navItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'expenses', icon: '💳', label: 'Expenses' },
    { id: 'budget', icon: '🎯', label: 'Budget' },
    { id: 'insights', icon: '🧠', label: 'Insights' },
    { id: 'prediction', icon: '🔮', label: 'Prediction' },
    { id: 'export', icon: '📁', label: 'Export' },
    { id: 'profile', icon: '👤', label: 'Profile' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <aside className="fixed left-0 top-0 w-61 h-screen z-50">
      {/* Glassmorphic background */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-slate-950/95 backdrop-blur-xl border-r border-white/10 shadow-2xl" />
      
      <div className="relative z-10 flex flex-col h-full">
        {/* Logo */}
        <div className="px-8 pt-8 pb-6 border-b border-white/10 mb-6">
          <div className="font-black text-3xl bg-gradient-to-r from-blue-400 via-emerald-400 to-blue-500 bg-clip-text text-transparent">
            FinSight
          </div>
          <div className="text-xs text-slate-400 mt-1 tracking-wider uppercase">Personal Finance</div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-bold tracking-wide transition-all duration-300 group ${
                currentPage === item.id
                  ? 'bg-gradient-to-r from-blue-500/20 to-emerald-500/20 border border-white/15 shadow-lg shadow-blue-500/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className={`text-xl transition-transform duration-300 group-hover:scale-110 ${
                currentPage === item.id ? 'text-emerald-400' : ''
              }`}>{item.icon}</span>
              <span>{item.label}</span>
              {currentPage === item.id && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </button>
          ))}
        </nav>

        {/* User section */}
        <div className="p-6 border-t border-white/10 mt-auto">
          <div className="mb-4 p-4 rounded-xl bg-white/5 border border-white/10">
            <div className="font-bold text-white">{user?.name || 'User'}</div>
            <div className="text-xs text-slate-400 mt-1">Monthly Income</div>
            <div className="text-lg font-black bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
              ₹{user?.monthly_income?.toLocaleString() || 0}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 hover:bg-red-500/20 hover:text-red-200 font-bold text-sm uppercase tracking-wide transition-all duration-300 hover:scale-105 active:scale-95"
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;