import React, { createContext, useState, useContext, useEffect } from 'react';
import { expenses as expenseApi, budgets as budgetApi } from '../services/api';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [expensesList, setExpensesList] = useState([]);
  const [budgetsObj, setBudgetsObj] = useState({});
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const loadData = async () => {
    try {
      const [expRes, budRes] = await Promise.all([
        expenseApi.getAll(),
        budgetApi.getAll()
      ]);
      setExpensesList(expRes.data);
      setBudgetsObj(budRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshExpenses = async () => {
    const res = await expenseApi.getAll();
    setExpensesList(res.data);
  };

  const refreshBudgets = async () => {
    const res = await budgetApi.getAll();
    setBudgetsObj(res.data);
  };

  const addExpense = async (expense) => {
    await expenseApi.create(expense);
    await refreshExpenses();
    addToast('Entry added ✓', 'success');
  };

  const updateExpense = async (id, expense) => {
    await expenseApi.update(id, expense);
    await refreshExpenses();
    addToast('Entry updated ✓', 'success');
  };

  const deleteExpense = async (id) => {
    await expenseApi.delete(id);
    await refreshExpenses();
    addToast('Entry deleted', 'success');
  };

  const setBudget = async (category, limit) => {
    await budgetApi.set(category, limit);
    await refreshBudgets();
    addToast(`Budget set for ${category} ✓`, 'success');
  };

  const deleteBudget = async (category) => {
    await budgetApi.delete(category);
    await refreshBudgets();
  };

  return (
    <AppContext.Provider value={{
      user, setUser,
      expensesList, budgetsObj,
      loading, setLoading,
      toasts,
      addToast,
      loadData, refreshExpenses, refreshBudgets,
      addExpense, updateExpense, deleteExpense,
      setBudget, deleteBudget,
    }}>
      {children}
    </AppContext.Provider>
  );
};