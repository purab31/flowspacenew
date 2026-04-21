import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import NewEntrySlideOver from "../components/NewEntrySlideOver";
import Logo from "../components/Logo";

export default function MainLayout({ children }) {
  const location = useLocation();

  const navItems = [
    { name: "Projects", path: "/projects", icon: "grid_view" },
    { name: "Tasks", path: "/tasks", icon: "check_circle" },
    { name: "Chat", path: "/chat", icon: "chat_bubble" },
    { name: "Email", path: "/email", icon: "mail" },
    { name: "Files", path: "/files", icon: "folder" },
    { name: "Admin", path: "/admin", icon: "settings" },
  ];

  return (
    <div className="flex h-screen bg-surface-container-low text-on-background font-body overflow-hidden">
      {/* SideNavBar */}
      <aside className="fixed left-0 top-0 h-full flex flex-col p-4 gap-2 w-64 bg-slate-50 dark:bg-slate-900 z-20 md:flex hidden">
        {/* Header */}
        <div className="px-4 pt-6 pb-8">
          <div className="flex items-center gap-3">
            <Logo />
            <h1 className="text-xl font-bold text-slate-900 dark:text-white font-headline tracking-tight lowercase">
              flowspace
            </h1>
          </div>
        </div>
        {/* Navigation Links */}
        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all scale-98 transition-transform duration-200 font-manrope text-sm font-medium ${
                  isActive
                    ? "text-primary bg-primary-container dark:bg-primary/20"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: isActive ? "'FILL' 1" : "" }}>
                  {item.icon}
                </span>
                {item.name}
              </Link>
            );
          })}
        </nav>
        {/* CTA */}
        <button 
          onClick={useAppStore.getState().openNewEntry}
          className="mt-4 flex items-center justify-center gap-2 bg-gradient-to-b from-green-600 to-green-800 text-white rounded-xl px-4 py-3 font-semibold font-label text-sm hover:opacity-90 transition-opacity"
        >
          New Entry
        </button>
      </aside>

      {/* Main Workspace Area */}
      <main className="flex-1 flex flex-col md:ml-64 relative z-10 overflow-hidden">
        {/* TopNavBar */}
        <header className="flex justify-between items-center w-full px-6 h-16 bg-white dark:bg-slate-950 font-manrope text-sm font-medium sticky top-0 shrink-0 z-30">
          {/* Left: Search */}
          <div className="flex-1 flex items-center max-w-md">
            <div className="flex items-center bg-surface-container px-3 py-2 rounded-lg w-full max-w-xs transition-colors focus-within:bg-surface-container-highest">
              <span className="material-symbols-outlined text-on-surface-variant text-lg mr-2">
                search
              </span>
              <input
                className="bg-transparent border-none outline-none text-on-surface w-full text-sm font-label placeholder-on-surface-variant focus:ring-0 p-0"
                placeholder="Search workspace..."
                type="text"
              />
            </div>
          </div>
          {/* Right: Trailing Icon Actions */}
          <div className="flex-1 flex items-center justify-end gap-2">
            <button className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors pointer flex items-center justify-center">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <div className="ml-4 pl-4 border-l border-surface-container-high">
              <img
                alt="User profile"
                className="w-8 h-8 rounded-full cursor-pointer hover:opacity-80 transition-opacity"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCy3tqgj_At76a4i6LR2bpzEORl86Xk5Ffd36E4Bj_LsizGztOl-oKpw3Nj8iORJ-4PevKdxHFwnGVcJTa87VCYW9yshghgjKdvN00zCwqn8fVwcsSDILW3wIjtIN6y_fSD3g_IIsmTiqALGn3xIyLq0uvJcvDCD8odLW8Pr0IuaIdDw6Zgv6bCS2m7QsOAdR_-EPlg875SOhrN_qSCdO4KjE_ydGyH2tk6HLgqnGrJw7yTMc5LbuzA05cF_aqGceU3699ZayQPMpY"
              />
            </div>
          </div>
        </header>

        {/* Scrollable Content Canvas */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>

      {/* Global Modals/SlideOvers */}
      <NewEntrySlideOver />
    </div>
  );
}
