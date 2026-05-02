import React, { useEffect, useRef, useState } from 'react';
import { Chart } from 'chart.js/auto';
import { useApp } from '../context/AppContext';

const CAT_COLORS = {
  Food: '#fa6d8f', Transport: '#fabe6d', Rent: '#7c6dfa',
  Entertainment: '#6dfabc', Shopping: '#fa8f6d', Health: '#6db4fa',
  Education: '#c36dfa', Utilities: '#6dfae0', Salary: '#6dfa8f',
  Freelance: '#fae06d', Investment: '#6da8fa', Other: '#aaaacc'
};
const CAT_EMOJI = {
  Food: '🍔', Transport: '🚗', Rent: '🏠', Entertainment: '🎬',
  Shopping: '🛍️', Health: '💊', Education: '📚', Utilities: '💡',
  Salary: '💼', Freelance: '💻', Investment: '📈', Other: '📦'
};

const Dashboard = () => {
  const { user, expensesList, budgetsObj, addToast } = useApp();
  const [isVisible, setIsVisible] = useState(false);
  const pieChartRef = useRef(null);
  const lineChartRef = useRef(null);
  let pieChartInst = useRef(null);
  let lineChartInst = useRef(null);

  const getMonthExpenses = (month, year, type = 'expense') => {
    return expensesList.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === month && d.getFullYear() === year && e.type === type;
    });
  };

  const getMonthIncome = (month, year) => getMonthExpenses(month, year, 'income');
  const getMonthExpense = (month, year) => getMonthExpenses(month, year, 'expense');

  const formatCurrency = (n) => '₹' + Math.abs(n).toLocaleString('en-IN');

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();
    
    const curExp = getMonthExpense(curMonth, curYear);
    const curInc = getMonthIncome(curMonth, curYear);
    const totalExp = curExp.reduce((s, e) => s + e.amount, 0);
    const totalInc = curInc.reduce((s, e) => s + e.amount, 0);
    const savings = totalInc - totalExp;
    const savePct = totalInc > 0 ? ((savings / totalInc) * 100).toFixed(1) : 0;

    const prevDate = new Date(curYear, curMonth - 1, 1);
    const prevExp = getMonthExpense(prevDate.getMonth(), prevDate.getFullYear());
    const prevTotal = prevExp.reduce((s, e) => s + e.amount, 0);
    const delta = totalExp - prevTotal;

    // Update stats with animation
    const updateStat = (id, value, duration = 500) => {
      const el = document.getElementById(id);
      if (!el) return;
      const start = 0;
      const startTime = Date.now();
      
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        el.textContent = value;
        if (progress < 1) requestAnimationFrame(animate);
      };
      animate();
    };

    updateStat('stat-income', formatCurrency(totalInc));
    updateStat('stat-expenses', formatCurrency(totalExp));
    updateStat('stat-savings', (savings < 0 ? '-' : '') + formatCurrency(savings));
    updateStat('stat-save-pct', savePct + '% saved this month');
    updateStat('stat-exp-delta', delta >= 0 ? `↑ ₹${delta.toLocaleString()} from last month` : `↓ ₹${Math.abs(delta).toLocaleString()} from last month`);

    // Pie chart with animation
    const catTotals = {};
    curExp.forEach(e => { catTotals[e.category] = (catTotals[e.category] || 0) + e.amount; });
    const cats = Object.keys(catTotals);
    const vals = cats.map(c => catTotals[c]);
    const colors = cats.map(c => CAT_COLORS[c] || '#aaa');

    if (pieChartInst.current) pieChartInst.current.destroy();
    if (pieChartRef.current) {
      const pCtx = pieChartRef.current.getContext('2d');
      pieChartInst.current = new Chart(pCtx, {
        type: 'doughnut',
        data: { labels: cats, datasets: [{ data: vals, backgroundColor: colors, borderWidth: 2, borderColor: '#0f172a', hoverOffset: 12 }] },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          animation: { duration: 1200, easing: 'easeInOutQuart' },
          plugins: {
            legend: { position: 'right', labels: { color: '#a1aad7', font: { size: 13, family: 'DM Sans', weight: '600' }, usePointStyle: true, boxWidth: 10, padding: 15 } },
            tooltip: { backgroundColor: 'rgba(15,23,42,0.95)', titleColor: '#e8eef7', bodyColor: '#a1aad7', borderColor: '#4c5a8a', borderWidth: 1, padding: 12, titleFont: { size: 13, weight: 'bold' }, bodyFont: { size: 12 } }
          },
          cutout: '62%'
        }
      });
    }

    // Line chart with animation
    const months = [], monthVals = [], incomeVals = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(curYear, curMonth - i, 1);
      months.push(d.toLocaleString('en-IN', { month: 'short' }));
      const mExp = getMonthExpense(d.getMonth(), d.getFullYear()).reduce((s, e) => s + e.amount, 0);
      const mInc = getMonthIncome(d.getMonth(), d.getFullYear()).reduce((s, e) => s + e.amount, 0);
      monthVals.push(mExp);
      incomeVals.push(mInc);
    }

    if (lineChartInst.current) lineChartInst.current.destroy();
    if (lineChartRef.current) {
      const lCtx = lineChartRef.current.getContext('2d');
      lineChartInst.current = new Chart(lCtx, {
        type: 'line',
        data: {
          labels: months,
          datasets: [
            { label: 'Expenses', data: monthVals, borderColor: '#fa6d8f', backgroundColor: 'rgba(250,109,143,0.08)', tension: 0.4, fill: true, pointBackgroundColor: '#fa6d8f', pointBorderColor: '#0f172a', pointBorderWidth: 2, pointRadius: 5, pointHoverRadius: 8, pointHoverBorderWidth: 3, borderWidth: 3 },
            { label: 'Income', data: incomeVals, borderColor: '#6dfabc', backgroundColor: 'rgba(109,250,188,0.08)', tension: 0.4, fill: true, pointBackgroundColor: '#6dfabc', pointBorderColor: '#0f172a', pointBorderWidth: 2, pointRadius: 5, pointHoverRadius: 8, pointHoverBorderWidth: 3, borderWidth: 3 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          animation: { duration: 1200, easing: 'easeInOutQuart' },
          plugins: {
            legend: { labels: { color: '#a1aad7', font: { size: 13, family: 'DM Sans', weight: '600' }, usePointStyle: true, padding: 20 } },
            tooltip: { backgroundColor: 'rgba(15,23,42,0.95)', titleColor: '#e8eef7', bodyColor: '#a1aad7', borderColor: '#4c5a8a', borderWidth: 1, padding: 12, titleFont: { size: 13, weight: 'bold' }, bodyFont: { size: 12 } }
          },
          scales: {
            x: { ticks: { color: '#a1aad7', font: { size: 12, weight: '500' } }, grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false } },
            y: { ticks: { color: '#a1aad7', font: { size: 12, weight: '500' }, callback: v => '₹' + (v/1000).toFixed(0) + 'k' }, grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false } }
          }
        }
      });
    }

    // Top categories with animation
    const topCatsEl = document.getElementById('top-cats');
    const sorted = Object.entries(catTotals).sort((a,b) => b[1]-a[1]).slice(0,5);
    const maxVal = sorted[0]?.[1] || 1;
    if (topCatsEl) {
      topCatsEl.innerHTML = sorted.length ? sorted.map(([cat, val], idx) => `
        <div class="group transition-all duration-500 hover:bg-white/8 rounded-xl p-3 -mx-3 animate-slideInLeft" style="animation-delay: ${idx * 100}ms">
          <div class="flex justify-between items-center mb-2 text-sm">
            <span class="flex items-center gap-2.5"><span class="text-base">${CAT_EMOJI[cat] || '📦'}</span><span class="font-semibold text-white">${cat}</span></span>
            <span class="font-bold text-white">₹${val.toLocaleString('en-IN')}</span>
          </div>
          <div class="relative h-2.5 bg-white/8 rounded-full overflow-hidden border border-white/10">
            <div class="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out group-hover:opacity-100" style="width: ${(val/maxVal*100).toFixed(1)}%; background: linear-gradient(90deg, ${CAT_COLORS[cat] || '#aaa'}, ${CAT_COLORS[cat] || '#aaa'}dd); box-shadow: 0 0 12px ${CAT_COLORS[cat] || '#aaa'}60; opacity: 0.9"></div>
          </div>
        </div>
      `).join('') : '<div class="text-center py-12 text-slate-400 text-sm flex flex-col items-center gap-3"><span class="text-4xl opacity-30">🍽️</span><span>No expenses recorded this month</span></div>';
    }

    // Budget alerts
    Object.entries(budgetsObj).forEach(([cat, limit]) => {
      const spent = catTotals[cat] || 0;
      if (spent > limit * 0.9 && spent > 0) {
        addToast(`⚠️ ${cat} budget: ${((spent/limit)*100).toFixed(0)}% used!`, 'warning');
      }
    });
  }, [expensesList, budgetsObj]);

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return { text: 'Good Morning', emoji: '🌅' };
    if (hr < 17) return { text: 'Good Afternoon', emoji: '☀️' };
    return { text: 'Good Evening', emoji: '🌙' };
  };
  const greeting = getGreeting();

  return (
    <div className={`space-y-8 transition-all duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      {/* Animated background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-1/2 w-96 h-96 bg-blue-500/8 rounded-full blur-3xl animate-blob" />
        <div className="absolute bottom-1/3 -right-1/2 w-96 h-96 bg-emerald-500/6 rounded-full blur-3xl animate-blob" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header with premium styling */}
      <div className={`relative transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
        <div>
          <h1 className="font-black text-5xl md:text-6xl leading-tight">
            <span className="text-white">{greeting.text},</span>
            <br />
            <span className="bg-gradient-to-r from-blue-400 via-emerald-400 to-blue-500 bg-clip-text text-transparent">
              {user?.name?.split(' ')[0] || 'User'}
            </span>
            <span className="ml-3">{greeting.emoji}</span>
          </h1>
          <p className="text-slate-400 text-lg mt-4 flex items-center gap-3">
            <span className="inline-block w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
            {new Date().toLocaleString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })} • Financial Overview
          </p>
        </div>
        <div className="absolute bottom-0 left-0 w-32 h-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-transparent rounded-full opacity-60" />
      </div>

      {/* Stats cards - premium glassmorphism */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { label: 'Total Income', id: 'stat-income', icon: '📈', gradient: 'from-emerald-500/20 to-emerald-600/10', border: 'border-emerald-500/20', delay: '0ms' },
          { label: 'Total Expenses', id: 'stat-expenses', icon: '📉', gradient: 'from-red-500/20 to-red-600/10', border: 'border-red-500/20', delay: '100ms' },
          { label: 'Net Savings', id: 'stat-savings', icon: '💰', gradient: 'from-blue-500/20 to-blue-600/10', border: 'border-blue-500/20', delay: '200ms' }
        ].map((stat) => (
          <div
            key={stat.label}
            className={`group relative overflow-hidden rounded-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl animate-slideUp`}
            style={{ animationDelay: stat.delay }}
          >
            {/* Premium glassmorphism background */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
            
            {/* Gradient overlay on hover */}
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

            {/* Animated glow effect */}
            <div className={`absolute inset-0 ${stat.border} border-0 group-hover:border transition-all duration-500 rounded-2xl`} />
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-500/0 via-emerald-500/0 to-blue-500/0 group-hover:from-blue-500/20 group-hover:via-emerald-500/10 group-hover:to-blue-500/0 opacity-0 group-hover:opacity-100 blur transition-opacity duration-500 -z-10 rounded-2xl" />

            <div className="relative p-7 z-10">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                    {stat.label}
                  </p>
                  <div id={stat.id} className="font-black text-3xl md:text-4xl text-white tracking-tight">
                    ₹0
                  </div>
                </div>
                <div className="text-3xl opacity-60 group-hover:opacity-100 group-hover:scale-125 transition-all duration-300">
                  {stat.icon}
                </div>
              </div>
              
              {stat.label === 'Total Expenses' ? (
                <div id="stat-exp-delta" className="text-xs text-slate-400 mt-3">vs last month</div>
              ) : stat.label === 'Net Savings' ? (
                <div id="stat-save-pct" className="text-xs text-slate-400 mt-3">0% saved</div>
              ) : (
                <div className="text-xs text-slate-400 mt-3">This month</div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Charts grid - premium design */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl animate-slideUp" style={{ animationDelay: '300ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="relative p-7 z-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-xl text-white flex items-center gap-3">
                <span className="inline-block w-3 h-3 rounded-full bg-blue-400 group-hover:bg-emerald-400 transition-colors duration-300"></span>
                Category Breakdown
              </h3>
              <span className="text-xs font-bold text-slate-400 bg-white/5 px-3 py-1 rounded-full">current month</span>
            </div>
            <div className="relative h-72 w-full">
              <canvas ref={pieChartRef} className="max-h-80"></canvas>
            </div>
          </div>
        </div>

        {/* Line Chart */}
        <div className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl animate-slideUp" style={{ animationDelay: '400ms' }}>
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          <div className="relative p-7 z-10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-xl text-white flex items-center gap-3">
                <span className="inline-block w-3 h-3 rounded-full bg-emerald-400 group-hover:bg-blue-400 transition-colors duration-300"></span>
                6-Month Trend
              </h3>
              <span className="text-xs font-bold text-slate-400 bg-white/5 px-3 py-1 rounded-full">last 6 months</span>
            </div>
            <div className="h-72 w-full">
              <canvas ref={lineChartRef}></canvas>
            </div>
          </div>
        </div>
      </div>

      {/* Top categories - premium list */}
      <div className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl animate-slideUp" style={{ animationDelay: '500ms' }}>
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        <div className="relative p-7 z-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-black text-xl text-white flex items-center gap-3">
              <span className="text-2xl">🏆</span>
              Top Spending Categories
            </h3>
            <span className="text-xs font-bold text-slate-400">ranked by amount</span>
          </div>
          
          <div id="top-cats" className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-white/5 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>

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
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-blob { animation: blob 8s infinite; }
        .animate-slideUp { animation: slideUp 0.8s ease-out forwards; opacity: 0; }
        .animate-slideInLeft { animation: slideInLeft 0.6s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default Dashboard;