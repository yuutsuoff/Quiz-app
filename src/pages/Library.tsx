import React, { useState, useEffect } from 'react';
import { useUIStore, useQuizStore, useAuthStore } from '../store';
import { localDB } from '../services';
import type { Quiz, Difficulty } from '../types';
import { Search, BookOpen, Play, Star, Users, ExternalLink, Globe, Layers, Download } from 'lucide-react';

const CATEGORIES = [
  { id: 'all', name: 'Barchasi' },
  { id: 'tech', name: 'Dasturlash va IT' },
  { id: 'history', name: 'Tarix' },
  { id: 'language', name: 'Chet tillari' },
  { id: 'science', name: 'Tabiiy fanlar' },
];

const MOCK_PUBLIC_QUIZZES: Quiz[] = [
  {
    id: 'pub-1',
    user_id: 'system',
    title: 'JavaScript Asoslari & ES6+ Hujjatlari',
    prompt: 'JavaScript ES6+, closures, promises va async/await bo\'yicha mukammal savollar to\'plami.',
    difficulty: 'medium',
    language: 'uz',
    question_count: 10,
    question_type: 'multiple_choice',
    is_random_order: false,
    show_results: 'immediately',
    visibility: 'public',
    status: 'published',
    total_attempts: 1240,
    average_score: 72.5,
    version: 1,
    created_at: '2026-06-15T12:00:00Z',
    updated_at: '2026-06-15T12:00:00Z',
    questions: [
      {
        id: 'q-js-1',
        quiz_id: 'pub-1',
        text: 'JavaScript-da "closure" nima?',
        type: 'multiple_choice',
        difficulty: 'medium',
        bloom_level: 'comprehension',
        explanation: 'Closure - bu ichki funksiyaning o\'zi e\'lon qilingan tashqi muhit (scope) o\'zgaruvchilariga kirish huquqiga ega bo\'lish mexanizmi.',
        order_index: 1,
        points: 1,
        answers: [
          { id: 'a-1', text: 'Funksiyani boshqa nom bilan chaqirish', is_correct: false, order_index: 1 },
          { id: 'a-2', text: 'Ichki funksiyaning tashqi muhit o\'zgaruvchilarini eslab qolishi', is_correct: true, order_index: 2 },
          { id: 'a-3', text: 'Xotirani avtomatik tozalash tizimi', is_correct: false, order_index: 3 },
          { id: 'a-4', text: 'Obyekt ustida amallar bajaradigan maxsus metod', is_correct: false, order_index: 4 }
        ]
      },
      {
        id: 'q-js-2',
        quiz_id: 'pub-1',
        text: 'Quyidagilardan qaysi biri to\'g\'ri Promise holati hisoblanmaydi?',
        type: 'multiple_choice',
        difficulty: 'easy',
        bloom_level: 'knowledge',
        explanation: 'Promise faqat uch xil holatda bo\'lishi mumkin: pending, fulfilled, rejected. "stopped" degan holat mavjud emas.',
        order_index: 2,
        points: 1,
        answers: [
          { id: 'a-5', text: 'pending', is_correct: false, order_index: 1 },
          { id: 'a-6', text: 'fulfilled', is_correct: false, order_index: 2 },
          { id: 'a-7', text: 'stopped', is_correct: true, order_index: 3 },
          { id: 'a-8', text: 'rejected', is_correct: false, order_index: 4 }
        ]
      }
    ]
  },
  {
    id: 'pub-2',
    user_id: 'system',
    title: 'O\'zbekiston Tarixi: Temuriylar Davri',
    prompt: 'Amir Temur va Temuriylar sulolasi davridagi madaniyat, harbiy yurishlar va siyosiy tuzum.',
    difficulty: 'hard',
    language: 'uz',
    question_count: 8,
    question_type: 'multiple_choice',
    is_random_order: false,
    show_results: 'immediately',
    visibility: 'public',
    status: 'published',
    total_attempts: 843,
    average_score: 65.8,
    version: 1,
    created_at: '2026-06-20T10:00:00Z',
    updated_at: '2026-06-20T10:00:00Z',
    questions: [
      {
        id: 'q-hist-1',
        quiz_id: 'pub-2',
        text: 'Amir Temur nechanchi yilda saltanat taxtiga o\'tirdi?',
        type: 'multiple_choice',
        difficulty: 'medium',
        bloom_level: 'knowledge',
        explanation: 'Amir Temur 1370-yil 9-aprelda bo\'lib o\'tgan qurultoyda Movarounnahrning oliy hukmdori deb e\'lon qilingan.',
        order_index: 1,
        points: 1,
        answers: [
          { id: 'ah-1', text: '1365-yil', is_correct: false, order_index: 1 },
          { id: 'ah-2', text: '1370-yil', is_correct: true, order_index: 2 },
          { id: 'ah-3', text: '1385-yil', is_correct: false, order_index: 3 },
          { id: 'ah-4', text: '1405-yil', is_correct: false, order_index: 4 }
        ]
      }
    ]
  },
  {
    id: 'pub-3',
    user_id: 'system',
    title: 'English Grammar Master: Advanced level',
    prompt: 'Test your understanding of complex tenses, conditionals, inversion, and subjunctive mood.',
    difficulty: 'expert',
    language: 'en',
    question_count: 15,
    question_type: 'multiple_choice',
    is_random_order: false,
    show_results: 'immediately',
    visibility: 'public',
    status: 'published',
    total_attempts: 2190,
    average_score: 54.2,
    version: 1,
    created_at: '2026-06-01T09:00:00Z',
    updated_at: '2026-06-01T09:00:00Z',
    questions: [
      {
        id: 'q-eng-1',
        quiz_id: 'pub-3',
        text: 'Choose the correct sentence: "Had I known about the changes..."',
        type: 'multiple_choice',
        difficulty: 'hard',
        bloom_level: 'application',
        explanation: 'This is a third conditional inversion: Had I known (= If I had known) + would have + past participle.',
        order_index: 1,
        points: 1,
        answers: [
          { id: 'ae-1', text: 'Had I known about the changes, I would act differently.', is_correct: false, order_index: 1 },
          { id: 'ae-2', text: 'Had I known about the changes, I would have acted differently.', is_correct: true, order_index: 2 },
          { id: 'ae-3', text: 'If I knew about the changes, I would have acted differently.', is_correct: false, order_index: 3 }
        ]
      }
    ]
  }
];

export default function LibraryPage() {
  const { navigateTo, addToast } = useUIStore();
  const { setCurrentQuiz } = useQuizStore();
  const { user } = useAuthStore();

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [publicQuizzes, setPublicQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    const localPublic = localDB.getPublicQuizzes();
    const combined = [...MOCK_PUBLIC_QUIZZES];
    localPublic.forEach((l) => {
      if (!combined.some((c) => c.id === l.id)) {
        combined.push(l);
      }
    });
    setPublicQuizzes(combined);
  }, []);

  const handlePlayQuiz = (quiz: Quiz) => {
    setCurrentQuiz(quiz);
    addToast({ type: 'success', message: `"${quiz.title}" yuklandi. Boshlaymiz!` });
    navigateTo('quiz-play');
  };

  const handleCopyQuiz = (quiz: Quiz) => {
    if (!user) return;
    const copied: Quiz = {
      ...quiz,
      id: crypto.randomUUID(),
      user_id: user.id,
      visibility: 'private',
      status: 'draft',
      total_attempts: 0,
      average_score: undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      questions: (quiz.questions || []).map((q) => ({
        ...q,
        id: crypto.randomUUID(),
        answers: (q.answers || []).map((a) => ({
          ...a,
          id: crypto.randomUUID(),
        })),
      })),
    };
    localDB.saveQuiz(copied);
    addToast({ type: 'success', message: 'Test shaxsiy kutubxonangizga ko\'chirildi!' });
    navigateTo('my-quizzes');
  };

  const filtered = publicQuizzes.filter((q) => {
    const matchesSearch = q.title.toLowerCase().includes(search.toLowerCase()) ||
                          q.prompt.toLowerCase().includes(search.toLowerCase());
    
    let matchesCategory = true;
    if (activeCategory === 'tech') {
      matchesCategory = q.title.toLowerCase().includes('javascript') || q.title.toLowerCase().includes('python') || q.title.toLowerCase().includes('dastur');
    } else if (activeCategory === 'history') {
      matchesCategory = q.title.toLowerCase().includes('tarix') || q.title.toLowerCase().includes('temur');
    } else if (activeCategory === 'language') {
      matchesCategory = q.title.toLowerCase().includes('english') || q.title.toLowerCase().includes('til');
    } else if (activeCategory === 'science') {
      matchesCategory = q.title.toLowerCase().includes('tabiiy') || q.title.toLowerCase().includes('fizika') || q.title.toLowerCase().includes('biologiya');
    }

    const matchesDifficulty = difficultyFilter === 'all' || q.difficulty === difficultyFilter;
    const matchesLanguage = languageFilter === 'all' || q.language === languageFilter;

    return matchesSearch && matchesCategory && matchesDifficulty && matchesLanguage;
  });

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1>Ommaviy Kutubxona</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
          O'qituvchilar va hamjamiyat a'zolari tomonidan ulashilgan testlar.
        </p>
      </div>

      {/* Category Slider */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', overflowX: 'auto', paddingBottom: '0.375rem' }}>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            style={{
              padding: '0.375rem 0.875rem',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-full)',
              background: activeCategory === c.id ? 'var(--bg-secondary)' : 'var(--surface)',
              borderColor: activeCategory === c.id ? 'var(--primary)' : 'var(--border)',
              color: activeCategory === c.id ? 'var(--text-primary)' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: '0.8125rem',
              whiteSpace: 'nowrap',
              fontFamily: 'inherit',
              transition: 'var(--transition)',
            }}
          >
            <span>{c.name}</span>
          </button>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="card" style={{ padding: '0.75rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input"
              placeholder="Qidiruv..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2rem', height: 34 }}
            />
          </div>

          <select
            className="select"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            style={{ maxWidth: '160px', height: 34, padding: '0.25rem 0.5rem' }}
          >
            <option value="all">Barcha qiyinchiliklar</option>
            <option value="easy">Oson</option>
            <option value="medium">O'rta</option>
            <option value="hard">Qiyin</option>
            <option value="expert">Ekspert</option>
          </select>

          <select
            className="select"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            style={{ maxWidth: '140px', height: 34, padding: '0.25rem 0.5rem' }}
          >
            <option value="all">Barcha tillar</option>
            <option value="uz">O'zbekcha</option>
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>

      {/* Grid of Library Cards */}
      {filtered.length === 0 ? (
        <div className="card" style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Search size={32} style={{ color: 'var(--border)', marginBottom: '0.5rem' }} />
          <h3>Mos testlar topilmadi</h3>
          <p style={{ fontSize: '0.8125rem' }}>Boshqa kalit so'zlar yoki filtrlarni tanlab ko'ring</p>
        </div>
      ) : (
        <div className="quiz-grid">
          {filtered.map((quiz) => (
            <div key={quiz.id} className="quiz-card" style={{ height: '100%' }}>
              <div>
                {/* Meta details */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Globe size={12} /> {quiz.language === 'uz' ? "O'zbek" : quiz.language === 'ru' ? 'Rus' : 'Ingliz'}
                  </span>
                  <span
                    className={`badge ${
                      quiz.difficulty === 'easy' ? 'badge-success' :
                      quiz.difficulty === 'medium' ? 'badge-primary' :
                      quiz.difficulty === 'hard' ? 'badge-warning' : 'badge-error'
                    }`}
                    style={{ fontSize: '0.7rem' }}
                  >
                    {quiz.difficulty}
                  </span>
                </div>

                <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: '0.375rem', color: 'var(--text-primary)' }}>
                  {quiz.title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', lineHeight: 1.4, marginBottom: '1rem' }}>
                  {quiz.prompt}
                </p>

                {/* Popularity Metrics */}
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 4, padding: '0.25rem 0.5rem', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)' }}>
                    <Users size={12} style={{ color: 'var(--text-muted)' }} />
                    <span>{quiz.total_attempts} ta urinish</span>
                  </div>
                  {quiz.average_score && (
                    <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 4, padding: '0.25rem 0.5rem', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)' }}>
                      <Star size={12} style={{ color: 'var(--warning)' }} />
                      <span>{quiz.average_score}% o'rtacha</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div style={{ display: 'flex', gap: '0.375rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem', marginTop: 'auto' }}>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handlePlayQuiz(quiz)}>
                  <Play size={12} /> Boshlash
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  title="Kutubxonaga nusxalash"
                  onClick={() => handleCopyQuiz(quiz)}
                >
                  <Download size={12} /> Nusxa olish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
