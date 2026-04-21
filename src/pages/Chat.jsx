import React, { useState, useRef, useEffect } from "react";
import { useAppStore } from "../store/useAppStore";

export default function ChatPage() {
  const { tasks, users, comments, addComment, currentUser } = useAppStore();
  const [newComment, setNewComment] = useState("");
  const feedEndRef = useRef(null);

  // Auto-scroll to bottom of feed on new comments
  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    
    // Mark global chat as read
    const latest = comments[comments.length - 1];
    if (latest) {
      useAppStore.getState().markThreadRead('team_sync', latest.id);
    }
  }, [comments]);

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    // Pass null or undefined for the task context so it hits the generalized chat
    addComment(null, newComment);
    setNewComment("");
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 w-full overflow-hidden relative">
      {/* General Chat Header */}
      <div className="h-20 px-8 border-b border-slate-200 flex items-center justify-between bg-white/90 backdrop-blur-md shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-container text-primary flex items-center justify-center shadow-inner">
            <span className="material-symbols-outlined text-2xl">forum</span>
          </div>
          <div>
            <h3 className="text-xl font-headline font-bold text-slate-900 leading-tight">Team Sync</h3>
            <p className="font-label text-[12px] font-semibold tracking-wide text-slate-400 mt-0.5">
              General Discussion & Task References
            </p>
          </div>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col gap-6 style-scroll">
         {comments.length === 0 && (
           <div className="m-auto text-center flex flex-col items-center justify-center opacity-70">
             <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center mb-4">
               <span className="material-symbols-outlined text-4xl text-slate-400">group</span>
             </div>
             <h3 className="text-lg font-headline font-bold text-slate-700 mb-1">Welcome to Team Sync</h3>
             <p className="text-slate-500 font-body max-w-sm text-sm">
               This is your central hub. Discuss assignments and make plans!
             </p>
           </div>
         )}

         {comments.map(comment => {
            const author = comment.users || users.find(u => u.id === comment.user_id);
            const isMe = author?.id === currentUser?.id;
            const refTask = comment.task_id ? tasks.find(t => t.id === comment.task_id) : null;
            
            return (
              <div key={comment.id} className={`flex flex-col max-w-[80%] md:max-w-[60%] ${isMe ? 'self-end items-end' : 'self-start items-start'} group hover:opacity-100`}>
                <div className={`flex items-center gap-2 mb-1.5 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  {author?.avatar ? (
                    <img src={author.avatar} alt="avatar" className="w-6 h-6 rounded-full shadow-sm ring-1 ring-slate-200 object-cover" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-slate-300 flex items-center justify-center font-bold text-[9px] text-slate-700 ring-1 ring-slate-200">
                      {author?.name ? author.name[0] : '?'}
                    </div>
                  )}
                  <span className="font-label font-bold text-xs text-slate-400">{author?.name || 'Unknown User'}</span>
                </div>
                
                <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  {/* Visual Reference Block for explicitly associated Tasks */}
                  {refTask && (
                    <div className={`relative px-4 py-2 mb-1 text-xs font-semibold rounded-lg shadow-sm border ${isMe ? 'bg-primary-container/40 border-primary-container text-primary-dim text-right' : 'bg-slate-100 border-slate-200 text-slate-500 text-left'}`}>
                      <span className="opacity-70 text-[10px] uppercase tracking-wider block mb-0.5">Task Reference:</span>
                      #{refTask.title}
                    </div>
                  )}
                  
                  {/* Message Bubble */}
                  <div className={`px-5 py-3.5 rounded-2xl font-body text-[15px] shadow-sm leading-relaxed ${isMe ? 'bg-primary text-white rounded-tr-sm shadow-primary/20' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'}`}>
                    {comment.content}
                  </div>
                </div>
              </div>
            )
         })}
         <div ref={feedEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 md:p-6 bg-white border-t border-slate-200 shrink-0 relative flex items-end gap-3 shadow-[0_-15px_40px_-15px_rgba(0,0,0,0.03)] z-10">
         <textarea 
           rows="1"
           placeholder="Message the entire team..."
           className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-5 py-3.5 text-[15px] font-body text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-container resize-none transition-all shadow-inner"
           value={newComment}
           onChange={e => setNewComment(e.target.value)}
           onKeyDown={e => {
             if (e.key === 'Enter' && !e.shiftKey) {
               e.preventDefault();
               handleAddComment();
             }
           }}
         />
         <button onClick={handleAddComment} disabled={!newComment.trim()} className="w-14 h-14 flex-shrink-0 bg-primary text-white rounded-xl hover:bg-green-700 flex items-center justify-center shadow-lg shadow-primary/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 disabled:shadow-none disabled:cursor-not-allowed">
           <span className="material-symbols-outlined text-2xl ml-1">send</span>
         </button>
      </div>
    </div>
  );
}
