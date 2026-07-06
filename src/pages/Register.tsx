import React, { useState } from 'react';
import { useUIStore, useAuthStore } from '../store';
import { authService } from '../services';
import { Eye, EyeOff, Mail, Lock, User, UserPlus } from 'lucide-react';

function getPasswordStrength(pass: string): { level: string; color: string; width: string } {
  if (pass.length === 0) return { level: '', color: '', width: '0%' };
  let score = 0;
  if (pass.length >= 8) score++;
  if (pass.length >= 12) score++;
  if (/[A-Z]/.test(pass)) score++;
  if (/[0-9]/.test(pass)) score++;
  if (/[^A-Za-z0-9]/.test(pass)) score++;
  if (score <= 1) return { level: 'Zaif', color: 'var(--error)', width: '20%' };
  if (score === 2) return { level: "O'rta", color: 'var(--warning)', width: '40%' };
  if (score === 3) return { level: 'Kuchli', color: 'var(--primary)', width: '65%' };
  return { level: "Juda Kuchli", color: 'var(--success)', width: '100%' };
}

export default function RegisterPage() {
  const { navigateTo, addToast } = useUIStore();
  const { login } = useAuthStore();

  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '', terms: false });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const passStrength = getPasswordStrength(form.password);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fullName || form.fullName.length < 3) e.fullName = 'Ism kamida 3 belgidan iborat bo\'lishi kerak';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'To\'g\'ri email kiriting';
    if (!form.password || form.password.length < 8) e.password = 'Parol kamida 8 belgidan iborat bo\'lishi kerak';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Parollar mos kelmaydi';
    if (!form.terms) e.terms = 'Foydalanish shartlariga rozilik bildiring';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const user = authService.register(form.fullName, form.email, form.password);
      login(user, 'demo-access-token', 'demo-refresh-token');
      localStorage.setItem('quizgen_current_user', JSON.stringify(user));
      addToast({ type: 'success', message: `Xush kelibsiz, ${user.full_name}! Hisobingiz yaratildi.` });
      navigateTo('dashboard');
    } catch (err) {
      const msg = (err as Error).message;
      addToast({ type: 'error', message: msg });
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', background: 'var(--bg)' }}>
      {/* Left Panel */}
      <div className="hero-gradient" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3rem', position: 'relative', overflow: 'hidden' }}>
        <div style={{ textAlign: 'center', maxWidth: 400, position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '4rem', marginBottom: '1.5rem', animation: 'float 4s ease-in-out infinite' }}>🎓</div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>
            <span className="gradient-text">Bugun qo'shiling!</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '1rem' }}>
            5,000+ dan ortiq o'qituvchilar, talabalar va HR mutaxassislari bilan
            birgalikda ta'limni yangi darajaga olib boring.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '2rem' }}>
            {[
              { icon: '⚡', val: '15 sek', label: 'Generatsiya' },
              { icon: '📝', val: '50K+', label: 'Testlar' },
              { icon: '🌍', val: '3 til', label: "Qo'llab-quvvat" },
              { icon: '⭐', val: '4.9/5', label: 'Reyting' },
            ].map((s) => (
              <div key={s.label} style={{ background: 'rgba(79,70,229,0.15)', border: '1px solid rgba(79,70,229,0.2)', borderRadius: 12, padding: '1rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{s.icon}</div>
                <div style={{ fontWeight: 800, fontSize: '1.125rem' }}>{s.val}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 3rem', background: 'var(--bg)', overflowY: 'auto' }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ marginBottom: '0.5rem' }}>Yangi Hisob Yarating</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>Bepul ro'yxatdan o'ting va testlarni yaratishni boshlang</p>
          </div>

          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {errors.general && (
              <div style={{ padding: '0.875rem', background: 'rgba(220,38,38,0.1)', border: '1px solid var(--error)', borderRadius: 'var(--radius-md)', color: 'var(--error)', fontSize: '0.875rem' }}>
                {errors.general}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">To'liq ism <span className="required">*</span></label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className={`input ${errors.fullName ? 'error' : ''}`}
                  placeholder="Ism va familiyangiz"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Email <span className="required">*</span></label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  className={`input ${errors.email ? 'error' : ''}`}
                  placeholder="email@misol.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Parol <span className="required">*</span></label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  className={`input ${errors.password ? 'error' : ''}`}
                  placeholder="Kamida 8 belgi"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  style={{ paddingLeft: '2.5rem', paddingRight: '3rem' }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {form.password && (
                <div style={{ marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Parol kuchi:</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: passStrength.color }}>{passStrength.level}</span>
                  </div>
                  <div className="progress-bar" style={{ height: 4 }}>
                    <div className="progress-fill" style={{ width: passStrength.width, background: passStrength.color }} />
                  </div>
                </div>
              )}
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Parolni tasdiqlash <span className="required">*</span></label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  className={`input ${errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Parolni qayta kiriting"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.terms}
                  onChange={(e) => setForm({ ...form, terms: e.target.checked })}
                  style={{ marginTop: '2px', width: 16, height: 16, accentColor: 'var(--primary)' }}
                />
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <a href="#" style={{ color: 'var(--primary)' }}>Foydalanish shartlari</a> va{' '}
                  <a href="#" style={{ color: 'var(--primary)' }}>Maxfiylik siyosati</a>ga roziman
                </span>
              </label>
              {errors.terms && <span className="form-error" style={{ display: 'block', marginTop: '0.25rem' }}>{errors.terms}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: '0.5rem' }}>
              {loading ? <><div className="spinner" /> Ro'yxatdan o'tilmoqda...</> : <><UserPlus size={18} /> Ro'yxatdan O'tish</>}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Allaqachon hisobingiz bormi?{' '}
            <button onClick={() => navigateTo('login')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem', fontFamily: 'Inter, sans-serif' }}>
              Tizimga kiring
            </button>
          </p>

          <button onClick={() => navigateTo('landing')} style={{ display: 'block', marginTop: '0.5rem', textAlign: 'center', width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.875rem', fontFamily: 'Inter, sans-serif' }}>
            ← Bosh sahifaga qaytish
          </button>
        </div>
      </div>
    </div>
  );
}
