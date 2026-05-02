import React, { useEffect } from 'react';

export default function Toast({ message, type }) {
  const icons = { success: '✅', error: '❌', warning: '⚠️' };
  const bgColor = {
    success: 'border-income-c/40',
    error: 'border-expense-c/40',
    warning: 'border-[#fabe6d]/40'
  };

  return (
    <div className={`fixed top-6 right-6 z-[9999] bg-surface2 border ${bgColor[type]} rounded-xl px-5 py-3.5 shadow-xl flex items-center gap-3 animate-toastIn`}>
      <span>{icons[type] || 'ℹ️'}</span>
      <span className="text-sm">{message}</span>
    </div>
  );
}