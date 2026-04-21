import React from "react";
import { useAppStore } from "../store/useAppStore";

export default function AdminPage() {
  const { users } = useAppStore();

  return (
    <div className="p-8 lg:p-12">
      {/* Page Header */}
      <div className="mb-10 max-w-6xl mx-auto">
        <h2 className="text-3xl font-headline font-bold text-on-background tracking-tight">Administration</h2>
        <p className="text-slate-500 font-body mt-2 text-base max-w-2xl">
          Manage team access, configure global workspace settings, and oversee integrated services.
        </p>
      </div>

      {/* Architectural Layout Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Main Column: User Management */}
        <div className="xl:col-span-8 flex flex-col gap-8">
          {/* Team Members Card */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 relative overflow-hidden shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-lg font-headline font-bold text-on-surface">Team Members</h3>
                <p className="text-sm font-label text-slate-500 mt-1">{users.length} Active members across workspace</p>
              </div>
              <button className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors px-4 py-2 rounded-lg font-label text-sm font-medium flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">person_add</span>
                Invite
              </button>
            </div>

            {/* Table Area */}
            <div className="w-full">
              <div className="grid grid-cols-12 gap-4 px-4 py-3 text-xs font-label font-semibold text-slate-500 uppercase tracking-wider mb-2">
                <div className="col-span-5">Member</div>
                <div className="col-span-3">Role</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-2 text-right">Actions</div>
              </div>

              <div className="flex flex-col gap-1">
                {users.map(user => (
                  <div key={user.id} className="grid grid-cols-12 gap-4 items-center px-4 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors group">
                    <div className="col-span-5 flex items-center gap-3">
                      {user.avatar ? (
                        <img alt="Profile" className="w-9 h-9 rounded-full" src={user.avatar} />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-headline font-bold text-sm text-slate-600 dark:text-slate-300">
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="font-headline font-semibold text-on-surface text-sm">{user.name}</span>
                        <span className="font-label text-slate-500 text-xs">{user.id}@workspace.inc</span>
                      </div>
                    </div>
                    <div className="col-span-3">
                      <span className="inline-flex items-center px-2 py-1 rounded bg-primary-container text-primary-dim dark:bg-primary/20 dark:text-primary font-label text-xs font-medium">
                        {user.role}
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center gap-1.5">
                      <div className={`w-2 h-2 rounded-full ${user.avatar ? 'bg-green-500' : 'bg-slate-400'}`}></div>
                      <span className="font-label text-sm text-on-surface">{user.avatar ? 'Active' : 'Offline'}</span>
                    </div>
                    <div className="col-span-2 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors">
                        <span className="material-symbols-outlined text-sm">edit</span>
                      </button>
                      <button className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                        <span className="material-symbols-outlined text-sm">block</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Column: Workspace Settings */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-headline font-bold text-on-surface mb-6">Workspace Identity</h3>
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-label font-semibold text-slate-500 mb-1.5">Workspace Name</label>
                <input className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-lg px-3 py-2 text-sm font-body focus:ring-2 focus:ring-primary transition-all text-on-surface" type="text" defaultValue="flowspace" />
              </div>
              <div>
                <label className="block text-xs font-label font-semibold text-slate-500 mb-1.5">Brand Logo</label>
                <div className="flex items-center gap-4 p-4 rounded-lg bg-slate-50 dark:bg-slate-800 relative overflow-hidden group cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                  <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-white font-headline font-bold text-xl shrink-0">
                    <Logo className="scale-75" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-headline font-medium text-slate-700 dark:text-slate-200 group-hover:text-primary transition-colors">Upload new logo</span>
                    <span className="text-xs font-label text-slate-500 mt-0.5">PNG, JPG up to 2MB</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
