import React, { useState, useEffect } from 'react';
import { useAuthStore, useUIStore } from '../store';
import { localDB, quizService } from '../services';
import type { QuizAttempt, User } from '../types';
import { User as UserIcon, Mail, Shield, Calendar, Edit2, Check, Award, TrendingUp, Clock, BookOpen, Target, HelpCircle, FileText } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ProfilePage() {
  const { user, login } = useAuthStore();
  const { addToast } = useUIStore();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [prefLang, setPrefLang] = useState(user?.preferred_language || 'uz');
  const [isEditing, setIsEditing] = useState(false);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [stats, setStats] = useState({ totalQuizzes: 0, totalQuestions: 0, avgScore: 0 });

  useEffect(() => {
    if (user) {
      const userAttempts = localDB.getUserAttempts(user.id);
      setAttempts(userAttempts);

      const dashboardStats = quizService.getDashboardStats(user.id);
      setStats({
        totalQuizzes: dashboardStats.total_quizzes,
        totalQuestions: dashboardStats.total_questions,
        avgScore: dashboardStats.average_score,
      });
    }
  }, [user]);

  const handleSaveProfile = () => {
    if (!user) return;
    if (fullName.length < 3) {
      addToast({ type: 'error', message: 'Ism juda qisqa' });
      return;
    }
    const updatedUser: User = {
      ...user,
      full_name: fullName,
      preferred_language: prefLang as 'uz' | 'ru' | 'en',
    };
    localDB.saveUser(updatedUser);
    localStorage.setItem('quizgen_current_user', JSON.stringify(updatedUser));
    login(updatedUser, 'demo-access-token', 'demo-refresh-token');
    setIsEditing(false);
    addToast({ type: 'success', message: 'Profil ma\'lumotlari saqlandi' });
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin': return { label: 'Super Admin', color: 'badge-error' };
      case 'admin': return { label: 'Admin', color: 'badge-warning' };
      case 'premium_user': return { label: 'Premium', color: 'badge-success' };
      default: return { label: 'Bepul obuna', color: 'badge-primary' };
    }
  };

  const badge = getRoleBadge(user?.role || 'free_user');

  const chartData = attempts
    .filter((att) => att.completed_at && att.score !== undefined)
    .slice()
    .reverse()
    .map((att, i) => ({
      index: i + 1,
      ball: att.score || 0,
      sana: new Date(att.completed_at!).toLocaleDateString('uz-UZ', { month: 'short', day: 'numeric' }),
    }));

  return (
    <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem', alignItems: 'start' }}>
      
      {/* ── Left Column: Profile Card ───────────────────── */}
      <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
        {/* Avatar */}
        <div
          style={{
            width: 80,
            height: 80,
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            color: 'var(--text-primary)',
            margin: '0 auto 1.5rem',
            fontWeight: 600,
          }}
        >
          {user?.full_name?.charAt(0).toUpperCase()}
        </div>

        {isEditing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <input
              type="text"
              className="input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="To'liq ism"
              style={{ textAlign: 'center' }}
            />
            <select
              className="select"
              value={prefLang}
              onChange={(e) => setPrefLang(e.target.value as any)}
              style={{ textAlign: 'center' }}
            >
              <option value="uz">O'zbekcha</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setIsEditing(false)}>
                Bekor qilish
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleSaveProfile}>
                <Check size={12} /> Saqlash
              </button>
            </div>
          </div>
        ) : (
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.25rem', color: 'var(--text-primary)' }}>{user?.full_name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginBottom: '0.75rem' }}>{user?.email}</p>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <span className={`badge ${badge.color}`} style={{ fontSize: '0.75rem' }}>
                {badge.label}
              </span>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => setIsEditing(true)} style={{ marginTop: '0.75rem', fontSize: '0.8125rem' }}>
              <Edit2 size={12} /> Profilni tahrirlash
            </button>
          </div>
        )}

        {/* User Info Fields */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.8125rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Mail size={14} style={{ color: 'var(--text-muted)' }} />
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Email manzili</div>
              <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{user?.email}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Shield size={14} style={{ color: 'var(--text-muted)' }} />
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Rol darajasi</div>
              <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{user?.role}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Ro'yxatdan o'tgan sana</div>
              <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                {user?.created_at ? new Date(user.created_at).toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right Column: Statistics & Achievements ─────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Metric Cards Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          {[
            { label: 'Jami Urinishlar', value: attempts.length, icon: <Target size={16} /> },
            { label: "O'rtacha natija", value: `${stats.avgScore}%`, icon: <TrendingUp size={16} /> },
            { label: 'Yaratilgan Testlar', value: stats.totalQuizzes, icon: <FileText size={16} /> },
          ].map((m, idx) => (
            <div key={idx} className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)' }}>
                {m.icon}
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{m.value}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Progress Chart Card */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem' }}>Natijalar O'sish Grafikasi</h3>
          {chartData.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.875rem' }}>Grafikni shakllantirish uchun kamida bitta test topshiring</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="sana" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 11 }} />
                <Area type="monotone" dataKey="ball" name="Natija %" stroke="var(--primary)" fill="none" strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent Attempts History */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.75rem' }}>Oxirgi Topshirilgan Testlar</h3>
          {attempts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
              Urinishlar tarixi mavjud emas
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {attempts.slice(0, 4).map((att) => {
                const quizTitle = localDB.getQuiz(att.quiz_id)?.title || 'O\'chirilgan test';
                return (
                  <div
                    key={att.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.625rem 0.875rem',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-secondary)'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{quizTitle}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>
                        {att.completed_at ? new Date(att.completed_at).toLocaleString('uz-UZ') : '—'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {att.correct_count} / {att.total_questions} to'g'ri
                      </div>
                      <div style={{ fontWeight: 700, color: (att.score || 0) >= 60 ? 'var(--success)' : 'var(--error)' }}>
                        {att.score || 0}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
