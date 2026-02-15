import React, { useState } from 'react';

interface SignUpProps {
  onSignUp: () => void;
  onSwitchToLogin: () => void;
}

const SignUp: React.FC<SignUpProps> = ({ onSignUp, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: formData.fullName, 
          email: formData.email, 
          password: formData.password 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Account initialized successfully! Please sign in.");
        onSwitchToLogin();
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (err) {
      setError("Server error: Is the backend running?");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-white animate-in fade-in duration-500">
      {/* Left Side: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 md:p-24">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-12">
            <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl mb-4">
              SD
            </div>
            <h2 className="text-3xl font-bold text-slate-900">Create Account</h2>
          </div>

          <div className="mb-10">
            <h2 className="hidden lg:block text-3xl font-black text-slate-900 mb-3 tracking-tight"> Registration</h2>
            <p className="text-slate-500 font-medium">Join the next generation of autonomous air logistics operators.</p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r">
              <p className="font-bold">Registration Error</p>
              <p className="text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
              <input 
                required
                type="text" 
                value={formData.fullName}
                onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-700 font-medium"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Email</label>
              <input 
                required
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-700 font-medium"
                placeholder="name@email.com"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Password</label>
                <input 
                  required
                  type="password" 
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-700 font-medium"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Confirm</label>
                <input 
                  required
                  type="password" 
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-700 font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-start gap-3 py-2">
              <input type="checkbox" required id="terms" className="mt-1 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
              <label htmlFor="terms" className="text-xs font-medium text-slate-500 leading-relaxed">
                I agree to the <a href="#" className="text-indigo-600 font-bold hover:underline">Operator Safety Guidelines</a> and <a href="#" className="text-indigo-600 font-bold hover:underline">Airspace Terms</a>.
              </label>
            </div>

            <button 
              disabled={isLoading}
              type="submit"
              className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Registering...</span>
                </>
              ) : 'Initialize Account'}
            </button>
          </form>

          <p className="mt-10 text-center text-sm text-slate-500">
            Already have an account? <button onClick={onSwitchToLogin} className="font-bold text-indigo-600 hover:underline">Sign In</button>
          </p>
        </div>
      </div>

      {/* Right Side: Visual */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-indigo-900 items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1527977966376-1c8418f9f108?auto=format&fit=crop&q=80&w=1200" 
            className="w-full h-full object-cover opacity-50 scale-105"
            alt="Drone perspective"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 to-indigo-900/90"></div>
        </div>
        
        <div className="relative z-10 max-w-lg text-white text-center">
          <h1 className="text-4xl font-extrabold leading-tight mb-6">
            Delivery at the Speed of <span className="text-indigo-300">Namma Bengaluru </span>.
          </h1>
          <p className="text-lg text-slate-200 leading-relaxed mb-8">
            From hot dosa to urgent documents, we connect every corner of the city. No signals, no potholes, just delivery.
          </p>
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-6 border border-white/10">
            <p className="text-sm font-bold text-indigo-200 uppercase mb-4 tracking-widest">LIVE STATUS</p>
            <div className="flex justify-center gap-12">
              <div className="text-center">
                <p className="text-2xl font-black">Active </p>
                <p className="text-[10px] text-slate-300 uppercase font-bold">Support </p>
              </div>
              <div className="text-center border-l border-white/20 pl-12">
                <p className="text-2xl font-black">15 min </p>
                <p className="text-[10px] text-slate-300 uppercase font-bold">Cross City </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;