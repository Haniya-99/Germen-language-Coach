export type SpiritualHeartState = 
  | 'Peaceful (Itminan)' 
  | 'Khushu\'' 
  | 'Striving (Mujahadah)' 
  | 'Distracted' 
  | 'Heavy Heart (Tawbah)' 
  | 'Radiant (Shukr)';

// The German Language Intensive Study Day is classified in 4 Dedicated Study Sprints:
// Sprint 1: Wortschatz (06:30 AM - 09:00 AM) -> Inputting & memorizing new vocabulary
// Sprint 2: Grammatik (09:00 AM - 01:00 PM) -> Structural rules, article cases & sentence configs
// Sprint 3: Aktives Lesen (01:00 PM - 04:30 PM) -> Raw textbook dialogues & chapter exercises
// Sprint 4: Wiederholung (04:30 PM - 06:30 PM Maghrib) -> Active recall testing, review & listening
export type TimeBlockId = 
  | 'wortschatz' 
  | 'grammatik' 
  | 'aktives_lesen' 
  | 'wiederholung'
  // Legacy aliases supported for smooth rollover:
  | 'before_bed' 
  | 'after_bed' 
  | 'before_dhuhr' 
  | 'after_dhuhr';

export type ThemeMode = 'day' | 'night';

// ==============================================================
// TEXTBOOK CORE ENGINE & AI TUTOR TYPES
// ==============================================================

export interface TextbookVocabTerm {
  german: string;
  article?: 'der' | 'die' | 'das';
  plural?: string;
  english: string;
  exampleSentence?: string;
}

export interface TextbookGrammarRule {
  ruleName: string;
  summary: string;
  examples: string[];
}

export interface TextbookDialogueTurn {
  speaker: string;
  textGerman: string;
  textEnglish?: string;
}

export interface TextbookChapter {
  id: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  rawText: string;
  vocabTerms: TextbookVocabTerm[];
  grammarRules: TextbookGrammarRule[];
  dialogues: TextbookDialogueTurn[];
  exercisePrompts: string[];
  dateLoaded: string;
  isCompleted: boolean;
}

export interface LearnedConcept {
  id: string;
  term: string;
  explanation: string;
  category: 'vocabulary' | 'grammar' | 'idiom' | 'Wortschatz' | 'Grammatik';
  gender?: 'der' | 'die' | 'das';
  masteryLevel?: number; // 1 to 100 percentage or 1 to 5
  chapterOrigin?: string;
  lastReviewedDate?: string;
  recallSuccessCount?: number;
  dateLearned?: string;
  timesReviewed?: number;
}

export interface ChapterMasteryLog {
  id: string;
  chapterId: string;
  chapterTitle: string;
  masteredItemsCount: number;
  totalConcepts: number;
  dateMastered: string;
  injectedReviewCount: number;
}

export interface TutorChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  isErrorCorrection?: boolean;
  errorDissection?: {
    detectedError: string;
    grammarRule: string;
    nativePhrasing: string;
    correctionPrompt: string;
  };
  masteredConcept?: {
    term: string;
    explanation: string;
  };
  recalledConceptsInjected?: string[];
  questionType?: 'translation' | 'sentence_construction' | 'fill_in_the_blank' | 'recall_check';
}

export interface TimeBlockItem {
  id: string;
  title: string;
  category: 'Wortschatz' | 'Grammatik' | 'Lesen' | 'Wiederholung' | 'Salah' | 'Adhkar' | 'Quran' | 'Knowledge' | 'Vitality' | 'Habit';
  note?: string;
  isCompletedToday: boolean;
  tasbeehTarget?: number;
  tasbeehCount?: number;
  punishmentAmount?: number; // In Ethiopian Birr (ETB) if uncompleted and time is over
  punishmentCurrency?: string; // 'ETB'
  punishmentSettled?: boolean; // True if penalty has been paid as Sadaqah
  punishmentPaidDate?: string;
  punishmentPaidNote?: string;
}

export interface PunishmentPaymentRecord {
  id: string;
  date: string; // ISO string or YYYY-MM-DD
  amountETB: number;
  paymentMethod: 'telebirr' | 'cbe_birr' | 'cash_sadaqah' | 'masjid_box' | 'other';
  methodLabel: string;
  recipientOrCause?: string; // e.g. "Telebirr donation to orphan fund", "Local masjid box"
  notes?: string;
  taskTitles: string[];
  taskIds: string[];
}

export interface HistoricalOverduePenalty {
  id: string;
  source: 'timeblock' | 'calendar' | 'study' | 'quran_hourly';
  originalItemId: string;
  taskTitle: string;
  blockId: TimeBlockId;
  blockName: string;
  category?: string;
  punishmentAmount: number; // in ETB
  punishmentCurrency: string; // 'ETB'
  punishmentSettled: boolean;
  dateIncurred: string; // YYYY-MM-DD
  islamicDayLabel?: string;
  reason: string;
  paidDate?: string;
  paidNote?: string;
}

export interface TimeBlock {
  id: TimeBlockId;
  name: string;
  subtitle: string;
  timeRange: string;
  iconName: string;
  themeColor: string;
  intention: string;
  items: TimeBlockItem[];
}

export type SurahStatus = 'Memorizing' | 'Memorized' | 'Needs Revision';

export interface QuranSurahItem {
  id: string;
  surahNumber: number;
  nameEnglish: string;
  nameArabic: string;
  totalAyahs: number;
  memorizedAyahs: number;
  status: SurahStatus;
  lastReviewedDate: string; // YYYY-MM-DD
  reviewCycleDays: number; // Shelf-life before it expires and needs review (e.g. 7 days)
  prerequisiteSurahId?: string; // Optional prerequisite surah
  category: 'Juz 30' | 'Special Virtues' | 'Personal Goal';
}

export interface FastingDebtItem {
  id: string;
  title: string;
  type: 'Qada (Missed Ramadan)' | 'Shawwal Six' | 'Monday/Thursday' | 'Ayyam al-Beed' | 'Nadhr (Vow)';
  daysTotal: number;
  daysCompleted: number;
  deadlineDate?: string;
}

export interface SpiritualGoalMilestone {
  id: string;
  title?: string;
  text?: string;
  done: boolean;
}

export interface SpiritualGoal {
  id: string;
  title: string;
  category: 'Quran Memorization' | 'Daily Tahajjud' | 'Knowledge / Study' | 'Character & Akhlaq' | 'Quran' | 'Habits' | 'Knowledge & Books';
  targetDate: string;
  progress: number; // 0 - 100
  milestones: SpiritualGoalMilestone[];
  notes?: string;
  associatedEvaluationPeriod?: string;
}

export interface MuhasabahEntry {
  id: string;
  date: string; // YYYY-MM-DD (Islamic day reference)
  rating: number; // 1 to 5 stars
  heartState: SpiritualHeartState[];
  gratitudeList: string[];
  secretGoodDeed?: string;
  reflectionNotes: string;
  photoUrl?: string; // Photo of prayer nook, Quran, or aesthetic sticker
  timeBlocksCompleted: {
    before_bed: boolean;
    after_bed: boolean;
    before_dhuhr: boolean;
    after_dhuhr: boolean;
  };
  mercyModeActive?: boolean; // Menstrual cycle rest exemption
  waterCups: number; // Out of 8 cups (Amanah of the body)
  duasAnswered?: string;
}

export interface IslamicNotification {
  id: string;
  title: string;
  message: string;
  category: 'fasting' | 'timeblock' | 'sunset' | 'jummuah' | 'quran_expiry' | 'mercy_mode' | 'affirmation' | 'study' | 'calendar_task';
  timestamp: string;
  read: boolean;
  actionRoute?: string;
}

export interface DashboardWidget {
  id: string;
  type: 
    | 'timeblock-progress' 
    | 'context-alert' 
    | 'streak-tracker' 
    | 'tasbeeh-quick' 
    | 'quran-shelf-life' 
    | 'sunset-countdown' 
    | 'daily-wisdom' 
    | 'water-vitality'
    | 'study-schedule'
    | 'hourly-quran'
    | 'page-memorization'
    | 'goals-progress';
  title: string;
  enabled: boolean;
  position: number;
}

// ==============================================================
// 1-PAGE CUSTOM MEMORISATION PER DAY & HOURLY BREAKDOWN
// ==============================================================

export interface PageAyah {
  numberInSurah: number;
  arabicText: string;
  translation: string;
  transliteration?: string;
  audioUrl?: string;
}

export interface HourlyPageAllocation {
  hour: number; // 0-23
  timeLabel: string; // e.g. "07:00 PM"
  phase?: 'maghrib_start' | 'dawn_morning' | 'after_dhuhr_consolidation';
  phaseLabel?: string;
  ayahNumbers: number[]; // e.g. [1, 2]
  arabicSnippet: string;
  translationSnippet: string;
  isCompleted: boolean;
  isConsolidation?: boolean;
}

export interface DailyPageMemorization {
  id: string;
  pageNumber: number; // 1 to 604
  surahNumber: number;
  surahNameEnglish: string;
  surahNameArabic: string;
  juzNumber: number;
  ayahs: PageAyah[];
  totalAyahsOnPage: number;
  completedAyahNumbers: number[];
  hourlyAllocations: HourlyPageAllocation[];
  isPageCompleted: boolean;
  repeatTargetPerAyah: number; // default 5x
  dateAssigned: string; // Islamic date or YYYY-MM-DD
  afterDhuhrCompletedHours?: number[]; // [13, 14, 15, 16, 17, 18] hours where full page was recited
  afterDhuhrRecitationsCount?: number; // total count of full-page recitations done after Dhuhr
}

// ==============================================================
// HOURLY QURAN MICRO-SESSIONS DATA TYPES
// ==============================================================

export interface HourlyQuranConfig {
  enabled: boolean;
  sleepStartHour: number; // 0-23 (e.g. 22 for 10:00 PM, or 10 for 10:00 AM)
  sleepEndHour: number;   // 0-23 (e.g. 3 for 03:00 AM)
  ayahsPerHour: number;   // 1 or 2 ayahs (or custom)
  activeSurahNumber: number; // e.g. 67 (Al-Mulk), 18 (Al-Kahf), 55 (Ar-Rahman)
  surahNameEnglish: string;
  surahNameArabic: string;
  activePageNumber?: number; // 1 to 604: custom page from Quran
  customExcludedHours?: number[]; // Optional custom sleep hours array (0-23)
  syncWithDailyPage?: boolean;
  punishmentPerMissedHour?: number; // Ethiopian Birr (ETB) fine per missed waking hour, default 10 ETB
  punishmentCurrency?: string; // 'ETB'
}

export interface HourlyAyahItem {
  id: string;
  hour: number; // 0 to 23
  timeLabel: string; // e.g. "09:00 AM"
  isSleepingHour: boolean;
  pageNumber?: number;
  surahNumber: number;
  surahNameEnglish: string;
  surahNameArabic: string;
  ayahNumberFrom: number;
  ayahNumberTo: number;
  arabicText: string;
  translation: string;
  tadabburReflection: string;
  audioUrl?: string;
  isCompletedToday: boolean;
  repeatCount?: number;
  isConsolidationHour?: boolean;
}

export interface PeriodicEvaluation {
  id: string;
  type: '10-day' | 'monthly' | 'quarterly' | 'yearly';
  periodLabel: string;
  dateCreated: string;
  overallScore: number; // 1 - 100
  strengths: string[];
  areasToNurture: string[];
  quranRevisionHealthScore: number; // % of surahs fresh
  linkedGoalIds: string[];
  reflectionSummary: string;
}

// ==============================================================
// SOFTWARE ENGINEERING STUDENT & ACADEMIC SCHEDULE DATA TYPES
// ==============================================================

export interface ClassScheduleSlot {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 5 = Friday, 6 = Saturday
  startTime: string; // e.g. "09:00 AM"
  endTime: string; // e.g. "10:30 AM"
  type: 'Lecture' | 'Lab' | 'Tutorial' | 'Code Review';
  location: string; // e.g. "Turing Hall 302" or "Online / IDE"
}

export interface CourseClass {
  id: string;
  code: string; // e.g. "SWE-301"
  name: string; // e.g. "Data Structures & Algorithms"
  professor: string;
  credits: number;
  color: string; // e.g. "rose", "purple", "sky", "emerald"
  syllabusTopics: string[];
  schedule: ClassScheduleSlot[];
  githubRepoUrl?: string;
}

export interface StudyTask {
  id: string;
  courseCode: string;
  title: string;
  type: 'Coding Assignment' | 'Sprint / Project' | 'Exam Preparation' | 'Lab Exercise' | 'LeetCode Practice';
  deadlineDate: string; // YYYY-MM-DD
  deadlineTime?: string; // e.g. "11:59 PM"
  isCompleted: boolean;
  priority: 'High' | 'Medium' | 'Low';
  estimatedHours: number;
  notes?: string;
  scheduledTimeBlock?: TimeBlockId;
  reminderTriggered?: boolean;
  punishmentAmount?: number; // In Ethiopian Birr (ETB)
  punishmentCurrency?: string; // 'ETB'
  punishmentSettled?: boolean; // True if penalty has been paid as Sadaqah
  punishmentPaidDate?: string;
  punishmentPaidNote?: string;
}

export interface BlockTemplateItem {
  id?: string;
  title: string;
  category: 'Wortschatz' | 'Grammatik' | 'Lesen' | 'Wiederholung' | 'Salah' | 'Adhkar' | 'Quran' | 'Knowledge' | 'Vitality' | 'Habit';
  tasbeehTarget?: number;
  note?: string;
  punishmentAmount?: number; // in Ethiopian Birr
  punishmentCurrency?: string; // 'ETB'
}

export interface TimeBlockTemplate {
  id: string;
  name: string;
  description: string;
  blockId: TimeBlockId;
  isPrebuilt?: boolean;
  items: BlockTemplateItem[];
}

export type CalendarTaskCategory = 
  | 'study' 
  | 'spiritual' 
  | 'health' 
  | 'work' 
  | 'personal' 
  | 'custom';

export interface CalendarScheduledTask {
  id: string;
  title: string;
  category?: CalendarTaskCategory; // 'study' | 'spiritual' | 'health' | 'work' | 'personal' | 'custom'
  categoryLabel?: string; // Custom label e.g. "Quran", "Gym", "Errands", "Coding"
  courseCode?: string; // Optional now: specific course code if it's a university study task
  date: string; // YYYY-MM-DD
  timeBlockId: TimeBlockId;
  isCompleted: boolean;
  priority: 'High' | 'Medium' | 'Low';
  reminderEnabled: boolean;
  notes?: string;
  punishmentAmount?: number; // In Ethiopian Birr (ETB)
  punishmentCurrency?: string; // 'ETB'
  punishmentSettled?: boolean;
  punishmentPaidDate?: string;
  punishmentPaidNote?: string;
}

export interface StudySessionLog {
  id: string;
  courseCode: string;
  topic: string;
  durationMinutes: number;
  dateCompleted: string;
  recitedDuaForKnowledge: boolean; // "Rabbi zidni 'ilma"
  keyLearnings: string;
}

// ==============================================================
// HABIT STREAK & CONSISTENCY COUNTER
// ==============================================================

export interface HabitStreakData {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string; // YYYY-MM-DD or Islamic day key
  history: {
    date: string;
    completedBlocks: TimeBlockId[];
    isFullDayCompleted: boolean;
  }[];
}

// ==============================================================
// MULTI-DEVICE SYNCHRONIZATION DATA TYPES
// ==============================================================

export interface SyncPayload {
  syncKey: string;
  version: number;
  timestamp: number;
  deviceName?: string;
  theme: ThemeMode;
  timeBlocks: TimeBlock[];
  surahs: QuranSurahItem[];
  fastingDebts: FastingDebtItem[];
  goals: SpiritualGoal[];
  courses: CourseClass[];
  tasks: StudyTask[];
  calendarTasks: CalendarScheduledTask[];
  pageMemorization: DailyPageMemorization;
  streakData: HabitStreakData;
  hourlyConfig: HourlyQuranConfig;
  completedHourly: number[];
  muhasabahEntries: MuhasabahEntry[];
}
