import React, { useState, useEffect } from 'react';
import { useUIStore, useAuthStore, useQuizStore } from '../store';
import { localDB } from '../services';
import type { Quiz, Difficulty } from '../types';
import { Search, Plus, Filter, Play, Trash2, Edit, Share2, Eye, EyeOff, MoreVertical, BookOpen, Clock, HelpCircle, User } from 'lucide-react';

export default function MyQuizzesPage() {
  const { user } = useAuthStore();
  const { navigateTo, addToast } = useUIStore();
  const { setCurrentQuiz } = useQuizStore();

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      const all = localDB.getQuizzes().filter((q) => q.user_id === user.id || q.user_id === 'local');
      setQuizzes(all);
    }
  }, [user]);

  const handleDelete = (id: string) => {
    if (confirm('Rostdan ham ushbu testni o\'chirmoqchimisiz?')) {
      localDB.deleteQuiz(id);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
      addToast({ type: 'success', message: 'Test muvaffaqiyatli o\'chirildi' });
    }
    setActiveMenu(null);
  };

  const handleShare = (quiz: Quiz) => {
    const dummyLink = `${window.location.origin}/quiz/play/${quiz.id}`;
    navigator.clipboard.writeText(dummyLink);
    addToast({ type: 'success', message: 'Havola nusxalandi!' });
    setActiveMenu(null);
  };

  const handlePlay = (quiz: Quiz) => {
    setCurrentQuiz(quiz);
    navigateTo('quiz-play');
  };

  const handleEdit = (quiz: Quiz) => {
    setCurrentQuiz(quiz);
    addToast({ type: 'info', message: 'Tahrirlash sahifasi tez orada qo\'shiladi!' });
    setActiveMenu(null);
  };

  const filteredQuizzes = quizzes.filter((q) => {
    const matchesSearch = q.title.toLowerCase().includes(search.toLowerCase()) || 
                          (q.prompt && q.prompt.toLowerCase().includes(search.toLowerCase()));
    const matchesDifficulty = difficultyFilter === 'all' || q.difficulty === difficultyFilter;
    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    return matchesSearch && matchesDifficulty && matchesStatus;
  });

  const getDifficultyLabel = (diff: Difficulty) => {
    switch (diff) {
      case 'easy': return 'Oson';
      case 'medium': return 'O‘rta';
      case 'hard': return 'Qiyin';
      case 'expert': return 'Ekspert';
      default: return diff;
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Mening Testlarim</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
            Siz yaratgan va boshqarayotgan barcha testlar ({quizzes.length} ta)
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigateTo('quiz-create')}>
          <Plus size={14} /> Yangi test yaratish
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '0.75rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input"
              placeholder="Qidirish..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '2rem', height: 34 }}
            />
          </div>

          <select
            className="select"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            style={{ minWidth: '120px', height: 34, padding: '0.25rem 0.5rem' }}
          >
            <option value="all">Barcha qiyinchiliklar</option>
            <option value="easy">Oson</option>
            <option value="medium">O'rta</option>
            <option value="hard">Qiyin</option>
            <option value="expert">Ekspert</option>
          </select>

          <select
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ minWidth: '120px', height: 34, padding: '0.25rem 0.5rem' }}
          >
            <option value="all">Barcha holatlar</option>
            <option value="published">Nashr etilgan</option>
            <option value="draft">Qoralama</option>
          </select>
        </div>
      </div>

      {/* Main Quizzes List */}
      {filteredQuizzes.length === 0 ? (
        <div className="card" style={{ padding: '4rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
          <BookOpen size={32} style={{ color: 'var(--border)' }} />
          <h3>Testlar topilmadi</h3>
          <p style={{ fontSize: '0.8125rem' }}>
            {search || difficultyFilter !== 'all' || statusFilter !== 'all'
              ? "Tanlangan filtrlar bo'yicha mos keladigan test topilmadi."
              : "Siz hali test yaratmagansiz. Generatsiya sahifasiga o'tib birinchi testingizni yarating!"}
          </p>
          {!search && difficultyFilter === 'all' && statusFilter === 'all' && (
            <button className="btn btn-primary btn-sm" onClick={() => navigateTo('quiz-create')} style={{ marginTop: '0.5rem' }}>
              <Plus size={14} /> Birinchi testni yaratish
            </button>
          )}
        </div>
      ) : (
        <div className="quiz-grid">
          {filteredQuizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="quiz-card"
              onClick={() => handlePlay(quiz)}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span
                    className={`badge ${
                      quiz.difficulty === 'easy' ? 'badge-success' :
                      quiz.difficulty === 'medium' ? 'badge-primary' :
                      quiz.difficulty === 'hard' ? 'badge-warning' : 'badge-error'
                    }`}
                    style={{ fontSize: '0.7rem' }}
                  >
                    {getDifficultyLabel(quiz.difficulty)}
                  </span>
                  
                  {/* Action Menu button */}
                  <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
                    <button
                      className="btn btn-icon btn-ghost btn-sm"
                      onClick={() => setActiveMenu(activeMenu === quiz.id ? null : quiz.id)}
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <MoreVertical size={14} />
                    </button>
                    {activeMenu === quiz.id && (
                      <div
                        style={{
                          position: 'absolute',
                          right: 0,
                          top: '100%',
                          background: 'var(--surface)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-md)',
                          boxShadow: 'var(--shadow-md)',
                          zIndex: 10,
                          minWidth: '120px',
                          display: 'flex',
                          flexDirection: 'column',
                          padding: '0.25rem 0',
                          marginTop: '0.25rem'
                        }}
                      >
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handlePlay(quiz)}
                          style={{ justifyContent: 'flex-start', padding: '0.375rem 0.75rem', borderRadius: 0 }}
                        >
                          <Play size={12} /> Boshlash
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleEdit(quiz)}
                          style={{ justifyContent: 'flex-start', padding: '0.375rem 0.75rem', borderRadius: 0 }}
                        >
                          <Edit size={12} /> Tahrirlash
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleShare(quiz)}
                          style={{ justifyContent: 'flex-start', padding: '0.375rem 0.75rem', borderRadius: 0 }}
                        >
                          <Share2 size={12} /> Ulashish
                        </button>
                        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.25rem 0' }} />
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDelete(quiz.id)}
                          style={{ justifyContent: 'flex-start', padding: '0.375rem 0.75rem', borderRadius: 0, color: 'var(--error)' }}
                        >
                          <Trash2 size={12} /> O'chirish
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.375rem', color: 'var(--text-primary)' }}>
                  {quiz.title}
                </h3>
                
                <p
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '0.75rem',
                    lineHeight: 1.4,
                    marginBottom: '1rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {quiz.prompt || "Tavsif mavjud emas"}
                </p>
              </div>

              {/* Card Footer Details */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '0.5rem',
                  borderTop: '1px solid var(--border)',
                  fontSize: '0.7rem',
                  color: 'var(--text-muted)'
                }}
              >
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.125rem' }}>
                    <HelpCircle size={10} /> {quiz.question_count} ta savol
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.125rem' }}>
                    <User size={10} /> {quiz.total_attempts || 0} ta o'tish
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.125rem' }}>
                  {quiz.visibility === 'public' ? <Eye size={10} /> : <EyeOff size={10} />}
                  <span>{quiz.visibility === 'public' ? 'Ommaviy' : 'Shaxsiy'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
