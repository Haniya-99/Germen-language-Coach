import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Clock, Moon, Sun, Check, 
  Sparkles, Settings, Volume2, RefreshCw, 
  CheckCircle, ChevronRight, ChevronLeft, ArrowRight, ShieldCheck, Heart,
  Bookmark, Award, RotateCcw, AlertTriangle, Coins
} from 'lucide-react';

import { HourlyQuranConfig, HourlyAyahItem, DailyPageMemorization, ThemeMode } from '../types';
import { generate24HourQuranSessions } from '../data/hourlyQuranData';
import { buildDailyPageAllocation, ISLAMIC_DAY_WAKING_HOURS } from '../data/quranPagesLibrary';
import { getQuranPageBundleSync, loadQuranPage, getQuranPageMeta } from '../utils/quranDataService';
import { isHourlyQuranSessionOver, DEFAULT_HOURLY_QURAN_PUNISHMENT_ETB, formatETB } from '../utils/punishmentService';
import QuranPageSelectorModal from './QuranPageSelectorModal';

interface HourlyQuranViewProps {
  config: HourlyQuranConfig;
  completedHours: number[];
  onToggleHourCompleted: (hour: number) => void;
  onUpdateConfig: (newConfig: Partial<HourlyQuranConfig>) => void;
  onResetTodayHourly: () => void;
  pageMemorization?: DailyPageMemorization;
  onUpdatePageMemorization?: (updated: DailyPageMemorization) => void;
  onOpenPunishmentModal?: () => void;
  theme?: ThemeMode;
}

export default function HourlyQuranView({
  config,
  completedHours,
  onToggleHourCompleted,
  onUpdateConfig,
  onResetTodayHourly,
  pageMemorization,
  onUpdatePageMemorization,
  onOpenPunishmentModal,
  theme = 'day'
}: HourlyQuranViewProps) {
  const isNight = theme === 'night';
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showPagePicker, setShowPagePicker] = useState(false);
  const [selectedHourView, setSelectedHourView] = useState<number>(new Date().getHours());
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [hourRepeatCounts, setHourRepeatCounts] = useState<Record<number, number>>({});

  // Active page resolution: syncs with 1-page memorizer or config
  const activePageNumber = pageMemorization?.pageNumber || config.activePageNumber || 562;
  const activeMeta = getQuranPageMeta(activePageNumber);

  // Generate the 24-hour sessions array using the custom page from Quran
  const sessions = generate24HourQuranSessions(config, completedHours, pageMemorization);

  const currentSystemHour = new Date().getHours();
  const currentSession = sessions.find(s => s.hour === currentSystemHour) || sessions[0];
  const viewedSession = sessions.find(s => s.hour === selectedHourView) || currentSession;

  // Waking hours calculation
  const wakingSessions = sessions.filter(s => !s.isSleepingHour);
  const completedWaking = wakingSessions.filter(s => s.isCompletedToday).length;
  const progressPercent = wakingSessions.length > 0 
    ? Math.round((completedWaking / wakingSessions.length) * 100) 
    : 0;

  // 10 ETB Discipline Punishment calculation per missed waking hour
  const finePerMissedHour = config.punishmentPerMissedHour ?? DEFAULT_HOURLY_QURAN_PUNISHMENT_ETB; // 10 ETB
  const missedWakingSessions = wakingSessions.filter(s => {
    const status = isHourlyQuranSessionOver(s.hour, new Date());
    return status.isOver && !s.isCompletedToday;
  });
  const totalMissedFineETB = missedWakingSessions.length * finePerMissedHour;

  const viewedHourStatus = isHourlyQuranSessionOver(viewedSession.hour, new Date());
  const isViewedHourMissed = !viewedSession.isSleepingHour && !viewedSession.isCompletedToday && viewedHourStatus.isOver;

  // Audio playback simulation
  const handleToggleAudio = () => {
    setIsPlayingAudio(!isPlayingAudio);
    if (!isPlayingAudio) {
      setTimeout(() => {
        setIsPlayingAudio(false);
      }, 7000);
    }
  };

  const formatHourLabel = (h: number) => {
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    const ampm = h < 12 ? 'AM' : 'PM';
    return `${hour12.toString().padStart(2, '0')}:00 ${ampm}`;
  };

  // Change page to any page from 1 to 604
  const handleSelectPage = async (pageNum: number) => {
    const valid = Math.max(1, Math.min(604, pageNum));
    const syncBundle = getQuranPageBundleSync(valid);

    // 1. Update Hourly Quran configuration
    onUpdateConfig({
      activePageNumber: valid,
      activeSurahNumber: syncBundle.surahNumber,
      surahNameEnglish: syncBundle.surahNameEnglish,
      surahNameArabic: syncBundle.surahNameArabic
    });

    // 2. Synchronize 1-Page Memorizer state if handler is available
    if (onUpdatePageMemorization) {
      const newPageAlloc = buildDailyPageAllocation(syncBundle, ISLAMIC_DAY_WAKING_HOURS, []);
      onUpdatePageMemorization(newPageAlloc);
    }

    setHourRepeatCounts({});
    setShowPagePicker(false);

    // 3. Asynchronously fetch full Uthmani text in background
    try {
      const fullBundle = await loadQuranPage(valid);
      if (fullBundle && fullBundle.ayahs && fullBundle.ayahs.length > 0 && onUpdatePageMemorization) {
        onUpdatePageMemorization(buildDailyPageAllocation(fullBundle, ISLAMIC_DAY_WAKING_HOURS, []));
      }
    } catch {
      // synchronous bundle handles it smoothly
    }
  };

  // Toggle hour completion and sync ayah completion with pageMemorization
  const handleToggleHourAndSync = (hour: number) => {
    onToggleHourCompleted(hour);

    const sessionItem = sessions.find(s => s.hour === hour);
    if (!sessionItem || sessionItem.isSleepingHour || !onUpdatePageMemorization || !pageMemorization) {
      return;
    }

    const { ayahNumberFrom, ayahNumberTo } = sessionItem;
    if (ayahNumberFrom > 0 && ayahNumberTo >= ayahNumberFrom) {
      const sessionAyahNumbers: number[] = [];
      for (let i = ayahNumberFrom; i <= ayahNumberTo; i++) {
        sessionAyahNumbers.push(i);
      }

      const wasDone = sessionItem.isCompletedToday;
      let newCompleted: number[];
      if (wasDone) {
        // Remove these ayahs
        newCompleted = pageMemorization.completedAyahNumbers.filter(n => !sessionAyahNumbers.includes(n));
      } else {
        // Add these ayahs
        newCompleted = Array.from(new Set([...pageMemorization.completedAyahNumbers, ...sessionAyahNumbers]));
      }

      onUpdatePageMemorization({
        ...pageMemorization,
        completedAyahNumbers: newCompleted,
        isPageCompleted: newCompleted.length >= pageMemorization.totalAyahsOnPage
      });
    }
  };

  // Increment repeat counter for the viewed hour
  const handleIncrementHourRepeat = (hour: number) => {
    const current = hourRepeatCounts[hour] || 0;
    const next = current + 1;
    setHourRepeatCounts({ ...hourRepeatCounts, [hour]: next });
    if (next >= 5 && !viewedSession.isCompletedToday) {
      handleToggleHourAndSync(hour);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* ============================================================== */}
      {/* 1. HEADER BANNER: HOURLY QURAN SESSIONS                        */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden transition-colors ${
        isNight 
          ? 'bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-r from-white via-[#FFF0F5] to-[#F5F3FF] border-[#FFE4ED] text-slate-800'
      }`}>
        
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 text-[#FF85A2] text-xs font-bold uppercase mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Hourly Quran Memorisation & Contemplation (Pages 1 – 604)</span>
          </div>

          <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display">
            Page {activePageNumber} — Surah {activeMeta.surahNameEnglish} ({activeMeta.surahNameArabic}) 📖 🌸
          </h2>
          <p className={`text-xs md:text-sm mt-1 max-w-2xl leading-relaxed ${isNight ? 'text-slate-400' : 'text-slate-600'}`}>
            Classify any page from the Quran into hourly verses across your waking hours ({formatHourLabel(config.sleepEndHour)} – {formatHourLabel(config.sleepStartHour)}). Memorise, repeat 5x, and recite each verse throughout the day without overload!
          </p>

          <div className="flex items-center gap-2 mt-2 text-xs flex-wrap">
            <span className="font-bold text-[#FF85A2]">Juz {activeMeta.juzNumber}</span>
            <span className="text-slate-400">•</span>
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              {pageMemorization ? `${pageMemorization.totalAyahsOnPage} Ayahs on Page` : `Standard Page ${activePageNumber}`}
            </span>
            <span className="text-slate-400">•</span>
            <span className="inline-flex items-center gap-1 font-mono text-emerald-600 dark:text-emerald-400 font-bold">
              <Check className="w-3 h-3" /> Synced with 1-Page Memoriser
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 relative z-10">
          {/* Quick Page Prev / Next Steppers */}
          <button
            onClick={() => handleSelectPage(activePageNumber - 1)}
            disabled={activePageNumber <= 1}
            className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 hover:border-[#FF85A2] disabled:opacity-30 text-xs font-bold transition shadow-xs cursor-pointer"
            title="Previous Page"
          >
            <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-slate-300" />
          </button>

          <button
            onClick={() => setShowPagePicker(true)}
            className="px-4 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs flex items-center gap-2 cursor-pointer"
            title="Choose any page from 1 to 604"
          >
            <Bookmark className="w-4 h-4" />
            <span>Select Page ({activePageNumber})</span>
          </button>

          <button
            onClick={() => handleSelectPage(activePageNumber + 1)}
            disabled={activePageNumber >= 604}
            className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 hover:border-[#FF85A2] disabled:opacity-30 text-xs font-bold transition shadow-xs cursor-pointer"
            title="Next Page"
          >
            <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-300" />
          </button>

          {/* Sleep Window Badge */}
          <div className={`px-3.5 py-2 rounded-2xl flex items-center gap-2 shadow-2xs border transition-colors ${
            isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-[#FFE4ED]'
          }`}>
            <Moon className="w-4 h-4 text-[#A78BFA]" />
            <div className="text-left text-xs">
              <span className="text-[9px] text-slate-400 font-bold block uppercase">Sleep Paused</span>
              <span className="font-extrabold text-slate-700 dark:text-slate-200 text-[11px]">
                {formatHourLabel(config.sleepStartHour)} – {formatHourLabel(config.sleepEndHour)}
              </span>
            </div>
          </div>

          {/* 10 ETB Punishment Badge */}
          <div className={`px-3.5 py-2 rounded-2xl flex items-center gap-2 shadow-2xs border transition-colors ${
            totalMissedFineETB > 0
              ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800'
              : isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-[#FFE4ED]'
          }`}>
            <Coins className={`w-4 h-4 ${totalMissedFineETB > 0 ? 'text-rose-500 animate-pulse' : 'text-amber-500'}`} />
            <div className="text-left text-xs">
              <span className="text-[9px] text-slate-400 font-bold block uppercase">Discipline Fine</span>
              <span className={`font-extrabold text-[11px] font-mono ${totalMissedFineETB > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'}`}>
                {totalMissedFineETB > 0 ? `${formatETB(totalMissedFineETB)} Due (${missedWakingSessions.length} Missed)` : `${finePerMissedHour} ETB / Missed Hour`}
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowConfigModal(true)}
            className={`p-2.5 rounded-2xl border transition cursor-pointer shadow-xs ${
              isNight ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-[#FF85A2]' : 'bg-white border-[#FFE4ED] hover:bg-[#FFF0F5] text-slate-600 hover:text-[#FF85A2]'
            }`}
            title="Custom Sleep Schedule, Hourly Ayahs & 10 ETB Fine Settings"
          >
            <Settings className="w-5 h-5 text-[#FF85A2]" />
          </button>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 2. PROGRESS STRIP FOR TODAY'S WAKING SESSIONS                  */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 border shadow-xs space-y-4 transition-colors ${
        isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
          <div className="flex items-center gap-2 font-medium flex-wrap">
            <Sparkles className="w-4 h-4 text-[#FF85A2]" />
            <span className="font-bold">Today's Hourly Rhythm on Page {activePageNumber}:</span>
            <span className="text-slate-500 dark:text-slate-400">
              {completedWaking} of {wakingSessions.length} waking micro-sessions completed
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full border ${
              isNight ? 'bg-slate-800 text-[#FF85A2] border-slate-700' : 'text-[#FF85A2] bg-[#FFF0F5] border-[#FFD1DC]'
            }`}>
              {progressPercent}% Solidified Today
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className={`w-full h-3 rounded-full overflow-hidden p-0.5 border ${
          isNight ? 'bg-slate-800 border-slate-700' : 'bg-[#FFF0F5] border-[#FFE4ED]'
        }`}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-[#FFB6C1] via-[#FF85A2] to-emerald-400"
          />
        </div>

        {/* OVERDUE HOURLY QURAN FINES CALLOUT */}
        {missedWakingSessions.length > 0 ? (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-rose-800 dark:text-rose-200 block">
                  ⚠️ {missedWakingSessions.length} Missed Waking Hours ({formatETB(totalMissedFineETB)} Discipline Debt)
                </span>
                <span className="text-[11px] text-rose-700/80 dark:text-rose-300">
                  Expired hours: {missedWakingSessions.map(m => m.timeLabel).join(', ')}. Each uncompleted waking hour incurs {finePerMissedHour} ETB recorded into your Sadaqah Debt Ledger.
                </span>
              </div>
            </div>
            {onOpenPunishmentModal && (
              <button
                onClick={onOpenPunishmentModal}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shrink-0 cursor-pointer shadow-xs transition"
              >
                Discharge in Sadaqah Ledger ({formatETB(totalMissedFineETB)})
              </button>
            )}
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between text-[11px] text-emerald-800 dark:text-emerald-300">
            <span className="flex items-center gap-1.5 font-medium">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              No missed hourly Quran fines. All elapsed waking hours have been fulfilled!
            </span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              0 ETB Penalty
            </span>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 3. CURRENT / ACTIVE HOURLY AYAH SHOWCASE                       */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 md:p-10 border shadow-sm relative overflow-hidden transition-colors ${
        isNight 
          ? 'bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-br from-white via-[#FFF9FB] to-white border-[#FFE4ED] text-slate-800'
      }`}>
        
        {/* Top bar of the card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#FFE4ED] dark:border-slate-700">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-[10px] font-mono font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2]">
                Hour: {viewedSession.timeLabel}
              </span>
              {viewedSession.hour === currentSystemHour && (
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 animate-pulse">
                  Now Active
                </span>
              )}
              {viewedSession.isSleepingHour && (
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  Sleep Period 🌙
                </span>
              )}
              {viewedSession.isConsolidationHour && (
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  Full Page Consolidation 🌸
                </span>
              )}
            </div>

            <h3 className="text-xl md:text-2xl font-extrabold font-display">
              Page {viewedSession.pageNumber || activePageNumber} — Surah {viewedSession.surahNameEnglish} ({viewedSession.surahNameArabic})
            </h3>
            {!viewedSession.isSleepingHour && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {viewedSession.isConsolidationHour
                  ? `Consolidating Full Page (${pageMemorization?.totalAyahsOnPage || 'All'} Verses)`
                  : `Ayah ${viewedSession.ayahNumberFrom} ${viewedSession.ayahNumberTo !== viewedSession.ayahNumberFrom ? `– ${viewedSession.ayahNumberTo}` : ''}`}
              </span>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {!viewedSession.isSleepingHour && (
              <>
                {/* 5x Repetition Counter */}
                <button
                  onClick={() => handleIncrementHourRepeat(viewedSession.hour)}
                  className={`px-3 py-2 rounded-2xl border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    (hourRepeatCounts[viewedSession.hour] || 0) >= 5
                      ? 'bg-purple-600 text-white border-purple-600'
                      : isNight 
                        ? 'bg-slate-800 border-slate-700 text-purple-300 hover:border-purple-500' 
                        : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100'
                  }`}
                  title="Click to count 5 repetitions of this hour's verses"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Repeat {(hourRepeatCounts[viewedSession.hour] || 0)}/5</span>
                </button>

                <button
                  onClick={handleToggleAudio}
                  className={`px-3.5 py-2 rounded-2xl border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    isPlayingAudio
                      ? 'bg-[#FF85A2] text-white border-[#FF85A2] shadow-sm animate-pulse'
                      : isNight ? 'bg-slate-800 border-slate-700 text-slate-200 hover:text-[#FF85A2]' : 'bg-white border-[#FFE4ED] text-slate-700 hover:text-[#FF85A2] hover:bg-[#FFF0F5]'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{isPlayingAudio ? 'Reciting...' : 'Listen Audio'}</span>
                </button>

                <button
                  onClick={() => handleToggleHourAndSync(viewedSession.hour)}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
                    viewedSession.isCompletedToday
                      ? 'bg-emerald-500 text-white shadow-2xs'
                      : 'bg-[#FF85A2] hover:bg-[#ff7594] text-white'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{viewedSession.isCompletedToday ? 'Solidified ✓' : 'Mark Recited (+1)'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* OVERDUE 10 ETB FINE ALERT FOR THIS HOUR */}
        {isViewedHourMissed && (
          <div className="mt-4 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5 animate-bounce" />
              <div>
                <span className="font-extrabold text-rose-800 dark:text-rose-200 block text-sm">
                  ⚠️ Time Window Closed • {finePerMissedHour} ETB Discipline Fine Incurred
                </span>
                <span className="text-[11px] text-rose-700/80 dark:text-rose-300">
                  {viewedHourStatus.reason} You can still recite and mark this hour complete below!
                </span>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-mono font-black text-xs shrink-0 text-center">
              +{finePerMissedHour} ETB Overdue
            </span>
          </div>
        )}

        {/* ACTIVE HOUR NOTICE */}
        {viewedHourStatus.isActive && !viewedSession.isSleepingHour && !viewedSession.isCompletedToday && (
          <div className="mt-4 p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-200">
            <span className="flex items-center gap-2 font-medium">
              <Clock className="w-4 h-4 text-emerald-600 animate-pulse" />
              <span>Current Active 1-Hour Window • Recite before window ends ({viewedHourStatus.endedAt}) to prevent {finePerMissedHour} ETB fine.</span>
            </span>
            <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-md bg-emerald-200/60 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 shrink-0">
              Active Now
            </span>
          </div>
        )}

        {/* Ayah Content Area */}
        <div className="my-8 text-center max-w-3xl mx-auto space-y-6">
          {viewedSession.isSleepingHour ? (
            <div className="py-8 space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-[#F5F3FF] dark:bg-slate-800 text-[#A78BFA] flex items-center justify-center mx-auto shadow-xs">
                <Moon className="w-8 h-8" />
              </div>
              <h4 className="font-extrabold text-xl font-display">
                Rest & Nighttime Sanctuary 🌙
              </h4>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-lg mx-auto">
                {viewedSession.translation}
              </p>
              <div className="inline-block bg-[#FFF0F5] dark:bg-slate-800 px-4 py-2 rounded-2xl text-xs text-[#FF85A2] font-semibold border border-[#FFE4ED] dark:border-slate-700">
                Hourly sessions automatically resume when waking hours begin at {formatHourLabel(config.sleepEndHour)}!
              </div>
            </div>
          ) : (
            <>
              {/* Arabic Uthmani Text */}
              <div className={`p-6 md:p-8 rounded-3xl border shadow-2xs ${
                isNight ? 'bg-slate-800/80 border-slate-700' : 'bg-[#FFF9FB] border-[#FFE4ED]'
              }`}>
                <p className="font-serif text-2.5xl md:text-3xl lg:text-3.5xl leading-[2.2] tracking-wide dir-rtl select-all">
                  {viewedSession.arabicText}
                </p>
              </div>

              {/* Translation */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                  English Translation
                </span>
                <p className={`text-sm md:text-base leading-relaxed font-medium italic ${
                  isNight ? 'text-slate-300' : 'text-slate-700'
                }`}>
                  "{viewedSession.translation}"
                </p>
              </div>

              {/* Tadabbur Contemplation */}
              <div className={`p-4 md:p-5 rounded-2xl border text-left ${
                isNight 
                  ? 'bg-purple-950/40 border-purple-800/60 text-purple-200' 
                  : 'bg-[#F5F3FF] border-[#E9E1FF] text-[#7C6ACF]'
              }`}>
                <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> Hourly Tadabbur & Memorisation Focus
                </span>
                <p className="text-xs md:text-sm leading-relaxed">
                  {viewedSession.tadabburReflection}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer selector arrows */}
        <div className="pt-4 border-t border-[#FFE4ED] dark:border-slate-700 flex items-center justify-between text-xs text-slate-400">
          <button
            onClick={() => setSelectedHourView((selectedHourView + 23) % 24)}
            className="flex items-center gap-1 hover:text-[#FF85A2] font-semibold transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Hour</span>
          </button>

          <span className="font-medium">
            Viewing {formatHourLabel(viewedSession.hour)} ({viewedSession.isSleepingHour ? 'Sleep Hour' : 'Waking Ayah'})
          </span>

          <button
            onClick={() => setSelectedHourView((selectedHourView + 1) % 24)}
            className="flex items-center gap-1 hover:text-[#FF85A2] font-semibold transition cursor-pointer"
          >
            <span>Next Hour</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 4. 24-HOUR INTERACTIVE TIMELINE MATRIX                         */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs space-y-4 transition-colors ${
        isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold">
              24-Hour Continuous Quran Matrix (Page {activePageNumber})
            </h3>
            <p className="text-xs text-slate-400">
              Each waking hour delivers designated verses from Page {activePageNumber}. Select any hour to inspect or mark complete.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPagePicker(true)}
              className="text-xs font-bold text-[#FF85A2] hover:underline cursor-pointer flex items-center gap-1"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Switch Page ({activePageNumber})</span>
            </button>

            <button
              onClick={onResetTodayHourly}
              className="text-xs text-slate-400 hover:text-slate-600 font-semibold cursor-pointer"
            >
              Reset Today's Checks
            </button>
          </div>
        </div>

        {/* 24 hours grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 pt-2">
          {sessions.map(s => {
            const isSelected = s.hour === selectedHourView;
            const isCurrent = s.hour === currentSystemHour;

            const hStatus = isHourlyQuranSessionOver(s.hour, new Date());
            const isMissed = !s.isSleepingHour && !s.isCompletedToday && hStatus.isOver;

            return (
              <button
                key={s.hour}
                onClick={() => setSelectedHourView(s.hour)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] shadow-sm ring-2 ring-[#FF85A2]/20'
                    : isMissed
                      ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-900/60 hover:border-rose-400'
                      : s.isSleepingHour
                        ? isNight ? 'bg-slate-800/40 border-slate-800 opacity-50' : 'bg-slate-50/70 border-slate-100 opacity-60'
                        : isCurrent
                          ? isNight ? 'bg-emerald-950/40 border-emerald-700' : 'bg-emerald-50/50 border-emerald-300'
                          : isNight ? 'bg-slate-800 border-slate-700 hover:border-[#FFE4ED]' : 'bg-white border-slate-100 hover:border-[#FFE4ED]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className={`font-mono font-bold ${isSelected ? 'text-[#FF85A2]' : isMissed ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'}`}>
                      {s.timeLabel}
                    </span>
                    {s.isSleepingHour ? (
                      <Moon className="w-3 h-3 text-[#A78BFA]" />
                    ) : s.isCompletedToday ? (
                      <Check className="w-3 h-3 text-emerald-500 font-bold" />
                    ) : isMissed ? (
                      <AlertTriangle className="w-3 h-3 text-rose-500 font-bold" />
                    ) : null}
                  </div>

                  <span className={`text-[11px] font-bold block truncate ${
                    isSelected ? 'text-[#FF85A2]' : isMissed ? 'text-rose-900 dark:text-rose-200' : 'text-slate-700 dark:text-slate-200'
                  }`}>
                    {s.isSleepingHour 
                      ? 'Sleep Window' 
                      : s.isConsolidationHour 
                        ? 'Consolidation' 
                        : `Ayah ${s.ayahNumberFrom}${s.ayahNumberTo !== s.ayahNumberFrom ? `–${s.ayahNumberTo}` : ''}`}
                  </span>
                </div>

                <div className="mt-2 pt-1 border-t border-slate-100 dark:border-slate-700 text-[9px] text-slate-400 flex items-center justify-between">
                  <span>
                    {s.isSleepingHour 
                      ? 'Rest 🌙' 
                      : s.isCompletedToday 
                        ? 'Done ✓' 
                        : isMissed 
                          ? <strong className="text-rose-600 dark:text-rose-400 font-mono font-extrabold">{finePerMissedHour} ETB Due</strong>
                          : 'Pending'}
                  </span>
                  {isCurrent && <span className="text-emerald-500 font-bold">• Now</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 5. CONFIGURATION MODAL (CUSTOM SLEEP SCHEDULE & PAGE)          */}
      {/* ============================================================== */}
      <AnimatePresence>
        {showConfigModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-xl w-full border shadow-xl space-y-5 my-8 max-h-[90vh] overflow-y-auto ${
                isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-extrabold text-lg">Hourly Quran Settings 📖</h3>
                  <p className="text-xs text-slate-400">Classify custom pages, tailor sleep windows & configure ayahs per hour.</p>
                </div>
                <button 
                  onClick={() => setShowConfigModal(false)} 
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 flex items-center justify-center transition cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Active Quran Page Picker Button in Settings */}
              <div className="p-4 rounded-2xl border border-[#FFE4ED] dark:border-slate-700 bg-[#FFF9FB] dark:bg-slate-800/50 space-y-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider block">
                  📖 Active Quran Page for Hourly Memorisation:
                </span>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="font-extrabold text-sm block">Page {activePageNumber} — Surah {activeMeta.surahNameEnglish} ({activeMeta.surahNameArabic})</span>
                    <span className="text-[11px] text-slate-400">Juz {activeMeta.juzNumber} • {pageMemorization?.totalAyahsOnPage || 'Custom'} Verses</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowConfigModal(false);
                      setShowPagePicker(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>Change Page (1 - 604)</span>
                  </button>
                </div>
              </div>

              {/* Sleep Presets */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  🌙 Sleep Window Presets:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateConfig({ sleepStartHour: 22, sleepEndHour: 3, customExcludedHours: [] })}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                      config.sleepStartHour === 22 && config.sleepEndHour === 3
                        ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] text-[#FF85A2] shadow-2xs'
                        : isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="font-bold text-xs block">✨ 10:00 PM – 3:00 AM</span>
                    <span className="text-[10px] text-slate-400">Tahajjud Night Vigil • 19 Waking Hours</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateConfig({ sleepStartHour: 23, sleepEndHour: 6, customExcludedHours: [] })}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                      config.sleepStartHour === 23 && config.sleepEndHour === 6
                        ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] text-[#FF85A2] shadow-2xs'
                        : isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="font-bold text-xs block">🌿 11:00 PM – 6:00 AM</span>
                    <span className="text-[10px] text-slate-400">Fajr Early Riser • 17 Waking Hours</span>
                  </button>
                </div>
              </div>

              {/* Interactive Hour-by-Hour Awake/Sleep Grid */}
              <div className={`space-y-2 p-4 rounded-2xl border ${
                isNight ? 'bg-slate-800/60 border-slate-700' : 'bg-[#FFF9FB] border-[#FFE4ED]'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider block">
                    🕒 Tap Any Hour to Toggle Sleep / Active:
                  </span>
                  <span className="text-[11px] text-[#FF85A2] font-semibold">
                    {sessions.filter(s => !s.isSleepingHour).length} Active Hours
                  </span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 pt-1">
                  {Array.from({ length: 24 }).map((_, h) => {
                    const sessionItem = sessions.find(s => s.hour === h);
                    const isSleeping = sessionItem ? sessionItem.isSleepingHour : false;
                    const hour12 = h % 12 === 0 ? 12 : h % 12;
                    const ampm = h < 12 ? 'AM' : 'PM';

                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => {
                          const currentExcluded = config.customExcludedHours || (
                            config.sleepStartHour > config.sleepEndHour
                              ? Array.from({ length: 24 }).map((_, i) => i).filter(i => i >= config.sleepStartHour || i < config.sleepEndHour)
                              : Array.from({ length: 24 }).map((_, i) => i).filter(i => i >= config.sleepStartHour && i < config.sleepEndHour)
                          );
                          const newExcluded = currentExcluded.includes(h)
                            ? currentExcluded.filter(x => x !== h)
                            : [...currentExcluded, h].sort((a, b) => a - b);
                          onUpdateConfig({ customExcludedHours: newExcluded });
                        }}
                        className={`p-1.5 rounded-xl border text-center transition cursor-pointer text-[10px] font-bold ${
                          isSleeping 
                            ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800' 
                            : 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        }`}
                        title={isSleeping ? 'Click to make waking' : 'Click to make sleeping'}
                      >
                        <div>{hour12} {ampm}</div>
                        <div className="text-[8px] font-mono">{isSleeping ? '🌙 Sleep' : '☀️ Active'}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Verses Per Hour */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Verses (Ayahs) Per Hour:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map(count => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => onUpdateConfig({ ayahsPerHour: count })}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        config.ayahsPerHour === count
                          ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] text-[#FF85A2]'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {count} {count === 1 ? 'Ayah' : 'Ayahs'} / Hour
                    </button>
                  ))}
                </div>
              </div>

              {/* 10 ETB Punishment per Missed Hour Settings */}
              <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-amber-500" />
                    <span>Accountability Penalty per Missed Hour:</span>
                  </label>
                  <span className="text-xs font-black font-mono text-rose-600 dark:text-rose-400">
                    {finePerMissedHour} ETB
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  When a waking hour passes without completing your hourly Quran recitation, this fine is automatically logged to your Sadaqah Debt Ledger to purify your delay.
                </p>
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {[10, 20, 50, 100].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => onUpdateConfig({ punishmentPerMissedHour: amt })}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition cursor-pointer text-center ${
                        finePerMissedHour === amt
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : isNight
                            ? 'bg-slate-800 border-slate-700 text-slate-300 hover:border-rose-400'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-rose-300'
                      }`}
                    >
                      {amt} ETB {amt === 10 ? '✨' : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-6 py-2.5 rounded-2xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594] transition cursor-pointer shadow-sm"
                >
                  Save Settings
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* 6. COMPLETE 1-604 QURAN PAGE SELECTOR MODAL                   */}
      {/* ============================================================== */}
      <QuranPageSelectorModal
        isOpen={showPagePicker}
        onClose={() => setShowPagePicker(false)}
        currentPage={activePageNumber}
        onSelectPage={handleSelectPage}
        theme={theme}
        title="Select Quran Page for Hourly Micro-Sessions (1 to 604)"
        subtitle="The ayahs of your chosen page will be automatically classified into waking hours for steady memorisation and continuous recitation."
      />

    </div>
  );
}
