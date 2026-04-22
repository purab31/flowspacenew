import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';

export default function SettingsModal({ isOpen, onClose }) {
  const { currentUser, updateProfile } = useAppStore();
  const [name, setName] = useState(currentUser?.name || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar || '');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (updateProfile) {
      updateProfile({ name, avatar });
    }
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 transition-opacity" onClick={onClose}></div>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md pointer-events-auto flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-headline font-bold text-slate-800">Account Settings</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-50 text-slate-400 transition-colors">
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
          
          <div className="p-6 overflow-y-auto">
            <form id="settings-form" onSubmit={handleSubmit} className="space-y-5">
              <div className="flex flex-col items-center mb-6">
                <div className="relative">
                  {avatar ? (
                    <img src={avatar} alt="Avatar" className="w-20 h-20 rounded-full object-cover shadow-sm bg-slate-100 border border-slate-200" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500 text-2xl shadow-sm">
                      {name ? name.charAt(0) : '?'}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-label font-bold text-slate-500 uppercase tracking-wider mb-2">Display Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-body text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-label font-bold text-slate-500 uppercase tracking-wider mb-2">Avatar URL</label>
                <input 
                  type="text" 
                  value={avatar}
                  onChange={e => setAvatar(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-body text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  placeholder="https://..."
                />
              </div>
              
              <div>
                <label className="block text-xs font-label font-bold text-slate-500 uppercase tracking-wider mb-2">Email Address</label>
                <input 
                  type="email" 
                  value={`${currentUser?.id}@flowspace.com`}
                  disabled
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-body text-slate-500 cursor-not-allowed"
                />
                <p className="text-[11px] text-slate-400 mt-1.5">Email cannot be changed.</p>
              </div>
            </form>
          </div>
          
          <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-label font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              form="settings-form"
              className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-label font-semibold shadow-sm hover:opacity-90 transition-opacity"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
