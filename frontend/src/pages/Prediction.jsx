import React, { useEffect, useRef, useState } from 'react';
import { Chart } from 'chart.js/auto';
import { useApp } from '../context/AppContext';

export default function Prediction() {
  const { expensesList } = useApp();
  const chartRef = useRef(null);
  let chartInstance = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => setIsVisible(true), []);

  const getMonthlyExpenseTotal = (month, year) => expensesList.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year && e.type === 'expense';
  }).reduce((s, e) => s + e.amount, 0);

  useEffect(() => {
    const now = new Date();
    const monthlyTotals = [], monthLabels = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthlyTotals.push(getMonthlyExpenseTotal(d.getMonth(), d.getFullYear()));
      monthLabels.push(d.toLocaleString('en-IN', { month: 'short', year: '2-digit' }));
    }

    let predicted = null;
    const nonZero = monthlyTotals.filter(v => v > 0);
    if (nonZero.length >= 2) {
      const n = monthlyTotals.length;
      const xs = monthlyTotals.map((_, i) => i);
      const ys = monthlyTotals;
      const sumX = xs.reduce((a,b) => a+b, 0);
      const sumY = ys.reduce((a,b) => a+b, 0);
      const sumXY = xs.reduce((s,x,i) => s + x * ys[i], 0);
      const sumX2 = xs.reduce((s,x) => s + x * x, 0);
      const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;
      predicted = Math.max(0, Math.round(intercept + slope * n));
    }

    const predEl = document.getElementById('pred-amount');
    const subEl = document.getElementById('pred-sub');
    if (predicted !== null && predEl) {
      predEl.textContent = '₹' + predicted.toLocaleString('en-IN');
      const trend = predicted > monthlyTotals[5] ? 'increase' : 'decrease';
      subEl.textContent = `Predicted ${trend} based on your 6‑month spending trend`;
    } else {
      if (predEl) predEl.textContent = '—';
      if (subEl) subEl.textContent = 'Add at least 2 months of expense data for prediction';
    }

    const chartLabels = [...monthLabels, 'Next Month'];
    const actualData = [...monthlyTotals, null];
    const predictData = [...monthlyTotals.map(() => null), predicted];
    if (chartInstance.current) chartInstance.current.destroy();
    if (chartRef.current) {
      const ctx = chartRef.current.getContext('2d');
      chartInstance.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: chartLabels,
          datasets: [
            { label: 'Actual Expenses', data: actualData, borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.1)', tension: 0.4, fill: true, pointBackgroundColor: '#f87171', pointBorderColor: '#f87171', pointRadius: 3, pointHoverRadius: 5 },
            { label: 'Predicted', data: predictData, borderColor: '#60a5fa', backgroundColor: 'rgba(96,165,250,0.1)', borderDash: [6,4], pointBackgroundColor: '#60a5fa', pointRadius: 6, pointHoverRadius: 8 }
          ]
        },
        options: {
          responsive: true, maintainAspectRatio: true,
          plugins: {
            legend: { labels: { color: '#cbd5e1', font: { size: 12, weight: 'bold', family: 'DM Sans' }, usePointStyle: true } },
            tooltip: { backgroundColor: '#1e293b', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: '#334155', borderWidth: 1 }
          },
          scales: {
            x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.04)' } },
            y: { ticks: { color: '#94a3b8', callback: v => '₹' + (v/1000).toFixed(0) + 'k' }, grid: { color: 'rgba(255,255,255,0.04)' } }
          }
        }
      });
    }
  }, [expensesList]);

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
            Expense Prediction
          </span>
        </h1>
        <p className="text-slate-400 text-lg mt-4 flex items-center gap-3">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Linear regression forecast for next month
        </p>
        <div className="absolute bottom-0 left-0 w-32 h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-transparent rounded-full opacity-60" />
      </div>

      {/* Forecast Card */}
      <div className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="relative z-10 p-8 text-center">
          <div className="text-slate-300 font-black uppercase tracking-widest text-sm">Next Month Forecast</div>
          <div id="pred-amount" className="font-black text-6xl md:text-7xl text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text my-4">—</div>
          <div id="pred-sub" className="text-slate-400 text-sm">Add at least 2 months of data for prediction</div>
        </div>
      </div>

      {/* Chart Card */}
      <div className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="relative z-10 p-6">
          <h3 className="font-black text-xl text-white mb-5">Spending Trend & Forecast</h3>
          <div className="h-[320px] w-full">
            <canvas ref={chartRef} className="w-full h-full"></canvas>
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