import { create } from 'zustand';
import { supabase } from '../lib/supabase';

// Mock authentication state using Supabase user records

export const useAppStore = create((set, get) => ({
  // Initialization state
  isLoading: true,
  isRealtimeSetup: false,
  currentUser: null,
  readReceipts: {}, // { taskId: latestCommentId }
  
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
        return true;
      }
    }
    return false;
  },

  logout: () => {
    set({ currentUser: null, readReceipts: {} });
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

  // --- ASYNC ACTIONS --- //

  // Load everything
  fetchAll: async () => {
    set({ isLoading: true });
    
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
      isLoading: false 
    });
  },

  // Setup Realtime connections
  setupRealtime: () => {
    if (get().isRealtimeSetup) return;

    // Primary: WebSockets Listener
    supabase
      .channel('task_comments_channel')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'task_comments' }, (payload) => {
        const newComment = payload.new;
        const currentComments = get().comments;
        if (!currentComments.find(c => c.id === newComment.id)) {
          const userObj = get().users.find(u => u.id === newComment.user_id);
          set((state) => ({ comments: [...state.comments, { ...newComment, users: userObj }] }));
        }
      })
      .subscribe();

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
      
    set({ isRealtimeSetup: true });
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
  }
}));

