import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import Logo from '../components/Logo';

export default function LoginPage() {
  const { login } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const success = login(email, password);
    if (!success) {
      setError('Invalid credentials. Please use complete dummy emails (e.g., sarah@flowspace.com)');
    }
  };

  const useDummy = (userEmail) => {
    setEmail(userEmail);
    setPassword('password123');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-10 border border-slate-100">
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-primary/30">
            <Logo className="scale-100" />
          </div>
        </div>
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-headline font-bold text-slate-900 tracking-tight">Welcome back</h2>
          <p className="text-slate-500 font-body mt-2">Enter your flowspace credentials</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm font-label font-semibold text-center border border-red-100">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-xs font-label font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
            <input 
              type="email" 
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[15px] font-body text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              placeholder="name@flowspace.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-label font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
            <input 
              type="password" 
              required
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[15px] font-body text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-primary text-white rounded-xl py-3.5 font-headline font-semibold text-base shadow-lg shadow-primary/30 hover:opacity-90 hover:shadow-primary/40 transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            Sign In
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-100 text-center">
          <p className="text-xs font-label text-slate-500 mb-4 uppercase tracking-wider font-semibold">Fast-Fill Demo Accounts</p>
          <div className="flex justify-center gap-3">
            <button onClick={() => useDummy('sarah@flowspace.com')} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors">Sarah (Admin)</button>
            <button onClick={() => useDummy('marcus@flowspace.com')} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors">Marcus</button>
            <button onClick={() => useDummy('elena@flowspace.com')} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors">Elena</button>
          </div>
        </div>
      </div>
    </div>
  );
}
