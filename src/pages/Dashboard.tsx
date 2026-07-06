import React, { useEffect, useState } from 'react';
import { useUIStore, useAuthStore, useQuizStore } from '../store';
import { quizService, localDB } from '../services';
import type { DashboardStats, Quiz } from '../types';
import {
  FileText, Brain, TrendingUp, Zap, PlusCircle,
  BookOpen, Clock, Eye, Edit, Trash2, Share2, HelpCircle, Sparkles, ChevronRight, Flame, Award
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

function difficultyBadge(d: string) {
  const map: Record<string, string> = { easy: 'badge-success', medium: 'badge-primary', hard: 'badge-warning', expert: 'badge-error' };
  const labels: Record<string, string> = { easy: 'Oson', medium: "O'rta", hard: 'Qiyin', expert: 'Ekspert' };
  return <span className={`badge ${map[d] || 'badge-secondary'}`} style={{ fontSize: '0.7rem' }}>{labels[d] || d}</span>;
}

function statusBadge(s: string) {
  return (
    <span className={`badge ${s === 'published' ? 'badge-success' : s === 'draft' ? 'badge-warning' : 'badge-secondary'}`} style={{ fontSize: '0.7rem' }}>
      {s === 'published' ? 'Nashr' : s === 'draft' ? 'Qoralama' : s}
    </span>
  );
}

const LEADERBOARD = [
  { rank: 1, name: 'Diyorbek O.', score: '95% ball', ring: 'gold', initial: 'DO' },
  { rank: 2, name: 'Dilnoza S.', score: '89% ball', ring: 'silver', initial: 'DS' },
  { rank: 3, name: 'Akmal K.', score: '84% ball', ring: 'bronze', initial: 'AK' },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { navigateTo, addToast } = useUIStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    if (user) {
      const data = quizService.getDashboardStats(user.id);
      setStats(data);
    }
  }, [user]);

  const isPremium = user?.role === 'premium_user' || user?.role === 'admin' || user?.role === 'super_admin';
  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Xayrli tong';
    if (h < 17) return 'Xayrli kun';
    return 'Xayrli kech';
  };

  const handleDeleteQuiz = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    localDB.deleteQuiz(id);
    if (user) setStats(quizService.getDashboardStats(user.id));
    addToast({ type: 'success', message: 'Test o\'chirildi' });
  };

  const today = new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="animate-fade-in">
      {/* ── Greeting & Upgrade Banner ─────────────────────── */}
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.25rem', fontSize: '1.5rem', fontWeight: 600 }}>
            {greeting()}, {user?.full_name?.split(' ')[0]}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{today}</p>
        </div>

        {!isPremium && (
          <div
            onClick={() => navigateTo('subscription')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.625rem',
              padding: '0.5rem 1rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              cursor: 'pointer',
              transition: 'var(--transition)',
            }}
          >
            <Zap size={14} style={{ color: 'var(--primary)' }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-primary)' }}>Premiumga o'ting</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Cheksiz test yaratish</div>
            </div>
            <ChevronRight size={14} style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }} />
          </div>
        )}
      </div>

      {/* ── Bento Grid ────────────────────────────────────── */}
      <div className="bento-grid" style={{ marginBottom: '2rem' }}>
        {/* Cell 1: Jami Testlar */}
        <div className="bento-item">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Jami Testlar</span>
            <FileText size={16} style={{ color: 'var(--text-muted)' }} />
          </div>
          <div style={{ margin: '1rem 0' }}>
            <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats?.total_quizzes || 0}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--success)', marginLeft: '0.5rem', fontWeight: 500 }}>+12%</span>
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Mening saqlangan testlarim soni</span>
        </div>

        {/* Cell 2: O'rtacha Ball */}
        <div className="bento-item">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>O'rtacha Ball</span>
            <TrendingUp size={16} style={{ color: 'var(--text-muted)' }} />
          </div>
          <div style={{ margin: '1rem 0' }}>
            <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats?.average_score || 0}%</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--success)', marginLeft: '0.5rem', fontWeight: 500 }}>+5%</span>
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Urinishlar samaradorligi ko'rsatkichi</span>
        </div>

        {/* Cell 3: Kunlik Streak */}
        <div className="bento-item" style={{ background: 'linear-gradient(to bottom right, var(--surface), rgba(239, 68, 68, 0.03))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Kunlik Streak</span>
            <Flame size={16} style={{ color: '#EF4444' }} />
          </div>
          <div style={{ margin: '1rem 0', display: 'flex', alignItems: 'baseline', gap: '0.375rem' }}>
            <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>4</span>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#EF4444' }}>kun faol 🔥</span>
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Har kuni test yechib olovni saqlang!</span>
        </div>

        {/* Cell 4: Limit Tracker */}
        <div className="bento-item">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>AI Limit</span>
            <Sparkles size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ margin: '0.75rem 0 0.5rem 0' }}>
            <span style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {stats?.today_generations || 0} / {stats?.daily_limit || 3}
            </span>
            <div className="progress-bar" style={{ marginTop: '0.5rem' }}>
              <div
                className="progress-fill"
                style={{
                  width: `${stats ? Math.min((stats.today_generations / stats.daily_limit) * 100, 100) : 0}%`,
                  background: stats && stats.today_generations >= stats.daily_limit ? 'var(--error)' : undefined
                }}
              />
            </div>
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Kunlik bepul generatsiya chegarasi</span>
        </div>

        {/* Cell 5: Leaderboard (Wide) */}
        <div className="bento-item bento-wide" style={{ justifyContent: 'flex-start', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Peshqadamlar (Leaderboard)</span>
            <Award size={16} style={{ color: 'var(--primary)' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%' }}>
            {LEADERBOARD.map((item) => (
              <div key={item.rank} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.375rem 0', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className={`avatar-ring ${item.ring}`}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {item.initial}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>#{item.rank} o'rin</span>
                  </div>
                </div>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{item.score}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Cell 6: Haftalik Faollik (Wide) */}
        <div className="bento-item bento-wide" style={{ justifyContent: 'flex-start' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Haftalik Faollik</span>
            <span className="badge badge-secondary" style={{ fontSize: '0.7rem' }}>7 kun</span>
          </div>
          <div style={{ width: '100%' }}>
            <ResponsiveContainer width="100%" height={120}>
              <AreaChart data={stats?.weekly_activity || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} tickFormatter={(v) => v.slice(5)} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 6, fontSize: 10 }} />
                <Area type="monotone" dataKey="quizzes" name="Testlar" stroke="var(--primary)" fill="rgba(79, 70, 229, 0.05)" strokeWidth={1.5} />
                <Area type="monotone" dataKey="attempts" name="Urinishlar" stroke="#10B981" fill="none" strokeWidth={1.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ── Quick Actions ─────────────────────────────────── */}
      <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>
          Tezkor Harakatlar
        </h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            onClick={() => navigateTo('quiz-create')}
            style={{ flex: 1, minWidth: 160, padding: '1rem', flexDirection: 'column', gap: '0.375rem', height: 'auto', alignItems: 'flex-start' }}
          >
            <Brain size={18} style={{ color: 'var(--primary)' }} />
            <div style={{ fontWeight: 600, fontSize: '0.875rem', marginTop: '0.25rem' }}>Test Yaratish</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI yordamida tezkor savollar</div>
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => navigateTo('library')}
            style={{ flex: 1, minWidth: 160, padding: '1rem', flexDirection: 'column', gap: '0.375rem', height: 'auto', alignItems: 'flex-start' }}
          >
            <BookOpen size={18} style={{ color: 'var(--primary)' }} />
            <div style={{ fontWeight: 600, fontSize: '0.875rem', marginTop: '0.25rem' }}>Kutubxona</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tayyor ommaviy testlar</div>
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => navigateTo('my-quizzes')}
            style={{ flex: 1, minWidth: 160, padding: '1rem', flexDirection: 'column', gap: '0.375rem', height: 'auto', alignItems: 'flex-start' }}
          >
            <FileText size={18} style={{ color: 'var(--primary)' }} />
            <div style={{ fontWeight: 600, fontSize: '0.875rem', marginTop: '0.25rem' }}>Mening Testlarim</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stats?.total_quizzes || 0} ta saqlangan test</div>
          </button>
        </div>
      </div>

      {/* ── Recent Quizzes Table ──────────────────────────── */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem' }}>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600 }}>So'nggi Testlar</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => navigateTo('my-quizzes')} style={{ fontSize: '0.8rem' }}>
            Barchasini ko'rish →
          </button>
        </div>
        <div className="table-wrapper">
          {(stats?.recent_quizzes || []).length === 0 ? (
            <div style={{ padding: '3.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <FileText size={32} style={{ color: 'var(--border)', marginBottom: '0.75rem' }} />
              <p style={{ fontSize: '0.875rem' }}>Hali test yaratilmagan. Birinchi testingizni yarating!</p>
              <button className="btn btn-primary btn-sm" onClick={() => navigateTo('quiz-create')} style={{ marginTop: '1rem' }}>
                <PlusCircle size={14} /> Test yaratish
              </button>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Test nomi</th>
                  <th>Savollar</th>
                  <th>Qiyinchilik</th>
                  <th>Holat</th>
                  <th>Urinishlar</th>
                  <th>Harakatlar</th>
                </tr>
              </thead>
              <tbody>
                {(stats?.recent_quizzes || []).map((quiz: Quiz) => (
                  <tr key={quiz.id} style={{ cursor: 'pointer' }}>
                    <td onClick={() => { navigateTo('quiz-play'); useUIStore.getState().navigateTo('quiz-play', { id: quiz.id }); }}>
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{quiz.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>
                        {new Date(quiz.created_at).toLocaleDateString('uz-UZ')}
                      </div>
                    </td>
                    <td><span style={{ fontWeight: 500 }}>{quiz.question_count}</span></td>
                    <td>{difficultyBadge(quiz.difficulty)}</td>
                    <td>{statusBadge(quiz.status)}</td>
                    <td><span style={{ fontWeight: 500 }}>{quiz.total_attempts}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.25rem' }} onClick={(e) => e.stopPropagation()}>
                        <button className="btn btn-icon btn-ghost btn-sm" onClick={() => { useQuizStore.getState().setCurrentQuiz(quiz); navigateTo('quiz-play'); }} title="O'tish">
                          <Eye size={12} />
                        </button>
                        <button className="btn btn-icon btn-ghost btn-sm" onClick={(e) => handleDeleteQuiz(quiz.id, e)} title="O'chirish" style={{ color: 'var(--error)' }}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
