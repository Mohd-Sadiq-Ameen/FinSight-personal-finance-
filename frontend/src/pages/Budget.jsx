import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const CAT_EMOJI = {
  Food: '🍔', Transport: '🚗', Rent: '🏠', Entertainment: '🎬',
  Shopping: '🛍️', Health: '💊', Education: '📚', Utilities: '💡',
  Salary: '💼', Freelance: '💻', Investment: '📈', Other: '📦'
};

export default function Budget() {
  const { expensesList, budgetsObj, setBudget, deleteBudget, addToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [selectedCat, setSelectedCat] = useState('Food');
  const [limit, setLimit] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => setIsVisible(true), []);

  const getMonthExpenses = () => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return expensesList.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === month && d.getFullYear() === year && e.type === 'expense';
    });
  };

  const catTotals = {};
  getMonthExpenses().forEach(e => {
    catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
  });

  const handleSave = async () => {
    if (!limit || Number(limit) <= 0) {
      addToast('Enter valid limit', 'error');
      return;
    }
    await setBudget(selectedCat, Number(limit));
    setShowModal(false);
    setLimit('');
  };

  const handleDelete = async (cat) => {
    if (window.confirm(`Remove budget for ${cat}?`)) {
      await deleteBudget(cat);
      addToast(`Budget for ${cat} removed`, 'success');
    }
  };

  const budgetEntries = Object.entries(budgetsObj);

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
            Budget Limits
          </span>
        </h1>
        <p className="text-slate-400 text-lg mt-4 flex items-center gap-3">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Set monthly spending caps per category
        </p>
        <div className="absolute bottom-0 left-0 w-32 h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-transparent rounded-full opacity-60" />
      </div>

      {/* Add Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowModal(true)}
          className="bg-gradient-to-r from-blue-500 via-blue-600 to-emerald-500 hover:from-blue-600 hover:via-blue-700 hover:to-emerald-600 px-6 py-2.5 rounded-xl text-white font-bold uppercase tracking-wider transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/40 flex items-center gap-2"
        >
          + Set Budget
        </button>
      </div>

      {/* Budget List */}
      {budgetEntries.length === 0 ? (
        <div className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
          <div className="relative z-10 text-center py-16">
            <div className="text-5xl mb-4 opacity-40">🎯</div>
            <div className="text-xl font-bold text-white">No budgets set</div>
            <div className="text-slate-400 text-sm mt-2">Click "Set Budget" to create category limits and track your spending.</div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {budgetEntries.map(([cat, limitVal]) => {
            const spent = catTotals[cat] || 0;
            const pct = Math.min((spent / limitVal) * 100, 100).toFixed(1);
            const over = spent > limitVal;
            const color = over ? '#f87171' : pct > 80 ? '#fbbf24' : '#34d399';
            return (
              <div key={cat} className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10 p-6">
                  <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
                    <div className="font-black text-xl text-white flex items-center gap-3">
                      <span className="text-2xl">{CAT_EMOJI[cat] || '📦'}</span> {cat}
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-slate-300 font-medium">
                        ₹{spent.toLocaleString()} / ₹{Number(limitVal).toLocaleString()}
                      </span>
                      {over && <span className="text-xs font-black uppercase bg-red-500/20 text-red-400 px-2 py-1 rounded-full">OVER BUDGET</span>}
                      <button
                        onClick={() => handleDelete(cat)}
                        className="bg-red-500/20 text-red-300 hover:bg-red-500/40 hover:text-red-200 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="relative h-2 bg-slate-700/50 rounded-full overflow-hidden">
                    <div
                      className="absolute inset-y-0 left-0 rounded-full transition-all duration-700 group-hover:opacity-80"
                      style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}` }}
                    />
                  </div>
                  <div className="text-xs text-slate-400 mt-2 font-medium">
                    {pct}% used {over ? `→ ₹${(spent - limitVal).toLocaleString()} over limit` : `→ ₹${(limitVal - spent).toLocaleString()} remaining`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Premium Modal */}
      {showModal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4"
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div className="relative w-full max-w-md rounded-2xl overflow-hidden animate-slideUp">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800/95 via-slate-900/95 to-slate-950/95 backdrop-blur-xl border border-white/15" />
            <div className="relative z-10 p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-2xl text-white">Set Budget Limit</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-xl font-bold transition-all"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Category</label>
                  <select
                    value={selectedCat}
                    onChange={(e) => setSelectedCat(e.target.value)}
                    className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
                  >
                    {Object.keys(CAT_EMOJI).map(cat => <option key={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Monthly Limit (₹)</label>
                  <input
                    type="number"
                    value={limit}
                    onChange={(e) => setLimit(e.target.value)}
                    placeholder="5000"
                    className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
                  />
                </div>
              </div>
              <button
                onClick={handleSave}
                className="w-full mt-6 bg-gradient-to-r from-blue-500 via-blue-600 to-emerald-500 hover:from-blue-600 hover:via-blue-700 hover:to-emerald-600 py-3.5 rounded-xl font-black text-white text-sm uppercase tracking-wider transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/40"
              >
                Set Budget
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-blob { animation: blob 8s infinite; }
        .animate-slideUp { animation: slideUp 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
}