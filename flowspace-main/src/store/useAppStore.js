import { create } from 'zustand';

export const useAppStore = create((set) => ({
  // State for the global entry modal (Task/Project creation)
  isNewEntryOpen: false,
  openNewEntry: () => set({ isNewEntryOpen: true }),
  closeNewEntry: () => set({ isNewEntryOpen: false }),

  // Mock data state for syncing across app
  projects: [],
  tasks: [],
  users: [
    { id: 'sarah', name: 'Sarah Jenkins', role: 'Admin', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCPJ1CIvVbhg4q9Uu7pJEPf9WfkHEVsy0A5RJHtWoarmePIa1-Oa6nOoFRLjViUbCJ4fODzfBEPQxSqmPJh8ng_N5Ul0Y2HaPYVh8Yc4Bw0qXh6f2Xk72mcAYaqbXobKh5B8ac-LLI5BxErHuGyyon5U2I7i0CqH_apoU_qB1reQFqTwRGWPMiJgNGwPyIcsIalgKhx1ugBmY9Aabyx-4Dz6VPOx_8pXDjX9b5qmKXho9hg3JQkXRIBEJLa690dvZid5PlAIVQgNMk' },
    { id: 'marcus', name: 'Marcus Chen', role: 'Member', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBRmrpsbMe_DHScrYsMXieBcT3vwN86k-t9AazSzdQECvNDEgFTZaeWmw_0FzxMJEJgoGG3tFAwEKC0cifcGpORFLQr0KPVWDmZTibYsiqP1v3L22EF42BRALrVvcsY9XLNy0Dp04S6wQbADgLLlh-W4iPLLQtNKZCKrvonUuZosy34wekrqBFtMJ0fJL042vJC5NO8QO2dBLNjt81zU5Ilp_h-m-WQmMahDCuhhqmOyBkwbWkBDxUdCxtNMn5RUakfuQI56HXyDOo' },
    { id: 'elena', name: 'Elena Rostova', role: 'Member', avatar: null }
  ],
  files: [],

  // Actions
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, { ...task, id: Date.now().toString() }] })),
  addProject: (project) => set((state) => ({ projects: [...state.projects, { ...project, id: Date.now().toString() }] })),
}));
