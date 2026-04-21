import React, { useState } from "react";
import { useAppStore } from "../store/useAppStore";

export default function TasksPage() {
  const { tasks, users, projects, updateTaskStatus, addComment, comments, currentUser } = useAppStore();
  
  // Drag and Drop State
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  
  // Task Detail & Chat Modal State
  const [selectedTask, setSelectedTask] = useState(null);
  const [newComment, setNewComment] = useState("");

  // Visibility Filter: Show user's tasks + created tasks + fully unassigned (group) tasks
  const displayTasks = tasks.filter(t => 
    t.assignees?.includes(currentUser?.id) || 
    t.assignee === currentUser?.id || 
    t.created_by === currentUser?.id ||
    (!t.assignees?.length && !t.assignee)
  );

  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    if (draggedTaskId) {
      updateTaskStatus(draggedTaskId, status);
      setDraggedTaskId(null);
    }
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
  };

  const closeTaskModal = () => {
    setSelectedTask(null);
    setNewComment("");
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    addComment(selectedTask.id, newComment);
    setNewComment("");
  };

  const columns = [
    { id: 'todo', title: 'To Do', color: 'bg-slate-200', textColor: 'text-slate-600' },
    { id: 'in_progress', title: 'In Progress', color: 'bg-primary-container', textColor: 'text-primary-dim' },
    { id: 'done', title: 'Done', color: 'bg-green-100', textColor: 'text-green-700' }
  ];

  return (
    <div className="p-8 lg:p-12 h-screen flex flex-col relative w-full overflow-hidden">
      <div className="mb-8 flex justify-between items-center w-full">
        <div>
          <h2 className="text-3xl font-headline font-bold text-slate-900 tracking-tight">My Tasks</h2>
          <p className="text-slate-500 font-body mt-2 text-base">
            Track your progress and collaborate with your team.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 overflow-hidden pb-10">
        {columns.map(col => (
          <div 
            key={col.id} 
            className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col gap-4 overflow-hidden"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="flex items-center justify-between px-2 shrink-0">
              <h3 className="font-headline font-bold text-slate-700">{col.title}</h3>
              <span className={`${col.color} ${col.textColor} text-xs py-1 px-2.5 rounded-full font-bold`}>
                {displayTasks.filter(t => t.status === col.id).length}
              </span>
            </div>

            <div className="flex flex-col gap-3 flex-1 overflow-y-auto pb-8 style-scroll">
              {displayTasks.filter(t => t.status === col.id).map(task => {
                const assignedUsers = users.filter(u => task.assignees?.includes(u.id));
                const taskComments = comments.filter(c => c.task_id === task.id);
                return (
                  <div 
                    key={task.id} 
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    onClick={() => handleTaskClick(task)}
                    className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 hover:border-primary hover:shadow-md transition-all cursor-pointer active:cursor-grabbing hover:-translate-y-1"
                  >
                    <div className="flex justify-between items-start mb-3 pointer-events-none gap-2">
                      {task.project_id && projects.find(p => p.id === task.project_id) ? (
                        <span className="text-[10px] font-bold font-label text-blue-700 bg-blue-100 border border-blue-200 px-2 py-1 rounded-md truncate max-w-[140px]" title={projects.find(p => p.id === task.project_id).title}>
                          {projects.find(p => p.id === task.project_id).title}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold font-label text-primary bg-primary-container px-2 py-1 rounded-md">
                          Individual Task
                        </span>
                      )}
                      {taskComments.length > 0 && (
                        <div className="flex items-center gap-1 text-slate-400">
                          <span className="material-symbols-outlined text-[16px]">chat_bubble</span>
                          <span className="text-[11px] font-bold">{taskComments.length}</span>
                        </div>
                      )}
                    </div>
                    <h4 className="font-headline font-semibold text-slate-800 mb-2 pointer-events-none leading-snug">{task.title}</h4>
                    
                    <div className="flex items-center justify-between mt-4 pointer-events-none">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-slate-300 text-[18px]">drag_indicator</span>
                      </div>
                      <div className="flex -space-x-1.5 overflow-hidden">
                        {assignedUsers.map(user => (
                           <div key={user.id} className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-headline font-bold text-xs text-slate-600 overflow-hidden shadow-sm border-2 border-white relative z-10" title={user.name}>
                             {user.avatar ? <img src={user.avatar} className="object-cover w-full h-full" /> : user.name[0]}
                           </div>
                        ))}
                        {assignedUsers.length === 0 && (
                           <div className="w-8 h-8 rounded-full border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-400 relative z-10" title="Unassigned">
                             <span className="material-symbols-outlined text-[14px]">person</span>
                           </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
              {displayTasks.filter(t => t.status === col.id).length === 0 && (
                <div className="text-center p-6 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-sm font-medium mt-2">
                  Drop tasks here
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Task Slack Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={closeTaskModal}></div>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col z-10 mx-4 overflow-hidden relative border border-slate-200 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between p-6 border-b border-surface-container-high bg-white">
              <div>
                <h3 className="text-2xl font-headline font-bold text-slate-900">{selectedTask.title}</h3>
                <div className="flex items-center gap-3 mt-2 font-label text-xs">
                  <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full uppercase tracking-wider font-bold">
                    {selectedTask.status.replace('_', ' ')}
                  </span>
                  <span className="text-slate-400 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">assignment_ind</span>
                    {selectedTask.assignees?.length > 0 
                      ? selectedTask.assignees.map(id => users.find(u => u.id === id)?.name).filter(Boolean).join(', ')
                      : (selectedTask.assignee ? users.find(u => u.id === selectedTask.assignee)?.name || 'Unassigned' : 'Unassigned')}
                  </span>
                  {selectedTask.reference_link && (
                    <a href={selectedTask.reference_link} target="_blank" rel="noreferrer" className="text-primary flex items-center gap-1 hover:underline ml-2">
                       <span className="material-symbols-outlined text-[14px]">link</span>
                       Brief Link
                    </a>
                  )}
                </div>
              </div>
              <button onClick={closeTaskModal} className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="flex-1 p-6 bg-slate-50 overflow-y-auto flex flex-col gap-6">
               {/* Comments List */}
               {comments.filter(c => c.task_id === selectedTask.id).map(comment => {
                  const author = comment.users || users.find(u => u.id === comment.user_id);
                  const isMe = author?.id === currentUser?.id;
                  return (
                    <div key={comment.id} className={`flex flex-col max-w-[85%] ${isMe ? 'self-end items-end' : 'self-start items-start'} group hover:opacity-100`}>
                      <div className={`flex items-center gap-2 mb-1.5 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                        {author?.avatar ? (
                          <img src={author.avatar} alt="avatar" className="w-6 h-6 rounded-full shadow-sm" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center font-bold text-[9px] text-slate-600">
                            {author?.name ? author.name[0] : '?'}
                          </div>
                        )}
                        <span className="font-label font-bold text-xs text-slate-500">{author?.name || 'Unknown'}</span>
                      </div>
                      <div className={`px-4 py-3 rounded-2xl font-body text-sm shadow-sm ${isMe ? 'bg-primary text-white rounded-tr-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'}`}>
                        {comment.content}
                      </div>
                    </div>
                  )
               })}
               {comments.filter(c => c.task_id === selectedTask.id).length === 0 && (
                 <div className="text-center flex flex-col items-center justify-center py-10 opacity-60">
                   <span className="material-symbols-outlined text-4xl text-slate-300 mb-3">forum</span>
                   <p className="text-slate-500 font-medium">No activity yet. Start the conversation!</p>
                 </div>
               )}
            </div>

            <div className="p-4 bg-white border-t border-slate-100 flex items-end gap-3 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
               <textarea 
                 rows="1"
                 placeholder="Reply to task..." 
                 className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-body text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-container resize-none"
                 value={newComment}
                 onChange={e => setNewComment(e.target.value)}
                 onKeyDown={e => {
                   if (e.key === 'Enter' && !e.shiftKey) {
                     e.preventDefault();
                     handleAddComment();
                   }
                 }}
               />
               <button onClick={handleAddComment} disabled={!newComment.trim()} className="w-12 h-12 flex-shrink-0 bg-primary text-white rounded-xl hover:opacity-90 flex items-center justify-center shadow-md shadow-primary/20 transition-all disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed">
                 <span className="material-symbols-outlined text-[20px] ml-1">send</span>
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
