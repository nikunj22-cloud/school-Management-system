import React, { useContext } from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import { ThemeContext } from './context/ThemeContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Students from './pages/Students'; // We will create this
import Sidebar from './components/Sidebar';

const ProtectedRoute = ({ children }) => {
  const { token, logout } = useContext(AuthContext);
  const { isDarkMode, toggleDarkMode } = useContext(ThemeContext);
  const location = useLocation();

  if (!token) return <Navigate to="/login" replace />;

  return (
    <div className="bg-surface-container-low dark:bg-slate-900 text-on-surface min-h-screen font-body relative transition-colors duration-500">
      {/* Decorative Blur Backgrounds could be added globally or inside layout */}
      <Sidebar location={location} logout={logout} />
      
      {/* TopAppBar Shell */}
      <header className="fixed top-0 right-0 left-72 h-16 z-40 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl transition-colors duration-500 flex items-center justify-between px-8 shadow-[0px_12px_32px_rgba(25,28,29,0.04)]">
        <div className="flex items-center gap-6 flex-1">
          <div className="relative w-full max-w-md group">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm transition-colors group-focus-within:text-primary">search</span>
            <input className="w-full pl-10 pr-4 py-2 bg-surface-container-highest border-none rounded-lg text-sm focus:ring-2 focus:ring-primary/50 transition-all dark:bg-slate-800 dark:text-white" placeholder="Search students, tasks, or reports..." type="text"/>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={toggleDarkMode} className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-highest rounded-full active:scale-90 transition-all dark:hover:bg-slate-800" title="Toggle Dark Mode">
            <span className="material-symbols-outlined">{isDarkMode ? 'light_mode' : 'dark_mode'}</span>
          </button>
          <button className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-highest rounded-full active:scale-90 transition-all dark:hover:bg-slate-800">
            <span className="material-symbols-outlined hover:animate-pulse">notifications</span>
          </button>
          
          <div className="h-8 w-[1px] bg-outline-variant/30 mx-2 transition-colors duration-500"></div>
          <button className="px-4 py-2 primary-gradient text-white text-sm font-semibold rounded-md shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">add</span>
            Create New
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="pl-72 pt-16 min-h-screen pb-10">
        <div className="p-8 max-w-[1400px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/tasks" element={<ProtectedRoute><Tasks /></ProtectedRoute>} />
      <Route path="/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
