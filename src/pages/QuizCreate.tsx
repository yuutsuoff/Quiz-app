import React, { useState } from 'react';
import { useUIStore, useAuthStore, useQuizStore } from '../store';
import { generateQuizWithAI, localDB, generateMockQuiz } from '../services';
import type { Difficulty, QuestionType, Language, BloomLevel, Quiz } from '../types';
import {
  Brain, ChevronRight, ChevronLeft, Wand2, RefreshCw, Trash2, CheckCircle,
  AlertCircle, Plus, Save, List, CheckSquare, FileText, Layers, Eye, Shield, Lock, Globe, File, Sparkles
} from 'lucide-react';

type Step = 1 | 2 | 3 | 4;

const DIFFICULTY_OPTIONS: { value: Difficulty; label: string; desc: string }[] = [
  { value: 'easy', label: 'Oson', desc: 'Asosiy tushunchalar, oddiy savollar' },
  { value: 'medium', label: "O'rta", desc: "O'rtacha murakkablik, tahlil kerak" },
  { value: 'hard', label: 'Qiyin', desc: 'Chuqur tahlil va bilim talab etadi' },
  { value: 'expert', label: 'Ekspert', desc: 'Eng yuqori daraja, mutaxassis uchun' },
];

const QUESTION_TYPES: { value: QuestionType; label: string; icon: React.ReactNode }[] = [
  { value: 'multiple_choice', label: "Ko'p tanlovli", icon: <List size={16} /> },
  { value: 'true_false', label: "To'g'ri/Noto'g'ri", icon: <CheckSquare size={16} /> },
  { value: 'open_ended', label: 'Ochiq javobli', icon: <FileText size={16} /> },
  { value: 'mixed', label: 'Aralash', icon: <Layers size={16} /> },
];

const BLOOM_LEVELS: { value: BloomLevel; label: string }[] = [
  { value: 'knowledge', label: 'Bilish' },
  { value: 'comprehension', label: 'Tushunish' },
  { value: 'application', label: "Qo'llash" },
  { value: 'analysis', label: 'Tahlil' },
  { value: 'synthesis', label: 'Sintez' },
  { value: 'evaluation', label: 'Baholash' },
];

export default function QuizCreatePage() {
  const { addToast, navigateTo } = useUIStore();
  const { user, incrementGenerationCount } = useAuthStore();
  const { setCurrentQuiz, setEditingQuestions } = useQuizStore();

  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [generatedQuiz, setGeneratedQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState('');

  // Step 1 form
  const [prompt, setPrompt] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [questionType, setQuestionType] = useState<QuestionType>('multiple_choice');
  const [language, setLanguage] = useState<Language>('uz');
  const [bloomLevels, setBloomLevels] = useState<BloomLevel[]>([]);
  const [answerCount, setAnswerCount] = useState(4);

  // Step 4 settings
  const [quizTitle, setQuizTitle] = useState('');
  const [timeLimit, setTimeLimit] = useState(false);
  const [timeLimitMin, setTimeLimitMin] = useState(30);
  const [visibility, setVisibility] = useState<'public' | 'private'>('private');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');

  const isPremium = user?.role === 'premium_user' || user?.role === 'admin' || user?.role === 'super_admin';
  const maxQuestions = isPremium ? 50 : 10;
  const dailyLimitReached = (user?.daily_generation_count || 0) >= (user?.daily_generation_limit || 3);

  const handleGenerateMock = () => {
    setError('');
    setLoading(true);
    setStep(2);
    
    setTimeout(() => {
      try {
        const quiz = generateMockQuiz({
          prompt,
          question_count: Math.min(questionCount, maxQuestions),
          difficulty,
          question_type: questionType,
          language,
          bloom_levels: bloomLevels.length > 0 ? bloomLevels : undefined,
          answer_options_count: answerCount,
        });

        setGeneratedQuiz(quiz);
        setQuizTitle(quiz.title);
        setEditingQuestions(quiz.questions || []);

        setStep(3);
        addToast({ type: 'success', message: `${quiz.questions?.length} ta savol muvaffaqiyatli yaratildi (Oflayn namuna)!` });
      } catch (err) {
        setError((err as Error).message || 'Generatsiya xatosi');
        setStep(1);
      } finally {
        setLoading(false);
      }
    }, 1000);
  };

  const handleGenerate = async () => {
    if (!prompt || prompt.length < 10) {
      setError("Mavzu kamida 10 belgidan iborat bo'lishi kerak");
      return;
    }
    if (dailyLimitReached && !isPremium) {
      addToast({ type: 'error', message: 'Kunlik limit tugadi. Premium obunaga o\'ting!' });
      return;
    }

    setError('');
    setLoading(true);
    setStep(2);

    try {
      const quiz = await generateQuizWithAI({
        prompt,
        question_count: Math.min(questionCount, maxQuestions),
        difficulty,
        question_type: questionType,
        language,
        bloom_levels: bloomLevels.length > 0 ? bloomLevels : undefined,
        answer_options_count: answerCount,
      });

      setGeneratedQuiz(quiz);
      setQuizTitle(quiz.title);
      setEditingQuestions(quiz.questions || []);
      incrementGenerationCount();

      // Update user in localStorage
      const stored = JSON.parse(localStorage.getItem('quizgen_current_user') || 'null');
      if (stored) {
        stored.daily_generation_count = (stored.daily_generation_count || 0) + 1;
        localStorage.setItem('quizgen_current_user', JSON.stringify(stored));
      }

      setStep(3);
      addToast({ type: 'success', message: `${quiz.questions?.length} ta savol muvaffaqiyatli yaratildi!` });
    } catch (err) {
      setError((err as Error).message || 'Generatsiya xatosi');
      setStep(1);
      addToast({ type: 'error', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveQuiz = () => {
    if (!generatedQuiz) return;
    const { editingQuestions } = useQuizStore.getState();
    const finalQuiz: Quiz = {
      ...generatedQuiz,
      title: quizTitle || generatedQuiz.title,
      time_limit_minutes: timeLimit ? timeLimitMin : undefined,
      visibility,
      status,
      questions: editingQuestions,
      question_count: editingQuestions.length,
      user_id: user?.id || 'local',
      updated_at: new Date().toISOString(),
    };
    localDB.saveQuiz(finalQuiz);
    setCurrentQuiz(finalQuiz);
    addToast({ type: 'success', message: `"${finalQuiz.title}" saqlandi!` });
    navigateTo('my-quizzes');
  };

  const toggleBloom = (level: BloomLevel) => {
    setBloomLevels((prev) => prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]);
  };

  const steps = ['Parametrlar', 'Generatsiya', 'Tahrirlash', 'Saqlash'];

  return (
    <div className="animate-fade-in" style={{ maxWidth: '780px' }}>
      {/* Stepper */}
      <div className="stepper">
        {steps.map((label, i) => {
          const n = (i + 1) as Step;
          const isActive = step === n;
          const isCompleted = step > n;
          return (
            <React.Fragment key={n}>
              <div className={`step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                <div className="step-circle">
                  {isCompleted ? <CheckCircle size={14} /> : n}
                </div>
                <div className="step-label">{label}</div>
              </div>
              {i < steps.length - 1 && (
                <div className={`step-connector ${isCompleted ? 'completed' : ''}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* ── Step 1: Parameters ─────────────────────────────── */}
      {step === 1 && (
        <div className="animate-slide-up">
          <div className="card">
            <div className="card-header" style={{ padding: '1rem 1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Brain size={16} style={{ color: 'var(--primary)' }} />
                <h2 style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0 }}>Test Parametrlari</h2>
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Daily limit warning */}
              {dailyLimitReached && !isPremium && (
                <div style={{ padding: '0.75rem', border: '1px solid var(--border)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <AlertCircle size={16} style={{ color: 'var(--error)', flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.8125rem' }}>Kunlik limit tugadi</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>
                      Cheksiz generatsiya uchun{' '}
                      <button onClick={() => navigateTo('subscription')} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, fontSize: '0.75rem' }}>
                        Premiumga o'ting
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Prompt */}
              <div className="form-group">
                <label className="form-label">Mavzu yoki matn</label>
                <textarea
                  className={`textarea ${error ? 'error' : ''}`}
                  placeholder="Misol: O'zbekiston tarixi: Temuriylar davri. Ushbu mavzu bo'yicha..."
                  value={prompt}
                  onChange={(e) => { setPrompt(e.target.value); setError(''); }}
                  style={{ minHeight: 100, fontSize: '0.875rem' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                  <span className="form-hint" style={{ fontSize: '0.75rem' }}>{prompt.length}/2000</span>
                </div>
              </div>

              {error && (
                <div style={{ padding: '0.75rem', border: '1px solid var(--border)', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--error)', lineHeight: 1.4, display: 'flex', gap: '0.375rem', alignItems: 'flex-start' }}>
                    <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 2, color: 'var(--error)' }} />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={handleGenerateMock}
                    style={{ alignSelf: 'flex-start', height: 28, fontSize: '0.75rem' }}
                  >
                    Namuna test yaratish (Oflayn)
                  </button>
                </div>
              )}

              {/* Row: Questions count + Language */}
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Savollar soni</label>
                  <select className="select" value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))}>
                    {[5, 10, 15, 20, 25, 30, 40, 50].filter((n) => n <= maxQuestions).map((n) => (
                      <option key={n} value={n}>{n} ta savol</option>
                    ))}
                  </select>
                  {!isPremium && <span className="form-hint">Bepul tarif: max {maxQuestions} ta</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Til</label>
                  <select className="select" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
                    <option value="uz">O'zbek</option>
                    <option value="ru">Русский</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>

              {/* Difficulty */}
              <div className="form-group">
                <label className="form-label">Qiyinchilik darajasi</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.5rem' }}>
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDifficulty(opt.value)}
                      style={{
                        padding: '0.75rem',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        background: difficulty === opt.value ? 'var(--bg-secondary)' : 'var(--surface)',
                        borderColor: difficulty === opt.value ? 'var(--primary)' : 'var(--border)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'var(--transition)',
                      }}
                    >
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.8125rem' }}>{opt.label}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.125rem', lineHeight: 1.3 }}>{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Type */}
              <div className="form-group">
                <label className="form-label">Savol turi</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                  {QUESTION_TYPES.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setQuestionType(opt.value)}
                      style={{
                        padding: '0.625rem 0.875rem',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        background: questionType === opt.value ? 'var(--bg-secondary)' : 'var(--surface)',
                        borderColor: questionType === opt.value ? 'var(--primary)' : 'var(--border)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'var(--transition)',
                        color: 'var(--text-primary)',
                        fontWeight: questionType === opt.value ? 500 : 400,
                      }}
                    >
                      <span style={{ color: questionType === opt.value ? 'var(--primary)' : 'var(--text-muted)' }}>{opt.icon}</span>
                      <span style={{ fontSize: '0.8125rem' }}>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Answer count */}
              {questionType === 'multiple_choice' && (
                <div className="form-group">
                  <label className="form-label">Javob variantlari soni</label>
                  <div style={{ display: 'flex', gap: '0.375rem' }}>
                    {[3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setAnswerCount(n)}
                        style={{
                          width: 36,
                          height: 32,
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-md)',
                          background: answerCount === n ? 'var(--bg-secondary)' : 'var(--surface)',
                          borderColor: answerCount === n ? 'var(--primary)' : 'var(--border)',
                          cursor: 'pointer',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                          fontSize: '0.8125rem',
                          transition: 'var(--transition)',
                        }}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bloom's Taxonomy */}
              <div className="form-group">
                <label className="form-label">Bloom taksonomiyasi <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(ixtiyoriy)</span></label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem' }}>
                  {BLOOM_LEVELS.map((b) => (
                    <button
                      key={b.value}
                      type="button"
                      onClick={() => toggleBloom(b.value)}
                      className={`badge ${bloomLevels.includes(b.value) ? 'badge-primary' : 'badge-secondary'}`}
                      style={{ cursor: 'pointer', padding: '0.25rem 0.625rem', fontSize: '0.75rem', background: 'none' }}
                    >
                      {bloomLevels.includes(b.value) && '✓ '}{b.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="card-footer" style={{ justifyContent: 'flex-end', display: 'flex', padding: '0.875rem 1.25rem' }}>
              <button
                className="btn btn-primary"
                onClick={handleGenerate}
                disabled={!prompt || prompt.length < 10 || loading}
              >
                <Wand2 size={14} /> Test generatsiya qilish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Step 2: Generating ─────────────────────────────── */}
      {step === 2 && (
        <div className="animate-slide-up" style={{ textAlign: 'center', padding: '5rem 2rem' }}>
          <div style={{ display: 'inline-flex', width: 44, height: 44, background: 'rgba(79, 70, 229, 0.08)', borderRadius: 8, alignItems: 'center', justifySelf: 'center', justifyContent: 'center', marginBottom: '1.25rem', color: 'var(--primary)' }}>
            <Brain size={22} className="spinner" />
          </div>
          <h2 style={{ marginBottom: '0.5rem', fontSize: '1.125rem' }}>AI savollarni yaratmoqda...</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.875rem' }}>
            Gemini AI tahlil qilmoqda. Taxminiy kutish vaqti: 15 soniya.
          </p>
          <div style={{ maxWidth: 320, margin: '0 auto' }}>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: '60%' }} />
            </div>
          </div>
        </div>
      )}

      {/* ── Step 3: Edit Questions ─────────────────────────── */}
      {step === 3 && generatedQuiz && (
        <EditQuestionsStep
          quiz={generatedQuiz}
          onNext={() => setStep(4)}
          onBack={() => setStep(1)}
        />
      )}

      {/* ── Step 4: Save Settings ─────────────────────────── */}
      {step === 4 && generatedQuiz && (
        <div className="animate-slide-up">
          <div className="card">
            <div className="card-header" style={{ padding: '1rem 1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Save size={16} style={{ color: 'var(--primary)' }} />
                <h2 style={{ fontSize: '0.875rem', fontWeight: 600, margin: 0 }}>Saqlash sozlamalari</h2>
              </div>
            </div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Test nomi</label>
                <input type="text" className="input" value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} placeholder="Test nomini kiriting" />
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Ko'rinish</label>
                  <select className="select" value={visibility} onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}>
                    <option value="private">Shaxsiy</option>
                    <option value="public">Ommaviy</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Holat</label>
                  <select className="select" value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}>
                    <option value="draft">Qoralama</option>
                    <option value="published">Nashr etish</option>
                  </select>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginBottom: '0.5rem' }}>
                  <input type="checkbox" checked={timeLimit} onChange={(e) => setTimeLimit(e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--primary)' }} />
                  <span className="form-label" style={{ margin: 0 }}>Vaqt chegarasi</span>
                </label>
                {timeLimit && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="number"
                      className="input"
                      value={timeLimitMin}
                      onChange={(e) => setTimeLimitMin(Number(e.target.value))}
                      min={1}
                      max={180}
                      style={{ maxWidth: 80 }}
                    />
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>daqiqa</span>
                  </div>
                )}
              </div>

              <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1rem', marginTop: '0.5rem' }}>
                <div style={{ fontWeight: 600, marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Faktlar va tafsilotlar</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.375rem' }}>
                  {[
                    ['Savollar soni', `${generatedQuiz.questions?.length || 0} ta`],
                    ['Qiyinchilik darajasi', difficulty],
                    ['Til', language === 'uz' ? "O'zbek" : language === 'ru' ? 'Rus' : 'Ingliz'],
                    ['Savol turi', questionType],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{label}:</span>
                      <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="card-footer" style={{ display: 'flex', justifyContent: 'space-between', padding: '0.875rem 1.25rem' }}>
              <button className="btn btn-ghost" onClick={() => setStep(3)}>
                <ChevronLeft size={14} /> Orqaga
              </button>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => { setStatus('draft'); handleSaveQuiz(); }}>
                  Qoralama saqlash
                </button>
                <button className="btn btn-primary" onClick={() => { setStatus('published'); handleSaveQuiz(); }}>
                  <CheckCircle size={14} /> Nashr etish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Edit Questions Step Component ───────────────────────────
function EditQuestionsStep({ quiz, onNext, onBack }: { quiz: Quiz; onNext: () => void; onBack: () => void }) {
  const { editingQuestions, updateEditingQuestion, removeEditingQuestion } = useQuizStore();
  const { addToast } = useUIStore();
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [regenLoading, setRegenLoading] = useState<string | null>(null);

  const handleRegenQuestion = async (questionId: string) => {
    setRegenLoading(questionId);
    try {
      const newQuiz = await generateQuizWithAI({
        prompt: `${quiz.prompt} - faqat bitta yangi savol yarat`,
        question_count: 1,
        difficulty: quiz.difficulty,
        question_type: quiz.question_type,
        language: quiz.language,
      });
      if (newQuiz.questions && newQuiz.questions[0]) {
        updateEditingQuestion(questionId, {
          text: newQuiz.questions[0].text,
          answers: newQuiz.questions[0].answers,
          explanation: newQuiz.questions[0].explanation,
        });
        addToast({ type: 'success', message: 'Savol qayta yaratildi!' });
      }
    } catch {
      addToast({ type: 'error', message: 'Qayta generatsiya xatosi' });
    } finally {
      setRegenLoading(null);
    }
  };

  const handleDeleteQuestion = (id: string) => {
    if (editingQuestions.length <= 1) {
      addToast({ type: 'warning', message: 'Kamida 1 ta savol bo\'lishi kerak' });
      return;
    }
    removeEditingQuestion(id);
    addToast({ type: 'success', message: 'Savol o\'chirildi' });
  };

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.125rem' }}>Savollarni tahrirlash</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{editingQuestions.length} ta savol tayyorlandi</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-ghost" onClick={onBack}>
            <ChevronLeft size={14} /> Orqaga
          </button>
          <button className="btn btn-primary" onClick={onNext}>
            Davom etish <ChevronRight size={14} />
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {editingQuestions.map((q, i) => (
          <div key={q.id} className="question-card">
            <div className="question-card-header" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div
                  style={{
                    width: 24,
                    height: 24,
                    background: 'var(--bg-secondary)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-primary)',
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    flexShrink: 0,
                    border: '1px solid var(--border)'
                  }}
                >
                  {i + 1}
                </div>
                <button
                  onClick={() => setExpandedQuestion(expandedQuestion === q.id ? null : q.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.875rem', textAlign: 'left', fontFamily: 'inherit' }}
                >
                  {q.text}
                </button>
              </div>
              <div style={{ display: 'flex', gap: '0.25rem', flexShrink: 0 }}>
                <button
                  className="btn btn-icon btn-ghost btn-sm"
                  onClick={() => handleRegenQuestion(q.id)}
                  disabled={regenLoading === q.id}
                  title="Qayta generatsiya"
                >
                  {regenLoading === q.id ? <div className="spinner spinner-dark" style={{ width: 12, height: 12 }} /> : <RefreshCw size={12} />}
                </button>
                <button
                  className="btn btn-icon btn-ghost btn-sm"
                  onClick={() => handleDeleteQuestion(q.id)}
                  title="O'chirish"
                  style={{ color: 'var(--error)' }}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>

            {expandedQuestion === q.id && (
              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                {/* Answers */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', marginBottom: '0.75rem' }}>
                  {q.answers.map((a) => (
                    <div
                      key={a.id}
                      className={`answer-option ${a.is_correct ? 'correct' : ''}`}
                      style={{ cursor: 'default', marginBottom: 0 }}
                    >
                      <div className="answer-letter" style={{ background: a.is_correct ? 'var(--success)' : undefined, color: a.is_correct ? 'white' : undefined }}>
                        {a.is_correct ? '✓' : String.fromCharCode(64 + a.order_index)}
                      </div>
                      <span style={{ flex: 1 }}>{a.text}</span>
                    </div>
                  ))}
                </div>

                {/* Explanation */}
                {q.explanation && (
                  <div style={{ padding: '0.75rem', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                    <strong>Izoh:</strong> {q.explanation}
                  </div>
                )}

                {/* Meta badges */}
                <div style={{ display: 'flex', gap: '0.375rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  {q.bloom_level && <span className="badge badge-primary">{q.bloom_level}</span>}
                  {q.difficulty && <span className="badge badge-secondary">{q.difficulty}</span>}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
