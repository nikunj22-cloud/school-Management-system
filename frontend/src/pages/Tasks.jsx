import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', assignedTo: '' });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All'); // 'All' | 'Pending' | 'Completed'

  const fetchTasks = async () => {
    try {
      const res = await axios.get('https://school-management-system-az7r.onrender.com/api/tasks');
      setTasks(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchStudents = async () => {
    try {
      const res = await axios.get('https://school-management-system-az7r.onrender.com/api/students');
      setStudents(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const init = async () => {
      await Promise.all([fetchTasks(), fetchStudents()]);
      setLoading(false);
    };
    init();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('https://school-management-system-az7r.onrender.com/api/tasks', formData);
      closeModal();
      fetchTasks();
    } catch (err) { console.error(err); }
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({ title: '', description: '', assignedTo: '' });
  };

  const toggleStatus = async (id, current) => {
    const newStatus = current === 'Pending' ? 'Completed' : 'Pending';
    try {
      await axios.put(`https://school-management-system-az7r.onrender.com/api/tasks/${id}/status`, { status: newStatus });
      fetchTasks();
    } catch (err) { console.error(err); }
  };
  
  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await axios.delete(`https://school-management-system-az7r.onrender.com/api/tasks/${id}`);
      fetchTasks();
    } catch (err) { console.error(err); }
  };

  const filtered = filter === 'All' ? tasks : tasks.filter(t => t.status === filter);
  const pending = tasks.filter(t => t.status === 'Pending').length;
  const completed = tasks.filter(t => t.status === 'Completed').length;

  const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-on-surface-variant font-medium mb-2 uppercase tracking-widest dark:text-slate-400">
            <span>Academic</span>
            <span className="material-symbols-outlined text-[10px]">chevron_right</span>
            <span className="text-primary font-bold">Task Management</span>
          </div>
          <h1 className="text-3xl font-extrabold font-headline tracking-tight text-on-surface dark:text-white">Curriculum & Assignments</h1>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-5 py-2.5 primary-gradient text-white font-semibold rounded-xl text-sm shadow-sm hover:opacity-90 active:scale-95 transition-all">
          <span className="material-symbols-outlined text-sm">add</span>
          Create New Task
        </button>
      </div>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-12 gap-6 mb-8">
        {/* Summary Card */}
        <div className="animate-fade-in-up animate-delay-100 col-span-12 lg:col-span-4 bg-surface-container-lowest rounded-[2rem] p-8 flex flex-col justify-between shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 dark:bg-slate-800">
          <div>
            <p className="text-on-surface-variant text-sm font-semibold mb-6 flex items-center gap-2 dark:text-slate-400">
              <span className="material-symbols-outlined text-primary">pending_actions</span>
              Active Assignments
            </p>
            <div className="flex items-end gap-3 mb-2">
              <span className="text-5xl font-black font-headline dark:text-white">{loading ? '-' : pending}</span>
              <span className="text-primary font-bold text-sm mb-2">Pending Tasks</span>
            </div>
          </div>
          <div className="mt-8 space-y-3">
            <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden dark:bg-slate-700">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${tasks.length ? (completed/tasks.length)*100 : 0}%` }}></div>
            </div>
            <div className="flex justify-between text-xs font-bold text-on-surface-variant uppercase tracking-tighter dark:text-slate-400">
              <span>{tasks.length ? Math.round((completed/tasks.length)*100) : 0}% Completed</span>
              <span>{pending} Pending</span>
            </div>
          </div>
        </div>

        {/* Filters & Activity */}
        <div className="animate-fade-in-up animate-delay-200 col-span-12 lg:col-span-8 bg-surface-container-lowest rounded-[2rem] p-8 shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 dark:bg-slate-800 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-headline font-bold text-lg dark:text-white">Task Submission Pipeline</h3>
          </div>
          <div className="flex-1 flex flex-wrap gap-4 items-center mt-2">
               {/* Custom Large Filter Chips */}
               <button onClick={() => setFilter('All')} className={`flex-1 min-w-[120px] p-6 rounded-2xl border-2 transition-all active:scale-95 ${filter === 'All' ? 'border-primary bg-primary/5 text-primary shadow-inner dark:bg-primary/10' : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container hover:shadow-md hover:-translate-y-0.5 dark:border-slate-700 dark:text-slate-400'}`}>
                  <span className="material-symbols-outlined block text-3xl mb-2">assignment</span>
                  <span className="block font-bold">All Tasks</span>
                  <span className="block text-2xl font-black mt-1 dark:text-white">{tasks.length}</span>
               </button>
               <button onClick={() => setFilter('Pending')} className={`flex-1 min-w-[120px] p-6 rounded-2xl border-2 transition-all active:scale-95 ${filter === 'Pending' ? 'border-amber-500 bg-amber-50 text-amber-600 shadow-inner dark:bg-amber-900/20 dark:text-amber-400' : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container hover:shadow-md hover:-translate-y-0.5 dark:border-slate-700 dark:text-slate-400'}`}>
                  <span className="material-symbols-outlined block text-3xl mb-2">pending_actions</span>
                  <span className="block font-bold">Pending</span>
                  <span className="block text-2xl font-black mt-1 dark:text-white">{pending}</span>
               </button>
               <button onClick={() => setFilter('Completed')} className={`flex-1 min-w-[120px] p-6 rounded-2xl border-2 transition-all active:scale-95 ${filter === 'Completed' ? 'border-green-500 bg-green-50 text-green-600 shadow-inner dark:bg-green-900/20 dark:text-green-400' : 'border-outline-variant/30 text-on-surface-variant hover:bg-surface-container hover:shadow-md hover:-translate-y-0.5 dark:border-slate-700 dark:text-slate-400'}`}>
                  <span className="material-symbols-outlined block text-3xl mb-2">task_alt</span>
                  <span className="block font-bold">Completed</span>
                  <span className="block text-2xl font-black mt-1 dark:text-white">{completed}</span>
               </button>
          </div>
        </div>
      </div>

      {/* Main Task List */}
      <div className="animate-fade-in-up animate-delay-300 w-full mt-4">
        <div className="bg-surface-container-lowest rounded-3xl shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 overflow-hidden dark:bg-slate-800">
            <div className="p-8 border-b border-surface-container-high/30 dark:border-slate-700 font-headline font-extrabold text-xl dark:text-white flex items-center justify-between">
                <span>{filter} Assignments</span>
                {filter !== 'All' && <button onClick={() => setFilter('All')} className="text-sm font-bold text-primary hover:underline">Clear Filter</button>}
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-surface-container-low dark:bg-slate-900/50">
                            <th className="px-8 py-4 font-label text-[10px] font-bold uppercase tracking-wider text-on-surface-variant dark:text-slate-500">Task Details</th>
                            <th className="px-6 py-4 font-label text-[10px] font-bold uppercase tracking-wider text-on-surface-variant dark:text-slate-500">Assigned To</th>
                            <th className="px-6 py-4 font-label text-[10px] font-bold uppercase tracking-wider text-on-surface-variant dark:text-slate-500">Assigned Date</th>
                            <th className="px-6 py-4 font-label text-[10px] font-bold uppercase tracking-wider text-on-surface-variant dark:text-slate-500">Status</th>
                            <th className="px-8 py-4 font-label text-[10px] font-bold uppercase tracking-wider text-on-surface-variant text-right dark:text-slate-500">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-container-high/30 dark:divide-slate-700">
                        {loading ? (
                            <tr><td colSpan="5" className="text-center py-10 text-on-surface-variant dark:text-slate-400">Loading tasks...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="text-center py-12">
                                    <div className="text-4xl mb-3 opacity-50">📭</div>
                                    <p className="text-on-surface-variant dark:text-slate-400">No {filter.toLowerCase()} tasks found.</p>
                                </td>
                            </tr>
                        ) : filtered.map((task, idx) => {
                            const colors = ["text-primary bg-primary-fixed/30", "text-tertiary bg-tertiary-fixed/30", "text-secondary bg-secondary-container/50", "text-outline bg-surface-container-highest"];
                            const colorClass = colors[idx % colors.length];
                            
                            return (
                                <tr key={task._id} className="group hover:bg-primary-fixed/20 hover:shadow-sm transition-all duration-300 dark:hover:bg-slate-700/30">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 ${colorClass} rounded-xl flex items-center justify-center`}>
                                                <span className="material-symbols-outlined">auto_stories</span>
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm dark:text-white">{task.title}</p>
                                                <p className="text-xs text-on-surface-variant truncate max-w-xs dark:text-slate-400" title={task.description}>{task.description || 'No description provided'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-surface-container-highest flex items-center justify-center text-xs font-bold text-on-surface-variant">
                                                {task.assignedTo ? getInitials(task.assignedTo.name) : '?'}
                                            </div>
                                            <div>
                                              <span className="block text-sm font-medium dark:text-white">{task.assignedTo ? task.assignedTo.name : 'Unknown User'}</span>
                                              <span className="block text-[10px] text-on-surface-variant dark:text-slate-500">{task.assignedTo ? task.assignedTo.className : ''}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-sm font-medium text-on-surface-variant dark:text-slate-300">
                                        {new Date(task.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-5">
                                        {task.status === 'Completed' ? (
                                            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase tracking-tighter flex items-center gap-1 w-max dark:bg-green-900/30 dark:text-green-400">
                                                <span className="material-symbols-outlined text-[12px]">check_circle</span> Completed
                                            </span>
                                        ) : (
                                            <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 uppercase tracking-tighter flex items-center gap-1 w-max dark:bg-amber-900/30 dark:text-amber-400">
                                                <span className="material-symbols-outlined text-[12px]">schedule</span> Pending
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-8 py-5 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                              onClick={() => toggleStatus(task._id, task.status)}
                                              title={task.status === 'Pending' ? 'Mark Completed' : 'Mark Pending'}
                                              className={`p-2 rounded-lg transition-colors ${task.status === 'Pending' ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20'}`}>
                                                <span className="material-symbols-outlined">{task.status === 'Pending' ? 'check_circle' : 'undo'}</span>
                                            </button>
                                            <button onClick={() => deleteTask(task._id)} className="p-2 text-error hover:bg-error-container/50 rounded-lg transition-colors dark:text-red-400 dark:hover:bg-red-900/20">
                                                <span className="material-symbols-outlined text-xl">delete</span>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in transition-all" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="w-full max-w-lg bg-surface-container-lowest rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden animate-spring-in dark:bg-slate-800">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-headline font-extrabold text-on-surface dark:text-white">Assign New Task</h2>
                  <p className="text-xs text-on-surface-variant mt-1 dark:text-slate-400">Create and assign homework to a student.</p>
                </div>
                <button onClick={closeModal} className="p-2 text-outline hover:text-on-surface transition-colors dark:hover:text-white">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-outline px-1 dark:text-slate-400">Task Title</label>
                  <input className="w-full bg-surface-container-highest border-none rounded-lg px-4 py-3 text-sm focus:ring-0 focus:border-b-2 border-primary transition-all dark:bg-slate-700 dark:text-white"
                         placeholder="e.g. Math Chapter 3 Exercise" type="text" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required autoFocus />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-outline px-1 dark:text-slate-400">Description (Optional)</label>
                  <textarea className="w-full bg-surface-container-highest border-none rounded-lg px-4 py-3 text-sm focus:ring-0 focus:border-b-2 border-primary transition-all min-h-[100px] resize-y dark:bg-slate-700 dark:text-white"
                           placeholder="Add additional details or instructions..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-outline px-1 dark:text-slate-400">Assign To</label>
                  <select className="w-full bg-surface-container-highest border-none rounded-lg px-4 py-3 text-sm focus:ring-0 focus:border-b-2 border-primary transition-all dark:bg-slate-700 dark:text-white"
                          value={formData.assignedTo} onChange={e => setFormData({ ...formData, assignedTo: e.target.value })} required>
                    <option value="" disabled>Select a student...</option>
                    {students.length === 0 && <option disabled>No students found — add students first</option>}
                    {students.map(s => (
                      <option key={s._id} value={s._id}>
                        {s.name} — {s.className} (#{s.rollNumber})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="pt-4 flex gap-3">
                  <button onClick={closeModal} className="flex-1 py-3 px-6 rounded-xl font-bold text-on-surface-variant hover:bg-surface-container transition-colors dark:text-slate-400 dark:hover:bg-slate-700" type="button">Cancel</button>
                  <button type="submit" className="flex-1 py-3 px-6 rounded-xl primary-gradient text-white font-bold shadow-md hover:opacity-90 active:scale-95 transition-all">
                    Assign Task
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
