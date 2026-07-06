import React from 'react';
import { useUIStore, useAuthStore } from '../store';
import { Menu, Sun, Moon, Bell, Plus, Sparkles } from 'lucide-react';

const pageTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  'quiz-create': 'Yangi Test Yaratish',
  'quiz-edit': 'Testni Tahrirlash',
  'quiz-play': 'Test O\'tish',
  'quiz-results': 'Natijalar',
  'my-quizzes': 'Mening Testlarim',
  library: 'Ommaviy Kutubxona',
  profile: 'Profil',
  settings: 'Sozlamalar',
  subscription: 'Obuna',
  'admin-dashboard': 'Admin Panel',
  'admin-users': 'Foydalanuvchilar',
};

export default function Header() {
  const { currentPage, theme, toggleTheme, navigateTo, sidebarOpen, toggleSidebar } = useUIStore();
  const { user } = useAuthStore();

  return (
    <header className="header">
      {/* Mobile menu toggle */}
      <button className="btn btn-icon btn-ghost" onClick={toggleSidebar}>
        <Menu size={20} />
      </button>

      <h2 className="header-title">{pageTitles[currentPage] || 'QuizGen AI'}</h2>

      <div className="header-actions">
        {/* Quick Create */}
        <button
          className="btn btn-primary btn-sm"
          onClick={() => navigateTo('quiz-create')}
          style={{ gap: '0.375rem' }}
        >
          <Plus size={14} />
          <span className="hide-mobile">Yangi Test</span>
        </button>

        {/* Theme Toggle */}
        <button className="btn btn-icon btn-secondary" onClick={toggleTheme} title="Tema almashtirish">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Daily limit badge */}
        {user && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              padding: '0.375rem 0.75rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            <Sparkles size={12} style={{ color: 'var(--primary)' }} />
            <span style={{ color: user.daily_generation_count >= user.daily_generation_limit ? 'var(--error)' : 'var(--text-secondary)' }}>
              {user.daily_generation_count}/{user.daily_generation_limit}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
