import type {
  GenerateQuizParams,
  Quiz,
  QuizAttempt,
  AttemptAnswer,
  User,
  DashboardStats,
  QuestionType,
  Difficulty,
  BloomLevel,
} from '../types';

const AI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const AI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/openai';
const AI_MODEL = 'gemini-2.5-flash';

// ─── AI Service ───────────────────────────────────────────────
export async function generateQuizWithAI(params: GenerateQuizParams): Promise<Quiz> {
  const langMap: Record<string, string> = { uz: "O'zbek", ru: 'Русский', en: 'English' };
  const diffMap: Record<string, string> = {
    easy: "Oson (oddiy savollar)",
    medium: "O'rta (o'rtacha murakkablik)",
    hard: "Qiyin (murakkab savollar)",
    expert: "Ekspert (eng qiyin savollar)",
  };
  const typeMap: Record<string, string> = {
    multiple_choice: "Ko'p tanlovli (4 ta variant, 1 ta to'g'ri)",
    true_false: "To'g'ri/Noto'g'ri",
    open_ended: 'Ochiq javobli',
    mixed: "Aralash turlar",
  };

  const answerCount = params.answer_options_count ?? 4;
  const bloomInstruction =
    params.bloom_levels && params.bloom_levels.length > 0
      ? `Bloom's Taxonomy darajalari: ${params.bloom_levels.join(', ')}`
      : '';

  const systemPrompt = `Sen professional ta'lim bo'yicha test yaratuvchi AI yordamchisan. Sening vazifang — berilgan mavzu bo'yicha sifatli, aniq va ta'lim standartlariga mos test savollarini yaratish.

MUHIM QOIDALAR:
1. Savollar aniq va bir ma'noli bo'lishi kerak
2. Ko'p tanlovli savollarda faqat BITTA to'g'ri javob bo'lishi kerak
3. Noto'g'ri javob variantlari (distractors) ishonchli va o'ylab topilgan bo'lishi kerak
4. Har bir savol uchun tushuntirish (explanation) yozilishi kerak
5. FAQAT JSON formatida javob qaytar — boshqa matn yo'q
6. JSON valid bo'lishi shart`;

  const userPrompt = `Quyidagi parametrlar asosida test savollarini yarat:

Mavzu: ${params.prompt}
Savollar soni: ${params.question_count}
Qiyinchilik darajasi: ${diffMap[params.difficulty]}
Savol turi: ${typeMap[params.question_type]}
Til: ${langMap[params.language]}
Javob variantlari soni: ${answerCount}
${bloomInstruction}

Javobni FAQAT quyidagi JSON formatida qaytar (boshqa matn yozma):
{
  "title": "Test sarlavhasi",
  "questions": [
    {
      "text": "Savol matni",
      "type": "multiple_choice",
      "difficulty": "medium",
      "bloom_level": "knowledge",
      "explanation": "To'g'ri javob tushuntirmasi",
      "answers": [
        {"text": "Variant A", "is_correct": false},
        {"text": "Variant B", "is_correct": true},
        {"text": "Variant C", "is_correct": false},
        {"text": "Variant D", "is_correct": false}
      ]
    }
  ]
}`;

  const customKey = localStorage.getItem('quizgen_api_key');
  const activeKey = customKey || AI_API_KEY;

  const response = await fetch(`${AI_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${activeKey}`,
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 8192,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    const errMsg = err?.error?.message || err?.error || err?.message || `AI API xatosi: ${response.status}`;
    throw new Error(errMsg);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content ?? '';

  // Parse JSON from response
  let parsed: { title: string; questions: RawQuestion[] };
  try {
    // Extract JSON if wrapped in markdown code blocks
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/) ;
    const jsonStr = jsonMatch ? jsonMatch[1] : content;
    parsed = JSON.parse(jsonStr.trim());
  } catch {
    // Try to find JSON object in the response
    const objMatch = content.match(/\{[\s\S]*\}/);
    if (!objMatch) throw new Error('AI javobi noto\'g\'ri formatda. Qayta urinib ko\'ring.');
    parsed = JSON.parse(objMatch[0]);
  }

  if (!parsed.questions || !Array.isArray(parsed.questions)) {
    throw new Error('AI savollarni to\'g\'ri yaratmadi. Mavzuni aniqroq yozing.');
  }

  // Build Quiz object
  const now = new Date().toISOString();
  const quizId = crypto.randomUUID();
  const quiz: Quiz = {
    id: quizId,
    user_id: 'local',
    title: parsed.title || params.prompt.slice(0, 60),
    prompt: params.prompt,
    difficulty: params.difficulty,
    language: params.language,
    question_count: parsed.questions.length,
    question_type: params.question_type,
    is_random_order: false,
    show_results: 'immediately',
    visibility: 'private',
    status: 'draft',
    total_attempts: 0,
    bloom_levels: params.bloom_levels,
    ai_model_used: AI_MODEL,
    ai_tokens_used: data.usage?.total_tokens,
    version: 1,
    created_at: now,
    updated_at: now,
    questions: parsed.questions.map((q: RawQuestion, i: number) => ({
      id: crypto.randomUUID(),
      quiz_id: quizId,
      text: q.text,
      type: (q.type as QuestionType) || params.question_type,
      difficulty: (q.difficulty as Difficulty) || params.difficulty,
      bloom_level: q.bloom_level as BloomLevel | undefined,
      explanation: q.explanation,
      order_index: i + 1,
      points: 1,
      answers: (q.answers || []).map((a: RawAnswer, j: number) => ({
        id: crypto.randomUUID(),
        text: a.text,
        is_correct: a.is_correct,
        order_index: j + 1,
      })),
    })),
  };

  return quiz;
}

export function generateMockQuiz(params: GenerateQuizParams): Quiz {
  const now = new Date().toISOString();
  const quizId = crypto.randomUUID();
  
  const promptLower = params.prompt.toLowerCase();
  let title = params.prompt;
  let questions: any[] = [];
  
  if (promptLower.includes('tarix') || promptLower.includes('history') || promptLower.includes('temur')) {
    title = "O'zbekiston Tarixi (Namuna)";
    questions = [
      {
        id: crypto.randomUUID(),
        quiz_id: quizId,
        text: "Amir Temur nechanchi yilda Movarounnahr hukmdori deb e'lon qilingan?",
        type: "multiple_choice",
        difficulty: params.difficulty,
        bloom_level: "knowledge",
        explanation: "Amir Temur 1370-yilda Movarounnahr taxtiga o'tirdi.",
        order_index: 1,
        points: 1,
        answers: [
          { id: crypto.randomUUID(), text: "1360-yil", is_correct: false, order_index: 1 },
          { id: crypto.randomUUID(), text: "1370-yil", is_correct: true, order_index: 2 },
          { id: crypto.randomUUID(), text: "1380-yil", is_correct: false, order_index: 3 },
          { id: crypto.randomUUID(), text: "1405-yil", is_correct: false, order_index: 4 }
        ]
      },
      {
        id: crypto.randomUUID(),
        quiz_id: quizId,
        text: "Temuriylar davlatining poytaxti qaysi shahar bo'lgan?",
        type: "multiple_choice",
        difficulty: params.difficulty,
        bloom_level: "comprehension",
        explanation: "Dastlab Samarqand, keyinchalik esa Hirot poytaxt etib belgilangan.",
        order_index: 2,
        points: 1,
        answers: [
          { id: crypto.randomUUID(), text: "Buxoro", is_correct: false, order_index: 1 },
          { id: crypto.randomUUID(), text: "Toshkent", is_correct: false, order_index: 2 },
          { id: crypto.randomUUID(), text: "Samarqand", is_correct: true, order_index: 3 },
          { id: crypto.randomUUID(), text: "Andijon", is_correct: false, order_index: 4 }
        ]
      }
    ];
  } else {
    title = `${params.prompt} (Namuna Test)`;
    questions = [
      {
        id: crypto.randomUUID(),
        quiz_id: quizId,
        text: `"${params.prompt}" mavzusidagi asosiy tushunchaning ta'rifi nima?`,
        type: "multiple_choice",
        difficulty: params.difficulty,
        bloom_level: "knowledge",
        explanation: "Bu namuna tariqasida yaratilgan test savoli.",
        order_index: 1,
        points: 1,
        answers: [
          { id: crypto.randomUUID(), text: "Birinchi ta'rif varianti", is_correct: true, order_index: 1 },
          { id: crypto.randomUUID(), text: "Ikkinchi noto'g'ri ta'rif", is_correct: false, order_index: 2 },
          { id: crypto.randomUUID(), text: "Uchinchi asossiz variant", is_correct: false, order_index: 3 },
          { id: crypto.randomUUID(), text: "To'g'ri javobga aloqasi bo'lmagan javob", is_correct: false, order_index: 4 }
        ]
      },
      {
        id: crypto.randomUUID(),
        quiz_id: quizId,
        text: `Ushbu mavzuning amaliy tadbig'i qanday sohada uchraydi?`,
        type: "multiple_choice",
        difficulty: params.difficulty,
        bloom_level: "application",
        explanation: "Bu namuna savol tushuntirishidir.",
        order_index: 2,
        points: 1,
        answers: [
          { id: crypto.randomUUID(), text: "Natijasiz amaliyotlar", is_correct: false, order_index: 1 },
          { id: crypto.randomUUID(), text: "Keng ko'lamli ilmiy sohalarda", is_correct: true, order_index: 2 },
          { id: crypto.randomUUID(), text: "Faqat nazariy tadqiqotlarda", is_correct: false, order_index: 3 },
          { id: crypto.randomUUID(), text: "Hech qanday sohada", is_correct: false, order_index: 4 }
        ]
      }
    ];
  }

  return {
    id: quizId,
    user_id: 'local',
    title,
    prompt: params.prompt,
    difficulty: params.difficulty,
    language: params.language,
    question_count: questions.length,
    question_type: params.question_type,
    is_random_order: false,
    show_results: 'immediately',
    visibility: 'private',
    status: 'draft',
    total_attempts: 0,
    created_at: now,
    updated_at: now,
    questions,
    version: 1
  };
}

interface RawAnswer { text: string; is_correct: boolean }
interface RawQuestion {
  text: string;
  type?: string;
  difficulty?: string;
  bloom_level?: string;
  explanation?: string;
  answers?: RawAnswer[];
}

// ─── Local Storage "Database" ─────────────────────────────────
const QUIZ_KEY = 'quizgen_quizzes';
const ATTEMPTS_KEY = 'quizgen_attempts';
const USERS_KEY = 'quizgen_users';
const CURRENT_USER_KEY = 'quizgen_current_user';

export const localDB = {
  // Quizzes
  getQuizzes(): Quiz[] {
    try { return JSON.parse(localStorage.getItem(QUIZ_KEY) || '[]'); } catch { return []; }
  },
  saveQuiz(quiz: Quiz) {
    const quizzes = this.getQuizzes();
    const idx = quizzes.findIndex((q) => q.id === quiz.id);
    if (idx >= 0) quizzes[idx] = quiz; else quizzes.unshift(quiz);
    localStorage.setItem(QUIZ_KEY, JSON.stringify(quizzes));
  },
  deleteQuiz(id: string) {
    const quizzes = this.getQuizzes().filter((q) => q.id !== id);
    localStorage.setItem(QUIZ_KEY, JSON.stringify(quizzes));
  },
  getQuiz(id: string): Quiz | null {
    return this.getQuizzes().find((q) => q.id === id) || null;
  },
  getPublicQuizzes(): Quiz[] {
    return this.getQuizzes().filter((q) => q.status === 'published' && q.visibility === 'public');
  },

  // Attempts
  getAttempts(): QuizAttempt[] {
    try { return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || '[]'); } catch { return []; }
  },
  saveAttempt(attempt: QuizAttempt) {
    const attempts = this.getAttempts();
    const idx = attempts.findIndex((a) => a.id === attempt.id);
    if (idx >= 0) attempts[idx] = attempt; else attempts.unshift(attempt);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
  },
  getAttemptsByQuiz(quizId: string): QuizAttempt[] {
    return this.getAttempts().filter((a) => a.quiz_id === quizId);
  },
  getUserAttempts(userId: string): QuizAttempt[] {
    return this.getAttempts().filter((a) => a.user_id === userId);
  },

  // Users (local simulation)
  getUsers(): User[] {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch { return []; }
  },
  saveUser(user: User) {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx >= 0) users[idx] = user; else users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },
  findUserByEmail(email: string): User | null {
    return this.getUsers().find((u) => u.email === email) || null;
  },
  getCurrentUser(): User | null {
    try { return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || 'null'); } catch { return null; }
  },
  setCurrentUser(user: User | null) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  },
};

// ─── Auth Simulation ──────────────────────────────────────────
interface StoredUser extends User { password_hash: string }

export const authService = {
  register(fullName: string, email: string, password: string): User {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]') as StoredUser[];
    if (users.find((u) => u.email === email)) throw new Error('Bu email allaqachon ro\'yxatdan o\'tgan');
    const now = new Date().toISOString();
    const user: User = {
      id: crypto.randomUUID(),
      full_name: fullName,
      email,
      role: 'free_user',
      email_verified: true,
      is_active: true,
      daily_generation_count: 0,
      daily_generation_limit: 3,
      preferred_language: 'uz',
      theme: 'dark',
      created_at: now,
    };
    users.push({ ...user, password_hash: btoa(password) });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return user;
  },

  login(email: string, password: string): User {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]') as StoredUser[];
    const user = users.find((u) => u.email === email);
    if (!user || user.password_hash !== btoa(password)) throw new Error('Email yoki parol noto\'g\'ri');
    const { password_hash: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },
};

// ─── Quiz Service ─────────────────────────────────────────────
export const quizService = {
  submitAttempt(
    quiz: Quiz,
    answers: AttemptAnswer[],
    timeSpent: number,
    userId?: string
  ): QuizAttempt {
    const questions = quiz.questions || [];
    let correctCount = 0;

    const results = questions.map((q) => {
      const userAnswer = answers.find((a) => a.question_id === q.id);
      const correctAnswer = q.answers.find((a) => a.is_correct);
      const userSelectedAnswer = q.answers.find((a) => a.id === userAnswer?.answer_id);
      const isCorrect = userAnswer?.answer_id
        ? userAnswer.answer_id === correctAnswer?.id
        : false;
      if (isCorrect) correctCount++;
      return {
        question_id: q.id,
        question_text: q.text,
        user_answer_id: userAnswer?.answer_id,
        user_answer_text: userSelectedAnswer?.text || userAnswer?.open_answer_text,
        correct_answer_id: correctAnswer?.id,
        correct_answer_text: correctAnswer?.text || '',
        is_correct: isCorrect,
        explanation: q.explanation,
      };
    });

    const score = questions.length > 0 ? (correctCount / questions.length) * 100 : 0;
    const attempt: QuizAttempt = {
      id: crypto.randomUUID(),
      quiz_id: quiz.id,
      user_id: userId,
      score: Math.round(score * 10) / 10,
      correct_count: correctCount,
      total_questions: questions.length,
      time_spent_seconds: timeSpent,
      status: 'completed',
      started_at: new Date(Date.now() - timeSpent * 1000).toISOString(),
      completed_at: new Date().toISOString(),
      results,
    };

    localDB.saveAttempt(attempt);

    // Update quiz stats
    const updatedQuiz: Quiz = {
      ...quiz,
      total_attempts: quiz.total_attempts + 1,
      average_score:
        quiz.total_attempts === 0
          ? score
          : ((quiz.average_score || 0) * quiz.total_attempts + score) / (quiz.total_attempts + 1),
    };
    localDB.saveQuiz(updatedQuiz);

    return attempt;
  },

  getDashboardStats(userId: string): DashboardStats {
    const quizzes = localDB.getQuizzes().filter((q) => q.user_id === userId);
    const attempts = localDB.getUserAttempts(userId).filter((a) => a.status === 'completed');
    const avgScore =
      attempts.length > 0
        ? attempts.reduce((sum, a) => sum + (a.score || 0), 0) / attempts.length
        : 0;

    // Generate weekly activity (last 7 days)
    const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toISOString().split('T')[0];
      return {
        date: dateStr,
        quizzes: quizzes.filter((q) => q.created_at.startsWith(dateStr)).length,
        attempts: attempts.filter((a) => a.started_at.startsWith(dateStr)).length,
      };
    });

    const allQuestions = quizzes.flatMap((q) => q.questions || []);
    const user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || 'null') as User | null;

    return {
      total_quizzes: quizzes.length,
      total_questions: allQuestions.length,
      average_score: Math.round(avgScore * 10) / 10,
      today_generations: user?.daily_generation_count || 0,
      daily_limit: user?.daily_generation_limit || 3,
      recent_quizzes: quizzes.slice(0, 5),
      weekly_activity: weeklyActivity,
    };
  },
};
