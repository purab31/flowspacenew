import { create } from 'zustand';
import { supabase } from '../lib/supabase';

// Mock authentication state using Supabase user records

export const useAppStore = create((set, get) => ({
  // Initialization state
  isLoading: true,
  isRealtimeSetup: false,
  currentUser: null,
  readReceipts: {}, // { taskId: latestCommentId } (local fallback)
  presenceState: {}, // Supabase Presence State
  presenceChannel: null,
  
  markThreadRead: (taskId, commentId) => {
    set(state => ({
      readReceipts: { ...state.readReceipts, [taskId]: commentId }
    }));
  },

  login: (email, password) => {
    // Dummy login matching email prefix to ID (sarah@flowspace.com -> id 'sarah')
    if (password === 'password123') {
      const id = email.split('@')[0];
      const user = get().users.find(u => u.id.toLowerCase() === id.toLowerCase());
      if (user) {
        set({ currentUser: user });
        const { presenceChannel } = get();
        if (presenceChannel) {
          presenceChannel.track({
            user_id: user.id,
            typing: false,
            typing_task: null,
            read_receipts: {}
          });
        }
        return true;
      }
    }
    return false;
  },

  logout: () => {
    set({ currentUser: null, readReceipts: {} });
  },

  // Profile Settings
  updateProfile: async (updates) => {
    const current = get().currentUser;
    if (!current) return;
    
    // Optimistic update
    const updatedUser = { ...current, ...updates };
    set({ currentUser: updatedUser });
    set((state) => ({
      users: state.users.map(u => u.id === current.id ? updatedUser : u)
    }));

    // Try persisting
    await supabase.from('users').update(updates).eq('id', current.id);
  },

  // Theme State
  isDarkMode: localStorage.getItem('flowspace_theme') === 'dark',
  toggleTheme: () => {
    const newTheme = !get().isDarkMode;
    localStorage.setItem('flowspace_theme', newTheme ? 'dark' : 'light');
    if (newTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ isDarkMode: newTheme });
  },

  
  // UI State
  isNewEntryOpen: false,
  openNewEntry: () => set({ isNewEntryOpen: true }),
  closeNewEntry: () => set({ isNewEntryOpen: false }),

  isOnboardingOpen: !localStorage.getItem('flowspace_onboarded'),
  openOnboarding: () => set({ isOnboardingOpen: true }),
  closeOnboarding: () => {
    localStorage.setItem('flowspace_onboarded', 'true');
    set({ isOnboardingOpen: false });
  },

  // Data State
  projects: [],
  tasks: [],
  users: [],
  comments: [],
  files: [],

  // --- ASYNC ACTIONS --- //

  // Load everything
  fetchAll: async () => {
    set({ isLoading: true });
    
    // We fetch files separately with error handling so it doesn't crash the app 
    // if the user hasn't run the SQL setup script yet.
    let filesData = [];
    try {
      const { data, error } = await supabase.from('workspace_files').select('*');
      if (!error && data) {
        filesData = data;
      }
    } catch (e) {
      console.warn("Could not fetch files. SQL script might not be run yet.", e);
    }

    const [usersRes, projectsRes, tasksRes, commentsRes] = await Promise.all([
      supabase.from('users').select('*'),
      supabase.from('projects').select('*'),
      supabase.from('tasks').select('*'),
      supabase.from('task_comments').select('*, users(*)')
    ]);

    set({ 
      users: usersRes.data || [], 
      projects: projectsRes.data || [], 
      tasks: tasksRes.data || [],
      comments: commentsRes.data || [],
      files: filesData,
      isLoading: false 
    });
  },

  // Setup Realtime connections
  setupRealtime: () => {
    if (get().isRealtimeSetup) return;

    // Remove existing channel if it exists (fixes Vite HMR crashes)
    const existingChannel = supabase.getChannels().find(c => c.topic === 'realtime:realtime_workspace');
    if (existingChannel) {
      supabase.removeChannel(existingChannel);
    }
    
    const existingPresence = supabase.getChannels().find(c => c.topic === 'realtime:room_presence');
    if (existingPresence) {
      supabase.removeChannel(existingPresence);
    }

    // Primary: WebSockets Listener
    const channel = supabase.channel('realtime_workspace');

    channel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'task_comments' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const newComment = payload.new;
          const currentComments = get().comments;
          if (!currentComments.find(c => c.id === newComment.id)) {
            const userObj = get().users.find(u => u.id === newComment.user_id);
            set((state) => ({ comments: [...state.comments, { ...newComment, users: userObj }] }));
          }
        } else if (payload.eventType === 'DELETE') {
          const deletedId = payload.old.id;
          set((state) => ({ comments: state.comments.filter(c => c.id !== deletedId) }));
        } else if (payload.eventType === 'UPDATE') {
          const updatedComment = payload.new;
          set((state) => ({
            comments: state.comments.map(c => c.id === updatedComment.id ? { ...c, content: updatedComment.content } : c)
          }));
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'workspace_files' }, (payload) => {
        const newFile = payload.new;
        const currentFiles = get().files;
        if (!currentFiles.find(f => f.id === newFile.id)) {
          set((state) => ({ files: [...state.files, newFile] }));
        }
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'workspace_files' }, (payload) => {
        const deletedId = payload.old.id;
        set((state) => ({ files: state.files.filter(f => f.id !== deletedId) }));
      })
      .subscribe();

    // Presence Listener
    const presenceChannel = supabase.channel('room_presence');
    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        set({ presenceState: state });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          const user = get().currentUser;
          if (user) {
            await presenceChannel.track({
              user_id: user.id,
              typing: false,
              typing_task: null,
              read_receipts: {}
            });
          }
        }
      });

    // Fallback: Silent Auto-Polyfill Background Polling (Runs every 7 seconds)
    // Guarantee delivery even if Supabase Realtime Table publication is disabled
    setInterval(async () => {
      const { data: latest } = await supabase.from('task_comments').select('*, users(*)').order('created_at', { ascending: false }).limit(20);
      if (latest) {
        const currentIds = new Set(get().comments.map(c => c.id));
        const missing = latest.filter(c => !currentIds.has(c.id)).reverse();
        if (missing.length > 0) set(state => ({ comments: [...state.comments, ...missing] }));
      }
    }, 7000);
      
    set({ isRealtimeSetup: true, presenceChannel });
  },

  // Presence Actions
  setTyping: async (taskId, isTyping) => {
    const { presenceChannel, currentUser, presenceState } = get();
    if (!presenceChannel || !currentUser) return;
    
    // Get my current state so we don't overwrite read receipts (presence keys are connection UUIDs)
    const myStateArr = Object.values(presenceState).find(arr => arr[0]?.user_id === currentUser.id);
    const myState = myStateArr ? myStateArr[0] : { read_receipts: {} };
    
    await presenceChannel.track({
      ...myState,
      user_id: currentUser.id,
      typing: isTyping,
      typing_task: isTyping ? taskId : null
    });
  },

  updateReadReceipt: async (taskId, commentId) => {
    const { presenceChannel, currentUser, presenceState } = get();
    if (!presenceChannel || !currentUser) return;

    const myStateArr = Object.values(presenceState).find(arr => arr[0]?.user_id === currentUser.id);
    const myState = myStateArr ? myStateArr[0] : { typing: false, typing_task: null, read_receipts: {} };
    
    // Only update if it actually changed
    const currentReadId = myState.read_receipts[taskId || 'global'];
    if (currentReadId === commentId) return;

    const newReceipts = { ...myState.read_receipts, [taskId || 'global']: commentId };

    await presenceChannel.track({
      ...myState,
      user_id: currentUser.id,
      read_receipts: newReceipts
    });
  },

  // Projects
  addProject: async (project) => {
    const { data, error } = await supabase.from('projects').insert([project]).select();
    if (!error && data) {
      set((state) => ({ projects: [...state.projects, data[0]] }));
    }
  },

  // Tasks
  addTask: async (task) => {
    const newTask = {
      ...task,
      created_by: get().currentUser?.id
    };
    const { data, error } = await supabase.from('tasks').insert([newTask]).select();
    if (!error && data) {
      set((state) => ({ tasks: [...state.tasks, data[0]] }));
    }
  },

  updateTaskStatus: async (taskId, newStatus) => {
    // Optimistic update
    set((state) => ({
      tasks: state.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
    }));
    await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId);
  },

  // Comments
  addComment: async (taskId, content) => {
    const newComment = {
      task_id: taskId,
      user_id: get().currentUser?.id,
      content
    };
    const { data, error } = await supabase.from('task_comments').insert([newComment]).select();
    if (!error && data) {
      // Small hack to attach user obj
      const userObj = get().users.find(u => u.id === get().currentUser?.id);
      const inserted = { ...data[0], users: userObj };
      set((state) => ({ comments: [...state.comments, inserted] }));
    }
  },

  deleteComment: async (commentId) => {
    // Optimistic Update
    set((state) => ({ comments: state.comments.filter(c => c.id !== commentId) }));
    await supabase.from('task_comments').delete().eq('id', commentId);
  },

  editComment: async (commentId, newContent) => {
    // Check if it already has (edited), if not append it
    const finalContent = newContent.includes('\n(edited)') ? newContent : newContent + '\n(edited)';
    
    // Optimistic Update
    set((state) => ({
      comments: state.comments.map(c => c.id === commentId ? { ...c, content: finalContent } : c)
    }));
    await supabase.from('task_comments').update({ content: finalContent }).eq('id', commentId);
  },

  // Files
  uploadFile: async (file, taskId) => {
    // 1. Upload to Supabase Storage
    const fileName = `${Date.now()}_${file.name}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('workspace')
      .upload(fileName, file);

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return { error: uploadError };
    }

    // 2. Get Public URL
    const { data: urlData } = supabase.storage
      .from('workspace')
      .getPublicUrl(fileName);

    // 3. Save Metadata to DB
    const newFileEntry = {
      name: file.name,
      size: file.size,
      type: file.type,
      url: urlData.publicUrl,
      task_id: taskId || null,
      uploaded_by: get().currentUser?.id
    };

    const { data: dbData, error: dbError } = await supabase.from('workspace_files').insert([newFileEntry]).select();
    
    if (dbError) {
      console.error("DB insert error:", dbError);
      return { error: dbError };
    }

    if (dbData) {
      set((state) => ({ files: [...state.files, dbData[0]] }));
      return { data: dbData[0] };
    }
  },

  deleteFile: async (fileId) => {
    // We only delete from DB here for simplicity; Storage deletion could be added via Edge Function or Admin
    const { error } = await supabase.from('workspace_files').delete().eq('id', fileId);
    if (!error) {
      set((state) => ({ files: state.files.filter(f => f.id !== fileId) }));
    }
  }
}));

