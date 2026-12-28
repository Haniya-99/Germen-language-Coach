import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Heart, Sun, Moon, Calendar, 
  AlertTriangle, RefreshCw, Eye, Quote, ChevronRight, 
  Layers, Smile, CheckCircle, Flame, Star, Coffee, 
  Compass, Clock, BookOpen, Bell, ArrowRight, ShieldCheck, 
  Droplets, Trophy, Laptop, Check, Award, Bookmark, Coins
} from 'lucide-react';

import { 
  DashboardWidget, TimeBlock, QuranSurahItem, 
  SpiritualGoal, MuhasabahEntry, TimeBlockId, CourseClass, StudyTask,
  HourlyQuranConfig, HourlyAyahItem, DailyPageMemorization, HabitStreakData, ThemeMode 
} from '../types';
import { getHijriDateInfo, getSunsetCountdown, getIslamicDayCycle, ISLAMIC_WEEKDAYS, getIslamicWeekday } from '../utils/hijriCalendar';
import { generate24HourQuranSessions, DEFAULT_HOURLY_QURAN_CONFIG } from '../data/hourlyQuranData';
import { DEFAULT_HABIT_STREAK } from '../data/defaultIslamicData';
import { DEFAULT_PAGE_MEMORIZATION } from '../data/quranPagesLibrary';
import { PunishmentSummary, formatETB } from '../utils/punishmentService';

interface DashboardProps {
  timeBlocks: TimeBlock[];
  surahs: QuranSurahItem[];
  goals: SpiritualGoal[];
  muhasabahEntries: MuhasabahEntry[];
  mercyModeActive: boolean;
  onToggleMercyMode: () => void;
  onAddWater: (cups: number) => void;
  setActiveTab: (tab: string) => void;
  onSelectTimeBlock: (blockId: TimeBlockId) => void;
  onCheckItem: (blockId: TimeBlockId, itemId: string) => void;
  onUpdateGoalProgress?: (goalId: string, delta: number) => void;
  onToggleGoalMilestone?: (goalId: string, milestoneId: string) => void;
  courses?: CourseClass[];
  tasks?: StudyTask[];
  hourlyConfig?: HourlyQuranConfig;
  completedHourly?: number[];
  onToggleHourCompleted?: (hour: number) => void;
  pageMemorization?: DailyPageMemorization;
  streakData?: HabitStreakData;
  punishmentSummary?: PunishmentSummary;
  onOpenPunishmentModal?: (blockId?: TimeBlockId) => void;
  theme?: ThemeMode;
}

const ISLAMIC_WISDOM_QUOTES = [
  { text: "Take advantage of five before five: your youth before your old age, your health before your sickness, your wealth before your poverty, your free time before your preoccupation, and your life before your death.", author: "Prophet Muhammad ﷺ" },
  { text: "Verily, in the remembrance of Allah do hearts find rest.", author: "Surah Ar-Ra'd (13:28)" },
  { text: "The most beloved deeds to Allah are those that are consistent, even if they are small.", author: "Sahih al-Bukhari" },
  { text: "Indeed, my prayer, my rites of sacrifice, my living and my dying are for Allah, Lord of the worlds.", author: "Surah Al-An'am (6:162)" },
  { text: "When you build software and solve algorithms with pure intention (Ihsan), your study becomes an act of worship.", author: "Spiritual Reflection for Haniya" },
  { text: "Rabbi zidni 'ilma — 'My Lord, increase me in knowledge.' Balance your intellect with prayer and humility.", author: "Sacred Academic Wisdom" }
];

export default function Dashboard({
  timeBlocks,
  surahs,
  goals,
  muhasabahEntries,
  mercyModeActive,
  onToggleMercyMode,
  onAddWater,
  setActiveTab,
  onSelectTimeBlock,
  onCheckItem,
  onUpdateGoalProgress,
  onToggleGoalMilestone,
  courses = [],
  tasks = [],
  hourlyConfig = DEFAULT_HOURLY_QURAN_CONFIG,
  completedHourly = [],
  onToggleHourCompleted,
  pageMemorization = DEFAULT_PAGE_MEMORIZATION,
  streakData = DEFAULT_HABIT_STREAK,
  punishmentSummary,
  onOpenPunishmentModal,
  theme = 'day'
}: DashboardProps) {
  const isNight = theme === 'night';

  // Widget customization state
  const [widgets, setWidgets] = useState<DashboardWidget[]>(() => {
    const saved = localStorage.getItem('islamic_widgets_v3');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'streak', type: 'streak-tracker', title: 'Daily Habit Streak Counter', enabled: true, position: 1 },
      { id: 'page-memo', type: 'page-memorization', title: '1-Page Daily Quran Memorisation', enabled: true, position: 2 },
      { id: 'goals', type: 'goals-progress', title: 'Spiritual Goals & Progress Tracker', enabled: true, position: 3 },
      { id: '1', type: 'context-alert', title: 'Daily Spiritual Focus', enabled: true, position: 4 },
      { id: '2', type: 'timeblock-progress', title: 'Active Time-Block Progress', enabled: true, position: 5 },
      { id: '9', type: 'study-schedule', title: 'Software Engineering & Classes', enabled: true, position: 6 },
      { id: '3', type: 'sunset-countdown', title: 'Sunset Accountability', enabled: true, position: 7 },
      { id: '4', type: 'tasbeeh-quick', title: 'Digital Quick Dhikr', enabled: true, position: 8 },
      { id: '5', type: 'quran-shelf-life', title: 'Quran Revision Shelf-Life', enabled: true, position: 9 },
      { id: '7', type: 'water-vitality', title: 'Vitality & Hydration Amanah', enabled: true, position: 10 },
      { id: '8', type: 'daily-wisdom', title: 'Daily Sacred Wisdom', enabled: true, position: 11 },
    ];
  });

  const [showWidgetConfig, setShowWidgetConfig] = useState(false);
  const [previewPostMaghrib, setPreviewPostMaghrib] = useState<boolean | null>(null);
  
  // Day starts at Maghrib: compute active Islamic day
  const islamicWeekday = getIslamicWeekday(new Date(), previewPostMaghrib ?? undefined);
  const [selectedDayIndex, setSelectedDayIndex] = useState(islamicWeekday.dayIndex);
  const [quickTasbeehCount, setQuickTasbeehCount] = useState(33);
  const [quickTasbeehPhrase, setQuickTasbeehPhrase] = useState('SubhanAllah');
  const [quoteIndex, setQuoteIndex] = useState(0);

  const hijri = getHijriDateInfo();
  const sunsetInfo = getSunsetCountdown();
  const dayCycle = getIslamicDayCycle();

  useEffect(() => {
    localStorage.setItem('islamic_widgets_v2', JSON.stringify(widgets));
  }, [widgets]);

  useEffect(() => {
    const idx = Math.floor(Math.random() * ISLAMIC_WISDOM_QUOTES.length);
    setQuoteIndex(idx);
  }, []);

  // Calculate overall habit completion today
  const allItems = timeBlocks.flatMap(b => b.items);
  const completedItems = allItems.filter(i => i.isCompletedToday);
  const completionPercentage = allItems.length > 0 
    ? Math.round((completedItems.length / allItems.length) * 100) 
    : 0;

  // Active time block based on Islamic Day cycle (4 blocks)
  const activeTimeBlock = timeBlocks.find(b => b.id === dayCycle.activeBlockId) || timeBlocks[0];

  // Surahs expiring / needs revision count
  const expiringSurahs = surahs.filter(s => {
    if (s.status === 'Needs Revision') return true;
    const lastRev = new Date(s.lastReviewedDate);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - lastRev.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays >= s.reviewCycleDays;
  });

  // Today's water from latest journal
  const todayEntry = muhasabahEntries.find(e => e.date === new Date().toISOString().split('T')[0]);
  const waterCups = todayEntry ? todayEntry.waterCups : 4;

  const toggleWidget = (id: string) => {
    setWidgets(widgets.map(w => w.id === id ? { ...w, enabled: !w.enabled } : w));
  };

  const handleIncrementQuickTasbeeh = () => {
    setQuickTasbeehCount(prev => prev + 1);
  };

  const resetQuickTasbeeh = () => {
    setQuickTasbeehCount(0);
  };

  // Check 4-sprint completion status for streak
  const blockCompletionStatus: Record<string, boolean> = {
    wortschatz: (timeBlocks.find(b => b.id === 'wortschatz' || b.id === 'after_bed')?.items.every(i => i.isCompletedToday)) ?? false,
    grammatik: (timeBlocks.find(b => b.id === 'grammatik' || b.id === 'before_dhuhr')?.items.every(i => i.isCompletedToday)) ?? false,
    aktives_lesen: (timeBlocks.find(b => b.id === 'aktives_lesen' || b.id === 'after_dhuhr')?.items.every(i => i.isCompletedToday)) ?? false,
    wiederholung: (timeBlocks.find(b => b.id === 'wiederholung' || b.id === 'before_bed')?.items.every(i => i.isCompletedToday)) ?? false,
  };
  const completedBlocksCount = Object.values(blockCompletionStatus).filter(Boolean).length;
  const isFullDayCompletedToday = completedBlocksCount === 4;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* ============================================================== */}
      {/* 1. SPIRITUAL & TEMPORAL HEADER                                 */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs transition-colors ${
        isNight 
          ? 'bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-br from-white via-[#FFF9FB] to-white border-[#FFE4ED] text-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FF85A2] text-white tracking-wider flex items-center gap-1 shadow-2xs">
                <span>DeutschKurs Coach 🇩🇪</span>
              </span>
              <span className="text-xs font-semibold text-slate-400">
                Intensive German Language & Active Recall Hub
              </span>
            </div>

            <h1 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display">
              Assalamu Alaikum, Haniya! 🌸
            </h1>

            {/* Cross-referenced Dual Calendar Header (Gregorian & German Study Streak Tracker) */}
            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs md:text-sm text-slate-600 dark:text-slate-300">
              <span className="font-bold">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="font-extrabold text-[#FF85A2] flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0F5] dark:bg-slate-800 border border-[#FFD1DC] dark:border-slate-700 shadow-2xs">
                <Flame className="w-3.5 h-3.5 fill-[#FF85A2] text-[#FF85A2]" />
                <span>German Study Streak: {streakData.currentStreak || 14} Days Unbroken Momentum 🔥</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Mercy Mode Toggle */}
            <button
              onClick={onToggleMercyMode}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs ${
                mercyModeActive 
                  ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-300' 
                  : 'bg-white dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#FF85A2]'
              }`}
            >
              <Heart className={`w-4 h-4 ${mercyModeActive ? 'text-purple-500 fill-purple-500' : 'text-[#FF85A2]'}`} />
              <span>{mercyModeActive ? 'Mercy Mode Active 🌸' : 'Mercy Mode'}</span>
            </button>

            <button
              onClick={() => setShowWidgetConfig(!showWidgetConfig)}
              className="p-2.5 bg-white dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#FF85A2] rounded-2xl transition cursor-pointer shadow-xs"
              title="Customize Widgets"
            >
              <Layers className="w-5 h-5 text-[#FF85A2]" />
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* ISLAMIC DAY CYCLE (MAGHRIB TO MAGHRIB) BANNER                  */}
        {/* ============================================================== */}
        <div className="mt-5 p-4 rounded-2xl bg-[#FFF0F5]/80 dark:bg-slate-800/80 border border-[#FFD1DC] dark:border-slate-700">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs mb-2">
            <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
              <Sun className="w-4 h-4 text-amber-500" />
              <span>24h Islamic Day: Started at Maghrib (06:30 PM)</span>
              <span className="text-slate-400 font-normal hidden sm:inline">•</span>
              <span className="text-[#FF85A2] font-semibold">{dayCycle.hoursRemainingUntilNextMaghrib}h remaining until next Islamic day</span>
            </div>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-700 text-[#FF85A2]">
              {dayCycle.cycleProgressPercent}% of 24h Cycle Complete
            </span>
          </div>

          <div className="w-full bg-white dark:bg-slate-900 h-2.5 rounded-full overflow-hidden p-0.5 border border-[#FFE4ED] dark:border-slate-700">
            <div 
              className="h-full bg-gradient-to-r from-[#FF85A2] via-purple-400 to-[#FFA4BA] rounded-full transition-all duration-300"
              style={{ width: `${dayCycle.cycleProgressPercent}%` }}
            />
          </div>
        </div>

        {/* Macro-Timeline Progress Indicator */}
        <div className="mt-5 pt-4 border-t border-[#FFE4ED]/70 dark:border-slate-700/70">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs mb-2 gap-1">
            <div className="flex items-center gap-2 font-medium">
              <Clock className="w-4 h-4 text-[#FF85A2]" />
              <span className="font-bold text-[#FF85A2]">Macro-Timeline:</span>
              <span>{hijri.macroTimeline.description}</span>
            </div>
            <span className="text-[11px] font-bold text-[#7C6ACF] bg-[#F5F3FF] dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-[#E9E1FF] dark:border-slate-700">
              {hijri.macroTimeline.progressPercentage}% of 10-day block complete
            </span>
          </div>

          <div className="w-full bg-white/90 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden p-0.5 border border-[#FFE4ED] dark:border-slate-700 flex gap-1">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-full rounded-full transition-all duration-300 ${
                  i < hijri.macroTimeline.dayInSegment
                    ? 'bg-gradient-to-r from-[#FF85A2] to-[#FFA4BA]'
                    : 'bg-[#FFF0F5] dark:bg-slate-800'
                }`}
                title={`Day ${i + 1} of 10`}
              />
            ))}
          </div>
        </div>

        {/* Weekday Matrix (Starts at Maghrib) */}
        <div className="mt-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Weekly Spiritual Matrix
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2] border border-[#FFD1DC] dark:border-slate-700">
                  Day Starts at Maghrib 🌅
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                {islamicWeekday.isPastMaghrib
                  ? `🌙 Maghrib has entered (06:30 PM): The Islamic day has advanced to ${islamicWeekday.name} (${islamicWeekday.full}).`
                  : `Currently in the daytime of ${islamicWeekday.name}. At Maghrib (06:30 PM), the matrix automatically advances to the next day.`}
              </p>
            </div>

            {/* Quick Test / Preview Toggle for Maghrib Cycle */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  const nextState = previewPostMaghrib === null ? !islamicWeekday.isPastMaghrib : !previewPostMaghrib;
                  setPreviewPostMaghrib(nextState);
                  const updated = getIslamicWeekday(new Date(), nextState);
                  setSelectedDayIndex(updated.dayIndex);
                }}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-xl border transition cursor-pointer flex items-center gap-1 shadow-2xs ${
                  (previewPostMaghrib ?? islamicWeekday.isPastMaghrib)
                    ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
                title="Toggle between daylight and post-Maghrib status to preview how the matrix shifts"
              >
                <Moon className="w-3 h-3 text-purple-500" />
                <span>
                  {(previewPostMaghrib ?? islamicWeekday.isPastMaghrib) ? 'Maghrib Entered (Active)' : 'Simulate Maghrib'}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {ISLAMIC_WEEKDAYS.map((day) => {
              const isIslamicActive = islamicWeekday.dayIndex === day.dayIndex;
              const isSelected = selectedDayIndex === day.dayIndex;
              const isGregorianToday = new Date().getDay() === day.dayIndex;

              return (
                <button
                  key={day.dayIndex}
                  onClick={() => setSelectedDayIndex(day.dayIndex)}
                  className={`p-2.5 rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer border relative ${
                    isSelected 
                      ? 'bg-white dark:bg-slate-800 border-[#FF85A2] shadow-md ring-2 ring-[#FF85A2]/30'
                      : isIslamicActive
                        ? 'bg-gradient-to-b from-[#FFF0F5] to-white dark:from-slate-800 dark:to-slate-800/90 border-[#FF85A2] text-slate-800 dark:text-slate-100 shadow-xs'
                        : isGregorianToday && !islamicWeekday.isPastMaghrib
                          ? 'bg-[#FFF0F5] dark:bg-slate-800/80 border-[#FFD1DC] dark:border-slate-600 text-slate-700 dark:text-slate-100'
                          : isNight ? 'bg-slate-800/40 border-slate-700 text-slate-400' : 'bg-white/60 border-slate-100 text-slate-500'
                  }`}
                >
                  {isIslamicActive && (
                    <span className="absolute -top-1.5 -right-1 text-[8px] font-bold px-1.5 py-0.2 rounded-full bg-[#FF85A2] text-white shadow-2xs">
                      Active 🌙
                    </span>
                  )}

                  <span className={`text-[10px] font-semibold uppercase ${
                    isSelected ? 'text-[#FF85A2]' : isIslamicActive ? 'text-[#FF85A2] font-bold' : 'text-slate-400'
                  }`}>
                    {day.short}
                  </span>
                  
                  <span className={`text-xs md:text-sm font-bold mt-0.5 ${
                    isSelected || isIslamicActive ? 'text-slate-800 dark:text-slate-100' : ''
                  }`}>
                    {day.name.slice(0, 3)}
                  </span>

                  <span className="text-[9px] text-slate-400 dark:text-slate-500 truncate max-w-full">
                    {day.full.split(' ')[0]}
                  </span>

                  <div className="mt-1 flex items-center gap-1">
                    {day.isSunnahFast && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Sunnah Fast Day (Mon/Thu)" />
                    )}
                    {day.isJummuah && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#A78BFA]" title="Blessed Jummu'ah" />
                    )}
                    {isIslamicActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF85A2] animate-pulse" title="Active Islamic Day" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Day Context & Spiritual Details Card */}
          {(() => {
            const currentSelected = ISLAMIC_WEEKDAYS.find(w => w.dayIndex === selectedDayIndex) || ISLAMIC_WEEKDAYS[0];
            const isCurrentlyActiveDay = currentSelected.dayIndex === islamicWeekday.dayIndex;

            return (
              <div className="mt-3 p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    currentSelected.isJummuah
                      ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/60 dark:text-purple-300'
                      : currentSelected.isSunnahFast
                        ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/60 dark:text-emerald-300'
                        : 'bg-[#FFF0F5] text-[#FF85A2] dark:bg-slate-700'
                  }`}>
                    <Moon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-800 dark:text-slate-100">
                        {currentSelected.name} ({currentSelected.full})
                      </span>
                      {isCurrentlyActiveDay && (
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-[#FF85A2] text-white">
                          Current Islamic Day {islamicWeekday.isPastMaghrib ? '(Post-Maghrib)' : ''}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {currentSelected.isJummuah && "Blessed Laylatul & Yawmul Jumu'ah: Recite Surah Al-Kahf, increase Salawat on the Prophet ﷺ, and seek the hour of answered du'a."}
                      {currentSelected.isSunnahFast && "Beloved Sunnah Fasting Day: Deeds are raised to Allah. Renew fasting intention from Maghrib."}
                      {!currentSelected.isJummuah && !currentSelected.isSunnahFast && "Consistent devotion across the 4 sacred daily time blocks starting at Maghrib."}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">
                    Cycle: Maghrib (6:30 PM) to Maghrib
                  </span>
                </div>
              </div>
            );
          })()}
        </div>

      </div>

      {/* Widget Customizer Modal Dropdown */}
      <AnimatePresence>
        {showWidgetConfig && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`rounded-3xl p-6 border shadow-sm space-y-4 ${
              isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Personalize Your Dashboard Widgets</h3>
                <p className="text-xs text-slate-400">Toggle the modules you want active on your spiritual home screen.</p>
              </div>
              <button
                onClick={() => setShowWidgetConfig(false)}
                className="text-xs font-semibold text-[#FF85A2] hover:underline"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {widgets.map(w => (
                <button
                  key={w.id}
                  onClick={() => toggleWidget(w.id)}
                  className={`p-3 rounded-2xl border text-xs font-semibold text-left transition flex items-center justify-between cursor-pointer ${
                    w.enabled 
                      ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] text-[#FF85A2]' 
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-400'
                  }`}
                >
                  <span className="truncate">{w.title}</span>
                  <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[9px] ${
                    w.enabled ? 'bg-[#FF85A2] text-white border-[#FF85A2]' : 'border-slate-300'
                  }`}>
                    {w.enabled ? '✓' : ''}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* DISCIPLINE FINE & SADAQAH ACCOUNTABILITY ALERT (ETHIOPIAN BIRR) */}
      {/* ============================================================== */}
      {punishmentSummary && punishmentSummary.outstandingETB > 0 && (
        <div className="rounded-3xl p-5 md:p-6 bg-gradient-to-r from-rose-500/15 via-amber-500/10 to-rose-500/5 border-2 border-rose-300 dark:border-rose-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-xs shrink-0 mt-0.5">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-rose-200 dark:bg-rose-950 text-rose-800 dark:text-rose-200 font-mono">
                  German Study Accountability Fine (50 ETB / Sprint) 🇪🇹
                </span>
                <span className="text-xs font-bold text-slate-500">{punishmentSummary.overdueCount} Sprints Closed Without Active Practice</span>
              </div>
              <h3 className="text-base md:text-lg font-black text-rose-700 dark:text-rose-300 mt-1">
                Outstanding Study Discipline Debt: {formatETB(punishmentSummary.outstandingETB)}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 max-w-2xl font-medium">
                You have study slots whose windows closed without active practice. Settle your accountability fine via Telebirr or CBE Birr.
              </p>
            </div>
          </div>

          <button
            onClick={() => onOpenPunishmentModal?.()}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Coins className="w-4 h-4 text-amber-200" />
            <span>Settle via Telebirr / CBE Birr</span>
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. PROMINENT DAILY HABIT STREAK COUNTER WIDGET                 */}
      {/* ============================================================== */}
      {widgets.find(w => w.type === 'streak-tracker')?.enabled && (
        <div className={`rounded-3xl p-6 md:p-8 border shadow-xs transition-colors ${
          isNight 
            ? 'bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700' 
            : 'bg-gradient-to-r from-white via-[#FFF0F5] to-white border-[#FFD1DC]'
        }`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-amber-400 via-rose-500 to-[#FF85A2] flex items-center justify-center text-white shadow-md shrink-0">
                <Flame className="w-9 h-9 fill-white animate-pulse" />
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-extrabold uppercase px-3 py-0.5 rounded-full bg-[#FF85A2] text-white">
                    Daily Habit Streak Counter 🔥
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    Consecutive Spiritual Consistency
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-3xl md:text-4xl font-black text-slate-800 dark:text-slate-100 font-mono">
                    {streakData.currentStreak} Days
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    (Personal Best: {streakData.longestStreak} Days)
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
                  {isFullDayCompletedToday 
                    ? "Alhamdulillah! You have completed all 4 sacred time blocks for today! Your streak is safely sealed for today's Islamic cycle." 
                    : `Complete all main tasks in the 4 daily time blocks to advance your streak to ${streakData.currentStreak + 1} days!`}
                </p>
              </div>
            </div>

            {/* 4 Study Sprints Checklist */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
              {[
                { id: 'wortschatz', label: '1: Wortschatz', time: '06:30 - 09:00', done: blockCompletionStatus.wortschatz },
                { id: 'grammatik', label: '2: Grammatik', time: '09:00 - 13:00', done: blockCompletionStatus.grammatik },
                { id: 'aktives_lesen', label: '3: Aktives Lesen', time: '13:00 - 16:30', done: blockCompletionStatus.aktives_lesen },
                { id: 'wiederholung', label: '4: Wiederholung', time: '16:30 - 18:30', done: blockCompletionStatus.wiederholung },
              ].map(b => (
                <div 
                  key={b.id}
                  onClick={() => {
                    onSelectTimeBlock(b.id as TimeBlockId);
                    setActiveTab('planner');
                  }}
                  className={`p-2.5 rounded-2xl border text-center transition cursor-pointer ${
                    b.done 
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                      : isNight ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <span className="text-[10px] font-bold block truncate">{b.label}</span>
                  <span className="text-[9px] text-slate-400 block truncate">{b.time}</span>
                  <span className={`text-xs font-black block mt-0.5 ${b.done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                    {b.done ? '✓ Completed' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Istiqamah Milestone Badges */}
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span className="font-bold text-slate-700 dark:text-slate-300">Istiqamah Milestones:</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-[10px]">
                3-Day Bidayah ✓
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-[10px]">
                7-Day Istiqamah ✓
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-[10px]">
                14-Day Nur ✨ ✓
              </span>
            </div>
            <span className="text-[11px] text-[#FF85A2] font-semibold">
              Next Target: 30-Day Barakah ({Math.max(0, 30 - streakData.currentStreak)} days to go)
            </span>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. TEXTBOOK ACTIVE PORTAL & AI TUTOR WIDGET                    */}
      {/* ============================================================== */}
      {widgets.find(w => w.type === 'page-memorization')?.enabled && (
        <div className={`rounded-3xl p-6 border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors ${
          isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-gradient-to-r from-white to-[#FFF9FB] border-[#FFE4ED] text-slate-800'
        }`}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2] flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2]">
                  Textbook Active Portal
                </span>
                <span className="text-xs text-slate-400 font-semibold">Duolingo-Style AI Tutor • Grounded in Lecture Text</span>
              </div>

              <h3 className="text-lg md:text-xl font-bold">
                Kapitel 3: In der Stadt & Wegbeschreibung (Dativ)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                48 New Vocab Terms Loaded • Grammar Dissection • Dynamic Non-Linear Recall Memory Active.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setActiveTab('page-memo')}
              className="px-5 py-3 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <span>Open Textbook Portal</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. DYNAMIC CONTEXTUAL FOCUS NOTIFICATION                        */}
      {/* ============================================================== */}
      {widgets.find(w => w.type === 'context-alert')?.enabled && (
        <div className={`rounded-3xl p-6 border shadow-xs relative overflow-hidden transition-colors ${
          isNight 
            ? 'bg-slate-800/80 border-slate-700 text-slate-100' 
            : 'bg-gradient-to-r from-[#FFF0F5] via-[#FFF9FB] to-[#F5F3FF] border-[#FFD1DC] text-slate-800'
        }`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFD1DC] to-[#FF85A2] flex items-center justify-center shrink-0 shadow-xs">
                {hijri.isSunnahFastDay ? (
                  <Sparkles className="w-6 h-6 text-white" />
                ) : hijri.isFriday ? (
                  <BookOpen className="w-6 h-6 text-white" />
                ) : (
                  <Compass className="w-6 h-6 text-white" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FF85A2] text-white tracking-wider">
                    {hijri.isSunnahFastDay ? 'Sunnah Fast' : hijri.isFriday ? 'Jummu\'ah Special' : 'Today\'s Core Focus'}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Automated Spiritual Prompt</span>
                </div>

                <h3 className="text-lg md:text-xl font-bold mt-1">
                  {hijri.isMonday && 'Monday Sunnah Fast: Revive the Beloved Sunnah 🕊️'}
                  {hijri.isThursday && 'Thursday Sunnah Fast: Deeds are Presented to Allah 🌸'}
                  {hijri.isFriday && 'Blessed Jummu\'ah: Read Surah Al-Kahf & Multiply Salawat 🌿'}
                  {hijri.isWhiteDay && `Ayyam al-Beed (${hijri.day}th): Fast of the Full Moon Nights 🌕`}
                  {!hijri.isSunnahFastDay && !hijri.isFriday && 'Daily Istiqamah: Nurturing Presence in Every Time Block 💕'}
                </h3>

                <p className="text-xs md:text-sm text-slate-500 mt-1 leading-relaxed">
                  {hijri.isMonday && 'The Prophet ﷺ was asked about fasting on Monday and said: "That is the day on which I was born and on it the Revelation was sent down to me." (Sahih Muslim). May Allah accept your intentions!'}
                  {hijri.isThursday && 'The Prophet ﷺ said: "The deeds of the people are presented on every Monday and Thursday, and I love that my deeds be presented while I am fasting." (Tirmidhi).'}
                  {hijri.isFriday && 'Whoever reads Surah Al-Kahf on Friday will have light illuminating him between the two Fridays. Do not forget to make heartfelt du\'a in the final hour before Maghrib.'}
                  {hijri.isWhiteDay && 'The Messenger of Allah ﷺ advised fasting three days of each month—the 13th, 14th, and 15th—which equals fasting a lifetime!'}
                  {!hijri.isSunnahFastDay && !hijri.isFriday && 'Every moment holds barakah. Anchor your heart in morning and evening Adhkar, and strive for excellence in today\'s active time block.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('planner')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white font-bold text-xs shadow-sm hover:shadow transition-all shrink-0 cursor-pointer"
            >
              <span>Engage In Today's Planner</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. CORE HUB NAVIGATION PORTALS                                 */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Portal 1: Spiritual & Study Goals Portal */}
        <div 
          onClick={() => setActiveTab('goals')}
          className={`rounded-3xl p-5 border transition-all cursor-pointer group flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700 hover:border-[#FF85A2]' : 'bg-white border-[#FFE4ED] hover:border-[#FF85A2] shadow-xs hover:shadow-md'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Trophy className="w-5 h-5 text-[#FF85A2]" />
              </div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2]">
                Goals Tracker
              </span>
            </div>
            
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#FF85A2] transition-colors">
              Goals & Progress
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Track Quran memorization, Tahajjud, and SWE academic milestones.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <div>
              <span className="text-xl font-black text-slate-800 dark:text-slate-100">{goals.length} Goals</span>
              <span className="text-[10px] block text-slate-400 font-medium">Avg {goals.length > 0 ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length) : 0}% achieved</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-[#FFF0F5] dark:bg-slate-800 flex items-center justify-center text-[#FF85A2] group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Portal 2: Today's 4-Block Planner */}
        <div 
          onClick={() => setActiveTab('planner')}
          className={`rounded-3xl p-5 border transition-all cursor-pointer group flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700 hover:border-[#FF85A2]' : 'bg-white border-[#FFE4ED] hover:border-[#FF85A2] shadow-xs hover:shadow-md'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800">
                {activeTimeBlock.name}
              </span>
            </div>
            
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#FF85A2] transition-colors">
              Today's Planner
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              4 structured time-blocks starting at Maghrib to execute habits.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <div>
              <span className="text-xl font-black text-slate-800 dark:text-slate-100">{completionPercentage}%</span>
              <span className="text-[10px] block text-slate-400 font-medium">{completedItems.length} of {allItems.length} habits done</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-[#FFF0F5] dark:bg-slate-800 flex items-center justify-center text-[#FF85A2] group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Portal 3: Student Schedule Calendar */}
        <div 
          onClick={() => setActiveTab('calendar')}
          className={`rounded-3xl p-5 border transition-all cursor-pointer group flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700 hover:border-[#7C6ACF]' : 'bg-white border-[#FFE4ED] hover:border-[#7C6ACF] shadow-xs hover:shadow-md'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl bg-[#F5F3FF] dark:bg-slate-800 text-[#A78BFA] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Calendar className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5F3FF] dark:bg-slate-800 text-[#7C6ACF] border border-[#E9E1FF] dark:border-slate-700">
                {tasks.length} Deliverables
              </span>
            </div>
            
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#7C6ACF] transition-colors">
              Schedule Calendar
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Classify university coding tasks & labs across your 4 time blocks.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <div>
              <span className="text-xl font-black text-slate-800 dark:text-slate-100">{courses.length} Courses</span>
              <span className="text-[10px] block text-slate-400 font-medium">SWE Class Timetable</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-[#F5F3FF] dark:bg-slate-800 flex items-center justify-center text-[#7C6ACF] group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Portal 4: Streaks & Momentum */}
        <div 
          onClick={() => setActiveTab('evaluation')}
          className={`rounded-3xl p-5 border transition-all cursor-pointer group flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700 hover:border-[#FF85A2]' : 'bg-white border-[#FFE4ED] hover:border-[#FF85A2] shadow-xs hover:shadow-md'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Flame className="w-5 h-5 fill-[#FF85A2]" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2]">
                Active Streak
              </span>
            </div>
            
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#FF85A2] transition-colors">
              Habit Streaks
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Consecutive days of completing all main time-block tasks.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <div>
              <span className="text-xl font-black text-slate-800 dark:text-slate-100">{streakData.currentStreak} Days</span>
              <span className="text-[10px] block text-slate-400 font-medium">Unbroken Momentum 🔥</span>
            </div>
            <div className="w-7 h-7 rounded-full bg-[#FFF0F5] dark:bg-slate-800 flex items-center justify-center text-[#FF85A2] group-hover:translate-x-1 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 6. DYNAMIC CUSTOMIZABLE WIDGETS GRID                            */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* Widget: Spiritual & Study Goals Progress Tracker */}
        {widgets.find(w => w.type === 'goals-progress')?.enabled && (
          <div className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between transition-colors ${
            isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-gradient-to-br from-white to-[#FFF9FB] border-[#FFE4ED]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#FF85A2] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-[#FF85A2]" /> Goals & Progress Tracker
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2]">
                  {goals.length} Active Goals
                </span>
              </div>

              <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">Spiritual & Academic Sprints</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Mastering Juz 'Amma, Tahajjud consistency, and software engineering.
              </p>

              {/* Top Goals Quick List */}
              <div className="mt-3.5 space-y-3">
                {goals.slice(0, 2).map((goal) => {
                  const doneMs = goal.milestones.filter(m => m.done).length;
                  return (
                    <div 
                      key={goal.id} 
                      className="p-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-100 dark:border-slate-700 shadow-2xs"
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-bold text-slate-800 dark:text-slate-100 truncate max-w-[190px]">
                          {goal.title}
                        </span>
                        <span className="font-mono font-bold text-[#FF85A2]">
                          {goal.progress}%
                        </span>
                      </div>

                      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden mb-1.5">
                        <div 
                          className="h-full bg-gradient-to-r from-[#FFD1DC] to-[#FF85A2] rounded-full" 
                          style={{ width: `${goal.progress}%` }} 
                        />
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>{doneMs} / {goal.milestones.length} milestones</span>
                        {onUpdateGoalProgress && (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => onUpdateGoalProgress(goal.id, 5)}
                              className="px-1.5 py-0.5 rounded-md bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2] font-mono font-bold hover:bg-[#FFE4ED] cursor-pointer"
                              title="Add 5%"
                            >
                              +5%
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">
                {goals.filter(g => g.progress >= 100).length} completed of {goals.length}
              </span>
              <button
                onClick={() => setActiveTab('goals')}
                className="text-xs font-bold text-[#FF85A2] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View All Goals Tracker</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Widget: Sunset Accountability Alert & Countdown */}
        {widgets.find(w => w.type === 'sunset-countdown')?.enabled && (
          <div className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-[#FFE4ED]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#FF85A2] flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-amber-400" /> Sunset Accountability
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  sunsetInfo.isSunsetApproaching 
                    ? 'bg-rose-100 text-rose-700 animate-pulse' 
                    : 'bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2]'
                }`}>
                  {sunsetInfo.isPastSunset ? 'Night Active' : 'Countdown'}
                </span>
              </div>

              <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">
                {sunsetInfo.isPastSunset 
                  ? 'Sunset has passed (Maghrib reached)' 
                  : `${sunsetInfo.hoursLeft}h ${sunsetInfo.minutesLeft}m until Maghrib`}
              </h4>
              
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {sunsetInfo.isSunsetApproaching 
                  ? 'Maghrib is approaching! Wrap up pending daytime tasks, perform evening Adhkar, and reflect on today’s Muhasabah.'
                  : 'In the Islamic day, the new date begins at sunset. Guard your afternoon hours and prepare for the evening transition.'}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Maghrib: {sunsetInfo.sunsetFormatted}</span>
              <button
                onClick={() => setActiveTab('journal')}
                className="text-xs font-bold text-[#FF85A2] hover:underline"
              >
                Log Muhasabah
              </button>
            </div>
          </div>
        )}

        {/* Widget: Haniya's Software Engineering & Classes */}
        {widgets.find(w => w.type === 'study-schedule')?.enabled && (
          <div className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-gradient-to-br from-white to-[#FFF9FB] border-[#FFE4ED]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#FF85A2] flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-[#FF85A2]" /> Haniya's Engineering Hub
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2]">
                  SWE Student
                </span>
              </div>

              <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">Classes & Code Sprints</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {courses.length} courses enrolled • {tasks.filter(t => !t.isCompleted).length} pending deliverables
              </p>

              <div className="mt-3 space-y-2">
                {courses.slice(0, 2).map((c) => (
                  <div key={c.id} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-[#FF85A2] text-[11px] block">{c.code}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200 truncate block max-w-[170px]">{c.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 bg-slate-50 dark:bg-slate-700 px-2 py-0.5 rounded-md font-medium">
                      {c.schedule[0] ? `${c.schedule[0].startTime}` : 'TBD'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">DSA, Systems & Arch</span>
              <button
                onClick={() => setActiveTab('study')}
                className="text-xs font-bold text-[#FF85A2] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Open Study Hub</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Widget: Active Time-Block Quick Preview */}
        {widgets.find(w => w.type === 'timeblock-progress')?.enabled && (
          <div className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-[#FFE4ED]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7C6ACF] flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#A78BFA]" /> Active Time Block
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5F3FF] dark:bg-slate-700 text-[#7C6ACF]">
                  {activeTimeBlock.timeRange}
                </span>
              </div>

              <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">{activeTimeBlock.name}</h4>
              <p className="text-xs text-slate-500 mt-1 italic">"{activeTimeBlock.intention}"</p>

              <div className="mt-3 space-y-2">
                {activeTimeBlock.items.slice(0, 3).map(item => (
                  <div 
                    key={item.id}
                    onClick={() => onCheckItem(activeTimeBlock.id, item.id)}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-[#FFF0F5] dark:hover:bg-slate-700 transition cursor-pointer text-xs"
                  >
                    <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                      item.isCompletedToday 
                        ? 'bg-[#FF85A2] border-[#FF85A2] text-white' 
                        : 'border-slate-300 dark:border-slate-600'
                    }`}>
                      {item.isCompletedToday && '✓'}
                    </div>
                    <span className={`truncate ${item.isCompletedToday ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200 font-medium'}`}>
                      {item.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Inside Time Block Hub</span>
              <button
                onClick={() => {
                  onSelectTimeBlock(activeTimeBlock.id);
                  setActiveTab('planner');
                }}
                className="text-xs font-bold text-[#FF85A2] hover:underline flex items-center gap-1"
              >
                <span>Enter Session</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Widget: Quran Revision Shelf-Life Alert */}
        {widgets.find(w => w.type === 'quran-shelf-life')?.enabled && (
          <div className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-[#FFE4ED]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-500 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-500" /> Revision Shelf-Life
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  expiringSurahs.length > 0 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {expiringSurahs.length > 0 ? `${expiringSurahs.length} Due` : 'All Fresh'}
                </span>
              </div>

              <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">
                {expiringSurahs.length > 0 
                  ? `Review Due: ${expiringSurahs[0].nameEnglish} (${expiringSurahs[0].nameArabic})`
                  : 'Memorized Surahs in Strong Retention!'}
              </h4>

              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {expiringSurahs.length > 0
                  ? `This surah has exceeded its ${expiringSurahs[0].reviewCycleDays}-day retention shelf-life. Consistent review keeps memorized verses illuminated in the heart.`
                  : 'All your memorized surahs have been reviewed within their designated cycles. Keep up this magnificent barakah!'}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Total Memorized: {surahs.filter(s => s.status === 'Memorized').length} Surahs</span>
              <button
                onClick={() => setActiveTab('quran')}
                className="text-xs font-bold text-[#FF85A2] hover:underline"
              >
                Open Quran Shelf
              </button>
            </div>
          </div>
        )}

        {/* Widget: Digital Quick Dhikr / Tasbeeh */}
        {widgets.find(w => w.type === 'tasbeeh-quick')?.enabled && (
          <div className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-gradient-to-br from-[#FFF0F5] to-white border-[#FFE4ED]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#FF85A2] flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-[#FF85A2]" /> Digital Quick Dhikr
                </span>
                <select
                  value={quickTasbeehPhrase}
                  onChange={(e) => setQuickTasbeehPhrase(e.target.value)}
                  className="text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg px-2 py-0.5 outline-hidden"
                >
                  <option value="SubhanAllah">SubhanAllah</option>
                  <option value="Alhamdulillah">Alhamdulillah</option>
                  <option value="Allahu Akbar">Allahu Akbar</option>
                  <option value="Astaghfirullah">Astaghfirullah</option>
                  <option value="La ilaha illallah">La ilaha illallah</option>
                </select>
              </div>

              <div className="text-center my-4">
                <span className="text-3.5xl font-black text-slate-800 dark:text-slate-100 font-mono tracking-tight">
                  {quickTasbeehCount}
                </span>
                <span className="text-xs block text-slate-500 font-medium mt-0.5">
                  {quickTasbeehPhrase}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={handleIncrementQuickTasbeeh}
                className="flex-1 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer"
              >
                Tap Dhikr (+1)
              </button>
              <button
                onClick={resetQuickTasbeeh}
                className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                title="Reset counter"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Widget: Daily Wisdom Sparkles */}
        {widgets.find(w => w.type === 'daily-wisdom')?.enabled && (
          <div className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between ${
            isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-gradient-to-br from-[#F5F3FF] to-white border-[#E9E1FF]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7C6ACF] flex items-center gap-1.5">
                  <Quote className="w-4 h-4 text-[#A78BFA]" /> Sacred Reflection
                </span>
                <button
                  onClick={() => setQuoteIndex((quoteIndex + 1) % ISLAMIC_WISDOM_QUOTES.length)}
                  className="text-slate-400 hover:text-[#7C6ACF] transition cursor-pointer"
                  title="Next wisdom"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <blockquote className="text-xs md:text-sm text-slate-700 dark:text-slate-300 italic font-serif leading-relaxed">
                "{ISLAMIC_WISDOM_QUOTES[quoteIndex].text}"
              </blockquote>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 text-right">
              <span className="text-[11px] font-bold text-[#7C6ACF]">
                — {ISLAMIC_WISDOM_QUOTES[quoteIndex].author}
              </span>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
