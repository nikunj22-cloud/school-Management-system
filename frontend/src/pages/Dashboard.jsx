import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [students, setStudents] = useState([]);
  const [taskCount, setTaskCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Security question state
  const [secStatus, setSecStatus] = useState(null);
  const [showSecModal, setShowSecModal] = useState(false);
  const SECURITY_QUESTIONS = [
    "What is your mother's maiden name?",
    "What was the name of your first pet?",
    "What city were you born in?",
    "What was the name of your primary school?",
    "What is your favourite movie?",
    "What was your childhood nickname?",
    "What is the name of your favourite teacher?",
  ];
  const [secForm, setSecForm] = useState({ question: SECURITY_QUESTIONS[0], answer: '', confirmAnswer: '' });
  const [secMsg, setSecMsg] = useState({ type: '', text: '' });
  const [secLoading, setSecLoading] = useState(false);
  const [dismissedBanner, setDismissedBanner] = useState(sessionStorage.getItem('sec-banner-dismissed') === '1');

  useEffect(() => {
    const init = async () => {
      try {
        const [resStudents, resTasks, resSec] = await Promise.all([
          axios.get('https://school-management-system-az7r.onrender.com/api/students'),
          axios.get('https://school-management-system-az7r.onrender.com/api/tasks'),
          axios.get('https://school-management-system-az7r.onrender.com/api/auth/security-status')
        ]);
        setStudents(resStudents.data);
        setTaskCount(resTasks.data.length);
        setCompletedCount(resTasks.data.filter(t => t.status === 'Completed').length);
        setSecStatus(resSec.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    init();
  }, []);

  const handleSecuritySetup = async (e) => {
    e.preventDefault();
    setSecMsg({ type: '', text: '' });
    if (!secForm.answer.trim()) { setSecMsg({ type: 'error', text: 'Answer cannot be empty.' }); return; }
    if (secForm.answer.trim() !== secForm.confirmAnswer.trim()) { setSecMsg({ type: 'error', text: 'Answers do not match.' }); return; }
    setSecLoading(true);
    try {
      await axios.post('https://school-management-system-az7r.onrender.com/api/auth/security-setup', {
        securityQuestion: secForm.question,
        securityAnswer: secForm.answer
      });
      setSecMsg({ type: 'success', text: '✅ Security question saved successfully!' });
      const res = await axios.get('https://school-management-system-az7r.onrender.com/api/auth/security-status');
      setSecStatus(res.data);
      setTimeout(() => { setShowSecModal(false); setSecMsg({ type: '', text: '' }); }, 1800);
    } catch (err) {
      setSecMsg({ type: 'error', text: err.response?.data?.msg || 'Failed to save.' });
    }
    setSecLoading(false);
  };

  const pendingTasks = taskCount - completedCount;

  return (
    <div className="animate-fade-in">
      {/* Welcome Header */}
      <div className="mb-10">
        <h2 className="text-3xl font-extrabold text-on-surface tracking-tight mb-1 font-headline dark:text-white">Institutional Dashboard</h2>
        <p className="text-on-surface-variant font-medium dark:text-slate-400">System overview for Academic Architect Central Hub.</p>
      </div>

      {/* Security Question Setup Banner */}
      {secStatus && !secStatus.hasSecurityQuestion && !dismissedBanner && (
        <div className="flex items-start justify-between gap-4 bg-gradient-to-br from-warning-glow to-warning/10 border border-warning/25 rounded-xl p-6 mb-8 shadow-sm">
          <div className="flex gap-4 items-start">
            <span className="text-2xl flex-shrink-0 mt-1">🔐</span>
            <div>
              <div className="font-bold text-amber-500 mb-1 text-base">Set Up Account Recovery</div>
              <p className="text-amber-400 text-sm leading-relaxed max-w-2xl">
                You haven't set a <strong>Security Question</strong> yet. Without it, you won't be able to recover your account if you forget your password.
              </p>
            </div>
          </div>
          <div className="flex gap-3 flex-shrink-0 items-center">
            <button className="bg-warning/20 text-warning border border-warning/30 px-4 py-2 rounded-lg text-sm font-bold hover:bg-warning/30 transition-colors"
                onClick={() => setShowSecModal(true)}>Set Now</button>
            <button onClick={() => { setDismissedBanner(true); sessionStorage.setItem('sec-banner-dismissed', '1'); }}
              className="text-on-surface-variant hover:text-on-surface p-1 rounded-full transition-colors dark:text-slate-400 dark:hover:text-white">
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>
      )}

      {/* Security Question Already Set — small success indicator */}
      {secStatus && secStatus.hasSecurityQuestion && (
        <div className="flex items-center justify-between gap-4 bg-success-glow border border-success/20 rounded-xl p-4 mb-8">
          <span className="text-sm text-green-500 flex items-center gap-2">
            <span className="material-symbols-outlined text-base">shield_person</span>
            <strong>Account Recovery Active</strong> — Security question is set.
          </span>
          <button className="bg-success/10 text-green-500 border border-success/20 px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-success/20 transition-colors"
            onClick={() => setShowSecModal(true)}>Update</button>
        </div>
      )}

      {/* Bento Grid Section */}
      <div className="grid grid-cols-12 gap-6 mb-8">
        {/* KPI Card: Total Students */}
        <div className="animate-fade-in-up animate-delay-100 col-span-12 md:col-span-4 bg-surface-container-lowest p-6 rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group dark:bg-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1 dark:text-slate-400">Total Students</p>
              <h3 className="text-4xl font-black text-on-surface tracking-tighter dark:text-white">{loading ? '-' : students.length}</h3>
            </div>
            <div className="p-3 bg-primary-fixed rounded-xl text-primary group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>school</span>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2">
            <span className="flex items-center text-xs font-bold text-primary bg-primary-fixed/30 px-2 py-0.5 rounded-full">
               All active
            </span>
          </div>
        </div>

        {/* KPI Card: Pending Tasks */}
        <div className="animate-fade-in-up animate-delay-200 col-span-12 md:col-span-4 bg-surface-container-lowest p-6 rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group dark:bg-slate-800">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-1 dark:text-slate-400">Pending Tasks</p>
              <h3 className="text-4xl font-black text-on-surface tracking-tighter dark:text-white">{loading ? '-' : pendingTasks}</h3>
            </div>
            <div className="p-3 bg-tertiary-fixed rounded-xl text-tertiary group-hover:scale-110 transition-transform dark:bg-tertiary-fixed-dim/20">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>task_alt</span>
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2">
            <span className="flex items-center text-xs font-bold text-tertiary bg-tertiary-fixed/30 px-2 py-0.5 rounded-full">
               Requires action
            </span>
          </div>
        </div>

        {/* Secondary KPI Card: Active Sessions / Faculty */}
        <div className="animate-fade-in-up animate-delay-300 col-span-12 md:col-span-4 primary-gradient text-white p-6 rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.08)] hover:shadow-[0px_20px_40px_rgba(182,0,67,0.3)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden relative group">
          <div className="relative z-10">
            <p className="text-xs font-bold text-primary-fixed/80 uppercase tracking-widest mb-1">Live Faculty</p>
            <h3 className="text-4xl font-black tracking-tighter">12</h3>
            <p className="mt-2 text-sm text-primary-fixed/90 font-medium">Instructors currently online</p>
          </div>
          <div className="absolute -right-6 -bottom-6 opacity-10">
            <span className="material-symbols-outlined text-[140px]">lan</span>
          </div>
          <div className="mt-4 relative z-10 flex -space-x-2">
            <div className="h-8 w-8 rounded-full border-2 border-primary bg-primary-container flex items-center justify-center text-[10px] font-bold">F1</div>
            <div className="h-8 w-8 rounded-full border-2 border-primary bg-primary-container flex items-center justify-center text-[10px] font-bold">F2</div>
            <div className="h-8 w-8 rounded-full border-2 border-primary bg-primary-container flex items-center justify-center text-[10px] font-bold">+10</div>
          </div>
        </div>

        {/* Asymmetric Activity Chart Placeholder */}
        <div className="animate-fade-in-up animate-delay-300 col-span-12 lg:col-span-8 bg-surface-container-lowest p-8 rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 dark:bg-slate-800">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h4 className="text-xl font-bold text-on-surface tracking-tight dark:text-white">Recent Activity</h4>
              <p className="text-sm text-on-surface-variant dark:text-slate-400">System-wide enrollment & task completion trends</p>
            </div>
          </div>
          {/* Chart Simulation */}
          <div className="h-64 w-full flex items-end gap-4 px-4 pb-4 relative">
            <div className="absolute inset-0 border-b border-outline-variant/10 flex flex-col justify-between pointer-events-none">
              <div className="border-t border-outline-variant/10 w-full h-0"></div>
              <div className="border-t border-outline-variant/10 w-full h-0"></div>
              <div className="border-t border-outline-variant/10 w-full h-0"></div>
            </div>
            <div className="flex-1 bg-primary-fixed/40 rounded-t-lg relative group h-[40%] hover:bg-primary-fixed transition-colors"></div>
            <div className="flex-1 bg-primary-fixed/40 rounded-t-lg h-[65%] hover:bg-primary-fixed transition-colors"></div>
            <div className="flex-1 bg-primary rounded-t-lg h-[85%]"></div>
            <div className="flex-1 bg-primary-fixed/40 rounded-t-lg h-[55%] hover:bg-primary-fixed transition-colors"></div>
            <div className="flex-1 bg-primary-fixed/40 rounded-t-lg h-[75%] hover:bg-primary-fixed transition-colors"></div>
            <div className="flex-1 bg-primary-fixed/40 rounded-t-lg h-[60%] hover:bg-primary-fixed transition-colors"></div>
            <div className="flex-1 bg-primary-fixed/40 rounded-t-lg h-[90%] hover:bg-primary-fixed transition-colors"></div>
          </div>
        </div>

        {/* Upcoming Deadlines Sidebar */}
        <div className="animate-fade-in-up animate-delay-400 col-span-12 lg:col-span-4 bg-surface-container-lowest p-8 rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 dark:bg-slate-800">
          <div className="flex items-center justify-between mb-8">
            <h4 className="text-xl font-bold text-on-surface tracking-tight dark:text-white">Deadlines</h4>
            <span className="material-symbols-outlined text-on-surface-variant cursor-pointer">more_vert</span>
          </div>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="flex flex-col items-center justify-center min-w-[50px] h-[60px] bg-error-container rounded-xl dark:bg-red-900/30">
                <span className="text-[10px] font-black uppercase tracking-tighter text-on-error-container dark:text-red-400">OCT</span>
                <span className="text-xl font-black text-on-error-container dark:text-red-400">12</span>
              </div>
              <div className="flex-1">
                <h5 className="text-sm font-bold text-on-surface dark:text-white">Final Grade Submission</h5>
                <p className="text-xs text-on-surface-variant mt-0.5 dark:text-slate-400">Faculty Department A</p>
                <div className="mt-2 h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-error w-[85%] rounded-full"></div>
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex flex-col items-center justify-center min-w-[50px] h-[60px] bg-secondary-fixed rounded-xl dark:bg-pink-900/30">
                <span className="text-[10px] font-black uppercase tracking-tighter text-on-secondary-fixed-variant dark:text-pink-400">OCT</span>
                <span className="text-xl font-black text-on-secondary-fixed-variant dark:text-pink-400">15</span>
              </div>
              <div className="flex-1">
                <h5 className="text-sm font-bold text-on-surface dark:text-white">Student Visa Renewal</h5>
                <p className="text-xs text-on-surface-variant mt-0.5 dark:text-slate-400">International Office</p>
                <div className="mt-2 h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[30%] rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
          <button className="w-full mt-8 py-3 text-sm font-bold text-primary hover:bg-primary-fixed/30 rounded-lg transition-colors border border-dashed border-primary/20">
              View All Deadlines
          </button>
        </div>
      </div>

      {/* Modern Table for Recent Enrollments */}
      <div className="animate-fade-in-up animate-delay-400 bg-surface-container-lowest rounded-xl shadow-[0px_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0px_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-300 overflow-hidden dark:bg-slate-800">
        <div className="p-8 border-b border-surface-container flex items-center justify-between dark:border-slate-700">
          <div>
            <h4 className="text-xl font-bold text-on-surface tracking-tight dark:text-white">Recent Student Registrations</h4>
            <p className="text-sm text-on-surface-variant dark:text-slate-400">Top enrollments across all departments this week</p>
          </div>
          <Link to="/students" className="flex items-center gap-2 px-4 py-2 bg-surface-container text-on-surface text-sm font-bold rounded-lg hover:bg-surface-container-high hover:-translate-y-0.5 active:scale-95 active:translate-y-0 transition-all dark:text-white dark:bg-slate-700">
            View All Students
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low dark:bg-slate-900/50">
                <th className="px-8 py-4 font-label text-[11px] font-bold uppercase tracking-[0.05em] text-on-surface-variant dark:text-slate-500">Student</th>
                <th className="px-8 py-4 font-label text-[11px] font-bold uppercase tracking-[0.05em] text-on-surface-variant dark:text-slate-500">Roll No</th>
                <th className="px-8 py-4 font-label text-[11px] font-bold uppercase tracking-[0.05em] text-on-surface-variant dark:text-slate-500">Status</th>
                <th className="px-8 py-4 font-label text-[11px] font-bold uppercase tracking-[0.05em] text-on-surface-variant dark:text-slate-500">Date Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container dark:divide-slate-700">
              {students.slice(0, 5).map(s => (
                <tr key={s._id} className="hover:bg-primary-fixed/30 hover:shadow-sm transition-all duration-300 group dark:hover:bg-slate-700/50">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold">
                        {s.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-on-surface dark:text-white">{s.name}</p>
                        <p className="text-[11px] text-on-surface-variant dark:text-slate-400">{s.className}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <p className="text-sm font-medium text-on-surface dark:text-white">#{s.rollNumber}</p>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-3 py-1 bg-primary-fixed text-on-primary-fixed text-[10px] font-bold rounded-full dark:bg-primary-fixed-dim/20 dark:text-primary-fixed-dim">ACTIVE</span>
                  </td>
                  <td className="px-8 py-5">
                    <p className="text-sm text-on-surface-variant dark:text-slate-400">{new Date(s.createdAt).toLocaleDateString()}</p>
                  </td>
                </tr>
              ))}
              {students.length === 0 && (
                <tr>
                   <td colSpan="4" className="px-8 py-10 text-center text-on-surface-variant dark:text-slate-400">No students found. Add one in Student Management.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Question Modal */}
      {showSecModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in transition-all" onClick={(e) => e.target === e.currentTarget && setShowSecModal(false)}>
          <div className="bg-surface-container-lowest max-w-md w-full rounded-2xl p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)] animate-spring-in dark:bg-slate-800 transition-all">
            <h2 className="text-xl font-bold font-headline text-on-surface mb-2 dark:text-white">🔐 Account Recovery Setup</h2>
            <p className="text-sm text-on-surface-variant mb-6 dark:text-slate-400">Set a security question so you can recover your password anytime.</p>
            
            {secMsg.text && (
              <div className={`p-4 rounded-lg text-sm font-bold mb-4 ${secMsg.type === 'error' ? 'bg-error-container text-on-error-container border border-error/20' : 'bg-success-glow text-green-600 border border-success/20'}`}>
                {secMsg.text}
              </div>
            )}
            
            <form onSubmit={handleSecuritySetup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2 dark:text-slate-400">Choose a Question</label>
                <select className="w-full bg-surface-container border-none rounded-lg p-4 text-on-surface text-sm focus:ring-2 focus:ring-primary/20 dark:bg-slate-700 dark:text-white"
                        value={secForm.question} onChange={e => setSecForm({...secForm, question: e.target.value})}>
                  {SECURITY_QUESTIONS.map((q,i) => <option key={i} value={q}>{q}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2 dark:text-slate-400">Your Answer</label>
                <input className="w-full bg-surface-container border-none rounded-lg p-4 text-on-surface text-sm focus:ring-2 focus:ring-primary/20 dark:bg-slate-700 dark:text-white"
                       type="text" placeholder="Type your answer" value={secForm.answer} onChange={e => setSecForm({...secForm, answer: e.target.value})} autoFocus required />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-2 dark:text-slate-400">Confirm Answer</label>
                <input className="w-full bg-surface-container border-none rounded-lg p-4 text-on-surface text-sm focus:ring-2 focus:ring-primary/20 dark:bg-slate-700 dark:text-white"
                       type="text" placeholder="Type your answer again" value={secForm.confirmAnswer} onChange={e => setSecForm({...secForm, confirmAnswer: e.target.value})} required />
              </div>
              <p className="text-xs text-on-surface-variant dark:text-slate-500">💡 Answer is case-insensitive. Keep it simple and memorable.</p>
              
              <div className="flex gap-4 pt-4">
                <button type="submit" disabled={secLoading} className="flex-1 primary-gradient text-white py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-primary/30 transition-all">
                  {secLoading ? 'Saving...' : 'Save Question'}
                </button>
                <button type="button" className="flex-1 bg-surface-container text-on-surface py-3 rounded-xl font-bold hover:bg-surface-container-high transition-all dark:bg-slate-700 dark:text-white"
                  onClick={() => setShowSecModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
