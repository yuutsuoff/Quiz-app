import React, { useState } from 'react';
import { useUIStore, useAuthStore } from '../store';
import { Sun, Moon, Volume2, Bell, Key, Globe, Save } from 'lucide-react';

export default function SettingsPage() {
  const { theme, toggleTheme, addToast } = useUIStore();
  const { user, updateUser } = useAuthStore();

  const [language, setLanguage] = useState(user?.preferred_language || 'uz');
  const [apiKey, setApiKey] = useState(localStorage.getItem('quizgen_api_key') || '');
  const [notifications, setNotifications] = useState({
    quizCompleted: true,
    weeklyReport: false,
    updates: true
  });
  const [sounds, setSounds] = useState(true);

  const handleSave = () => {
    localStorage.setItem('quizgen_api_key', apiKey);
    updateUser({ preferred_language: language as any });
    addToast({ type: 'success', message: 'Sozlamalar saqlandi!' });
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1>Tizim Sozlamalari</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
          Interfeys, bildirishnomalar va AI integratsiyasini shaxsiylashtiring.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Theme Settings */}
        <div className="card">
          <div className="card-header" style={{ padding: '0.875rem 1.25rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
              <span>Mavzu va Interfeys</span>
            </h3>
          </div>
          <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem' }}>
            <div>
              <div style={{ fontWeight: 500, fontSize: '0.875rem', marginBottom: '0.125rem', color: 'var(--text-primary)' }}>
                {theme === 'dark' ? 'Tungi rejim' : 'Kunduzgi rejim'}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                Interfeys ranglarini tungi yoki kunduzgi rejimga o'tkazing.
              </div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={toggleTheme}>
              Rejimni o'zgartirish
            </button>
          </div>
        </div>

        {/* Preferences */}
        <div className="card">
          <div className="card-header" style={{ padding: '0.875rem 1.25rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Globe size={14} />
              <span>Tizim Tili</span>
            </h3>
          </div>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Asosiy til</label>
              <select className="select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="uz">O'zbekcha</option>
                <option value="ru">Русский</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <div className="card-header" style={{ padding: '0.875rem 1.25rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Bell size={14} />
              <span>Bildirishnomalar</span>
            </h3>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.25rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>Natijalar bo'yicha xabar</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mening testlarim topshirilganda emailga xabar yuborish.</div>
              </div>
              <input
                type="checkbox"
                checked={notifications.quizCompleted}
                onChange={(e) => setNotifications({ ...notifications, quizCompleted: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: 'var(--primary)' }}
              />
            </label>

            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>Haftalik hisobot</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Faollik va o'sish dinamikasi bo'yicha hisobotlar.</div>
              </div>
              <input
                type="checkbox"
                checked={notifications.weeklyReport}
                onChange={(e) => setNotifications({ ...notifications, weeklyReport: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: 'var(--primary)' }}
              />
            </label>
          </div>
        </div>

        {/* Security & API Key */}
        <div className="card">
          <div className="card-header" style={{ padding: '0.875rem 1.25rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <Key size={14} />
              <span>AI API Kaliti</span>
            </h3>
          </div>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Gemini API Key</label>
              <input
                type="password"
                className="input"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
              />
              <span className="form-hint">Standart holda tizimning bepul Gemini kaliti ishlatiladi.</span>
            </div>
          </div>
        </div>

        {/* Sound settings */}
        <div className="card">
          <div className="card-body" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Volume2 size={16} style={{ color: 'var(--text-muted)' }} />
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>Tizim tovushlari</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Test javoblarini tekshirishda audio effektlar.</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={sounds}
              onChange={(e) => setSounds(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: 'var(--primary)' }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={14} /> Sozlamalarni saqlash
          </button>
        </div>
      </div>
    </div>
  );
}
