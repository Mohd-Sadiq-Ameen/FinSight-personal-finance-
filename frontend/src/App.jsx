import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import Budget from './pages/Budget';
import Insights from './pages/Insights';
import Prediction from './pages/Prediction';
import Export from './pages/Export';
import Profile from './pages/Profile';
import Toast from './components/Toast';

const AppContent = () => {
  const { user, loading, loadData, toasts } = useApp();
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && !user) {
      loadData();
    }
  }, []);

  if (!user) {
    return <AuthScreen />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-accent font-syne text-xl animate-pulse">Loading...</div>
      </div>
    );
  }

  const renderPage = () => {
    switch(currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'expenses': return <Expenses />;
      case 'budget': return <Budget />;
      case 'insights': return <Insights />;
      case 'prediction': return <Prediction />;
      case 'export': return <Export />;
      case 'profile': return <Profile />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 ml-60 p-8 min-h-screen">
        {renderPage()}
      </main>
      {toasts.map(toast => <Toast key={toast.id} {...toast} />)}
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;