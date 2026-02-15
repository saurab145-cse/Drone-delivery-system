import React, { useState } from 'react';

const Login: React.FC<{ onLoginSuccess: (user: any) => void, onSwitchToSignup: () => void }> = ({ onLoginSuccess, onSwitchToSignup }) => {
  const [view, setView] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('skydash_user', JSON.stringify(data.user));
        onLoginSuccess(data.user);
      } else {
        alert(data.message);
      }
    } catch (err: any) {
      console.error(err);
      alert("Error Details: " + err.message);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        alert("✅ Security Token Generated! Check your Server Console/Terminal to copy it.");
        setView('reset');
      } else {
        alert(data.message);
      }
    } catch (err: any) {
      console.error(err);
      alert("Error: " + err.message);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, newPassword })
      });
      const data = await res.json();
      if (res.ok) {
        alert("✅ Password Reset Successful! Please login with your new password.");
        setView('login');
      } else {
        alert(data.message);
      }
    } catch (err: any) {
      console.error(err);
      alert("Error: " + err.message);
    }
  };

  const containerClass = "min-h-screen flex items-center justify-center bg-slate-50 p-4";
  const cardClass = "flex w-full max-w-5xl bg-white rounded-[2rem] shadow-2xl overflow-hidden";
  const formSectionClass = "w-full lg:w-1/2 p-8 md:p-12 lg:p-16 relative animate-in fade-in slide-in-from-right-4 duration-500";
  const visualSectionClass = "hidden lg:flex w-1/2 bg-slate-900 relative items-center justify-center p-16 overflow-hidden";
  const inputClass = "w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-700";
  const labelClass = "block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 pl-1";
  const buttonClass = "w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200/50 active:scale-[0.99]";

  const VisualSide = () => (
    <div className={visualSectionClass}>
      <div className="absolute inset-0 opacity-20 bg-[url('https://cdn.dribbble.com/users/1651691/screenshots/16959223/media/72721571421865277026090217086625.jpg?resize=1600x1200&vertical=center')] bg-cover bg-center mix-blend-overlay"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/30 to-slate-900/80 mix-blend-multiply"></div>
      
      <div className="relative z-10 text-center">
        <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-2xl border border-white/20">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </div>
        <h2 className="text-4xl font-black text-white mb-4 tracking-tight">
          SkyDash.
        </h2>
        <p className="text-lg text-indigo-200 font-medium max-w-sm mx-auto leading-relaxed">
          The future of autonomous drone delivery management. Secure, fast, and intelligent.
        </p>
      </div>
      <div className="absolute bottom-8 left-8 right-8 flex justify-between text-white/40 text-xs font-bold uppercase tracking-widest">
        <span>Location: Bangalore</span>
        <span>System Status: Online</span>
      </div>
    </div>
  );

  return (
    <div className={containerClass}>
      <div className={cardClass}>
        
        <div className={formSectionClass}>
          {(view === 'forgot' || view === 'reset') && (
            <button onClick={() => setView('login')} className="absolute top-8 left-8 text-sm font-bold text-slate-400 hover:text-indigo-600 flex items-center gap-2 transition-colors group">
              <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
              Back to Login
            </button>
          )}

          <div className="mt-12">
            {view === 'login' && (
              <>
                <h2 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">Welcome Back.</h2>
                <p className="text-lg text-slate-500 mb-10 font-medium">Sign in.</p>
                
                <form onSubmit={handleLogin} className="space-y-6">
                  <div>
                    <label className={labelClass}>Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="name@email.com" required />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2 pl-1">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Password</label>
                      <button type="button" onClick={() => setView('forgot')} className="text-sm font-bold text-indigo-600 hover:text-indigo-800 transition-colors">Forgot Password?</button>
                    </div>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} placeholder="••••••••••••" required />
                  </div>
                  <button type="submit" className={buttonClass}>Log In</button>
                </form>
                <div className="mt-8 text-center">
                  <p className="text-sm text-slate-500 font-medium">
                    New to the fleet? <button onClick={onSwitchToSignup} className="font-bold text-indigo-600 hover:text-indigo-800 ml-1 transition-colors">Create Account</button>
                  </p>
                </div>
              </>
            )}

            {view === 'forgot' && (
              <>
                <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Recovery Protocol.</h2>
                <p className="text-lg text-slate-500 mb-10 font-medium">Enter your email to receive a secure reset token.</p>
                <form onSubmit={handleForgotPassword} className="space-y-6">
                  <div>
                    <label className={labelClass}>Registered Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="name@skydash.com" required />
                  </div>
                  <button type="submit" className={buttonClass.replace('bg-slate-900', 'bg-indigo-600 hover:bg-indigo-700')}>Generate Secure Token</button>
                </form>
              </>
            )}

            {view === 'reset' && (
              <>
                <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Set New Password.</h2>
                <p className="text-lg text-slate-500 mb-10 font-medium">Secure your account with a new password.</p>
                <form onSubmit={handleResetPassword} className="space-y-6">
                  <div>
                    <label className={labelClass}>Security Token</label>
                    <input type="text" value={resetToken} onChange={(e) => setResetToken(e.target.value)} placeholder="Paste token from console..." className={`${inputClass} bg-amber-50 border-amber-200 text-amber-900 focus:ring-amber-500 font-mono text-sm`} required />
                  </div>
                  <div>
                    <label className={labelClass}>New Password</label>
                    <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={inputClass} placeholder="••••••••••••" required />
                  </div>
                  <button type="submit" className={buttonClass.replace('bg-slate-900', 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200')}>Update Credentials</button>
                </form>
              </>
            )}
          </div>
        </div>
        <VisualSide />
      </div>
    </div>
  );
};

export default Login;