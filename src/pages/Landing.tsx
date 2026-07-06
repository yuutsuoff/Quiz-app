import React, { useState, useEffect } from 'react';
import { useUIStore } from '../store';
import {
  Zap, Globe, Download, BarChart2, ChevronRight,
  CheckCircle, Star, Menu, X, Sun, Moon,
  ArrowRight, Brain, Clock, Users, Award, Edit3, Send, ChevronDown, Sparkles
} from 'lucide-react';

const features = [
  {
    icon: <Brain size={24} style={{ color: 'var(--primary)' }} />,
    title: 'AI yordamida tezkor generatsiya',
    desc: 'Istalgan mavzu bo\'yicha 15 soniyada mukammal test savollarini yarating. Gemini AI texnologiyasi bilan ishlaydi.',
  },
  {
    icon: <Globe size={24} style={{ color: 'var(--primary)' }} />,
    title: 'Ko\'p tillilik',
    desc: 'O\'zbek, Rus va Ingliz tillarida test yarating. Turli tillardagi kontentlarni osonlikcha shakllantiring.',
  },
  {
    icon: <BarChart2 size={24} style={{ color: 'var(--primary)' }} />,
    title: 'Batafsil tahlil va statistika',
    desc: 'Natijalarni chuqur tahlil qiling, o\'quvchilarning zaif va kuchli tomonlarini vizual grafiklar orqali aniqlang.',
  },
  {
    icon: <Download size={24} style={{ color: 'var(--primary)' }} />,
    title: 'Eksport imkoniyati',
    desc: 'Testlarni PDF yoki Excel formatida yuklab oling. Oflayn rejimda va boshqa LMS tizimlarida foydalaning.',
  },
];

const steps = [
  { num: '01', title: 'Mavzuni kiriting', desc: 'Istalgan mavzu yoki darslik bobining matnini kiriting.', icon: <Edit3 size={20} /> },
  { num: '02', title: 'AI generatsiya qiladi', desc: 'Gemini AI algoritmlari bir necha soniyada test tuzadi.', icon: <Zap size={20} /> },
  { num: '03', title: 'Ulashing', desc: 'Savollarni ko\'rib chiqing, tahrirlang va o\'quvchilarga taqdim eting.', icon: <Send size={20} /> },
];

const plans = [
  {
    name: 'Bepul',
    price: '0 UZS',
    period: '/umrbod',
    features: [
      'Kuniga 3 tagacha AI generatsiya',
      'Har bir testda max 10 ta savol',
      'Oddiy hisobotlar va statistika',
      'Reklama bilan foydalanish',
    ],
    cta: 'Bepul Boshlash',
    popular: false,
  },
  {
    name: 'Professional',
    price: '99 000 UZS',
    period: '/oy',
    features: [
      'Cheksiz test yaratish imkoniyati',
      'Har bir testda 50 tagacha savol',
      'PDF va Excel formatlarida yuklash',
      'Bloom\'s Taxonomy parametrlari',
      'Natijalarning to\'liq analitikasi',
      'Prioritet qo\'llab-quvvatlash',
    ],
    cta: 'Professionalga o\'tish',
    popular: true,
  },
  {
    name: 'Korporativ / HR',
    price: '499 000 UZS',
    period: '/oy',
    features: [
      'Jamoaviy ishlash (Multi-user)',
      'API orqali tizimga integratsiya',
      'White-label test sahifalari',
      'Maxsus prompt shablonlari',
      'Shaxsiy menejer xizmati',
    ],
    cta: 'Jamoa uchun olish',
    popular: false,
  },
];

const testimonials = [
  {
    name: 'Dilnoza Rahimova',
    role: "Matematika o'qituvchisi",
    avatar: 'DR',
    text: 'QuizGen AI mening darsga tayyorgarlik vaqtimni keskin qisqartirdi. AI yaratgan savollarning sifati hayratlanarli darajada yuqori.',
    rating: 5,
  },
  {
    name: 'Bobur Toshmatov',
    role: 'Universitet o\'qituvchisi',
    avatar: 'BT',
    text: 'Talabalar uchun oraliq nazorat testlarini tuzish endi aql bovar qilmas darajada oson bo\'ldi. Tavsiya qilaman!',
    rating: 5,
  },
  {
    name: 'Malika Yusupova',
    role: 'HR menejer',
    avatar: 'MY',
    text: 'Nomzodlarning kasbiy bilimlarini sinash uchun testlarni tezkor yaratishda bu platforma bizga juda katta yordam berdi.',
    rating: 5,
  },
];

const faqs = [
  {
    q: 'QuizGen AI qanday ishlaydi?',
    a: 'Platforma Google kompaniyasining Gemini modelidan foydalanadi. Siz shunchaki mavzuni kiritasiz, tizim esa belgilangan qiyinchilik va parametrlar asosida test variantlarini shakllantiradi.',
  },
  {
    q: 'Bepul foydalanish imkoniyati bormi?',
    a: 'Ha, ro\'yxatdan o\'tgandan so\'ng kunlik 3 ta bepul AI test generatsiya limitiga ega bo\'lasiz.',
  },
  {
    q: 'Natijalarni yuklab olish mumkinmi?',
    a: 'Ha, Professional va Korporativ tarif foydalanuvchilari testlarni to\'liq PDF yoki Excel shaklida yuklab olishlari mumkin.',
  },
  {
    q: 'Xavfsizlik qanday ta\'minlangan?',
    a: 'Sizning barcha ma\'lumotlaringiz va yaratilgan testlaringiz maxfiy saqlanadi hamda uchinchi shaxslarga berilmaydi.',
  },
];

export default function LandingPage() {
  const { navigateTo, theme, toggleTheme } = useUIStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* ── Header / Navigation ───────────────────────────── */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          background: 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          height: 'var(--header-height)',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            width: '100%',
            margin: '0 auto',
            padding: '0 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
            onClick={() => navigateTo('landing')}
          >
            <div
              style={{
                width: 24,
                height: 24,
                background: 'var(--primary)',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
              }}
            >
              <Brain size={14} />
            </div>
            <span style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
              QuizGen AI
            </span>
          </div>

          {/* Desktop Navigation Links */}
          <div
            className="hide-mobile"
            style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}
          >
            {['Xususiyatlar', 'Narxlar', 'FAQ'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                style={{
                  color: 'var(--text-secondary)',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'var(--transition)',
                }}
                onMouseEnter={(e) => { (e.target as HTMLElement).style.color = 'var(--text-primary)'; }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'var(--text-secondary)'; }}
              >
                {item}
              </a>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button className="btn btn-icon btn-ghost" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
            <button
              className="btn btn-ghost btn-sm hide-mobile"
              onClick={() => navigateTo('login')}
            >
              Kirish
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => navigateTo('register')}
            >
              Boshlash <ArrowRight size={12} />
            </button>
            <button
              className="btn btn-icon btn-ghost show-mobile"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            top: 56,
            background: 'var(--surface)',
            zIndex: 99,
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            borderBottom: '1px solid var(--border)'
          }}
        >
          {['Xususiyatlar', 'Narxlar', 'FAQ'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              style={{ color: 'var(--text-primary)', fontSize: '1.125rem', fontWeight: 500 }}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item}
            </a>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
            <button className="btn btn-secondary btn-lg btn-full" onClick={() => { navigateTo('login'); setMobileMenuOpen(false); }}>
              Kirish
            </button>
            <button className="btn btn-primary btn-lg btn-full" onClick={() => { navigateTo('register'); setMobileMenuOpen(false); }}>
              Bepul Boshlash
            </button>
          </div>
        </div>
      )}

      {/* ── Hero Section ───────────────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem 6rem', textAlign: 'center', background: 'var(--bg)' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          {/* Accent Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
              padding: '0.25rem 0.75rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.75rem',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              marginBottom: '1.5rem',
            }}
          >
            <Zap size={12} style={{ color: 'var(--primary)' }} />
            <span>Gemini AI integratsiyasi</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.25rem, 5vw, 3.5rem)',
              fontWeight: 700,
              lineHeight: 1.15,
              marginBottom: '1.5rem',
              letterSpacing: '-0.025em',
            }}
          >
            Sun'iy intellekt yordamida professional testlar yarating
          </h1>

          <p
            style={{
              fontSize: 'clamp(1rem, 1.5vw, 1.125rem)',
              color: 'var(--text-secondary)',
              maxWidth: '560px',
              margin: '0 auto 2.5rem',
              lineHeight: 1.6,
            }}
          >
            O'qituvchilar, korxonalar va HR mutaxassislari uchun maxsus ishlab chiqilgan.
            Har qanday mavzuda tezkor, mukammal va ishonchli test bazasini shakllantiring.
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => navigateTo('register')}
              style={{ minWidth: 160 }}
            >
              Bepul Boshlash
            </button>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => navigateTo('login')}
              style={{ minWidth: 160 }}
            >
              Demo Ko'rish <ChevronRight size={14} />
            </button>
          </div>

          {/* Clean Stats row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
              gap: '1.5rem',
              marginTop: '5rem',
              borderTop: '1px solid var(--border)',
              paddingTop: '2.5rem',
            }}
          >
            {[
              { icon: <Users size={16} />, val: '5,000+', label: 'Foydalanuvchilar' },
              { icon: <Brain size={16} />, val: '50,000+', label: 'Testlar Yaratilgan' },
              { icon: <Clock size={16} />, val: '15 soniya', label: 'O\'rtacha vaqt' },
              { icon: <Award size={16} />, val: '99.9%', label: 'Uptime' },
            ].map((s, idx) => (
              <div key={idx} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.375rem',
                    justifyContent: 'center',
                    color: 'var(--text-primary)',
                    marginBottom: '0.25rem',
                  }}
                >
                  <span style={{ color: 'var(--text-muted)' }}>{s.icon}</span>
                  <span style={{ fontSize: '1.25rem', fontWeight: 600 }}>{s.val}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ───────────────────────────────── */}
      <section id="xususiyatlar" style={{ padding: '5rem 1.5rem', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <span className="badge badge-primary" style={{ marginBottom: '0.75rem' }}>Xususiyatlar</span>
            <h2 style={{ marginBottom: '0.5rem' }}>Zamonaviy ta'lim va baholash tizimi</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Keng imkoniyatlar bilan test jarayonini to'liq avtomatlashtiring.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem' }}>
            {features.map((f, idx) => (
              <div
                key={idx}
                className="card card-hover"
                style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'var(--surface)' }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 6,
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {f.icon}
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem' }}>{f.title}</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works Section ───────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--bg)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <span className="badge badge-secondary" style={{ marginBottom: '0.75rem' }}>Jarayon</span>
            <h2 style={{ marginBottom: '0.5rem' }}>Qanday ishlaydi?</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Test yaratish va ulashish 3 bosqichda amalga oshiriladi.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
            {steps.map((step, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  padding: '1.5rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--surface)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 4,
                      background: 'var(--bg-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--primary)',
                      border: '1px solid var(--border)'
                    }}
                  >
                    {step.icon}
                  </div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)' }}>{step.num}</span>
                </div>
                <div>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: '0.375rem' }}>{step.title}</h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing Section ────────────────────────────────── */}
      <section id="narxlar" style={{ padding: '5rem 1.5rem', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <span className="badge badge-success" style={{ marginBottom: '0.75rem' }}>Narxlar</span>
            <h2 style={{ marginBottom: '0.5rem' }}>Oshkora tarif rejalar</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Ehtiyojingizga qarab mos tarif rejasini tanlang.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
            {plans.map((plan, idx) => (
              <div
                key={idx}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '2rem 1.5rem',
                  border: plan.popular ? '1px solid var(--primary)' : '1px solid var(--border)',
                  background: 'var(--surface)',
                  position: 'relative'
                }}
              >
                {plan.popular && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '-12px',
                      left: '1.5rem',
                      background: 'var(--primary)',
                      color: 'white',
                      padding: '0.125rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                    }}
                  >
                    Ommabop
                  </div>
                )}
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>{plan.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '1.5rem' }}>
                    <span style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>{plan.price}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{plan.period}</span>
                  </div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {plan.features.map((feat, fidx) => (
                      <li key={fidx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                        <CheckCircle size={14} style={{ color: 'var(--success)', flexShrink: 0 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  className={`btn btn-full ${plan.popular ? 'btn-primary' : 'btn-secondary'} btn-lg`}
                  onClick={() => navigateTo('register')}
                  style={{ height: 42, fontSize: '0.875rem' }}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--bg)' }}>
        <div style={{ maxWidth: '680px', margin: '0 auto', textAlign: 'center' }}>
          <span className="badge badge-warning" style={{ marginBottom: '0.75rem' }}>Fikrlar</span>
          <h2 style={{ marginBottom: '3rem' }}>Mijozlar e'tirofi</h2>

          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              padding: '2.5rem 2rem',
              textAlign: 'left'
            }}
          >
            <p style={{ fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
              "{testimonials[currentTestimonial].text}"
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'var(--bg-tertiary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  fontSize: '0.8125rem',
                  border: '1px solid var(--border)',
                }}
              >
                {testimonials[currentTestimonial].avatar}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{testimonials[currentTestimonial].name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{testimonials[currentTestimonial].role}</div>
              </div>
              <div style={{ display: 'flex', gap: '2px', marginLeft: 'auto' }}>
                {Array.from({ length: testimonials[currentTestimonial].rating }).map((_, i) => (
                  <Star key={i} size={14} fill="currentColor" style={{ color: 'var(--warning)' }} />
                ))}
              </div>
            </div>
          </div>

          {/* Slide Indicator circles */}
          <div style={{ display: 'flex', gap: '0.375rem', justifyContent: 'center', marginTop: '1.25rem' }}>
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentTestimonial(i)}
                style={{
                  width: i === currentTestimonial ? 16 : 6,
                  height: 6,
                  borderRadius: 'var(--radius-full)',
                  background: i === currentTestimonial ? 'var(--primary)' : 'var(--border)',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ Section ────────────────────────────────────── */}
      <section id="faq" style={{ padding: '5rem 1.5rem', maxWidth: '680px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span className="badge badge-secondary" style={{ marginBottom: '0.75rem' }}>FAQ</span>
          <h2>Savollarga javoblar</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {faqs.map((faq, i) => (
            <div
              key={i}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
              }}
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                style={{
                  width: '100%',
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-primary)',
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  textAlign: 'left',
                  gap: '1rem',
                  fontFamily: 'inherit',
                }}
              >
                {faq.q}
                <span style={{ transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0)', transition: 'var(--transition)', display: 'inline-flex', color: 'var(--text-muted)' }}>
                  <ChevronDown size={14} />
                </span>
              </button>
              {openFaq === i && (
                <div style={{ padding: '0 1.25rem 1rem', color: 'var(--text-secondary)', lineHeight: 1.5, fontSize: '0.8125rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Section ────────────────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--bg)' }}>
        <div
          style={{
            maxWidth: '800px',
            margin: '0 auto',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            padding: '4rem 2rem',
            textAlign: 'center',
            background: 'var(--surface)',
          }}
        >
          <div style={{ display: 'inline-flex', width: 40, height: 40, background: 'rgba(79, 70, 229, 0.08)', borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: '1rem', color: 'var(--primary)' }}>
            <Sparkles size={20} />
          </div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
            Hoziroq test yaratishni boshlang!
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: '440px', margin: '0 auto 2rem', lineHeight: 1.5 }}>
            QuizGen AI professional ta'limiy yordamchingizdir. Kredit karta talab etilmaydi.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={() => navigateTo('register')} style={{ minWidth: 160 }}>
              Ro'yxatdan O'tish
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigateTo('login')} style={{ minWidth: 160 }}>
              Tizimga Kirish
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer
        style={{
          background: 'var(--surface)',
          borderTop: '1px solid var(--border)',
          padding: '4rem 1.5rem 2rem',
          marginTop: 'auto'
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div style={{ width: 20, height: 20, background: 'var(--primary)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                  <Brain size={12} />
                </div>
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>QuizGen AI</span>
              </div>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Sun'iy intellekt asosida tezkor testlar va materiallar tayyorlash tizimi.
              </p>
            </div>
            <div>
              <h4 style={{ marginBottom: '0.75rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Mahsulot</h4>
              {['Xususiyatlar', 'Narxlar', 'API', 'Changelog'].map((item) => (
                <div key={item} style={{ marginBottom: '0.375rem' }}>
                  <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{item}</a>
                </div>
              ))}
            </div>
            <div>
              <h4 style={{ marginBottom: '0.75rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Kompaniya</h4>
              {['Biz haqimizda', 'Blog', 'Ish o\'rinlari', 'Aloqa'].map((item) => (
                <div key={item} style={{ marginBottom: '0.375rem' }}>
                  <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{item}</a>
                </div>
              ))}
            </div>
            <div>
              <h4 style={{ marginBottom: '0.75rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Yordam</h4>
              {['Hujjatlar', 'FAQ', 'Maxfiylik', 'Shartlar'].map((item) => (
                <div key={item} style={{ marginBottom: '0.375rem' }}>
                  <a href="#" style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{item}</a>
                </div>
              ))}
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>© 2026 QuizGen AI. Barcha huquqlar himoyalangan.</p>
            <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
              <a href="#" style={{ color: 'inherit' }}>Twitter</a>
              <a href="#" style={{ color: 'inherit' }}>LinkedIn</a>
              <a href="#" style={{ color: 'inherit' }}>GitHub</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
