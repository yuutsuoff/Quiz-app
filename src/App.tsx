import React from 'react';
import { useUIStore, useAuthStore } from './store';
import { useEffect } from 'react';

// Pages
import LandingPage from './pages/Landing';
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import DashboardPage from './pages/Dashboard';
import QuizCreatePage from './pages/QuizCreate';
import QuizPlayPage from './pages/QuizPlay';
import MyQuizzesPage from './pages/MyQuizzes';
import LibraryPage from './pages/Library';
import ProfilePage from './pages/Profile';
import SettingsPage from './pages/Settings';
import SubscriptionPage from './pages/Subscription';
import AdminDashboard from './pages/AdminDashboard';

// Components
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ToastContainer from './components/ToastContainer';
import './index.css';

function AppContent() {
  const { currentPage, theme } = useUIStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Public pages
  if (currentPage === 'landing') return <LandingPage />;
  if (currentPage === 'login') return <LoginPage />;
  if (currentPage === 'register') return <RegisterPage />;

  // Auth required pages
  if (!isAuthenticated) {
    return <LandingPage />;
  }

  const isAdminPage = currentPage.startsWith('admin');
  const sidebarPages = [
    'dashboard', 'quiz-create', 'quiz-edit', 'quiz-play', 'quiz-results',
    'my-quizzes', 'library', 'profile', 'settings', 'subscription',
    'admin-dashboard', 'admin-users'
  ];

  if (sidebarPages.includes(currentPage)) {
    return (
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Header />
          <div className="page-content">
            {currentPage === 'dashboard' && <DashboardPage />}
            {currentPage === 'quiz-create' && <QuizCreatePage />}
            {currentPage === 'quiz-play' && <QuizPlayPage />}
            {currentPage === 'my-quizzes' && <MyQuizzesPage />}
            {currentPage === 'library' && <LibraryPage />}
            {currentPage === 'profile' && <ProfilePage />}
            {currentPage === 'settings' && <SettingsPage />}
            {currentPage === 'subscription' && <SubscriptionPage />}
            {currentPage === 'admin-dashboard' && <AdminDashboard />}
          </div>
        </div>
      </div>
    );
  }

  return <LandingPage />;
}

export default function App() {
  return (
    <>
      <AppContent />
      <ToastContainer />
    </>
  );
}
