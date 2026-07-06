import React from 'react';
import { useAuthStore, useUIStore } from '../store';
import { localDB } from '../services';
import type { User } from '../types';
import { Check, Sparkles, ShieldCheck } from 'lucide-react';

const PLANS = [
  {
    id: 'free',
    name: 'Bepul Obuna',
    price: '0 UZS',
    period: 'umrbod',
    desc: 'Yangi boshlovchilar va oddiy foydalanuvchilar uchun.',
    features: [
      'Kunlik 3 tagacha AI generatsiya',
      'Max 10 ta savoldan iborat testlar',
      'Oddiy hisobotlar va statistika',
      'Reklama bilan foydalanish',
    ],
    isPopular: false,
    btnText: 'Hozirgi tarif',
    actionRole: 'free_user'
  },
  {
    id: 'premium',
    name: 'Premium Plan',
    price: '99 000 UZS',
    period: 'oyiga',
    desc: 'O\'qituvchilar, repetitorlar va professional ta\'lim beruvchilar uchun.',
    features: [
      'Cheksiz AI test generatsiyasi',
      'Har bir testda 50 tagacha savol',
      'Eksport: PDF va Excel formatlarida',
      'Bloom\'s Taxonomy parametrlari',
      'Natijalarning to\'liq analitikasi',
      'Reklamasiz interfeys',
      '24/7 yordam xizmati'
    ],
    isPopular: true,
    btnText: 'Premiumga o\'tish',
    actionRole: 'premium_user'
  },
  {
    id: 'enterprise',
    name: 'Korporativ / HR',
    price: '499 000 UZS',
    period: 'oyiga',
    desc: 'Katta ta\'lim markazlari va HR kompaniyalar uchun maxsus yechim.',
    features: [
      'Barcha Premium imkoniyatlari',
      'Jamoaviy ishlash (Multi-user)',
      'API orqali tizimga integratsiya',
      'Brendlashtirilgan test sahifalari',
      'Xavfsizlik va ma\'lumotlar himoyasi',
      'Shaxsiy menejer biriktirilishi'
    ],
    isPopular: false,
    btnText: 'Jamoa uchun olish',
    actionRole: 'admin'
  }
];

export default function SubscriptionPage() {
  const { user, login } = useAuthStore();
  const { addToast, navigateTo } = useUIStore();

  const handleUpgrade = (role: string) => {
    if (!user) {
      addToast({ type: 'error', message: 'Iltimos, avval tizimga kiring' });
      navigateTo('login');
      return;
    }

    if (user.role === role) {
      addToast({ type: 'info', message: 'Siz allaqachon ushbu tarifdasiz' });
      return;
    }

    const updatedUser: User = {
      ...user,
      role: role as any,
      daily_generation_limit: role === 'free_user' ? 3 : 99999
    };

    localDB.saveUser(updatedUser);
    localStorage.setItem('quizgen_current_user', JSON.stringify(updatedUser));
    login(updatedUser, 'demo-access-token', 'demo-refresh-token');

    addToast({
      type: 'success',
      message: `Tarifingiz muvaffaqiyatli o'zgartirildi: ${role === 'premium_user' ? 'Premium' : 'Korporativ'}`
    });
  };

  return (
    <div className="animate-fade-in">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ marginBottom: '0.5rem', fontSize: '1.75rem', fontWeight: 600 }}>
          Obuna Tariflari
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '440px', margin: '0 auto' }}>
          O'zingizga mos tarifni tanlang va sun'iy intellekt imkoniyatlaridan to'liq foydalaning.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', alignItems: 'stretch', maxWidth: '960px', margin: '0 auto' }}>
        {PLANS.map((plan) => {
          const isCurrent = user?.role === plan.actionRole;
          
          return (
            <div
              key={plan.id}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '2rem 1.5rem',
                position: 'relative',
                border: plan.isPopular ? '1px solid var(--primary)' : '1px solid var(--border)',
                background: 'var(--surface)',
              }}
            >
              {plan.isPopular && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-12px',
                    left: '1.5rem',
                    backgroundColor: 'var(--primary)',
                    color: 'white',
                    padding: '0.125rem 0.5rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                >
                  <Sparkles size={10} /> Ommabop
                </div>
              )}

              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>{plan.name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', minHeight: '36px', marginBottom: '1.5rem', lineHeight: 1.4 }}>{plan.desc}</p>
                
                <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{plan.price}</span>
                  <span style={{ color: 'var(--text-muted)', marginLeft: '0.25rem', fontSize: '0.75rem' }}>/ {plan.period}</span>
                </div>

                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '2rem', padding: 0 }}>
                  {plan.features.map((feature, idx) => (
                    <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
                      <Check size={14} style={{ color: 'var(--success)', flexShrink: 0 }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                className={`btn ${plan.isPopular ? 'btn-primary' : 'btn-secondary'} btn-full`}
                onClick={() => handleUpgrade(plan.actionRole)}
                disabled={isCurrent}
                style={{
                  height: '38px',
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  backgroundColor: isCurrent ? 'var(--bg-secondary)' : undefined,
                  color: isCurrent ? 'var(--text-muted)' : undefined,
                  cursor: isCurrent ? 'not-allowed' : 'pointer'
                }}
              >
                {isCurrent ? 'Faol obuna' : plan.btnText}
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginTop: '4rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
        <ShieldCheck size={16} style={{ color: 'var(--success)' }} />
        <span>14 kunlik to'lovni 100% qaytarish kafolati. Istalgan vaqtda obunani bekor qilishingiz mumkin.</span>
      </div>
    </div>
  );
}
