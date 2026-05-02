import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import RecurringManager from '../components/RecurringManager';

const CAT_EMOJI = {
  Food: '🍔', Transport: '🚗', Rent: '🏠', Entertainment: '🎬',
  Shopping: '🛍️', Health: '💊', Education: '📚', Utilities: '💡',
  Salary: '💼', Freelance: '💻', Investment: '📈', Other: '📦'
};
const CAT_COLORS = {
  Food: '#fa6d8f', Transport: '#fabe6d', Rent: '#7c6dfa',
  Entertainment: '#6dfabc', Shopping: '#fa8f6d', Health: '#6db4fa',
  Education: '#c36dfa', Utilities: '#6dfae0', Other: '#aaaacc'
};

export default function Expenses() {
  const { expensesList, addExpense, updateExpense, deleteExpense, addToast } = useApp();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [entryType, setEntryType] = useState('expense');
  const [isVisible, setIsVisible] = useState(false);
  const [form, setForm] = useState({
    description: '', amount: '', date: new Date().toISOString().split('T')[0],
    category: 'Food', notes: ''
  });

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const filteredExpenses = expensesList.filter(e => {
    if (filter !== 'all' && e.type !== filter) return false;
    if (search && !e.description.toLowerCase().includes(search.toLowerCase()) && !e.category.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a,b) => new Date(b.date) - new Date(a.date));

  const openModal = (expense = null) => {
    if (expense) {
      setEditId(expense.id);
      setEntryType(expense.type);
      setForm({
        description: expense.description,
        amount: expense.amount,
        date: expense.date,
        category: expense.category,
        notes: expense.notes || ''
      });
    } else {
      setEditId(null);
      setEntryType('expense');
      setForm({ description: '', amount: '', date: new Date().toISOString().split('T')[0], category: 'Food', notes: '' });
    }
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.description || !form.amount || !form.date) {
      addToast('Fill all required fields', 'error');
      return;
    }
    if (Number(form.amount) <= 0) {
      addToast('Amount must be positive', 'error');
      return;
    }
    const data = {
      description: form.description,
      amount: Number(form.amount),
      date: form.date,
      category: form.category,
      type: entryType,
      notes: form.notes
    };
    if (editId) {
      await updateExpense(editId, data);
    } else {
      await addExpense(data);
    }
    setModalOpen(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this entry?')) {
      await deleteExpense(id);
    }
  };

  return (
    <div className={`space-y-8 transition-all duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      {/* Animated background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 -right-1/3 w-80 h-80 bg-blue-500/8 rounded-full blur-3xl animate-blob" />
        <div className="absolute -bottom-1/2 left-1/4 w-96 h-96 bg-emerald-500/6 rounded-full blur-3xl animate-blob" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header */}
      <div className={`relative transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <div>
          <h1 className="font-black text-5xl md:text-6xl leading-tight">
            <span className="bg-gradient-to-r from-blue-400 via-emerald-400 to-blue-500 bg-clip-text text-transparent">
              Transactions
            </span>
          </h1>
          <p className="text-slate-400 text-lg mt-4 flex items-center gap-3">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Track every rupee you earn and spend
          </p>
        </div>
        <div className="absolute bottom-0 left-0 w-32 h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-transparent rounded-full opacity-60" />
      </div>

      {/* Controls Section */}
      <div className={`flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 transition-all duration-1000 animate-slideUp`} style={{ animationDelay: '100ms' }}>
        {/* Filter buttons */}
        <div className="flex gap-2 p-1.5 bg-slate-800/50 backdrop-blur-xl border border-white/10 rounded-xl">
          {['all', 'expense', 'income'].map((type) => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider transition-all duration-300 ${
                filter === type
                  ? 'bg-gradient-to-r from-blue-500 to-emerald-500 text-white shadow-lg shadow-blue-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {type === 'all' ? '📊 All' : type === 'expense' ? '💸 Expenses' : '💰 Income'}
            </button>
          ))}
        </div>

        {/* Search and Add button */}
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-800/50 border border-white/15 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all duration-300 backdrop-blur-xl text-sm"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">🔍</span>
          </div>
          <button
            onClick={() => openModal()}
            className="bg-gradient-to-r from-blue-500 via-blue-600 to-emerald-500 hover:from-blue-600 hover:via-blue-700 hover:to-emerald-600 px-6 py-2.5 rounded-xl text-white font-bold text-sm uppercase tracking-wider transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg shadow-blue-500/40 hover:shadow-blue-500/60 whitespace-nowrap flex items-center gap-2"
          >
            <span>+</span> Add Entry
          </button>
        </div>
      </div>

      {/* Transactions Table */}
      <div className={`group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl animate-slideUp`} style={{ animationDelay: '200ms' }}>
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative z-10 overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gradient-to-r from-slate-800/80 via-slate-800/60 to-slate-800/40 border-b border-white/10">
              <tr>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Description</th>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Category</th>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Date</th>
                <th className="text-right py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Amount</th>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan="5">
                    <div className="text-center py-16 text-slate-400">
                      <div className="text-5xl mb-3 opacity-40">💳</div>
                      <div className="text-lg font-medium">No entries found</div>
                      <div className="text-sm mt-2">Start by adding your first transaction</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((exp, idx) => (
                  <tr
                    key={exp.id}
                    className="border-t border-white/5 hover:bg-white/8 transition-all duration-300 animate-slideInLeft"
                    style={{ animationDelay: `${idx * 30}ms` }}
                  >
                    <td className="py-4 px-6">
                      <div className="font-semibold text-white">{exp.description}</div>
                      {exp.notes && <div className="text-xs text-slate-400 mt-1">{exp.notes}</div>}
                    </td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: `${CAT_COLORS[exp.category] || '#aaa'}20`, color: CAT_COLORS[exp.category] || '#aaa' }}>
                        {CAT_EMOJI[exp.category] || '📦'} {exp.category}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-300 text-sm font-medium">
                      {new Date(exp.date).toLocaleDateString('en-IN', { year: '2-digit', month: 'short', day: 'numeric' })}
                    </td>
                    <td className={`py-4 px-6 font-black text-right ${exp.type === 'expense' ? 'text-red-400' : 'text-emerald-400'}`}>
                      <span className="text-lg">{exp.type === 'expense' ? '−' : '+'}</span>₹{exp.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal(exp)}
                          className="bg-blue-500/20 text-blue-300 hover:bg-blue-500/40 hover:text-blue-200 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 transform hover:scale-110 active:scale-95"
                        >
                          ✎ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(exp.id)}
                          className="bg-red-500/20 text-red-300 hover:bg-red-500/40 hover:text-red-200 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 transform hover:scale-110 active:scale-95"
                        >
                          🗑 Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recurring Manager */}
      <div className="mt-12 pt-8 border-t border-white/10 animate-slideUp" style={{ animationDelay: '300ms' }}>
        <RecurringManager />
      </div>

      {/* Premium Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 transition-all duration-300"
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl animate-slideUp">
            {/* Glass background */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800/95 via-slate-900/95 to-slate-950/95 backdrop-blur-xl border border-white/15" />
            
            <div className="relative z-10 p-8">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-2xl text-white">
                  {editId ? '✎ Edit Entry' : '+ Add Entry'}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-xl font-bold transition-all duration-300"
                >
                  ✕
                </button>
              </div>

              {/* Type selector */}
              <div className="mb-6">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-3">Transaction Type</label>
                <div className="flex gap-2 p-1.5 bg-white/5 rounded-xl border border-white/10">
                  {['expense', 'income'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setEntryType(type)}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider transition-all duration-300 ${
                        entryType === type
                          ? 'bg-gradient-to-r from-blue-500 to-emerald-500 text-white shadow-lg shadow-blue-500/40'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {type === 'expense' ? '💸 Expense' : '💰 Income'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form fields */}
              <div className="space-y-4 mb-6">
                <div className="group">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Description</label>
                  <input
                    type="text"
                    placeholder="What is this for?"
                    value={form.description}
                    onChange={(e) => setForm({...form, description: e.target.value})}
                    className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all duration-300 font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="group">
                    <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Amount (₹)</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={form.amount}
                      onChange={(e) => setForm({...form, amount: e.target.value})}
                      className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all duration-300 font-medium"
                    />
                  </div>
                  <div className="group">
                    <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Date</label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm({...form, date: e.target.value})}
                      className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all duration-300 font-medium"
                    />
                  </div>
                </div>

                <div className="group">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({...form, category: e.target.value})}
                    className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all duration-300 font-medium"
                  >
                    {Object.keys(CAT_EMOJI).map(cat => (
                      <option key={cat} value={cat} className="bg-slate-900">
                        {CAT_EMOJI[cat]} {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="group">
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Notes (Optional)</label>
                  <input
                    type="text"
                    placeholder="Add any notes..."
                    value={form.notes}
                    onChange={(e) => setForm({...form, notes: e.target.value})}
                    className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all duration-300 font-medium"
                  />
                </div>
              </div>

              {/* Submit button */}
              <button
                onClick={handleSubmit}
                className="w-full bg-gradient-to-r from-blue-500 via-blue-600 to-emerald-500 hover:from-blue-600 hover:via-blue-700 hover:to-emerald-600 py-3.5 px-4 rounded-xl font-black text-white text-sm uppercase tracking-wider transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg shadow-blue-500/40 hover:shadow-blue-500/60"
              >
                {editId ? '✓ Update Entry' : '+ Save Entry'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-30px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-blob { animation: blob 8s infinite; }
        .animate-slideUp { animation: slideUp 0.8s ease-out forwards; opacity: 0; }
        .animate-slideInLeft { animation: slideInLeft 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
}