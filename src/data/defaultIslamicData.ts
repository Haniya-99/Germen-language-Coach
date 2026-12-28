import { 
  TimeBlock, QuranSurahItem, SpiritualGoal, 
  FastingDebtItem, PeriodicEvaluation, CourseClass, StudyTask,
  CalendarScheduledTask, HabitStreakData
} from '../types';

export const DEFAULT_TIME_BLOCKS: TimeBlock[] = [
  {
    id: 'wortschatz',
    name: 'Sprint 1: Wortschatz (06:30 AM – 09:00 AM)',
    subtitle: 'Inputting & Memorizing New Vocabulary from Textbook',
    timeRange: '06:30 AM – 09:00 AM',
    iconName: 'BookOpen',
    themeColor: 'from-[#FFD1DC] to-[#FFE4ED]',
    intention: 'Focus heavily on inputting and memorizing new vocabulary terms from the lecture textbook with active recall and article genders (der/die/das).',
    items: [
      { id: 'ws_1', title: 'Input new chapter vocabulary glossary into Textbook Core Engine', category: 'Wortschatz', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'ws_2', title: 'Active flashcard recall on der/die/das article genders & plural forms', category: 'Wortschatz', isCompletedToday: false, tasbeehTarget: 30, tasbeehCount: 0, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'ws_3', title: 'Practice 20 high-frequency textbook verbs with present tense conjugations', category: 'Wortschatz', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'ws_4', title: 'Review textbook dialogue phrases & colloquial German idioms', category: 'Wortschatz', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'ws_5', title: 'Morning Bismillah & Du\'a for Knowledge (Rabbi zidni \'ilma)', category: 'Adhkar', isCompletedToday: false, tasbeehTarget: 33, tasbeehCount: 0, punishmentAmount: 50, punishmentCurrency: 'ETB' }
    ]
  },
  {
    id: 'grammatik',
    name: 'Sprint 2: Grammatik (09:00 AM – 01:00 PM)',
    subtitle: 'Breaking Down Structural Rules, Article Cases & Sentence Configs',
    timeRange: '09:00 AM – 01:00 PM',
    iconName: 'Compass',
    themeColor: 'from-[#FFE4ED] to-[#FFF0F5]',
    intention: 'Break down structural rules, article cases (Nominativ, Akkusativ, Dativ), modal verbs, and sentence configurations before midday.',
    items: [
      { id: 'gr_1', title: 'Case mastery drill: Nominativ, Akkusativ & Dativ transformations', category: 'Grammatik', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'gr_2', title: 'Modalverb conjugations & Nebensatz word-order rule drill (Verb at the end)', category: 'Grammatik', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'gr_3', title: 'Preposition cases drill (Wechselpräpositionen: Wo? = Dativ vs. Wohin? = Akkusativ)', category: 'Grammatik', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'gr_4', title: 'Interactive AI tutor query on today\'s textbook grammar concept', category: 'Grammatik', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'gr_5', title: 'Salat al-Duha & 15-minute cognitive recharge break', category: 'Salah', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' }
    ]
  },
  {
    id: 'aktives_lesen',
    name: 'Sprint 3: Aktives Lesen (01:00 PM – 04:30 PM)',
    subtitle: 'Reading Raw Textbook Dialogues & Completing Chapter Exercises',
    timeRange: '01:00 PM – 04:30 PM',
    iconName: 'BookOpen',
    themeColor: 'from-[#FFF0F5] to-[#F5F3FF]',
    intention: 'Read raw textbook dialogues out loud, complete comprehension questions, fill-in-the-blanks, and write contextual sentences.',
    items: [
      { id: 'al_1', title: 'Dhuhr prayer on time with mindful presence', category: 'Salah', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'al_2', title: 'Intensive reading of raw textbook chapter dialogue with correct pronunciation', category: 'Lesen', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'al_3', title: 'Complete all chapter comprehension exercises & textbook fill-in-the-blanks', category: 'Lesen', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'al_4', title: 'Construct 5 contextual German sentences using newly ingested terms', category: 'Lesen', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'al_5', title: 'Asr prayer on time with Khushu\'', category: 'Salah', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' }
    ]
  },
  {
    id: 'wiederholung',
    name: 'Sprint 4: Wiederholung (04:30 PM – 06:30 PM Maghrib)',
    subtitle: 'Active Recall Testing, Review & Listening Practice',
    timeRange: '04:30 PM – 06:30 PM',
    iconName: 'Sparkles',
    themeColor: 'from-[#FFF0F5] to-[#FFD1DC]',
    intention: 'Active recall testing, review of past chapter concepts, and listening practice with the AI coach before Maghrib concludes the day.',
    items: [
      { id: 'wh_1', title: 'Rapid-fire active recall quiz with AI tutor on today\'s learned concepts', category: 'Wiederholung', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'wh_2', title: 'Spaced repetition audit of older chapter vocabulary (non-linear recall)', category: 'Wiederholung', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'wh_3', title: 'Simulated active listening audio prompt & verbal shadowing practice', category: 'Wiederholung', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'wh_4', title: 'Evening Muhasabah & German study sprint wrap-up reflection', category: 'Habit', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { id: 'wh_5', title: 'Settle any outstanding accountability fines via Telebirr or CBE Birr', category: 'Habit', isCompletedToday: false, punishmentAmount: 50, punishmentCurrency: 'ETB' }
    ]
  }
];

export const DEFAULT_QURAN_SURAHS: QuranSurahItem[] = [
  {
    id: 'surah_67',
    surahNumber: 67,
    nameEnglish: 'Al-Mulk',
    nameArabic: 'الملك',
    totalAyahs: 30,
    memorizedAyahs: 30,
    status: 'Memorized',
    lastReviewedDate: '2026-09-28',
    reviewCycleDays: 7,
    category: 'Special Virtues'
  },
  {
    id: 'surah_56',
    surahNumber: 56,
    nameEnglish: 'Al-Waqi\'ah',
    nameArabic: 'الواقعة',
    totalAyahs: 96,
    memorizedAyahs: 96,
    status: 'Needs Revision',
    lastReviewedDate: '2026-09-18',
    reviewCycleDays: 7,
    category: 'Special Virtues'
  },
  {
    id: 'surah_55',
    surahNumber: 55,
    nameEnglish: 'Ar-Rahman',
    nameArabic: 'الرحمن',
    totalAyahs: 78,
    memorizedAyahs: 52,
    status: 'Memorizing',
    lastReviewedDate: '2026-09-29',
    reviewCycleDays: 3,
    category: 'Special Virtues'
  },
  {
    id: 'surah_78',
    surahNumber: 78,
    nameEnglish: 'An-Naba\'',
    nameArabic: 'النبأ',
    totalAyahs: 40,
    memorizedAyahs: 40,
    status: 'Memorized',
    lastReviewedDate: '2026-09-26',
    reviewCycleDays: 7,
    category: 'Juz 30'
  },
  {
    id: 'surah_18',
    surahNumber: 18,
    nameEnglish: 'Al-Kahf (First 10 Ayahs)',
    nameArabic: 'الكهف',
    totalAyahs: 10,
    memorizedAyahs: 10,
    status: 'Memorized',
    lastReviewedDate: '2026-09-25',
    reviewCycleDays: 7,
    category: 'Special Virtues'
  }
];

export const DEFAULT_FASTING_DEBTS: FastingDebtItem[] = [
  {
    id: 'fd_1',
    title: 'Missed Ramadan Fasts (Qada\')',
    type: 'Qada (Missed Ramadan)',
    daysTotal: 5,
    daysCompleted: 3,
    deadlineDate: '2027-02-15'
  },
  {
    id: 'fd_2',
    title: 'Shawwal Six Sunnah Fasts',
    type: 'Shawwal Six',
    daysTotal: 6,
    daysCompleted: 6,
    deadlineDate: '2026-05-15'
  },
  {
    id: 'fd_3',
    title: 'Ayyam al-Beed (White Days This Month)',
    type: 'Ayyam al-Beed',
    daysTotal: 3,
    daysCompleted: 1,
    deadlineDate: '2026-10-02'
  }
];

export const DEFAULT_SPIRITUAL_GOALS: SpiritualGoal[] = [
  {
    id: 'goal_1',
    title: 'Memorize Juz \'Amma with Tajweed & Fluency',
    category: 'Quran',
    targetDate: '2026-12-31',
    progress: 75,
    milestones: [
      { id: 'm1', text: 'Surahs An-Nas to Ad-Duha mastered', done: true },
      { id: 'm2', text: 'Surahs Al-Layl to Al-Mutaffifin memorized', done: true },
      { id: 'm3', text: 'Surahs Al-Infitar to An-Naba\' completed', done: false },
      { id: 'm4', text: 'Full continuous recitation without error', done: false }
    ],
    associatedEvaluationPeriod: 'quarterly'
  },
  {
    id: 'goal_2',
    title: 'Maintain 12 Sunnah Rawatib Prayers Daily (Palace in Jannah)',
    category: 'Habits',
    targetDate: '2026-10-31',
    progress: 80,
    milestones: [
      { id: 'm5', text: 'Consistently pray 2 before Fajr & 2 after Maghrib', done: true },
      { id: 'm6', text: 'Consistently pray 4 before Dhuhr & 2 after', done: true },
      { id: 'm7', text: 'Maintain 2 after Isha every night for 30 consecutive days', done: false }
    ],
    associatedEvaluationPeriod: 'monthly'
  },
  {
    id: 'goal_3',
    title: 'Excel in Software Engineering with Ihsan (Excellence)',
    category: 'Knowledge & Books',
    targetDate: '2026-12-20',
    progress: 65,
    milestones: [
      { id: 'm8', text: 'Master Data Structures & Algorithms (Trees, Graphs, DP)', done: true },
      { id: 'm9', text: 'Build full-stack clean architecture capstone project', done: true },
      { id: 'm10', text: 'Maintain 4.0 GPA while never compromising Fardh prayers', done: false }
    ],
    associatedEvaluationPeriod: '10-day'
  }
];

export const DEFAULT_EVALUATIONS: PeriodicEvaluation[] = [
  {
    id: 'eval_1',
    type: '10-day',
    periodLabel: '1st Ten Days of Rabi\' al-Thani',
    dateCreated: '2026-09-20',
    overallScore: 88,
    strengths: ['Morning Adhkar consistency (9/10 days)', 'Fajr prayer on time', 'Balancing university labs with Tahajjud'],
    areasToNurture: ['Revise Surah Al-Waqi\'ah before shelf-life expires', 'Take shorter study screen breaks for eye rest'],
    quranRevisionHealthScore: 80,
    linkedGoalIds: ['goal_1', 'goal_3'],
    reflectionSummary: 'Felt deep barakah in study sessions when beginning with Bismillah and making du\'a for comprehension.'
  },
  {
    id: 'eval_2',
    type: 'monthly',
    periodLabel: 'Rabi\' al-Awwal 1448 AH Comprehensive Review',
    dateCreated: '2026-09-15',
    overallScore: 92,
    strengths: ['Completed 30 consecutive days of 1-Page Quran memorization', 'Established 12 Sunnah Rawatib prayers habit', 'Consistent Monday/Thursday fasting'],
    areasToNurture: ['Maintain earlier bedtime after Isha to protect Tahajjud quality', 'Increase Tadabbur reflection depth in Muhasabah diary'],
    quranRevisionHealthScore: 90,
    linkedGoalIds: ['goal_1', 'goal_2'],
    reflectionSummary: 'Alhamdulillah, saw tremendous growth in consistency. The 4-timeblock rhythm starting at Maghrib has eliminated procrastination.'
  },
  {
    id: 'eval_3',
    type: 'quarterly',
    periodLabel: 'Q3 1448 AH (Muharram – Rabi\' al-Awwal) Milestone Review',
    dateCreated: '2026-09-18',
    overallScore: 90,
    strengths: ['Juz 30 revision solidified with zero shelf-life expirations', 'Developed disciplined Software Engineering study schedule alongside Islamic habits', 'Built high habit streak of 24 days'],
    areasToNurture: ['Prepare ahead for final exams sprints without letting Fardh prayers slip', 'Allocate weekend hours for classical Arabic grammar reading'],
    quranRevisionHealthScore: 92,
    linkedGoalIds: ['goal_1', 'goal_2', 'goal_3'],
    reflectionSummary: 'A quarter of profound barakah. Grounding academic code sprints in sacred remembrance has created peace of mind and clarity.'
  },
  {
    id: 'eval_4',
    type: 'yearly',
    periodLabel: '1447 – 1448 AH Annual Spiritual & Academic Legacy Review',
    dateCreated: '2026-09-22',
    overallScore: 94,
    strengths: [
      'Mastered 3 complete Ajza\' of the Holy Quran with firm retention',
      'Never intentionally missed a single Fardh prayer in its prescribed time throughout the entire academic year',
      'Maintained 3.9+ GPA in Software Engineering while upholding Tahajjud and daily adhkar',
      'Completed all Ramadan fasts and 6 Shawwal days with gratitude'
    ],
    areasToNurture: [
      'Begin memorization of Surah Al-Kahf and Surah Maryam for next year\'s legacy goal',
      'Mentor younger sisters in engineering and Islamic habit consistency',
      'Deepen understanding of Tafsir Ibn Kathir alongside computer science honors thesis'
    ],
    quranRevisionHealthScore: 95,
    linkedGoalIds: ['goal_1', 'goal_2', 'goal_3'],
    reflectionSummary: 'Looking back on the entire Hijri year, Allah\'s grace has encompassed every achievement. Balancing rigorous software engineering with the 4 sacred daily time blocks transformed each day into worship (Ibadah).'
  }
];

// ==============================================================
// DEFAULT SOFTWARE ENGINEERING COURSES & STUDY SCHEDULE FOR HANIYA
// ==============================================================

export const DEFAULT_COURSES: CourseClass[] = [
  {
    id: 'course_dsa',
    code: 'SWE-301',
    name: 'Data Structures & Algorithms',
    professor: 'Dr. Tariq Farooq',
    credits: 4,
    color: 'rose',
    syllabusTopics: [
      'Asymptotic Complexity & Big-O Analysis',
      'Binary Search Trees & AVL / Red-Black Trees',
      'Graph Representations & Traversals (BFS, DFS, Dijkstra)',
      'Dynamic Programming & Greedy Paradigms',
      'Advanced Hash Tables & Amortized Analysis'
    ],
    schedule: [
      { dayOfWeek: 1, startTime: '09:00 AM', endTime: '10:30 AM', type: 'Lecture', location: 'Turing Hall 201' },
      { dayOfWeek: 3, startTime: '09:00 AM', endTime: '10:30 AM', type: 'Lecture', location: 'Turing Hall 201' },
      { dayOfWeek: 4, startTime: '02:00 PM', endTime: '04:00 PM', type: 'Lab', location: 'Software Lab 3B' }
    ],
    githubRepoUrl: 'https://github.com/haniya/swe-301-dsa'
  },
  {
    id: 'course_arch',
    code: 'SWE-340',
    name: 'Software Architecture & Design Patterns',
    professor: 'Prof. Elena Wright',
    credits: 3,
    color: 'purple',
    syllabusTopics: [
      'SOLID Principles & Object-Oriented Design',
      'Creational, Structural & Behavioral GoF Patterns',
      'Domain-Driven Design (DDD) & Clean Architecture',
      'Microservices vs Modular Monoliths',
      'Event-Driven Architectures & Message Queues'
    ],
    schedule: [
      { dayOfWeek: 1, startTime: '11:00 AM', endTime: '12:30 PM', type: 'Lecture', location: 'Ada Lovelace Auditorium' },
      { dayOfWeek: 3, startTime: '11:00 AM', endTime: '12:30 PM', type: 'Lecture', location: 'Ada Lovelace Auditorium' }
    ],
    githubRepoUrl: 'https://github.com/haniya/software-architecture'
  },
  {
    id: 'course_db',
    code: 'SWE-320',
    name: 'Database Systems & Query Optimization',
    professor: 'Dr. Amina Al-Mansoor',
    credits: 3,
    color: 'sky',
    syllabusTopics: [
      'Relational Algebra & Normal Forms (1NF through BCNF)',
      'B-Tree & Hash Indexing Internals',
      'Query Execution Plans & Optimization',
      'ACID Concurrency Control & Two-Phase Locking',
      'Distributed Databases & CAP Theorem'
    ],
    schedule: [
      { dayOfWeek: 2, startTime: '10:00 AM', endTime: '11:30 AM', type: 'Lecture', location: 'CS Building 304' },
      { dayOfWeek: 4, startTime: '10:00 AM', endTime: '11:30 AM', type: 'Lecture', location: 'CS Building 304' }
    ]
  },
  {
    id: 'course_os',
    code: 'SWE-350',
    name: 'Operating Systems & Concurrency',
    professor: 'Prof. Marcus Vance',
    credits: 3,
    color: 'amber',
    syllabusTopics: [
      'Process Lifecycle & CPU Scheduling',
      'Threads, Race Conditions & Mutex Locks',
      'Virtual Memory Management & Page Replacement',
      'File System Architectures',
      'Unix System Calls in C'
    ],
    schedule: [
      { dayOfWeek: 2, startTime: '01:30 PM', endTime: '03:00 PM', type: 'Lecture', location: 'Engineering Hall 105' },
      { dayOfWeek: 5, startTime: '09:00 AM', endTime: '10:30 AM', type: 'Lecture', location: 'Engineering Hall 105' }
    ]
  }
];

export const DEFAULT_STUDY_TASKS: StudyTask[] = [
  {
    id: 'st_1',
    courseCode: 'SWE-301',
    title: 'Implement Dijkstra & Priority Queue in C++',
    type: 'Coding Assignment',
    deadlineDate: '2026-10-03',
    deadlineTime: '11:59 PM',
    isCompleted: false,
    priority: 'High',
    estimatedHours: 4,
    notes: 'Include comprehensive unit tests and benchmark against sparse graphs.'
  },
  {
    id: 'st_2',
    courseCode: 'SWE-320',
    title: 'SQL Normalization Lab & Index Optimization',
    type: 'Lab Exercise',
    deadlineDate: '2026-10-05',
    deadlineTime: '05:00 PM',
    isCompleted: false,
    priority: 'Medium',
    estimatedHours: 2.5,
    notes: 'Analyze EXPLAIN query plans before and after composite indexing.'
  },
  {
    id: 'st_3',
    courseCode: 'SWE-340',
    title: 'Design Clean Architecture Microservice Prototype',
    type: 'Sprint / Project',
    deadlineDate: '2026-10-08',
    deadlineTime: '11:59 PM',
    isCompleted: false,
    priority: 'High',
    estimatedHours: 6,
    notes: 'Apply Repository & Unit of Work patterns with TypeScript.'
  },
  {
    id: 'st_4',
    courseCode: 'SWE-301',
    title: 'LeetCode Practice: 5 Tree & Graph Problems',
    type: 'LeetCode Practice',
    deadlineDate: '2026-10-04',
    deadlineTime: '08:00 PM',
    isCompleted: true,
    priority: 'Medium',
    estimatedHours: 2
  },
  {
    id: 'st_5',
    courseCode: 'SWE-350',
    title: 'Review Producer-Consumer Semaphore Problems for Quiz',
    type: 'Exam Preparation',
    deadlineDate: '2026-10-06',
    deadlineTime: '09:00 AM',
    isCompleted: false,
    priority: 'High',
    estimatedHours: 3
  }
];

export const DEFAULT_CALENDAR_TASKS: CalendarScheduledTask[] = [
  {
    id: 'ct_1',
    title: 'Tahajjud Prayer & Surah Al-Mulk Locking',
    category: 'spiritual',
    categoryLabel: 'Spiritual Routine',
    date: new Date().toISOString().split('T')[0], // Scheduled for TODAY
    timeBlockId: 'after_bed',
    isCompleted: false,
    priority: 'High',
    reminderEnabled: true,
    punishmentAmount: 50,
    punishmentCurrency: 'ETB',
    notes: 'Recite at 3:00 AM before dawn with tranquility.'
  },
  {
    id: 'ct_2',
    title: 'Implement Dijkstra Priority Queue Lab',
    category: 'study',
    categoryLabel: 'Software Engineering',
    courseCode: 'SWE-301',
    date: new Date().toISOString().split('T')[0], // Scheduled for TODAY
    timeBlockId: 'after_bed',
    isCompleted: false,
    priority: 'High',
    reminderEnabled: true,
    punishmentAmount: 100,
    punishmentCurrency: 'ETB',
    notes: 'Verify graph edge weights and test with sparse benchmarks.'
  },
  {
    id: 'ct_3',
    title: '30-Minute Cardio & Post-Workout Hydration',
    category: 'health',
    categoryLabel: 'Health & Fitness',
    date: new Date().toISOString().split('T')[0], // Scheduled for TODAY
    timeBlockId: 'after_dhuhr',
    isCompleted: false,
    priority: 'Medium',
    reminderEnabled: true,
    punishmentAmount: 50,
    punishmentCurrency: 'ETB',
    notes: 'Drink 2 full glasses of water afterwards.'
  },
  {
    id: 'ct_4',
    title: 'Study SQL BCNF Normalization & Indexing',
    category: 'study',
    categoryLabel: 'Database Systems',
    courseCode: 'SWE-320',
    date: new Date().toISOString().split('T')[0], // Scheduled for TODAY
    timeBlockId: 'after_dhuhr',
    isCompleted: false,
    priority: 'Medium',
    reminderEnabled: true,
    punishmentAmount: 100,
    punishmentCurrency: 'ETB',
    notes: 'Analyze EXPLAIN query plans.'
  },
  {
    id: 'ct_5',
    title: 'Family Dinner & Weekly Groceries Errands',
    category: 'personal',
    categoryLabel: 'Personal & Home',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    timeBlockId: 'before_bed',
    isCompleted: false,
    priority: 'Medium',
    reminderEnabled: true,
    punishmentAmount: 50,
    punishmentCurrency: 'ETB',
    notes: 'Pick up fresh dates, almonds, and study stationery.'
  },
  {
    id: 'ct_6',
    title: 'Clean Architecture Microservice Interface Design',
    category: 'work',
    categoryLabel: 'Engineering Project',
    courseCode: 'SWE-340',
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    timeBlockId: 'after_bed',
    isCompleted: false,
    priority: 'High',
    reminderEnabled: true,
    punishmentAmount: 100,
    punishmentCurrency: 'ETB'
  }
];

export const DEFAULT_HABIT_STREAK: HabitStreakData = {
  currentStreak: 14,
  longestStreak: 21,
  lastCompletedDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
  history: [
    { date: '2026-09-28', completedBlocks: ['before_bed', 'after_bed', 'before_dhuhr', 'after_dhuhr'], isFullDayCompleted: true },
    { date: '2026-09-29', completedBlocks: ['before_bed', 'after_bed', 'before_dhuhr', 'after_dhuhr'], isFullDayCompleted: true },
    { date: '2026-09-30', completedBlocks: ['before_bed', 'after_bed', 'before_dhuhr', 'after_dhuhr'], isFullDayCompleted: true }
  ]
};

