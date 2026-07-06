import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthState, Toast, Page } from '../types';

// ─── Auth Store ───────────────────────────────────────────────
interface AuthStore extends AuthState {
  login: (user: User, access_token: string, refresh_token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  incrementGenerationCount: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      access_token: null,
      refresh_token: null,
      isAuthenticated: false,
      login: (user, access_token, refresh_token) =>
        set({ user, access_token, refresh_token, isAuthenticated: true }),
      logout: () =>
        set({ user: null, access_token: null, refresh_token: null, isAuthenticated: false }),
      updateUser: (partial) =>
        set((s) => ({ user: s.user ? { ...s.user, ...partial } : null })),
      incrementGenerationCount: () =>
        set((s) => ({
          user: s.user
            ? { ...s.user, daily_generation_count: s.user.daily_generation_count + 1 }
            : null,
        })),
    }),
    { name: 'auth-store' }
  )
);

// ─── UI Store ─────────────────────────────────────────────────
interface UIStore {
  currentPage: Page;
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  toasts: Toast[];
  navigateTo: (page: Page, params?: Record<string, string>) => void;
  routeParams: Record<string, string>;
  toggleSidebar: () => void;
  toggleTheme: () => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      currentPage: 'landing',
      sidebarOpen: true,
      theme: 'dark',
      toasts: [],
      routeParams: {},
      navigateTo: (page, params = {}) => set({ currentPage: page, routeParams: params }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      toggleTheme: () => {
        const newTheme = get().theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        set({ theme: newTheme });
      },
      addToast: (toast) => {
        const id = Math.random().toString(36).slice(2);
        set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, toast.duration ?? 4000);
      },
      removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    { name: 'ui-store', partialize: (s) => ({ theme: s.theme }) }
  )
);

// ─── Quiz Store ───────────────────────────────────────────────
import type { Quiz, Question } from '../types';

interface QuizStore {
  quizzes: Quiz[];
  currentQuiz: Quiz | null;
  editingQuestions: Question[];
  setQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (id: string, data: Partial<Quiz>) => void;
  deleteQuiz: (id: string) => void;
  setCurrentQuiz: (quiz: Quiz | null) => void;
  setEditingQuestions: (questions: Question[]) => void;
  updateEditingQuestion: (id: string, data: Partial<Question>) => void;
  removeEditingQuestion: (id: string) => void;
  reorderEditingQuestions: (from: number, to: number) => void;
}

export const useQuizStore = create<QuizStore>()((set) => ({
  quizzes: [],
  currentQuiz: null,
  editingQuestions: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (quiz) => set((s) => ({ quizzes: [quiz, ...s.quizzes] })),
  updateQuiz: (id, data) =>
    set((s) => ({
      quizzes: s.quizzes.map((q) => (q.id === id ? { ...q, ...data } : q)),
      currentQuiz: s.currentQuiz?.id === id ? { ...s.currentQuiz, ...data } : s.currentQuiz,
    })),
  deleteQuiz: (id) => set((s) => ({ quizzes: s.quizzes.filter((q) => q.id !== id) })),
  setCurrentQuiz: (quiz) => set({ currentQuiz: quiz }),
  setEditingQuestions: (editingQuestions) => set({ editingQuestions }),
  updateEditingQuestion: (id, data) =>
    set((s) => ({
      editingQuestions: s.editingQuestions.map((q) => (q.id === id ? { ...q, ...data } : q)),
    })),
  removeEditingQuestion: (id) =>
    set((s) => ({ editingQuestions: s.editingQuestions.filter((q) => q.id !== id) })),
  reorderEditingQuestions: (from, to) =>
    set((s) => {
      const arr = [...s.editingQuestions];
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
      return { editingQuestions: arr.map((q, i) => ({ ...q, order_index: i + 1 })) };
    }),
}));
