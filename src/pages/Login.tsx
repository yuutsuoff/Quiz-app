import React, { useState } from 'react';
import { useUIStore, useAuthStore } from '../store';
import { authService } from '../services';
import { Eye, EyeOff, Mail, Lock, LogIn } from 'lucide-react';

export default function LoginPage() {
  const { navigateTo, addToast } = useUIStore();
  const { login } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email) e.email = 'Email majburiy';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Email formati noto\'g\'ri';
    if (!password) e.password = 'Parol majburiy';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      // Demo account auto-create
      const user = authService.login(email, password);
      login(user, 'demo-access-token', 'demo-refresh-token');
      // Save to local storage
      localStorage.setItem('quizgen_current_user', JSON.stringify(user));
      addToast({ type: 'success', message: `Xush kelibsiz, ${user.full_name}!` });
      navigateTo('dashboard');
    } catch (err) {
      const msg = (err as Error).message;
      addToast({ type: 'error', message: msg });
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    // Auto create a demo user
    try {
      try { authService.register('Demo Foydalanuvchi', 'demo@quizgen.uz', 'Demo123!'); } catch {}
      const user = authService.login('demo@quizgen.uz', 'Demo123!');
      login(user, 'demo-access-token', 'demo-refresh-token');
      localStorage.setItem('quizgen_current_user', JSON.stringify(user));
      addToast({ type: 'success', message: 'Demo rejimida kirildi!' });
      navigateTo('dashboard');
    } catch {
      addToast({ type: 'error', message: 'Demo kirishda xato' });
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        background: 'var(--bg)',
      }}
    >
      {/* Left Panel */}
      <div
        className="hero-gradient"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ textAlign: 'center', maxWidth: 400, position: 'relative', zIndex: 1 }}>
          <div
            style={{
              width: 80,
              height: 80,
              background: 'linear-gradient(135deg, #4F46E5, #6366F1)',
              borderRadius: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              margin: '0 auto 2rem',
              boxShadow: '0 10px 40px rgba(79,70,229,0.4)',
              animation: 'float 4s ease-in-out infinite',
            }}
          >
            🧠
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '1rem' }}>
            <span className="gradient-text">QuizGen AI</span>
          </h1>
          <p style={{ fontSize: '1.0625rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
            Sun'iy intellekt bilan professional testlar yarating. O'qituvchilar, talabalar va HR
            mutaxassislar uchun mo'ljallangan platforma.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2.5rem', textAlign: 'left' }}>
            {['✅ 15 soniyada test generatsiya', '✅ Ko\'p tillilik qo\'llab-quvvatlash', '✅ PDF va Excel eksport', '✅ Batafsil natijalar tahlili'].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem',
          background: 'var(--bg)',
        }}
      >
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ marginBottom: '0.5rem' }}>Tizimga Kirish</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
              Hisobingizga kiring va testlarni yaratishni davom ettiring
            </p>
          </div>

          {/* Demo Button */}
          <button
            type="button"
            className="btn btn-secondary btn-full"
            onClick={handleDemoLogin}
            style={{ marginBottom: '1.5rem', fontSize: '0.9375rem' }}
          >
            ⚡ Demo rejimida kirish
          </button>

          <div className="divider" style={{ marginBottom: '1.5rem' }}>yoki email bilan</div>

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {errors.general && (
              <div
                style={{
                  padding: '0.875rem 1rem',
                  background: 'var(--error-light)',
                  border: '1px solid var(--error)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--error)',
                  fontSize: '0.875rem',
                }}
              >
                {errors.general}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">
                Email <span className="required">*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  className={`input ${errors.email ? 'error' : ''}`}
                  placeholder="Email manzilingiz"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                Parol <span className="required">*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  className={`input ${errors.password ? 'error' : ''}`}
                  placeholder="Parolingiz"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '2.5rem', paddingRight: '3rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <a href="#" style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>
                Parolni unutdingizmi?
              </a>
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? (
                <><div className="spinner" /> Kirilmoqda...</>
              ) : (
                <><LogIn size={18} /> Kirish</>
              )}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Hisobingiz yo'qmi?{' '}
            <button
              onClick={() => navigateTo('register')}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', fontFamily: 'Inter, sans-serif' }}
            >
              Ro'yxatdan o'ting
            </button>
          </p>

          <button
            onClick={() => navigateTo('landing')}
            style={{ display: 'block', marginTop: '1rem', textAlign: 'center', width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.875rem', fontFamily: 'Inter, sans-serif' }}
          >
            ← Bosh sahifaga qaytish
          </button>
        </div>
      </div>
    </div>
  );
}
