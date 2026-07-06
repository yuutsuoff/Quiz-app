import React, { useState, useEffect } from 'react';
import { useAuthStore, useUIStore } from '../store';
import { localDB } from '../services';
import type { User } from '../types';
import { Users, FileText, Brain, Award, Ban, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const { addToast, navigateTo } = useUIStore();
  const [usersList, setUsersList] = useState<User[]>([]);
  const [systemStats, setSystemStats] = useState({
    totalUsers: 0,
    totalQuizzes: 0,
    totalAttempts: 0,
    premiumUsers: 0
  });

  useEffect(() => {
    if (user?.role !== 'admin' && user?.role !== 'super_admin') {
      addToast({ type: 'error', message: 'Ushbu sahifaga kirish huquqingiz yo\'q!' });
      navigateTo('dashboard');
      return;
    }

    const users = localDB.getUsers();
    setUsersList(users);

    const quizzes = localDB.getQuizzes();
    const attempts = localDB.getAttempts();
    const premium = users.filter((u) => u.role === 'premium_user' || u.role === 'admin' || u.role === 'super_admin').length;

    setSystemStats({
      totalUsers: users.length,
      totalQuizzes: quizzes.length,
      totalAttempts: attempts.length,
      premiumUsers: premium
    });
  }, [user]);

  const handleChangeRole = (userId: string, newRole: string) => {
    const targetUser = usersList.find((u) => u.id === userId);
    if (!targetUser) return;

    if (targetUser.role === 'super_admin') {
      addToast({ type: 'error', message: 'Super admin rolini o\'zgartirish taqiqlanadi!' });
      return;
    }

    const updatedUser: User = {
      ...targetUser,
      role: newRole as any
    };

    localDB.saveUser(updatedUser);
    
    if (user?.id === userId) {
      localStorage.setItem('quizgen_current_user', JSON.stringify(updatedUser));
      useAuthStore.getState().login(updatedUser, 'demo-access-token', 'demo-refresh-token');
    }

    const freshUsers = localDB.getUsers();
    setUsersList(freshUsers);
    addToast({ type: 'success', message: `Foydalanuvchi roli "${newRole}" ga o'zgartirildi` });
  };

  const handleToggleActive = (userId: string) => {
    const targetUser = usersList.find((u) => u.id === userId);
    if (!targetUser) return;

    if (targetUser.role === 'super_admin') {
      addToast({ type: 'error', message: 'Super adminni bloklash taqiqlanadi!' });
      return;
    }

    const updatedUser: User = {
      ...targetUser,
      is_active: !targetUser.is_active
    };

    localDB.saveUser(updatedUser);
    const freshUsers = localDB.getUsers();
    setUsersList(freshUsers);
    addToast({ type: 'success', message: updatedUser.is_active ? 'Foydalanuvchi faollashtirildi' : 'Foydalanuvchi bloklandi' });
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1>Admin Boshqaruv Paneli</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
          Tizim faoliyati, foydalanuvchilar va obunalarni nazorat qilish.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Jami Foydalanuvchilar', value: systemStats.totalUsers, icon: <Users size={16} /> },
          { label: 'Premium A\'zolar', value: systemStats.premiumUsers, icon: <Award size={16} /> },
          { label: 'Yaratilgan Testlar', value: systemStats.totalQuizzes, icon: <Brain size={16} /> },
          { label: 'Urinishlar soni', value: systemStats.totalAttempts, icon: <FileText size={16} /> },
        ].map((s, idx) => (
          <div key={idx} className="stat-card">
            <div className="stat-card-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* User Management Section */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem 1.25rem' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600 }}>Foydalanuvchilar</h3>
          <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>{usersList.length} ta a'zo</span>
        </div>
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Foydalanuvchi</th>
                <th>Rol</th>
                <th>Limitlar (Soni/Chegara)</th>
                <th>Status</th>
                <th>Ro'yxatdan o'tgan</th>
                <th>Harakatlar</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{u.full_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                  </td>
                  <td>
                    <select
                      className="select"
                      value={u.role}
                      onChange={(e) => handleChangeRole(u.id, e.target.value)}
                      style={{ padding: '0.125rem 1.25rem 0.125rem 0.375rem', fontSize: '0.75rem', minWidth: '100px', height: 28 }}
                      disabled={u.role === 'super_admin'}
                    >
                      <option value="free_user">Free User</option>
                      <option value="premium_user">Premium User</option>
                      <option value="admin">Admin</option>
                      {u.role === 'super_admin' && <option value="super_admin">Super Admin</option>}
                    </select>
                  </td>
                  <td>
                    <span style={{ fontWeight: 500 }}>
                      {u.daily_generation_count} / {u.daily_generation_limit}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${u.is_active ? 'badge-success' : 'badge-error'}`} style={{ fontSize: '0.7rem' }}>
                      {u.is_active ? 'Faol' : 'Bloklangan'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {u.created_at ? new Date(u.created_at).toLocaleDateString('uz-UZ') : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button
                        className="btn btn-icon btn-ghost btn-sm"
                        onClick={() => handleToggleActive(u.id)}
                        title={u.is_active ? 'Bloklash' : 'Faollashtirish'}
                        style={{ color: u.is_active ? 'var(--error)' : 'var(--success)' }}
                        disabled={u.role === 'super_admin'}
                      >
                        {u.is_active ? <Ban size={12} /> : <CheckCircle size={12} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
