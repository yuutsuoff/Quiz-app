// ─── User & Auth Types ────────────────────────────────────────
export type UserRole = 'super_admin' | 'admin' | 'moderator' | 'premium_user' | 'free_user';

export interface User {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  avatar_url?: string;
  bio?: string;
  email_verified: boolean;
  is_active: boolean;
  daily_generation_count: number;
  daily_generation_limit: number;
  preferred_language: string;
  theme: 'light' | 'dark';
  created_at: string;
  last_login_at?: string;
}

export interface AuthState {
  user: User | null;
  access_token: string | null;
  refresh_token: string | null;
  isAuthenticated: boolean;
}

// ─── Quiz & Question Types ────────────────────────────────────
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type QuestionType = 'multiple_choice' | 'true_false' | 'open_ended' | 'mixed';
export type QuizStatus = 'draft' | 'published' | 'archived';
export type QuizVisibility = 'public' | 'private';
export type Language = 'uz' | 'ru' | 'en';
export type BloomLevel = 'knowledge' | 'comprehension' | 'application' | 'analysis' | 'synthesis' | 'evaluation';

export interface Answer {
  id: string;
  text: string;
  is_correct: boolean;
  order_index: number;
}

export interface Question {
  id: string;
  quiz_id: string;
  text: string;
  type: QuestionType;
  difficulty?: Difficulty;
  bloom_level?: BloomLevel;
  explanation?: string;
  order_index: number;
  points: number;
  answers: Answer[];
}

export interface Quiz {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  prompt: string;
  difficulty: Difficulty;
  language: Language;
  question_count: number;
  question_type: QuestionType;
  time_limit_minutes?: number;
  is_random_order: boolean;
  show_results: 'immediately' | 'after_completion';
  visibility: QuizVisibility;
  status: QuizStatus;
  share_code?: string;
  total_attempts: number;
  average_score?: number;
  bloom_levels?: string[];
  tags?: string[];
  ai_model_used?: string;
  ai_tokens_used?: number;
  version: number;
  created_at: string;
  updated_at: string;
  owner?: { id: string; full_name: string };
  questions?: Question[];
}

// ─── Quiz Generation Types ────────────────────────────────────
export interface GenerateQuizParams {
  prompt: string;
  question_count: number;
  difficulty: Difficulty;
  question_type: QuestionType;
  language: Language;
  bloom_levels?: BloomLevel[];
  answer_options_count?: number;
}

// ─── Quiz Attempt Types ───────────────────────────────────────
export interface AttemptAnswer {
  question_id: string;
  answer_id?: string;
  open_answer_text?: string;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  user_id?: string;
  score?: number;
  correct_count: number;
  total_questions: number;
  time_spent_seconds?: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  started_at: string;
  completed_at?: string;
  results?: AttemptResult[];
}

export interface AttemptResult {
  question_id: string;
  question_text: string;
  user_answer_id?: string;
  user_answer_text?: string;
  correct_answer_id?: string;
  correct_answer_text: string;
  is_correct: boolean;
  explanation?: string;
}

// ─── Subscription Types ───────────────────────────────────────
export interface SubscriptionPlan {
  id: string;
  name: string;
  display_name: string;
  price_monthly: number;
  price_yearly: number;
  daily_quiz_limit: number;
  max_questions_per_quiz: number;
  can_export: boolean;
  can_brand: boolean;
  has_analytics: boolean;
  has_api_access: boolean;
  has_priority_support: boolean;
  features?: Record<string, unknown>;
}

// ─── API Response Types ───────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
  meta?: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

// ─── Dashboard Types ──────────────────────────────────────────
export interface DashboardStats {
  total_quizzes: number;
  total_questions: number;
  average_score: number;
  today_generations: number;
  daily_limit: number;
  recent_quizzes: Quiz[];
  weekly_activity: { date: string; quizzes: number; attempts: number }[];
}

// ─── UI State Types ───────────────────────────────────────────
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

export type Page =
  | 'landing'
  | 'login'
  | 'register'
  | 'dashboard'
  | 'quiz-create'
  | 'quiz-edit'
  | 'quiz-play'
  | 'quiz-results'
  | 'my-quizzes'
  | 'library'
  | 'profile'
  | 'settings'
  | 'subscription'
  | 'admin-dashboard'
  | 'admin-users'
  | 'not-found';
