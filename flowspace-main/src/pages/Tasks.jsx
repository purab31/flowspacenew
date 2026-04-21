import React from "react";
import { useAppStore } from "../store/useAppStore";

export default function TasksPage() {
  const { tasks, projects, users } = useAppStore();

  return (
    <div className="p-8 lg:p-12 h-full flex flex-col">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-headline font-bold text-on-background tracking-tight">My Tasks</h2>
          <p className="text-slate-500 font-body mt-2 text-base">
            Track your progress and personal to-do list.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
        {/* TO DO COLUMN */}
        <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-headline font-bold text-slate-700 dark:text-slate-200">To Do</h3>
            <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs py-1 px-2.5 rounded-full font-bold">
              {tasks.filter(t => t.status === 'todo').length}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {tasks.filter(t => t.status === 'todo').map(task => {
              const user = users.find(u => u.id === task.assignee);
              return (
                <div key={task.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-shadow cursor-grab">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold font-label text-primary bg-primary-container dark:bg-primary/20 dark:text-primary px-2.5 py-1 rounded-md">Task</span>
                    <button className="text-slate-400 hover:text-slate-600"><span className="material-symbols-outlined text-[18px]">more_horiz</span></button>
                  </div>
                  <h4 className="font-headline font-semibold text-slate-800 dark:text-slate-100 mb-2">{task.title}</h4>
                  
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-slate-400 text-[18px]">calendar_today</span>
                      <span className="text-xs text-slate-500 font-medium">Anytime</span>
                    </div>
                    {user && (
                       <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-headline font-bold text-[10px] text-slate-600 dark:text-slate-300" title={user.name}>
                         {user.avatar ? <img src={user.avatar} className="rounded-full" /> : user.name[0]}
                       </div>
                    )}
                  </div>
                </div>
              )
            })}
            {tasks.filter(t => t.status === 'todo').length === 0 && (
              <div className="text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 text-sm font-medium">
                No tasks to do
              </div>
            )}
          </div>
        </div>

        {/* IN PROGRESS COLUMN */}
        <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-headline font-bold text-slate-700 dark:text-slate-200">In Progress</h3>
            <span className="bg-primary-container dark:bg-primary/20 text-primary-dim dark:text-primary text-xs py-1 px-2.5 rounded-full font-bold">
              0
            </span>
          </div>
          <div className="text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 text-sm font-medium mt-2">
            Drop tasks here
          </div>
        </div>

        {/* DONE COLUMN */}
        <div className="bg-slate-50 dark:bg-slate-900/50 rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-headline font-bold text-slate-700 dark:text-slate-200">Done</h3>
            <span className="bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 text-xs py-1 px-2.5 rounded-full font-bold">
              0
            </span>
          </div>
          <div className="text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 text-sm font-medium mt-2">
            Drop tasks here
          </div>
        </div>
      </div>
    </div>
  );
}
