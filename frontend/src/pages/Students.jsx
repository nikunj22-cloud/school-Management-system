import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', className: '', rollNumber: '' });
  const [editId, setEditId] = useState(null);

  const fetchStudents = async () => {
    try {
      const res = await axios.get('https://school-management-system-az7r.onrender.com/api/students');
      setStudents(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await axios.put(`https://school-management-system-az7r.onrender.com/api/students/${editId}`, formData);
      else await axios.post('https://school-management-system-az7r.onrender.com/api/students', formData);
      closeModal();
      fetchStudents();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student and all their assigned tasks?')) return;
    try {
      await axios.delete(`https://school-management-system-az7r.onrender.com/api/students/${id}`);
      fetchStudents();
    } catch (err) { console.error(err); }
  };

  const openEditModal = (s) => {
    setEditId(s._id);
    setFormData({ name: s.name, className: s.className, rollNumber: s.rollNumber });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditId(null);
    setFormData({ name: '', className: '', rollNumber: '' });
  };

  const getInitials = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-headline font-extrabold text-on-surface tracking-tight dark:text-white">Student Management</h1>
          <p className="text-on-surface-variant mt-1 font-body dark:text-slate-400">Manage enrollments, grades, and academic standing.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-surface-container-lowest text-on-surface font-semibold rounded-xl text-sm shadow-[0px_4px_12px_rgba(0,0,0,0.03)] hover:bg-surface-container transition-colors dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700">
            <span className="material-symbols-outlined text-sm">filter_list</span>
            Filters
          </button>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 primary-gradient text-white font-semibold rounded-xl text-sm shadow-sm hover:opacity-90 active:scale-95 transition-all">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'wght' 600" }}>add</span>
            Add Student
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Primary Column: Student Table */}
        <div className="animate-fade-in-up animate-delay-100 col-span-12 lg:col-span-9">
          <div className="bg-surface-container-lowest rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 overflow-hidden dark:bg-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low dark:bg-slate-900/50">
                    <th className="px-6 py-4 text-[11px] font-bold text-outline tracking-widest uppercase dark:text-slate-500">Student Name</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-outline tracking-widest uppercase dark:text-slate-500">Grade Level</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-outline tracking-widest uppercase dark:text-slate-500">Roll Number</th>
                    <th className="px-6 py-4 text-[11px] font-bold text-outline tracking-widest uppercase text-right dark:text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/30 dark:divide-slate-700">
                  {loading ? (
                    <tr><td colSpan="4" className="text-center py-10 text-on-surface-variant dark:text-slate-400">Loading students...</td></tr>
                  ) : students.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-12">
                        <div className="text-4xl mb-2 opacity-50">👩‍🎓</div>
                        <p className="text-on-surface-variant dark:text-slate-400">No students enrolled yet. Click Add Student to get started.</p>
                      </td>
                    </tr>
                  ) : students.map((s, idx) => {
                    const colors = [
                      "bg-secondary-container text-secondary",
                      "bg-tertiary-fixed text-tertiary dark:bg-tertiary-fixed-dim/20 dark:text-tertiary-fixed-dim",
                      "bg-primary-fixed text-primary",
                      "bg-surface-container-highest text-outline"
                    ];
                    const colorClasses = colors[idx % colors.length];

                    return (
                      <tr key={s._id} className="group hover:bg-primary-fixed/30 hover:shadow-sm transition-all duration-300 dark:hover:bg-slate-700/50">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs ${colorClasses}`}>
                              {getInitials(s.name)}
                            </div>
                            <div>
                              <div className="font-bold text-sm text-on-surface dark:text-white">{s.name}</div>
                              <div className="text-xs text-on-surface-variant dark:text-slate-400">ID: {s._id.slice(-6)}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-sm font-medium text-on-surface dark:text-white">{s.className}</span>
                        </td>
                        <td className="px-6 py-5">
                          <span className="px-3 py-1 bg-primary-fixed text-on-primary-fixed text-[11px] font-bold rounded-full uppercase tracking-wider dark:bg-primary-fixed-dim/20 dark:text-primary-fixed-dim">
                            #{s.rollNumber}
                          </span>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEditModal(s)} className="p-2 text-outline hover:text-primary transition-colors dark:hover:text-primary-fixed-dim">
                              <span className="material-symbols-outlined text-xl">edit_square</span>
                            </button>
                            <button onClick={() => handleDelete(s._id)} className="p-2 text-outline hover:text-error transition-colors dark:hover:text-red-400">
                              <span className="material-symbols-outlined text-xl">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="px-6 py-4 bg-surface-container-low/50 flex items-center justify-between border-t border-surface-container-high/30 dark:bg-slate-900/50 dark:border-slate-700">
                <span className="text-xs text-on-surface-variant font-medium dark:text-slate-400">Showing {students.length} students</span>
                <div className="flex gap-1">
                  <button className="p-1.5 rounded-lg hover:bg-surface-container transition-colors dark:hover:bg-slate-700 dark:text-slate-400">
                    <span className="material-symbols-outlined text-lg">chevron_left</span>
                  </button>
                  <button className="p-1.5 rounded-lg hover:bg-surface-container transition-colors dark:hover:bg-slate-700 dark:text-slate-400">
                    <span className="material-symbols-outlined text-lg">chevron_right</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Column: Quick Insight */}
        <div className="animate-fade-in-up animate-delay-200 col-span-12 lg:col-span-3 space-y-8">
          <div className="primary-gradient text-white p-6 rounded-xl relative overflow-hidden shadow-lg hover:shadow-[0px_20px_40px_rgba(182,0,67,0.3)] hover:-translate-y-1 transition-all duration-300">
            <div className="relative z-10">
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-80">Total Enrolled</span>
              <div className="text-4xl font-headline font-black mt-1">{loading ? '-' : students.length}</div>
              <p className="text-[11px] mt-4 opacity-90 font-medium">+ New enrollments supported</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <span className="material-symbols-outlined text-9xl">school</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 dark:bg-slate-800">
            <h3 className="text-sm font-headline font-bold text-on-surface mb-4 dark:text-white">Enrollment Breakdown</h3>
            <div className="space-y-4">
               {/* Simplified mock breakdown */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  <span className="text-xs font-medium text-on-surface-variant dark:text-slate-400">Active</span>
                </div>
                <span className="text-xs font-bold dark:text-white">{students.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in transition-all" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="w-full max-w-lg bg-surface-container-lowest rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden animate-spring-in dark:bg-slate-800">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-headline font-extrabold text-on-surface dark:text-white">{editId ? 'Edit Student' : 'Add New Student'}</h2>
                <button onClick={closeModal} className="p-2 text-outline hover:text-on-surface transition-colors dark:hover:text-white">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-outline px-1 dark:text-slate-400">Full Name</label>
                  <input className="w-full bg-surface-container-highest border-none rounded-lg px-4 py-3 text-sm focus:ring-0 focus:border-b-2 border-primary transition-all dark:bg-slate-700 dark:text-white"
                         placeholder="e.g. Rahul Sharma" type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required autoFocus />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-outline px-1 dark:text-slate-400">Class / Grade</label>
                    <input className="w-full bg-surface-container-highest border-none rounded-lg px-4 py-3 text-sm focus:ring-0 focus:border-b-2 border-primary transition-all dark:bg-slate-700 dark:text-white"
                           type="text" placeholder="e.g. 10th Grade" value={formData.className} onChange={e => setFormData({ ...formData, className: e.target.value })} required />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-widest text-outline px-1 dark:text-slate-400">Roll Number</label>
                    <input className="w-full bg-surface-container-highest border-none rounded-lg px-4 py-3 text-sm focus:ring-0 focus:border-b-2 border-primary transition-all dark:bg-slate-700 dark:text-white"
                           type="text" placeholder="e.g. 2024-001" value={formData.rollNumber} onChange={e => setFormData({ ...formData, rollNumber: e.target.value })} required />
                  </div>
                </div>
                <div className="pt-4 flex gap-3">
                  <button onClick={closeModal} className="flex-1 py-3 px-6 rounded-xl font-bold text-on-surface-variant hover:bg-surface-container transition-colors dark:text-slate-400 dark:hover:bg-slate-700" type="button">Cancel</button>
                  <button type="submit" className="flex-1 py-3 px-6 rounded-xl primary-gradient text-white font-bold shadow-md hover:opacity-90 active:scale-95 transition-all">
                    {editId ? 'Save Changes' : 'Create Record'}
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

export default Students;
