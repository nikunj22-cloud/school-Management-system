import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Sidebar = () => {
  const { logout, user } = useContext(AuthContext);

  const navItemClass = ({ isActive }) =>
    isActive
      ? "group flex items-center gap-3 px-4 py-3 bg-white dark:bg-slate-800 text-[#1A56DB] shadow-md rounded-lg font-bold transition-all scale-100"
      : "group flex items-center gap-3 px-4 py-3 text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-700/50 hover:text-slate-900 dark:hover:text-white rounded-lg transition-all active:scale-95 cursor-pointer";

  return (
    <aside className="h-screen w-72 fixed left-0 top-0 flex flex-col bg-[#edeeef] dark:bg-slate-900 border-none z-50 p-6 gap-2 transition-colors duration-500">
      <div className="mb-8 px-2">
        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tighter font-headline">Academic Architect</h1>
        <p className="text-[10px] font-body font-bold tracking-tight uppercase text-slate-500 mt-1">Institutional Admin</p>
      </div>

      <nav className="flex-1 flex flex-col gap-2">
        <NavLink to="/dashboard" className={navItemClass}>
          <span className="material-symbols-outlined transition-transform duration-300 group-hover:scale-110">dashboard</span>
          <span className="font-body font-bold tracking-tight uppercase text-xs">Dashboard</span>
        </NavLink>
        
        <NavLink to="/students" className={navItemClass} id="nav-students">
          <span className="material-symbols-outlined transition-transform duration-300 group-hover:scale-110">group</span>
          <span className="font-body font-bold tracking-tight uppercase text-xs">Student Management</span>
        </NavLink>

        <NavLink to="/tasks" className={navItemClass} id="nav-tasks">
          <span className="material-symbols-outlined transition-transform duration-300 group-hover:scale-110">assignment_turned_in</span>
          <span className="font-body font-bold tracking-tight uppercase text-xs">Task Management</span>
        </NavLink>
      </nav>

      <div className="mt-auto pt-6 flex flex-col gap-2 border-t border-slate-200/50 dark:border-slate-800 transition-colors duration-500">
        <a className="group flex items-center gap-3 px-4 py-3 text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white rounded-lg active:scale-95 transition-all cursor-pointer">
          <span className="material-symbols-outlined transition-transform duration-300 group-hover:scale-110 group-hover:rotate-90">settings</span>
          <span className="font-body font-bold tracking-tight uppercase text-xs">Settings</span>
        </a>
        
        <button onClick={logout} id="btn-logout" className="group flex items-center gap-3 px-4 py-3 text-slate-500 dark:text-slate-400 hover:bg-error-container/50 dark:hover:bg-red-900/40 hover:text-error dark:hover:text-red-400 rounded-lg active:scale-95 transition-all text-left">
          <span className="material-symbols-outlined transition-transform duration-300 group-hover:-translate-x-1">logout</span>
          <span className="font-body font-bold tracking-tight uppercase text-xs">Sign Out</span>
        </button>

        <div className="mt-4 p-4 rounded-xl bg-surface-container-highest/50 dark:bg-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary text-white flex items-center justify-center font-bold font-headline select-none">
            {user ? user.charAt(0).toUpperCase() : 'A'}
          </div>
          <div>
            <p className="text-xs font-bold text-on-surface dark:text-white">{user || 'Admin User'}</p>
            <p className="text-[10px] text-on-surface-variant dark:text-slate-400">Admin</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
