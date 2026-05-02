import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

export default function Export() {
  const { expensesList, user } = useApp();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => setIsVisible(true), []);

  const download = (filename, content, type) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = filename;
    a.click();
  };

  const exportCSV = () => {
    const rows = [['Description', 'Category', 'Date', 'Amount', 'Type', 'Notes']];
    expensesList.forEach(e => rows.push([e.description, e.category, e.date, e.amount, e.type, e.notes || '']));
    const csv = rows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    download('finsight_expenses.csv', csv, 'text/csv');
  };

  const exportJSON = () => {
    const data = { user: user.name, expenses: expensesList, budgets: {}, exportDate: new Date().toISOString() };
    download('finsight_data.json', JSON.stringify(data, null, 2), 'application/json');
  };

  const exportPDF = () => {
    const now = new Date();
    const monthName = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
    const curMonth = now.getMonth(), curYear = now.getFullYear();
    const curExp = expensesList.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === curMonth && d.getFullYear() === curYear && e.type === 'expense';
    });
    const curInc = expensesList.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === curMonth && d.getFullYear() === curYear && e.type === 'income';
    });
    const totalExp = curExp.reduce((s, e) => s + e.amount, 0);
    const totalInc = curInc.reduce((s, e) => s + e.amount, 0);
    const savings = totalInc - totalExp;
    const recentRows = expensesList.slice(0, 20).map(e => `
      <tr><td>${e.description}</td><td>${e.category}</td><td>${new Date(e.date).toLocaleDateString()}</td><td style="color:${e.type === 'expense' ? '#e53e3e' : '#38a169'}">${e.type === 'expense' ? '-' : '+'}₹${e.amount.toLocaleString()}</td></tr>
    `).join('');
    const html = `<!DOCTYPE html><html><head><title>FinSight Report</title><style>body{font-family:sans-serif;padding:40px;color:#1a1a2e;background:#fff} h1{color:#7c6dfa;font-size:28px} .row{display:flex;gap:32px;margin:20px 0} .box{flex:1;padding:16px;border-radius:10px;background:#f7f7ff;text-align:center} .label{font-size:11px;text-transform:uppercase;color:#888} .val{font-size:24px;font-weight:700;margin-top:4px} table{width:100%;border-collapse:collapse;margin-top:12px} th{padding:10px;text-align:left;background:#7c6dfa;color:#fff} td{padding:10px;border-bottom:1px solid #eee}</style></head><body>
    <h1>FinSight — Financial Report</h1>
    <p style="color:#888">${user.name} · Generated ${now.toLocaleDateString()}</p>
    <h2>${monthName} Summary</h2>
    <div class="row"><div class="box"><div class="label">Income</div><div class="val" style="color:#38a169">₹${totalInc.toLocaleString()}</div></div><div class="box"><div class="label">Expenses</div><div class="val" style="color:#e53e3e">₹${totalExp.toLocaleString()}</div></div><div class="box"><div class="label">Savings</div><div class="val" style="color:#7c6dfa">₹${savings.toLocaleString()}</div></div></div>
    <h2>Recent Transactions</h2>
    <tr><thead><tr><th>Description</th><th>Category</th><th>Date</th><th>Amount</th></tr></thead><tbody>${recentRows}</tbody></table>
    </body></html>`;
    const win = window.open('', '_blank');
    win.document.write(html);
    win.document.close();
    win.print();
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
            Export Reports
          </span>
        </h1>
        <p className="text-slate-400 text-lg mt-4 flex items-center gap-3">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Download your financial data
        </p>
        <div className="absolute bottom-0 left-0 w-32 h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-transparent rounded-full opacity-60" />
      </div>

      {/* Export Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { onClick: exportCSV, icon: '📊', title: 'Export CSV', desc: 'Download all expenses as a spreadsheet file.', gradient: 'from-blue-500 to-emerald-500' },
          { onClick: exportJSON, icon: '🗄️', title: 'Export JSON', desc: 'Raw data export for developers or backup.', gradient: 'from-slate-600 to-slate-700' },
          { onClick: exportPDF, icon: '📄', title: 'Export PDF Report', desc: 'Generate a formatted monthly report with charts.', gradient: 'from-emerald-500 to-blue-500' },
          { onClick: exportPDF, icon: '🖨️', title: 'Print Report', desc: 'Open a printable version of your summary.', gradient: 'from-rose-500 to-orange-500' }
        ].map((opt, idx) => (
          <div
            key={idx}
            onClick={opt.onClick}
            className="group relative overflow-hidden rounded-2xl transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 cursor-pointer"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-900/30 to-slate-950/50 backdrop-blur-xl border border-white/10" />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative z-10 text-center p-8">
              <div className="text-6xl mb-4 transition-transform group-hover:scale-110">{opt.icon}</div>
              <div className="font-black text-xl text-white">{opt.title}</div>
              <div className="text-slate-400 text-sm mt-2">{opt.desc}</div>
              <button
                className={`mt-5 px-5 py-2 rounded-xl font-black text-sm uppercase tracking-wider transition-all duration-300 bg-gradient-to-r ${opt.gradient} text-white shadow-lg hover:opacity-90`}
              >
                {opt.title === 'Export CSV' ? 'Download CSV' : opt.title === 'Export JSON' ? 'Download JSON' : opt.title === 'Export PDF Report' ? 'Download PDF' : 'Print'}
              </button>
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
        .animate-blob { animation: blob 8s infinite; }
      `}</style>
    </div>
  );
}