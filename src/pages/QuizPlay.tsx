import React, { useState, useEffect, useRef } from 'react';
import { useUIStore, useAuthStore, useQuizStore } from '../store';
import { localDB, quizService } from '../services';
import type { Quiz, AttemptAnswer, QuizAttempt } from '../types';
import {
  Clock, ChevronRight, ChevronLeft, CheckCircle, XCircle, Trophy, RotateCcw,
  Share2, FileText, HelpCircle, Layers, Award, Info, AlertCircle, Check, X
} from 'lucide-react';

export default function QuizPlayPage() {
  const { navigateTo, addToast, routeParams } = useUIStore();
  const { user } = useAuthStore();
  const { currentQuiz } = useQuizStore();

  // Try to load quiz from currentQuiz or routeParams
  const [quiz, setQuiz] = useState<Quiz | null>(currentQuiz);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'results'>('intro');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<AttemptAnswer[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [startTime, setStartTime] = useState(0);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const timerRef = useRef<number | null>(null);

  // Gamified interactive check states
  const [hasChecked, setHasChecked] = useState(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [shakingAnswerId, setShakingAnswerId] = useState<string | null>(null);

  useEffect(() => {
    if (!quiz && routeParams?.quizId) {
      const found = localDB.getQuiz(routeParams.quizId);
      if (found) setQuiz(found);
    }
  }, [routeParams]);

  const questions = quiz?.questions || [];
  const currentQuestion = questions[currentQuestionIndex];
  const totalQ = questions.length;
  const progress = totalQ > 0 ? ((currentQuestionIndex + 1) / totalQ) * 100 : 0;

  const startQuiz = () => {
    setPhase('playing');
    setStartTime(Date.now());
    if (quiz?.time_limit_minutes) {
      setTimeLeft(quiz.time_limit_minutes * 60);
    }
  };

  useEffect(() => {
    if (phase === 'playing' && timeLeft !== null) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(timerRef.current!);
            finishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  const selectAnswer = (answerId: string) => {
    if (hasChecked) return; // Disable changes after checking
    setSelectedAnswer(answerId);
  };

  const handleAction = () => {
    if (!currentQuestion) return;

    if (!hasChecked) {
      // Validate selection
      if (!selectedAnswer) {
        addToast({ type: 'warning', message: 'Iltimos, variantlardan birini tanlang!' });
        return;
      }
      
      const currentAnsObj = currentQuestion.answers.find(a => a.id === selectedAnswer);
      const correct = !!currentAnsObj?.is_correct;
      
      setIsAnswerCorrect(correct);
      setHasChecked(true);

      // Save answer state
      setAnswers((prev) => {
        const existingIdx = prev.findIndex(a => a.question_id === currentQuestion.id);
        const newAnsObj = { question_id: currentQuestion.id, answer_id: selectedAnswer };
        if (existingIdx >= 0) {
          const next = [...prev];
          next[existingIdx] = newAnsObj;
          return next;
        }
        return [...prev, newAnsObj];
      });

      if (!correct) {
        setShakingAnswerId(selectedAnswer);
        setTimeout(() => setShakingAnswerId(null), 500);
      }
    } else {
      // Continue to next question or finish quiz
      setHasChecked(false);
      setIsAnswerCorrect(null);
      
      if (currentQuestionIndex < totalQ - 1) {
        setCurrentQuestionIndex((i) => i + 1);
        const nextQId = questions[currentQuestionIndex + 1]?.id;
        const prevAns = answers.find(a => a.question_id === nextQId)?.answer_id || null;
        setSelectedAnswer(prevAns);
      } else {
        finishQuiz();
      }
    }
  };

  const goBack = () => {
    if (currentQuestionIndex > 0) {
      setHasChecked(false);
      setIsAnswerCorrect(null);
      setCurrentQuestionIndex((i) => i - 1);
      const prevQId = questions[currentQuestionIndex - 1]?.id;
      setSelectedAnswer(answers.find((a) => a.question_id === prevQId)?.answer_id || null);
    }
  };

  const finishQuiz = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!quiz) return;
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    const result = quizService.submitAttempt(quiz, answers, timeSpent, user?.id);
    setAttempt(result);
    setPhase('results');
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Canvas Confetti Effect
  useEffect(() => {
    if (phase === 'results') {
      const canvasEl = document.getElementById('confetti-canvas') as HTMLCanvasElement | null;
      if (!canvasEl) return;
      const ctxEl = canvasEl.getContext('2d');
      if (!ctxEl) return;

      const activeCanvas = canvasEl;
      const activeCtx = ctxEl;

      activeCanvas.width = activeCanvas.parentElement?.clientWidth || 640;
      activeCanvas.height = activeCanvas.parentElement?.clientHeight || 450;

      const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#3B82F6'];
      const particles = Array.from({ length: 100 }, () => ({
        x: Math.random() * activeCanvas.width,
        y: Math.random() * -activeCanvas.height - 20,
        r: Math.random() * 5 + 3,
        d: Math.random() * activeCanvas.height,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.07 + 0.02,
        tiltAngle: 0
      }));

      let animationId: number;
      let counter = 0;

      const draw = () => {
        activeCtx.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
        particles.forEach((p, idx) => {
          p.tiltAngle += p.tiltAngleIncremental;
          p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
          p.x += Math.sin(p.tiltAngle);
          p.tilt = Math.sin(p.tiltAngle - idx / 3) * 15;

          activeCtx.beginPath();
          activeCtx.lineWidth = p.r;
          activeCtx.strokeStyle = p.color;
          activeCtx.moveTo(p.x + p.tilt + p.r / 2, p.y);
          activeCtx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
          activeCtx.stroke();
        });

        update();
      };

      const update = () => {
        counter++;
        let remaining = false;
        particles.forEach((p) => {
          if (p.y < activeCanvas.height) {
            remaining = true;
          }
        });

        if (remaining && counter < 250) {
          animationId = requestAnimationFrame(draw);
        } else {
          activeCtx.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
        }
      };

      draw();
      return () => cancelAnimationFrame(animationId);
    }
  }, [phase]);

  if (!quiz) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <FileText size={36} style={{ color: 'var(--text-muted)', marginBottom: '0.75rem' }} />
        <h2>Test topilmadi</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>Test mavjud emas yoki o'chirilgan</p>
        <button className="btn btn-primary" onClick={() => navigateTo('my-quizzes')}>Testlarimga qaytish</button>
      </div>
    );
  }

  // ── INTRO PHASE ──────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="animate-fade-in" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center', padding: '2rem 0' }}>
        <div
          style={{
            width: 48,
            height: 48,
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)',
            margin: '0 auto 1.5rem',
          }}
        >
          <FileText size={20} />
        </div>
        <h1 style={{ marginBottom: '0.5rem', fontSize: '1.5rem', fontWeight: 600 }}>{quiz.title}</h1>
        {quiz.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>{quiz.description}</p>}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.75rem',
            margin: '2rem 0',
          }}
        >
          {[
            { icon: <HelpCircle size={16} />, label: 'Savollar', value: `${totalQ} ta` },
            { icon: <Clock size={16} />, label: 'Vaqt', value: quiz.time_limit_minutes ? `${quiz.time_limit_minutes} daq` : 'Cheksiz' },
            { icon: <Layers size={16} />, label: 'Qiyinchilik', value: quiz.difficulty === 'easy' ? 'Oson' : quiz.difficulty === 'medium' ? "O'rta" : quiz.difficulty === 'hard' ? 'Qiyin' : 'Ekspert' },
          ].map((s, idx) => (
            <div key={idx} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1rem' }}>
              <div style={{ color: 'var(--text-muted)', display: 'flex', justifyContent: 'center', marginBottom: '0.375rem' }}>{s.icon}</div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <button className="btn btn-primary btn-lg" onClick={startQuiz} style={{ minWidth: 160 }}>
          Testni Boshlash <ChevronRight size={14} />
        </button>
        <div style={{ marginTop: '0.75rem' }}>
          <button className="btn btn-ghost" onClick={() => navigateTo('my-quizzes')}>Orqaga qaytish</button>
        </div>
      </div>
    );
  }

  // ── PLAYING PHASE ────────────────────────────────────────
  if (phase === 'playing' && currentQuestion) {
    const answerLetters = ['A', 'B', 'C', 'D', 'E'];
    return (
      <div className="animate-fade-in" style={{ maxWidth: 640, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ fontWeight: 500, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            Savol {currentQuestionIndex + 1} / {totalQ}
          </div>
          {timeLeft !== null && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.375rem',
                padding: '0.375rem 0.75rem',
                background: timeLeft < 60 ? 'rgba(239,68,68,0.08)' : 'var(--bg-secondary)',
                border: `1px solid ${timeLeft < 60 ? 'var(--error)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-md)',
                color: timeLeft < 60 ? 'var(--error)' : 'var(--text-primary)',
                fontWeight: 600,
                fontSize: '0.8125rem',
              }}
            >
              <Clock size={12} />
              {formatTime(timeLeft)}
            </div>
          )}
          <button className="btn btn-ghost btn-sm" onClick={finishQuiz} style={{ color: 'var(--text-muted)' }}>
            Yakunlash
          </button>
        </div>

        {/* Tactile Progress Bar */}
        <div className="progress-bar" style={{ marginBottom: '1.5rem', height: '6px' }}>
          <div className="progress-fill" style={{ width: `${progress}%`, transition: 'width 250ms cubic-bezier(0.4, 0, 0.2, 1)' }} />
        </div>

        {/* Question */}
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div className="card-body" style={{ padding: '1.25rem' }}>
            <div style={{ marginBottom: '0.25rem' }}>
              <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Asosiy savol</span>
            </div>
            <p style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.5 }}>
              {currentQuestion.text}
            </p>
          </div>
        </div>

        {/* Answers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1.5rem' }}>
          {currentQuestion.answers.map((answer, i) => {
            const isSelected = selectedAnswer === answer.id;
            const isWrongSelection = hasChecked && isSelected && !answer.is_correct;
            const isCorrectAnswer = hasChecked && answer.is_correct;
            const isMuted = hasChecked && !isSelected && !answer.is_correct;

            let bgColor = 'var(--surface)';
            let borderColor = 'var(--border)';
            let checkIcon = null;

            if (isSelected) {
              bgColor = 'var(--bg-secondary)';
              borderColor = 'var(--primary)';
            }
            if (hasChecked) {
              if (isCorrectAnswer) {
                bgColor = 'rgba(16, 185, 129, 0.08)';
                borderColor = 'var(--success)';
                checkIcon = <Check size={14} style={{ color: 'var(--success)' }} />;
              } else if (isWrongSelection) {
                bgColor = 'rgba(239, 68, 68, 0.08)';
                borderColor = 'var(--error)';
                checkIcon = <X size={14} style={{ color: 'var(--error)' }} />;
              } else if (isMuted) {
                bgColor = 'var(--surface)';
                borderColor = 'var(--border)';
              }
            }

            return (
              <button
                key={answer.id}
                onClick={() => selectAnswer(answer.id)}
                disabled={hasChecked}
                className={`tactile-option ${shakingAnswerId === answer.id ? 'shake' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1rem',
                  border: '1px solid',
                  borderColor,
                  borderRadius: 'var(--radius-md)',
                  background: bgColor,
                  cursor: hasChecked ? 'default' : 'pointer',
                  textAlign: 'left',
                  width: '100%',
                  opacity: isMuted ? 0.4 : 1,
                  transform: isSelected && !hasChecked ? 'translateY(-1px)' : 'none',
                  boxShadow: isSelected && !hasChecked ? 'var(--shadow-sm)' : 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: isCorrectAnswer
                        ? 'var(--success)'
                        : isWrongSelection
                        ? 'var(--error)'
                        : isSelected
                        ? 'var(--primary)'
                        : 'var(--bg-secondary)',
                      color: isCorrectAnswer || isWrongSelection || isSelected
                        ? 'white'
                        : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      flexShrink: 0,
                    }}
                  >
                    {answerLetters[i]}
                  </div>
                  <span
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: isSelected ? 500 : 400,
                      color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                    }}
                  >
                    {answer.text}
                  </span>
                </div>
                {checkIcon && <div style={{ display: 'flex', alignItems: 'center' }}>{checkIcon}</div>}
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            className="btn btn-secondary"
            onClick={goBack}
            disabled={currentQuestionIndex === 0 || hasChecked}
          >
            <ChevronLeft size={14} /> Orqaga
          </button>
          
          <button
            className={`btn ${hasChecked ? 'btn-primary' : 'btn-primary'}`}
            onClick={handleAction}
            style={{ minWidth: 120 }}
          >
            {!hasChecked ? (
              'Tekshirish'
            ) : currentQuestionIndex === totalQ - 1 ? (
              <><CheckCircle size={14} /> Yakunlash</>
            ) : (
              <>Davom etish <ChevronRight size={14} /></>
            )}
          </button>
        </div>
      </div>
    );
  }

  // ── RESULTS PHASE ────────────────────────────────────────
  if (phase === 'results' && attempt) {
    const score = attempt.score || 0;
    const isPassed = score >= 60;

    return (
      <div className="animate-fade-in" style={{ maxWidth: 640, margin: '0 auto', position: 'relative' }}>
        {/* Confetti Background Canvas */}
        <canvas id="confetti-canvas" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }} />

        {/* Header */}
        <div
          style={{
            textAlign: 'center',
            padding: '2.5rem 2rem',
            background: 'var(--surface)',
            border: `1px solid ${isPassed ? 'var(--success)' : 'var(--error)'}`,
            borderRadius: 'var(--radius-lg)',
            marginBottom: '1.5rem',
            position: 'relative',
            zIndex: 2
          }}
        >
          <div style={{ display: 'inline-flex', width: 44, height: 44, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', marginBottom: '0.75rem', color: isPassed ? 'var(--success)' : 'var(--error)' }}>
            {isPassed ? <Trophy size={22} /> : <AlertCircle size={22} />}
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.25rem', color: 'var(--text-primary)' }}>
            {score.toFixed(0)}%
          </h1>
          <p style={{ fontWeight: 700, fontSize: '1rem', color: isPassed ? 'var(--success)' : 'var(--error)', marginBottom: '0.5rem' }}>
            {isPassed ? 'Tabriklaymiz! Testdan muvaffaqiyatli o\'tdingiz 🎉' : 'Natija yetarli emas. Qayta urinib ko\'ring.'}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', margin: 0 }}>
            {attempt.correct_count} ta to'g'ri • {attempt.total_questions - attempt.correct_count} ta noto'g'ri •{' '}
            {attempt.time_spent_seconds ? `${Math.floor(attempt.time_spent_seconds / 60)} daqiqa` : ''}
          </p>
        </div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.5rem', position: 'relative', zIndex: 2 }}>
          {[
            { icon: <CheckCircle size={14} />, label: "To'g'ri", value: attempt.correct_count, color: 'var(--success)' },
            { icon: <XCircle size={14} />, label: "Noto'g'ri", value: attempt.total_questions - attempt.correct_count, color: 'var(--error)' },
            { icon: <Clock size={14} />, label: 'Sarflandi', value: attempt.time_spent_seconds ? `${Math.floor(attempt.time_spent_seconds / 60)}:${String(attempt.time_spent_seconds % 60).padStart(2, '0')}` : '—', color: 'var(--primary)' },
          ].map((s, idx) => (
            <div key={idx} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1rem', textAlign: 'center' }}>
              <div style={{ color: 'var(--text-muted)', display: 'flex', justifyContent: 'center', marginBottom: '0.25rem' }}>{s.icon}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 600, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Question Results */}
        <div className="card" style={{ marginBottom: '1.5rem', position: 'relative', zIndex: 2 }}>
          <div className="card-header" style={{ padding: '0.875rem 1.25rem' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600 }}>Tahliliy Hisobot</h3>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1.25rem' }}>
            {attempt.results?.map((r, i) => (
              <div
                key={r.question_id}
                style={{
                  padding: '1rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-secondary)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  {r.is_correct
                    ? <CheckCircle size={14} color="var(--success)" style={{ flexShrink: 0, marginTop: 3 }} />
                    : <XCircle size={14} color="var(--error)" style={{ flexShrink: 0, marginTop: 3 }} />
                  }
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: '0.875rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                      {i + 1}. {r.question_text}
                    </div>
                    {!r.is_correct && r.user_answer_text && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--error)', marginBottom: '0.25rem' }}>
                        Siz tanlagan javob: {r.user_answer_text}
                      </div>
                    )}
                    <div style={{ fontSize: '0.75rem', color: 'var(--success)', marginBottom: '0.5rem' }}>
                      To'g'ri javob: {r.correct_answer_text}
                    </div>
                    {r.explanation && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--surface)', border: '1px solid var(--border)', padding: '0.5rem', borderRadius: 4, display: 'flex', gap: '0.25rem', alignItems: 'flex-start' }}>
                        <Info size={12} style={{ flexShrink: 0, marginTop: 2 }} />
                        <span>{r.explanation}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', position: 'relative', zIndex: 2 }}>
          <button className="btn btn-primary" onClick={() => { setPhase('intro'); setCurrentQuestionIndex(0); setAnswers([]); setSelectedAnswer(null); setHasChecked(false); setIsAnswerCorrect(null); }}>
            <RotateCcw size={14} /> Qayta o'tish
          </button>
          <button className="btn btn-secondary" onClick={() => navigateTo('my-quizzes')}>
            Testlarimga qaytish
          </button>
          <button className="btn btn-ghost" onClick={() => { navigator.clipboard.writeText(window.location.href); addToast({ type: 'success', message: 'Havola nusxalandi!' }); }}>
            <Share2 size={14} /> Ulashish
          </button>
        </div>
      </div>
    );
  }

  return null;
}
