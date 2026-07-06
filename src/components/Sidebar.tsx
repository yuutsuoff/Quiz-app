import React from 'react';
import { useUIStore, useAuthStore } from '../store';
import type { Page } from '../types';
import {
  LayoutDashboard, PlusCircle, FileText, BarChart2,
  BookOpen, User, Settings, CreditCard, HelpCircle,
  ChevronLeft, ChevronRight, Shield, LogOut, Zap, Brain
} from 'lucide-react';

interface NavItem {
  label: string;
  icon: React.ReactNode;
  page: Page;
  adminOnly?: boolean;
}

const mainNav: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard size={16} />, page: 'dashboard' },
  { label: 'Yangi Test', icon: <PlusCircle size={16} />, page: 'quiz-create' },
  { label: 'Mening Testlarim', icon: <FileText size={16} />, page: 'my-quizzes' },
  { label: 'Kutubxona', icon: <BookOpen size={16} />, page: 'library' },
];

const bottomNav: NavItem[] = [
  { label: 'Profil', icon: <User size={16} />, page: 'profile' },
  { label: 'Sozlamalar', icon: <Settings size={16} />, page: 'settings' },
  { label: 'Obuna', icon: <CreditCard size={16} />, page: 'subscription' },
  { label: 'Admin Panel', icon: <Shield size={16} />, page: 'admin-dashboard', adminOnly: true },
];

export default function Sidebar() {
  const { currentPage, sidebarOpen, navigateTo, toggleSidebar } = useUIStore();
  const { user, logout } = useAuthStore();
  const { addToast } = useUIStore();

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const handleLogout = () => {
    logout();
    navigateTo('landing');
    addToast({ type: 'success', message: 'Tizimdan muvaffaqiyatli chiqdingiz' });
  };

  const initials = user?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  return (
    <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Brain size={14} />
        </div>
        {sidebarOpen && <span className="sidebar-logo-text">QuizGen AI</span>}
        <button
          className="btn btn-icon btn-ghost"
          onClick={toggleSidebar}
          style={{ marginLeft: 'auto', padding: '0.25rem' }}
          title={sidebarOpen ? 'Yopish' : 'Ochish'}
        >
          {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      </div>

      {/* Main Nav */}
      <nav className="sidebar-nav">
        {mainNav.map((item) => (
          <button
            key={item.page}
            className={`sidebar-nav-item ${currentPage === item.page ? 'active' : ''}`}
            onClick={() => navigateTo(item.page)}
            title={!sidebarOpen ? item.label : undefined}
          >
            <span className="nav-icon">{item.icon}</span>
            {sidebarOpen && <span>{item.label}</span>}
          </button>
        ))}

        {/* Premium Badge for Free Users */}
        {sidebarOpen && user?.role === 'free_user' && (
          <div
            style={{
              margin: '0.75rem 0.5rem',
              padding: '0.75rem',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              background: 'var(--bg-secondary)',
            }}
            onClick={() => navigateTo('subscription')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.25rem' }}>
              <Zap size={12} style={{ color: 'var(--primary)' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Premium Plan
              </span>
            </div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4 }}>
              Cheksiz test yaratish uchun tarifni oshiring.
            </p>
          </div>
        )}

        <div className="sidebar-divider" />

        {/* Bottom Nav */}
        {bottomNav
          .filter((item) => !item.adminOnly || isAdmin)
          .map((item) => (
            <button
              key={item.page}
              className={`sidebar-nav-item ${currentPage === item.page ? 'active' : ''}`}
              onClick={() => navigateTo(item.page)}
              title={!sidebarOpen ? item.label : undefined}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
      </nav>

      {/* User Footer */}
      <div className="sidebar-footer">
        <div
          className="sidebar-user"
          onClick={() => navigateTo('profile')}
          title={!sidebarOpen ? user?.full_name : undefined}
        >
          <div className="sidebar-avatar">{initials}</div>
          {sidebarOpen && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{ fontWeight: 600, fontSize: '0.8125rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {user?.full_name}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.role === 'premium_user' ? 'Premium' : user?.role === 'admin' ? 'Admin' : 'Free'}
              </div>
            </div>
          )}
          {sidebarOpen && (
            <button
              className="btn btn-icon btn-ghost btn-sm"
              onClick={(e) => { e.stopPropagation(); handleLogout(); }}
              title="Chiqish"
            >
              <LogOut size={12} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
