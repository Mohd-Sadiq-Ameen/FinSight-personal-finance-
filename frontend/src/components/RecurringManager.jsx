import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useApp } from '../context/AppContext';

const CAT_EMOJI = {
  Food: '🍔', Transport: '🚗', Rent: '🏠', Entertainment: '🎬',
  Shopping: '🛍️', Health: '💊', Education: '📚', Utilities: '💡',
  Salary: '💼', Freelance: '💻', Investment: '📈', Other: '📦'
};

export default function RecurringManager() {
const { addToast, refreshExpenses } = useApp();  
const [rules, setRules] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    description: '', amount: '', category: 'Food', type: 'expense',
    frequency: 'monthly', interval: 1, notes: '', startDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => { loadRules(); }, []);

  const loadRules = async () => {
    const res = await api.get('/recurring');
    setRules(res.data);
  };

  const openModal = (rule = null) => {
    if (rule) {
      setEditId(rule.id);
      setForm({
        description: rule.description,
        amount: rule.amount,
        category: rule.category,
        type: rule.type,
        frequency: rule.frequency,
        interval: rule.interval,
        notes: rule.notes || '',
        startDate: rule.next_run_date ? rule.next_run_date.split('T')[0] : new Date().toISOString().split('T')[0]
      });
    } else {
      setEditId(null);
      setForm({
        description: '', amount: '', category: 'Food', type: 'expense',
        frequency: 'monthly', interval: 1, notes: '',
        startDate: new Date().toISOString().split('T')[0]
      });
    }
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.description || !form.amount) return addToast('Description and amount required', 'error');
    try {
      const payload = {
        description: form.description,
        amount: Number(form.amount),
        category: form.category,
        type: form.type,
        frequency: form.frequency,
        interval: Number(form.interval),
        notes: form.notes,
        start_date: form.startDate
      };
      if (editId) {
        const { start_date, ...updateData } = payload;
        await api.put(`/recurring/${editId}`, updateData);
        addToast('Recurring rule updated', 'success');
      } else {
        await api.post('/recurring', payload);
        addToast('Recurring rule added', 'success');
      }
      setModalOpen(false);
       await loadRules();        // refresh recurring rules table
      await refreshExpenses(); 
    } catch (err) {
      addToast('Failed to save', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this recurring rule? It will not delete past transactions.')) {
      await api.delete(`/recurring/${id}`);
      await refreshExpenses();  // ← also refresh after deletion (optional but safe)
      addToast('Recurring rule deleted', 'success');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-black text-xl text-white flex items-center gap-2">
          <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">🔄 Recurring Rules</span>
        </h3>
        <button
          onClick={() => openModal()}
          className="bg-gradient-to-r from-blue-500 via-blue-600 to-emerald-500 hover:from-blue-600 hover:via-blue-700 hover:to-emerald-600 px-5 py-2.5 rounded-xl text-white font-bold text-sm uppercase tracking-wider transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg shadow-blue-500/40 flex items-center gap-2"
        >
          + Add Recurring
        </button>
      </div>

      {/* Premium Table */}
      <div className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative z-10 overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gradient-to-r from-slate-800/80 via-slate-800/60 to-slate-800/40 border-b border-white/10">
              <tr>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Description</th>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Type</th>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Amount</th>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Frequency</th>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Next Run</th>
                <th className="text-left py-4 px-6 text-xs font-black uppercase tracking-widest text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rules.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-16 text-center">
                    <div className="text-slate-400">
                      <div className="text-5xl mb-3 opacity-40">🔄</div>
                      <div className="text-lg font-medium">No recurring rules</div>
                      <div className="text-sm mt-2">Add one to auto‑create entries each cycle</div>
                    </div>
                  </td>
                </tr>
              ) : (
                rules.map((rule, idx) => (
                  <tr
                    key={rule.id}
                    className="border-t border-white/5 hover:bg-white/8 transition-all duration-300 animate-slideInLeft"
                    style={{ animationDelay: `${idx * 30}ms` }}
                  >
                    <td className="py-4 px-6">
                      <div className="font-semibold text-white">{rule.description}</div>
                      {rule.notes && <div className="text-xs text-slate-400 mt-1">{rule.notes}</div>}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`text-sm font-bold ${rule.type === 'expense' ? 'text-red-400' : 'text-emerald-400'}`}>
                        {rule.type === 'expense' ? '💸 Expense' : '💰 Income'}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-black text-white">₹{rule.amount.toLocaleString('en-IN')}</td>
                    <td className="py-4 px-6 text-slate-300 text-sm font-medium">
                      {rule.frequency} (every {rule.interval})
                    </td>
                    <td className="py-4 px-6 text-slate-300 text-sm font-medium">
                      {new Date(rule.next_run_date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal(rule)}
                          className="bg-blue-500/20 text-blue-300 hover:bg-blue-500/40 hover:text-blue-200 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 transform hover:scale-110"
                        >
                          ✎ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(rule.id)}
                          className="bg-red-500/20 text-red-300 hover:bg-red-500/40 hover:text-red-200 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-300 transform hover:scale-110"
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

      {/* Premium Modal (same style as Expenses) */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4"
          onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}
        >
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl animate-slideUp">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800/95 via-slate-900/95 to-slate-950/95 backdrop-blur-xl border border-white/15" />
            <div className="relative z-10 p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-2xl text-white">
                  {editId ? '✎ Edit Recurring' : '+ Add Recurring'}
                </h3>
                <button
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-xl font-bold transition-all"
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
                      onClick={() => setForm({...form, type})}
                      className={`flex-1 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wider transition-all ${
                        form.type === type
                          ? 'bg-gradient-to-r from-blue-500 to-emerald-500 text-white shadow-lg shadow-blue-500/40'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {type === 'expense' ? '💸 Expense' : '💰 Income'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Description"
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                  className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
                />
                <input
                  type="number"
                  placeholder="Amount (₹)"
                  value={form.amount}
                  onChange={e => setForm({...form, amount: e.target.value})}
                  className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
                />
                <select
                  value={form.category}
                  onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
                >
                  {Object.keys(CAT_EMOJI).map(cat => (
                    <option key={cat} value={cat} className="bg-slate-900">{CAT_EMOJI[cat]} {cat}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={form.frequency}
                    onChange={e => setForm({...form, frequency: e.target.value})}
                    className="bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    placeholder="Every X"
                    value={form.interval}
                    onChange={e => setForm({...form, interval: Number(e.target.value)})}
                    className="bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-slate-300 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={e => setForm({...form, startDate: e.target.value})}
                    className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
                  />
                  <p className="text-xs text-slate-400 mt-1">If today or past, the first entry will be created immediately.</p>
                </div>
                <input
                  type="text"
                  placeholder="Notes (optional)"
                  value={form.notes}
                  onChange={e => setForm({...form, notes: e.target.value})}
                  className="w-full bg-white/8 border border-white/15 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/30 transition-all font-medium"
                />
              </div>

              <button
                onClick={handleSave}
                className="w-full mt-6 bg-gradient-to-r from-blue-500 via-blue-600 to-emerald-500 hover:from-blue-600 hover:via-blue-700 hover:to-emerald-600 py-3.5 rounded-xl font-black text-white text-sm uppercase tracking-wider transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/40"
              >
                {editId ? '✓ Update Rule' : '+ Create Rule'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inject animations if not globally defined */}
      <style jsx global>{`
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-slideInLeft {
          animation: slideInLeft 0.4s ease-out forwards;
        }
        .animate-slideUp {
          animation: slideUp 0.5s ease-out forwards;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}