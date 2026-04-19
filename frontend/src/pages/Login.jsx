import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  // mode: 'login' | 'forgot-step1' | 'forgot-step2' | 'forgot-resetkey'
  const [mode, setMode] = useState('login');

  // Login state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Forgot-step1 state
  const [forgotUser, setForgotUser] = useState('');
  const [fetchedQuestion, setFetchedQuestion] = useState('');

  // Forgot-step2 state
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Reset key fallback state
  const [resetUsername, setResetUsername] = useState('');
  const [resetKey, setResetKey] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const clearAlerts = () => { setError(''); setSuccess(''); };

  const handleLogin = async (e) => {
    e.preventDefault();
    clearAlerts();
    if (!username || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    const ok = await login(username, password);
    setLoading(false);
    if (ok) navigate('/dashboard');
    else setError('Invalid username or password. Please try again.');
  };

  const handleFetchQuestion = async (e) => {
    e.preventDefault();
    clearAlerts();
    if (!forgotUser.trim()) { setError('Please enter your username.'); return; }
    setLoading(true);
    try {
      const res = await axios.get(`https://school-management-system-az7r.onrender.com/api/auth/security-question/${forgotUser.trim()}`);
      setFetchedQuestion(res.data.securityQuestion);
      setMode('forgot-step2');
    } catch (err) {
      const msg = err.response?.data?.msg || 'Could not fetch question.';
      if (msg.includes('No security question')) {
        setError(msg + ' Switching to Reset Key method...');
        setTimeout(() => { clearAlerts(); setResetUsername(forgotUser); setMode('forgot-resetkey'); }, 1800);
      } else {
        setError(msg);
      }
    }
    setLoading(false);
  };

  const handleSecurityReset = async (e) => {
    e.preventDefault();
    clearAlerts();
    if (!securityAnswer || !newPassword || !confirmPassword) { setError('All fields are required.'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (newPassword.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const res = await axios.post('https://school-management-system-az7r.onrender.com/api/auth/forgot-password', {
        username: forgotUser,
        securityAnswer,
        newPassword
      });
      setSuccess(res.data.msg);
      setTimeout(() => { resetAll(); }, 2500);
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed to reset password.');
    }
    setLoading(false);
  };

  const handleResetKey = async (e) => {
    e.preventDefault();
    clearAlerts();
    if (!resetUsername || !resetKey || !resetNewPass) { setError('All fields are required.'); return; }
    if (resetNewPass.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const res = await axios.post('https://school-management-system-az7r.onrender.com/api/auth/reset-password', {
        username: resetUsername,
        newPassword: resetNewPass,
        resetKey
      });
      setSuccess(res.data.msg);
      setTimeout(() => { resetAll(); }, 2500);
    } catch (err) {
      setError(err.response?.data?.msg || 'Failed. Check your reset key.');
    }
    setLoading(false);
  };

  const resetAll = () => {
    setMode('login');
    clearAlerts();
    setUsername(''); setPassword('');
    setForgotUser(''); setFetchedQuestion(''); setSecurityAnswer('');
    setNewPassword(''); setConfirmPassword('');
    setResetUsername(''); setResetKey(''); setResetNewPass('');
  };

  return (
    <div className="bg-surface-bright font-body text-on-surface min-h-screen flex items-center justify-center p-6 overflow-hidden dark:bg-slate-900 transition-colors">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-fixed opacity-20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-tertiary-fixed opacity-20 blur-[120px]"></div>
      </div>
      
      <main className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden shadow-[0px_12px_32px_rgba(25,28,29,0.04)] rounded-xl dark:shadow-2xl dark:shadow-black/50">
        {/* Left Side: Editorial/Brand Section */}
        <div className="hidden lg:flex lg:col-span-7 primary-gradient p-16 flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">architecture</span>
              </div>
              <span className="font-headline font-black text-2xl text-white tracking-tighter">Academic Architect</span>
            </div>
            <h1 className="font-headline text-5xl font-extrabold text-white leading-tight tracking-tight mb-6">
                Design the Future of <br/>Institutional Excellence.
            </h1>
            <p className="text-on-primary-container text-lg max-w-md font-body leading-relaxed opacity-90">
                A premium management suite designed for clarity, authority, and architectural precision in academic administration.
            </p>
          </div>
          <div className="relative z-10 flex items-center gap-4">
            <div className="flex -space-x-3">
              <div className="w-10 h-10 rounded-full border-2 border-white bg-white/20 backdrop-blur" />
              <div className="w-10 h-10 rounded-full border-2 border-white bg-white/30 backdrop-blur" />
              <div className="w-10 h-10 rounded-full border-2 border-white bg-white/40 backdrop-blur" />
            </div>
            <span className="text-white text-sm font-medium">Trusted by over 500+ institutions worldwide</span>
          </div>
          {/* Background Texture for Left Side */}
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://lh3.googleusercontent.com/aida-public/AB6AXuDYRGT9Ir3Z-qMjkf3Hjwi9ak9Uuo_0V8k3wVPsu5sNkyxHeHUB-GeiwZGGIZwVp0oONM_us6LMR0ny45toFZygS3wWGLPOTay2TLxYrjeXdze6XM9bR6wekEOhsR_bjQpXTu8bSEul9M9gUKuicU-eY5qfwWAzi7ETniahZbmJ0XpJojnE9Df593gVm3QEPPeBkLKLdDXvBT9_iff0IofaESNK3bPbZbKEO8P7E0f0S48TEbY5vQkDF9GUvy5VOdu_dU1u0IDo_pM')] bg-cover"></div>
        </div>

        {/* Right Side: Login Content Section */}
        <div className="col-span-1 lg:col-span-5 bg-surface-container-lowest p-8 md:p-16 flex flex-col justify-center dark:bg-slate-800">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-10">
              <h2 className="font-headline text-3xl font-bold text-on-surface tracking-tight mb-2 dark:text-white">
                {mode === 'login' && 'Welcome Back'}
                {mode === 'forgot-step1' && 'Account Recovery'}
                {mode === 'forgot-step2' && 'Verify Identity'}
                {mode === 'forgot-resetkey' && 'Secret Key Recovery'}
              </h2>
              <p className="text-on-surface-variant font-body text-sm dark:text-slate-400">
                {mode === 'login' && 'Please enter your administrative credentials to continue.'}
                {mode === 'forgot-step1' && 'Enter your admin username to fetch your security question.'}
                {mode === 'forgot-step2' && 'Answer the question below to reset your password.'}
                {mode === 'forgot-resetkey' && 'Enter the RESET_KEY from your .env file.'}
              </p>
            </div>

            {error && (
              <div className="mb-6 bg-error-container text-on-error-container p-4 rounded-lg flex items-center gap-3">
                <span className="material-symbols-outlined">error</span>
                <span className="text-sm font-bold">{error}</span>
              </div>
            )}
            {success && (
              <div className="mb-6 bg-tertiary-fixed text-on-tertiary-fixed-variant p-4 rounded-lg flex items-center gap-3">
                <span className="material-symbols-outlined">check_circle</span>
                <span className="text-sm font-bold">{success}</span>
              </div>
            )}

            {mode === 'login' && (
              <form className="space-y-6" onSubmit={handleLogin}>
                <div className="space-y-2">
                  <label className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant dark:text-slate-400" htmlFor="username">Username</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <span className="material-symbols-outlined text-outline text-lg group-focus-within:text-primary">person</span>
                    </div>
                    <input className="w-full bg-surface-container-highest border-none rounded-lg py-4 pl-12 pr-4 text-on-surface font-body text-sm focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-high transition-colors dark:bg-slate-700 dark:text-white"
                           id="login-username"
                           type="text"
                           placeholder="admin"
                           value={username} onChange={e => setUsername(e.target.value)} required />
                    <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary transition-all duration-300 group-focus-within:w-full"></div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant dark:text-slate-400" htmlFor="password">Password</label>
                    <button type="button" onClick={() => { clearAlerts(); setMode('forgot-step1'); }} className="text-primary text-xs font-semibold hover:underline bg-transparent border-none">Forgot password?</button>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <span className="material-symbols-outlined text-outline text-lg group-focus-within:text-primary">lock</span>
                    </div>
                    <input className="w-full bg-surface-container-highest border-none rounded-lg py-4 pl-12 pr-4 text-on-surface font-body text-sm focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-high transition-colors dark:bg-slate-700 dark:text-white"
                           id="login-password"
                           type="password"
                           placeholder="••••••••"
                           value={password} onChange={e => setPassword(e.target.value)} required />
                    <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary transition-all duration-300 group-focus-within:w-full"></div>
                  </div>
                </div>

                <div className="flex items-center">
                  <input className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary bg-surface-container-highest" id="remember" type="checkbox" />
                  <label className="ml-2 text-sm text-on-surface-variant dark:text-slate-400" htmlFor="remember">Keep me logged in for 30 days</label>
                </div>

                <button type="submit" disabled={loading} className="w-full primary-gradient text-white py-4 rounded-xl font-headline font-bold text-base shadow-lg shadow-primary/30 hover:shadow-primary/40 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2">
                  {loading ? <span className="material-symbols-outlined animate-spin">refresh</span> : 'Sign In to Dashboard'}
                  {!loading && <span className="material-symbols-outlined text-sm">arrow_forward</span>}
                </button>
              </form>
            )}

            {mode === 'forgot-step1' && (
              <form className="space-y-6" onSubmit={handleFetchQuestion}>
                <div className="space-y-2">
                  <label className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant dark:text-slate-400">Admin Username</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <span className="material-symbols-outlined text-outline text-lg group-focus-within:text-primary">person</span>
                    </div>
                    <input className="w-full bg-surface-container-highest border-none rounded-lg py-4 pl-12 pr-4 text-on-surface font-body text-sm focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-high transition-colors dark:bg-slate-700 dark:text-white"
                           type="text"
                           placeholder="Enter your username"
                           value={forgotUser} autoFocus onChange={e => setForgotUser(e.target.value)} required />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="w-full primary-gradient text-white py-4 rounded-xl font-headline font-bold text-base shadow-lg shadow-primary/30 hover:shadow-primary/40 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2">
                  {loading ? 'Fetching...' : 'Next'}
                </button>
                <div className="text-center mt-4">
                  <button type="button" onClick={resetAll} className="text-sm font-bold text-primary hover:underline">← Back to Login</button>
                </div>
              </form>
            )}

            {mode === 'forgot-step2' && (
              <form className="space-y-6" onSubmit={handleSecurityReset}>
                 <div className="bg-tertiary-fixed p-4 rounded-lg">
                    <p className="text-[10px] font-label font-bold uppercase tracking-widest text-tertiary">Security Question</p>
                    <p className="font-body font-bold text-on-surface mt-1">{fetchedQuestion}</p>
                 </div>
                 <div className="space-y-2">
                    <label className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant dark:text-slate-400">Answer</label>
                    <input className="w-full bg-surface-container-highest border-none rounded-lg py-4 px-4 text-on-surface font-body text-sm focus:ring-2 focus:ring-primary/20 transition-colors dark:bg-slate-700 dark:text-white"
                           type="text" placeholder="Your answer" value={securityAnswer} autoFocus onChange={e => setSecurityAnswer(e.target.value)} required />
                 </div>
                 <div className="space-y-2">
                    <label className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant dark:text-slate-400">New Password</label>
                    <input className="w-full bg-surface-container-highest border-none rounded-lg py-4 px-4 text-on-surface font-body text-sm focus:ring-2 focus:ring-primary/20 transition-colors dark:bg-slate-700 dark:text-white"
                           type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
                 </div>
                 <div className="space-y-2">
                    <label className="font-label text-xs font-bold uppercase tracking-widest text-on-surface-variant dark:text-slate-400">Confirm Password</label>
                    <input className="w-full bg-surface-container-highest border-none rounded-lg py-4 px-4 text-on-surface font-body text-sm focus:ring-2 focus:ring-primary/20 transition-colors dark:bg-slate-700 dark:text-white"
                           type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
                 </div>
                 
                 <button type="submit" disabled={loading} className="w-full primary-gradient text-white py-4 rounded-xl font-headline font-bold text-base shadow-lg shadow-primary/30 hover:shadow-primary/40 active:scale-95 transition-all">
                  {loading ? 'Processing...' : 'Reset Password'}
                 </button>
                 <div className="flex justify-between items-center mt-4">
                  <button type="button" onClick={() => setMode('forgot-step1')} className="text-sm font-bold text-on-surface-variant hover:text-on-surface dark:text-slate-400">Change Username</button>
                  <button type="button" onClick={() => { setResetUsername(forgotUser); setMode('forgot-resetkey'); }} className="text-sm font-bold text-primary hover:underline">Use Reset Key</button>
                 </div>
              </form>
            )}

            {mode === 'forgot-resetkey' && (
              <form className="space-y-6" onSubmit={handleResetKey}>
                <div className="bg-warning-glow p-4 rounded-lg border border-warning/20">
                  <p className="text-sm font-body text-on-surface dark:text-white">Enter the <strong>RESET_KEY</strong> from your .env file.</p>
                </div>
                <div className="space-y-2">
                  <input className="w-full bg-surface-container-highest border-none rounded-lg py-4 px-4 text-on-surface font-body text-sm dark:bg-slate-700 dark:text-white"
                         type="text" placeholder="Admin username" value={resetUsername} onChange={e => setResetUsername(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <input className="w-full bg-surface-container-highest border-none rounded-lg py-4 px-4 text-on-surface font-body text-sm dark:bg-slate-700 dark:text-white"
                         type="text" placeholder="RESET_KEY" value={resetKey} onChange={e => setResetKey(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <input className="w-full bg-surface-container-highest border-none rounded-lg py-4 px-4 text-on-surface font-body text-sm dark:bg-slate-700 dark:text-white"
                         type="password" placeholder="New Password" value={resetNewPass} onChange={e => setResetNewPass(e.target.value)} required />
                </div>
                
                <button type="submit" disabled={loading} className="w-full primary-gradient text-white py-4 rounded-xl font-headline font-bold text-base shadow-lg shadow-primary/30 hover:shadow-primary/40 active:scale-95 transition-all">
                  {loading ? 'Resetting...' : 'Reset Password'}
                 </button>
                 <div className="text-center mt-4">
                  <button type="button" onClick={resetAll} className="text-sm font-bold text-primary hover:underline">← Back to Login</button>
                </div>
              </form>
            )}

            {/* Footer Tonal Text */}
            <div className="mt-8 pt-8 border-t border-surface-container dark:border-slate-700 flex justify-between items-center">
              <span className="text-[10px] font-label font-bold uppercase tracking-tighter text-outline dark:text-slate-500">v2.4.0</span>
              <div className="flex gap-4">
                <a className="text-[10px] font-label font-bold uppercase tracking-tighter text-outline hover:text-primary transition-colors dark:text-slate-500" href="#">Privacy</a>
                <a className="text-[10px] font-label font-bold uppercase tracking-tighter text-outline hover:text-primary transition-colors dark:text-slate-500" href="#">Terms</a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
