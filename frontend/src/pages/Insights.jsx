import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

const CAT_EMOJI = {
  Food: '🍔', Transport: '🚗', Rent: '🏠', Entertainment: '🎬',
  Shopping: '🛍️', Health: '💊', Education: '📚', Utilities: '💡',
  Salary: '💼', Freelance: '💻', Investment: '📈', Other: '📦'
};

export default function Insights() {
  const { expensesList, budgetsObj } = useApp();
  const [insights, setInsights] = useState([]);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => setIsVisible(true), []);

  useEffect(() => {
    const now = new Date();
    const currMonth = now.getMonth();
    const currYear = now.getFullYear();
    const prevDate = new Date(currYear, currMonth - 1, 1);

    const getMonthData = (month, year, type) => {
      return expensesList.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === month && d.getFullYear() === year && e.type === type;
      });
    };

    const currExp = getMonthData(currMonth, currYear, 'expense');
    const prevExp = getMonthData(prevDate.getMonth(), prevDate.getFullYear(), 'expense');
    const currInc = getMonthData(currMonth, currYear, 'income');
    const totalCur = currExp.reduce((s, e) => s + e.amount, 0);
    const totalPrev = prevExp.reduce((s, e) => s + e.amount, 0);
    const totalInc = currInc.reduce((s, e) => s + e.amount, 0);
    const savings = totalInc - totalCur;
    const currCats = {};
    const prevCats = {};
    currExp.forEach(e => currCats[e.category] = (currCats[e.category] || 0) + e.amount);
    prevExp.forEach(e => prevCats[e.category] = (prevCats[e.category] || 0) + e.amount);

    const newInsights = [];

    if (currExp.length === 0) {
      newInsights.push({ type: 'info', icon: '📝', title: 'Add some expenses', desc: 'Once you log expenses, personalized insights will appear here.' });
    } else {
      if (totalPrev > 0) {
        const pct = ((totalCur - totalPrev) / totalPrev * 100).toFixed(0);
        if (pct > 0) newInsights.push({ type: 'warning', icon: '📈', title: `Spending up ${pct}%`, desc: `You spent ₹${totalCur.toLocaleString()} this month vs ₹${totalPrev.toLocaleString()} last month - ₹${Math.abs(totalCur - totalPrev).toLocaleString()} more.` });
        else newInsights.push({ type: 'good', icon: '📉', title: `Spending down ${Math.abs(pct)}%`, desc: `Great job! You spent ₹${Math.abs(totalCur - totalPrev).toLocaleString()} less than last month.` });
      }
      if (totalInc > 0) {
        const rate = (savings / totalInc * 100).toFixed(1);
        if (rate < 20) newInsights.push({ type: 'danger', icon: '⚠️', title: 'Low savings rate', desc: `You're saving only ${rate}% of income. Financial experts recommend at least 20%. Try cutting discretionary spending.` });
        else newInsights.push({ type: 'good', icon: '💰', title: 'Healthy savings rate', desc: `You're saving ${rate}% of your income (₹${savings.toLocaleString()}). Keep it up!` });
      }
      Object.entries(currCats).forEach(([cat, val]) => {
        const prev = prevCats[cat] || 0;
        if (prev > 0) {
          const pct = ((val - prev) / prev * 100).toFixed(0);
          if (pct > 30) newInsights.push({ type: 'warning', icon: CAT_EMOJI[cat] || '📦', title: `${cat} spending up ${pct}%`, desc: `You spent ₹${val.toLocaleString()} on ${cat} this month vs ₹${prev.toLocaleString()} last month.` });
        }
      });
      Object.entries(budgetsObj).forEach(([cat, limit]) => {
        const spent = currCats[cat] || 0;
        if (spent > limit) newInsights.push({ type: 'danger', icon: '🚨', title: `${cat} budget exceeded`, desc: `You've spent ₹${spent.toLocaleString()} on ${cat} but your limit is ₹${Number(limit).toLocaleString()}. Over by ₹${(spent - limit).toLocaleString()}.` });
        else if (spent > limit * 0.8) newInsights.push({ type: 'warning', icon: '⚠️', title: `${cat} budget at ${((spent/limit)*100).toFixed(0)}%`, desc: `You've used ${((spent/limit)*100).toFixed(0)}% of your ${cat} budget with the month ongoing.` });
      });
      const top = Object.entries(currCats).sort((a,b) => b[1] - a[1])[0];
      if (top) {
        const pct = (top[1] / totalCur * 100).toFixed(0);
        newInsights.push({ type: 'info', icon: CAT_EMOJI[top[0]] || '📦', title: `${top[0]} is your biggest expense`, desc: `${top[0]} accounts for ${pct}% of your total spending (₹${top[1].toLocaleString()}).` });
      }
      if (currCats['Food'] > 10000) newInsights.push({ type: 'warning', icon: '🍔', title: 'High food spending', desc: `You're spending ₹${currCats['Food'].toLocaleString()} on food. Consider cooking at home more to save significantly.` });
    }
    if (newInsights.length === 0) newInsights.push({ type: 'good', icon: '🎉', title: 'All looking good!', desc: 'Your finances are on track. Keep tracking to get more personalized insights.' });
    setInsights(newInsights);
  }, [expensesList, budgetsObj]);

  const getTypeStyles = (type) => {
    switch(type) {
      case 'warning': return 'border-l-4 border-amber-500 bg-amber-500/5';
      case 'good': return 'border-l-4 border-emerald-500 bg-emerald-500/5';
      case 'danger': return 'border-l-4 border-red-500 bg-red-500/5';
      default: return 'border-l-4 border-blue-500 bg-blue-500/5';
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
            Smart Insights
          </span>
        </h1>
        <p className="text-slate-400 text-lg mt-4 flex items-center gap-3">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          AI‑powered analysis of your spending habits
        </p>
        <div className="absolute bottom-0 left-0 w-32 h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-transparent rounded-full opacity-60" />
      </div>

      {/* Insights Cards */}
      <div className="space-y-4">
        {insights.map((insight, idx) => (
          <div
            key={idx}
            className={`group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 ${getTypeStyles(insight.type)}`}
            style={{ animationDelay: `${idx * 100}ms`, animation: isVisible ? 'slideUp 0.5s ease-out forwards' : 'none', opacity: 0 }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10 flex items-start gap-5 p-6">
              <div className="text-4xl">{insight.icon}</div>
              <div className="flex-1">
                <div className="font-black text-xl text-white">{insight.title}</div>
                <div className="text-slate-300 text-base mt-1 leading-relaxed">{insight.desc}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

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
      `}</style>
    </div>
  );
}