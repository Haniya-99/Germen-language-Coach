import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Clock, Check, Sparkles, RefreshCw, 
  Volume2, Eye, EyeOff, Award, Bookmark, 
  ChevronRight, ChevronLeft, ShieldCheck, Heart, RotateCcw,
  Sun, Moon, Flame, CheckCircle2, Play, Pause, Timer
} from 'lucide-react';

import { DailyPageMemorization, PageAyah, ThemeMode, HourlyPageAllocation } from '../types';
import { buildDailyPageAllocation, ISLAMIC_DAY_WAKING_HOURS } from '../data/quranPagesLibrary';
import { getQuranPageBundleSync, loadQuranPage } from '../utils/quranDataService';
import QuranPageSelectorModal from './QuranPageSelectorModal';

interface PageMemorizationHubProps {
  pageMemorization: DailyPageMemorization;
  onUpdatePageMemorization: (updated: DailyPageMemorization) => void;
  wakingHours?: number[];
  theme?: ThemeMode;
}

export default function PageMemorizationHub({
  pageMemorization,
  onUpdatePageMemorization,
  wakingHours = ISLAMIC_DAY_WAKING_HOURS,
  theme = 'day'
}: PageMemorizationHubProps) {
  const isNight = theme === 'night';
  const [testRecallMode, setTestRecallMode] = useState(false);
  const [activeTab, setActiveTab] = useState<'hourly' | 'mushaf' | 'test' | 'consolidation'>('hourly');
  const [hourlyPhaseFilter, setHourlyPhaseFilter] = useState<'all' | 'maghrib' | 'morning' | 'after_dhuhr'>('all');
  const [selectedAyahNumber, setSelectedAyahNumber] = useState<number>(pageMemorization.ayahs[0]?.numberInSurah || 1);
  const [repeatCounts, setRepeatCounts] = useState<Record<number, number>>({});
  const [showPagePicker, setShowPagePicker] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Recitation practice timer in consolidation tab
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [lastSelfScore, setLastSelfScore] = useState<string | null>(null);

  React.useEffect(() => {
    let interval: any = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimerSeconds(s => s + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  // Normalize allocations to guarantee Islamic day flow:
  // 1. Maghrib start (19, 20, 21)
  // 2. Dawn/Morning (3 to 12)
  // 3. After Dhuhr consolidation (13 to 18)
  const allocations: HourlyPageAllocation[] = useMemo(() => {
    if (
      pageMemorization.hourlyAllocations && 
      pageMemorization.hourlyAllocations.length > 0 && 
      pageMemorization.hourlyAllocations[0]?.hour === 19
    ) {
      return pageMemorization.hourlyAllocations;
    }
    const fresh = buildDailyPageAllocation(
      pageMemorization, 
      ISLAMIC_DAY_WAKING_HOURS, 
      pageMemorization.completedAyahNumbers,
      pageMemorization.afterDhuhrCompletedHours || []
    );
    return fresh.hourlyAllocations;
  }, [pageMemorization]);

  const afterDhuhrCompletedHours = pageMemorization.afterDhuhrCompletedHours || [];
  const completedCount = pageMemorization.completedAyahNumbers.length;
  const totalCount = pageMemorization.totalAyahsOnPage;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const currentAyah = pageMemorization.ayahs.find(a => a.numberInSurah === selectedAyahNumber) || pageMemorization.ayahs[0];

  const handleToggleAyahCompleted = (num: number) => {
    const isDone = pageMemorization.completedAyahNumbers.includes(num);
    const newCompleted = isDone 
      ? pageMemorization.completedAyahNumbers.filter(x => x !== num)
      : [...pageMemorization.completedAyahNumbers, num];
    
    // Update hourly allocations completion state
    const updatedAllocations = allocations.map(alloc => ({
      ...alloc,
      isCompleted: alloc.isConsolidation 
        ? afterDhuhrCompletedHours.includes(alloc.hour)
        : alloc.ayahNumbers.every(n => newCompleted.includes(n))
    }));

    onUpdatePageMemorization({
      ...pageMemorization,
      completedAyahNumbers: newCompleted,
      hourlyAllocations: updatedAllocations,
      isPageCompleted: newCompleted.length >= totalCount
    });
  };

  const handleToggleAfterDhuhrHour = (hour: number) => {
    const isDone = afterDhuhrCompletedHours.includes(hour);
    const newHours = isDone
      ? afterDhuhrCompletedHours.filter(h => h !== hour)
      : [...afterDhuhrCompletedHours, hour];

    const updatedAllocations = allocations.map(alloc => {
      if (alloc.hour === hour && alloc.isConsolidation) {
        return {
          ...alloc,
          isCompleted: !isDone
        };
      }
      return alloc;
    });

    onUpdatePageMemorization({
      ...pageMemorization,
      afterDhuhrCompletedHours: newHours,
      afterDhuhrRecitationsCount: newHours.length,
      hourlyAllocations: updatedAllocations
    });
  };

  const handleIncrementRepeat = (ayahNum: number) => {
    const current = repeatCounts[ayahNum] || 0;
    const next = current + 1;
    setRepeatCounts({ ...repeatCounts, [ayahNum]: next });
    if (next >= pageMemorization.repeatTargetPerAyah && !pageMemorization.completedAyahNumbers.includes(ayahNum)) {
      handleToggleAyahCompleted(ayahNum);
    }
  };

  const handleSelectPage = async (pageNum: number) => {
    const validPage = Math.max(1, Math.min(604, pageNum));
    // 1. Immediate zero-latency update with Islamic day sequence
    const syncBundle = getQuranPageBundleSync(validPage);
    const newPage = buildDailyPageAllocation(syncBundle, ISLAMIC_DAY_WAKING_HOURS, [], []);
    onUpdatePageMemorization(newPage);
    setSelectedAyahNumber(newPage.ayahs[0]?.numberInSurah || 1);
    setRepeatCounts({});
    setShowPagePicker(false);
    setTimerSeconds(0);
    setTimerRunning(false);
    setLastSelfScore(null);

    // 2. Load complete Uthmani text asynchronously from API or cache
    try {
      const fullBundle = await loadQuranPage(validPage);
      if (fullBundle && fullBundle.ayahs && fullBundle.ayahs.length > 0) {
        const verifiedPage = buildDailyPageAllocation(fullBundle, ISLAMIC_DAY_WAKING_HOURS, [], []);
        onUpdatePageMemorization(verifiedPage);
      }
    } catch {
      // Sync bundle is already serving as high-fidelity fallback
    }
  };

  const handleToggleAudio = () => {
    setIsPlayingAudio(!isPlayingAudio);
    if (!isPlayingAudio) {
      setTimeout(() => setIsPlayingAudio(false), 5000);
    }
  };

  // Filtered allocations based on user selection
  const filteredAllocations = useMemo(() => {
    if (hourlyPhaseFilter === 'maghrib') {
      return allocations.filter(a => a.hour >= 19 && a.hour <= 21);
    }
    if (hourlyPhaseFilter === 'morning') {
      return allocations.filter(a => a.hour >= 3 && a.hour <= 12);
    }
    if (hourlyPhaseFilter === 'after_dhuhr') {
      return allocations.filter(a => a.hour >= 13 && a.hour <= 18);
    }
    return allocations;
  }, [allocations, hourlyPhaseFilter]);

  const maghribAllocations = allocations.filter(a => a.hour >= 19 && a.hour <= 21);
  const morningAllocations = allocations.filter(a => a.hour >= 3 && a.hour <= 12);
  const afterDhuhrAllocations = allocations.filter(a => a.hour >= 13 && a.hour <= 18);

  const afterDhuhrDoneCount = afterDhuhrCompletedHours.length;

  const AFTER_DHUHR_CHECKPOINTS = [
    { hour: 13, timeLabel: '01:00 PM', context: 'Post-Dhuhr Sunnah & 1st Full Page Recitation', advice: 'Recite entire page quietly after Sunnah of Dhuhr.' },
    { hour: 14, timeLabel: '02:00 PM', context: 'Early Afternoon Deep Recall', advice: 'Test continuous recitation without looking at the Mushaf.' },
    { hour: 15, timeLabel: '03:00 PM', context: 'Mid-Afternoon Smooth Linking', advice: 'Connect verse transitions smoothly and check waqf (stops).' },
    { hour: 16, timeLabel: '04:00 PM', context: 'Post-Asr Sunnah & Afternoon Recitation', advice: 'Recite in your heart during Asr time for barakah.' },
    { hour: 17, timeLabel: '05:00 PM', context: 'Golden Hour Pre-Sunset Consolidation', advice: 'Recite with presence as sunset nears.' },
    { hour: 18, timeLabel: '06:00 PM', context: 'Final Pre-Maghrib Lock & Verification', advice: 'Final flawless recitation before the new Islamic day begins!' }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* 1. Header Hero Card with Islamic Day Workflow */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs transition-colors ${
        isNight 
          ? 'bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700/80 text-slate-100' 
          : 'bg-gradient-to-r from-white via-[#FFF0F5] to-[#F5F3FF] border-[#FFE4ED] text-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 text-[#FF85A2] text-xs font-bold uppercase mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Sacred Islamic Day Flow • Daily 1-Page Memoriser (1 – 604)</span>
            </div>

            <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display">
              Page {pageMemorization.pageNumber} — Surah {pageMemorization.surahNameEnglish} ({pageMemorization.surahNameArabic}) 🌸
            </h2>
            <p className={`text-xs md:text-sm mt-1 max-w-2xl leading-relaxed ${isNight ? 'text-slate-300' : 'text-slate-600'}`}>
              <strong className="text-[#FF85A2] font-semibold">Islamic Schedule:</strong> Start memorizing new verses at <strong>Maghrib (7:00 PM)</strong>, continue through <strong>Dawn & Morning (3:00 AM – 1:00 PM)</strong>, and dedicate all <strong>After Dhuhr hours (1:00 PM – 6:30 PM)</strong> specifically to <strong>Consolidation & Full Page Recitation</strong> from memory!
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
              <span className="font-bold text-[#FF85A2]">Juz {pageMemorization.juzNumber}</span>
              <span className="text-slate-400">•</span>
              <span className="font-semibold text-slate-600 dark:text-slate-300">{pageMemorization.totalAyahsOnPage} Ayahs on this page</span>
              <span className="text-slate-400">•</span>
              <span className="font-mono text-slate-500">Page {pageMemorization.pageNumber} / 604</span>
              <span className="text-slate-400">•</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-bold text-[11px]">
                ☀️ {afterDhuhrDoneCount} of 6 Afternoon Recitations Done
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Page Prev / Next Steppers */}
            <button
              onClick={() => handleSelectPage(pageMemorization.pageNumber - 1)}
              disabled={pageMemorization.pageNumber <= 1}
              className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 hover:border-[#FF85A2] disabled:opacity-30 text-xs font-bold transition shadow-xs cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            </button>

            <button
              onClick={() => setShowPagePicker(true)}
              className="px-4 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs flex items-center gap-2 cursor-pointer"
              title="Select any page from 1 to 604"
            >
              <Bookmark className="w-4 h-4" />
              <span>Choose Page ({pageMemorization.pageNumber})</span>
            </button>

            <button
              onClick={() => handleSelectPage(pageMemorization.pageNumber + 1)}
              disabled={pageMemorization.pageNumber >= 604}
              className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 hover:border-[#FF85A2] disabled:opacity-30 text-xs font-bold transition shadow-xs cursor-pointer"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            </button>

            <button
              onClick={() => setTestRecallMode(!testRecallMode)}
              className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition shadow-xs flex items-center gap-2 cursor-pointer ${
                testRecallMode 
                  ? 'bg-[#FF85A2] text-white border-[#FF85A2]' 
                  : 'bg-white dark:bg-slate-800 border-[#FFE4ED] dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {testRecallMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-[#FF85A2]" />}
              <span>{testRecallMode ? 'Recall (Blurred)' : 'Test Recall'}</span>
            </button>
          </div>
        </div>

        {/* 3-Phase Daily Islamic Progress Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6 pt-5 border-t border-[#FFE4ED]/60 dark:border-slate-700/60">
          
          {/* Phase 1: Maghrib */}
          <div 
            onClick={() => { setActiveTab('hourly'); setHourlyPhaseFilter('maghrib'); }}
            className={`p-3.5 rounded-2xl border cursor-pointer transition ${
              hourlyPhaseFilter === 'maghrib' 
                ? 'bg-indigo-50/80 border-indigo-300 dark:bg-indigo-950/40 dark:border-indigo-600' 
                : 'bg-white/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
                <Moon className="w-3.5 h-3.5" />
                <span>Phase 1: Maghrib Start</span>
              </span>
              <span className="text-[10px] text-slate-400">7:00 PM – 10:00 PM</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Begin memorizing Page {pageMemorization.pageNumber} at sunset. Initial {maghribAllocations[0]?.ayahNumbers?.length || 2} verses solidified before sleep.
            </p>
          </div>

          {/* Phase 2: Dawn & Morning */}
          <div 
            onClick={() => { setActiveTab('hourly'); setHourlyPhaseFilter('morning'); }}
            className={`p-3.5 rounded-2xl border cursor-pointer transition ${
              hourlyPhaseFilter === 'morning' 
                ? 'bg-rose-50/80 border-rose-300 dark:bg-rose-950/40 dark:border-rose-600' 
                : 'bg-white/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-rose-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Phase 2: Dawn & Morning</span>
              </span>
              <span className="text-[10px] text-slate-400">3:00 AM – 1:00 PM</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              Tahajjud, Fajr & morning study. Memorize remaining verses and lock all {totalCount} verses before Dhuhr.
            </p>
          </div>

          {/* Phase 3: After Dhuhr Consolidation */}
          <div 
            onClick={() => { setActiveTab('consolidation'); }}
            className={`p-3.5 rounded-2xl border cursor-pointer transition ${
              activeTab === 'consolidation' || hourlyPhaseFilter === 'after_dhuhr'
                ? 'bg-amber-50/90 border-amber-400 dark:bg-amber-950/50 dark:border-amber-600 ring-1 ring-amber-400/50' 
                : 'bg-white/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold mb-1">
              <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                <Sun className="w-3.5 h-3.5" />
                <span>Phase 3: After Dhuhr Hours</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-200/80 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                {afterDhuhrDoneCount}/6 Recited
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug font-medium">
              ☀️ <strong>Consolidation & Full Page Recitation!</strong> Recite full page repeatedly from memory (1:00 PM – 6:30 PM).
            </p>
          </div>

        </div>

        {/* Progress bar */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FF85A2]" />
              <span>Page Verses Memorized: {completedCount} of {totalCount} Ayahs</span>
            </span>
            <span className="font-bold text-[#FF85A2] text-xs">
              {progressPercent}% Complete
            </span>
          </div>
          <div className="w-full bg-[#FFF0F5] dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 border border-[#FFE4ED] dark:border-slate-700">
            <div 
              className="h-full bg-gradient-to-r from-[#FF85A2] to-[#FFA4BA] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Sub-Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className={`p-1 rounded-2xl border flex items-center flex-wrap shadow-2xs ${
          isNight ? 'bg-slate-800/90 border-slate-700' : 'bg-white border-[#FFE4ED]'
        }`}>
          {[
            { id: 'hourly', label: 'Hourly Non-Sleep Schedule', icon: Clock },
            { id: 'consolidation', label: '☀️ After Dhuhr Consolidation Desk', icon: Award },
            { id: 'mushaf', label: 'Full Page Mushaf View', icon: BookOpen },
            { id: 'test', label: 'Interactive 5x Repeat Desk', icon: Sparkles }
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  active 
                    ? 'bg-[#FF85A2] text-white shadow-2xs' 
                    : isNight ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-[#FF85A2]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium italic">
            Day begins at Maghrib (7 PM) 🌙 • Consolidation after Dhuhr ☀️
          </span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* VIEW A: HOURLY NON-SLEEP BREAKDOWN                             */}
      {/* ============================================================== */}
      {activeTab === 'hourly' && (
        <div className="space-y-4">
          
          {/* Phase Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-slate-400 font-semibold shrink-0">Filter Phase:</span>
            {[
              { id: 'all', label: `All Islamic Day Flow (${allocations.length}h)` },
              { id: 'maghrib', label: '🌙 Phase 1: Maghrib Start (7 PM – 10 PM)' },
              { id: 'morning', label: '🕊️ Phase 2: Morning Memorisation (3 AM – 1 PM)' },
              { id: 'after_dhuhr', label: '☀️ Phase 3: After Dhuhr Consolidation (1 PM – 6 PM)' }
            ].map(filter => (
              <button
                key={filter.id}
                onClick={() => setHourlyPhaseFilter(filter.id as any)}
                className={`px-3 py-1.5 rounded-xl font-bold transition shrink-0 cursor-pointer ${
                  hourlyPhaseFilter === filter.id
                    ? 'bg-[#FF85A2] text-white shadow-xs'
                    : isNight ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white border border-[#FFE4ED] text-slate-600 hover:border-[#FF85A2]'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAllocations.map((alloc) => {
              const isAfterDhuhr = alloc.isConsolidation;
              const isMaghrib = alloc.hour >= 19 && alloc.hour <= 21;
              const isHourCompleted = isAfterDhuhr 
                ? afterDhuhrCompletedHours.includes(alloc.hour)
                : alloc.ayahNumbers.every(n => pageMemorization.completedAyahNumbers.includes(n));

              // Dedicated After Dhuhr Consolidation Card
              if (isAfterDhuhr) {
                return (
                  <div
                    key={alloc.hour}
                    className={`rounded-3xl p-5 border transition-all flex flex-col justify-between ${
                      isHourCompleted
                        ? isNight 
                          ? 'bg-amber-950/40 border-amber-500/60 ring-1 ring-amber-500/40' 
                          : 'bg-amber-50/80 border-amber-300 shadow-2xs'
                        : isNight 
                          ? 'bg-[#1E293B] border-amber-500/30 hover:border-amber-400' 
                          : 'bg-white border-amber-200 hover:border-amber-400 shadow-xs'
                    }`}
                  >
                    <div>
                      {/* Badge Header */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-mono font-extrabold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
                          <Sun className="w-3.5 h-3.5 text-amber-600" />
                          <span>{alloc.timeLabel}</span>
                        </span>
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-md ${
                          isHourCompleted 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                        }`}>
                          {isHourCompleted ? 'Recited from Memory ✓' : '☀️ Consolidation Hour'}
                        </span>
                      </div>

                      <div className="text-xs font-bold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-amber-600" />
                        <span>Full Page Recitation & Consolidation</span>
                      </div>

                      {/* Arabic Snippet */}
                      <div className={`p-3.5 rounded-2xl border my-2 text-center dir-rtl font-serif text-base leading-relaxed ${
                        isNight ? 'bg-slate-900/70 border-slate-700 text-amber-200' : 'bg-amber-50/50 border-amber-200/80 text-amber-950'
                      }`}>
                        تِلَاوَة الصَّفْحَة {pageMemorization.pageNumber} كَامِلَة عَنْ ظَهْرِ قَلْب 🌸
                      </div>

                      <p className={`text-xs mt-2 italic leading-relaxed ${isNight ? 'text-slate-300' : 'text-slate-600'}`}>
                        "{alloc.translationSnippet}"
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-amber-100 dark:border-slate-700 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleToggleAfterDhuhrHour(alloc.hour)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                          isHourCompleted
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                            : 'bg-amber-100 hover:bg-amber-200 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isHourCompleted ? 'Recited ✓' : 'Mark Recited'}</span>
                      </button>

                      <button
                        onClick={() => setActiveTab('consolidation')}
                        className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Recite Desk</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              }

              // Phase 1 (Maghrib) or Phase 2 (Dawn/Morning) Verse Memorization Card
              return (
                <div
                  key={alloc.hour}
                  className={`rounded-3xl p-5 border transition-all flex flex-col justify-between ${
                    isHourCompleted
                      ? isNight 
                        ? 'bg-slate-800/70 border-emerald-500/40 ring-1 ring-emerald-500/30' 
                        : 'bg-emerald-50/40 border-emerald-200 shadow-2xs'
                      : isNight 
                        ? 'bg-[#1E293B] border-slate-700 hover:border-[#FF85A2]/40' 
                        : 'bg-white border-[#FFE4ED] hover:border-[#FF85A2] shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2]">
                        {alloc.timeLabel}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        isHourCompleted
                          ? 'bg-emerald-100 text-emerald-700'
                          : isMaghrib ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {isHourCompleted ? 'Memorized ✓' : isMaghrib ? '🌙 Maghrib Start' : `Ayah ${alloc.ayahNumbers.join(', ')}`}
                      </span>
                    </div>

                    <div className="text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                      {isMaghrib ? <Moon className="w-3 h-3 text-indigo-500" /> : <Sparkles className="w-3 h-3 text-rose-500" />}
                      <span>{alloc.phaseLabel || (isMaghrib ? '🌙 Maghrib Memorisation' : '🕊️ Morning Memorisation')}</span>
                    </div>

                    {/* Arabic Verse Preview with blur toggle */}
                    <div className={`p-4 rounded-2xl border my-2 text-right dir-rtl leading-relaxed font-serif text-lg ${
                      isNight ? 'bg-slate-900/60 border-slate-700 text-slate-100' : 'bg-[#FFF9FB] border-[#FFE4ED] text-slate-800'
                    } ${testRecallMode && !isHourCompleted ? 'blur-xs select-none' : ''}`}>
                      {alloc.arabicSnippet}
                    </div>

                    <p className={`text-xs mt-2 italic line-clamp-2 ${isNight ? 'text-slate-400' : 'text-slate-600'}`}>
                      "{alloc.translationSnippet}"
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {alloc.ayahNumbers.map(num => (
                        <button
                          key={num}
                          onClick={() => handleToggleAyahCompleted(num)}
                          className={`w-7 h-7 rounded-lg text-xs font-bold transition flex items-center justify-center cursor-pointer ${
                            pageMemorization.completedAyahNumbers.includes(num)
                              ? 'bg-emerald-500 text-white shadow-2xs'
                              : isNight ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                          title={`Toggle Ayah ${num} complete`}
                        >
                          {pageMemorization.completedAyahNumbers.includes(num) ? '✓' : num}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        setSelectedAyahNumber(alloc.ayahNumbers[0] || 1);
                        setActiveTab('test');
                      }}
                      className="text-xs font-bold text-[#FF85A2] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <span>Memorize Focus</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* VIEW B: AFTER DHUHR CONSOLIDATION & FULL PAGE RECITATION DESK  */}
      {/* ============================================================== */}
      {activeTab === 'consolidation' && (
        <div className={`rounded-3xl p-6 md:p-8 border shadow-xs space-y-6 ${
          isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-[#FFE4ED]'
        }`}>
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-700">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-xs font-bold uppercase mb-2">
                <Sun className="w-3.5 h-3.5" />
                <span>Phase 3 • Dedicated After Dhuhr Consolidation</span>
              </div>
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-display">
                Full Page Recitation Desk (Page {pageMemorization.pageNumber} — {pageMemorization.surahNameEnglish})
              </h3>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
                After Dhuhr hours (1:00 PM – 6:30 PM) are sacred for consolidating the full page memorized from Maghrib and Morning. Recite smoothly from heart in each afternoon checkpoint!
              </p>
            </div>

            {/* Recitation Score Counter */}
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-center shrink-0">
              <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider block">
                Afternoon Recitations
              </span>
              <span className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                {afterDhuhrDoneCount} / 6
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Checkpoints completed</span>
            </div>
          </div>

          {/* 6 Afternoon Checkpoint Cards */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              <span>Afternoon Hourly Recitation Checkpoints (1:00 PM – 6:00 PM):</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {AFTER_DHUHR_CHECKPOINTS.map(cp => {
                const isDone = afterDhuhrCompletedHours.includes(cp.hour);
                return (
                  <div
                    key={cp.hour}
                    className={`p-4 rounded-2xl border transition flex items-start justify-between gap-3 ${
                      isDone
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700'
                        : isNight ? 'bg-slate-800/80 border-slate-700' : 'bg-[#FFFDFD] border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200">
                          {cp.timeLabel}
                        </span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          {cp.context}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                        {cp.advice}
                      </p>
                    </div>

                    <button
                      onClick={() => handleToggleAfterDhuhrHour(cp.hour)}
                      className={`p-2 rounded-xl transition cursor-pointer shrink-0 ${
                        isDone
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:bg-amber-100 hover:text-amber-700'
                      }`}
                      title={isDone ? 'Marked complete' : 'Click to mark recited'}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Page Practice Stage */}
          <div className={`p-6 md:p-8 rounded-3xl border shadow-inner ${
            isNight ? 'bg-slate-900/80 border-slate-700' : 'bg-gradient-to-b from-[#FFF9FB] to-white border-[#FFE4ED]'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-[#FF85A2] uppercase tracking-wider block">
                  Mushaf Recall Stage • Page {pageMemorization.pageNumber}
                </span>
                <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  Full Page Continuous Recitation Test
                </h4>
              </div>

              {/* Timer & Controls */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                  <Timer className="w-3.5 h-3.5 text-[#FF85A2]" />
                  <span>
                    {Math.floor(timerSeconds / 60).toString().padStart(2, '0')}:{(timerSeconds % 60).toString().padStart(2, '0')}
                  </span>
                </div>

                <button
                  onClick={() => setTimerRunning(!timerRunning)}
                  className="px-3 py-1.5 rounded-xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{timerRunning ? 'Pause' : 'Start Timer'}</span>
                </button>

                <button
                  onClick={() => { setTimerRunning(false); setTimerSeconds(0); }}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs font-bold transition cursor-pointer"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setTestRecallMode(!testRecallMode)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  {testRecallMode ? <Eye className="w-3.5 h-3.5 text-[#FF85A2]" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                  <span>{testRecallMode ? 'Show Text' : 'Hide Text (Recall)'}</span>
                </button>
              </div>
            </div>

            {/* Complete Page Quran Text */}
            <div className={`p-6 md:p-10 rounded-2xl border my-6 text-right dir-rtl leading-[2.6] font-serif text-2xl md:text-2.5xl tracking-wide select-all transition ${
              isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800 shadow-2xs'
            } ${testRecallMode ? 'blur-md select-none' : ''}`}>
              {pageMemorization.ayahs.map((ayah) => (
                <span key={ayah.numberInSurah} className="hover:bg-[#FF85A2]/10 rounded px-1">
                  {ayah.arabicText}
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-[#FF85A2]/50 text-xs font-sans text-[#FF85A2] mx-1.5 font-bold select-none align-middle">
                    {ayah.numberInSurah}
                  </span>
                </span>
              ))}
            </div>

            {/* Self Evaluation */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-slate-500 block mb-1">
                  Rate your full page recitation from memory:
                </span>
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { id: 'flawless', label: '⭐⭐⭐ Flawless from Heart' },
                    { id: 'good', label: '⭐⭐ 1–2 Minor Hesitations' },
                    { id: 'review', label: '⭐ Needs 1 More Glance' }
                  ].map(score => (
                    <button
                      key={score.id}
                      onClick={() => setLastSelfScore(score.label)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        lastSelfScore === score.label
                          ? 'bg-amber-500 text-white shadow-2xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                      }`}
                    >
                      {score.label}
                    </button>
                  ))}
                </div>
              </div>

              {lastSelfScore && (
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Recorded: {lastSelfScore}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* VIEW C: FULL MUSHAF PAGE VIEW                                  */}
      {/* ============================================================== */}
      {activeTab === 'mushaf' && (
        <div className={`rounded-3xl p-6 md:p-10 border shadow-xs ${
          isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-[#FFE4ED]'
        }`}>
          <div className="text-center pb-6 border-b border-slate-100 dark:border-slate-700">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF85A2] block mb-1">
              Madinah Mushaf • Page {pageMemorization.pageNumber} • Juz {pageMemorization.juzNumber}
            </span>
            <h3 className="text-2xl md:text-3xl font-extrabold font-serif text-slate-800 dark:text-slate-100">
              سُورَةُ {pageMemorization.surahNameArabic}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Click any Ayah to test recall, play recitation, or mark as memorized.
            </p>
          </div>

          {/* Full Page Flow */}
          <div className="my-8 max-w-3xl mx-auto space-y-6">
            <div className={`p-8 md:p-12 rounded-3xl border shadow-inner text-right dir-rtl leading-[2.6] font-serif text-2xl md:text-2.5xl tracking-wide select-all ${
              isNight ? 'bg-slate-900/80 border-slate-700 text-slate-100' : 'bg-[#FFF9FB] border-[#FFE4ED] text-slate-800'
            }`}>
              {pageMemorization.ayahs.map((ayah) => {
                const isDone = pageMemorization.completedAyahNumbers.includes(ayah.numberInSurah);
                return (
                  <span
                    key={ayah.numberInSurah}
                    onClick={() => handleToggleAyahCompleted(ayah.numberInSurah)}
                    className={`cursor-pointer transition-all px-1 rounded-lg ${
                      isDone
                        ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                        : testRecallMode ? 'blur-xs hover:blur-none text-slate-400' : 'hover:bg-[#FF85A2]/15'
                    }`}
                    title={`Ayah ${ayah.numberInSurah} (Click to toggle complete)`}
                  >
                    {ayah.arabicText}
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#FF85A2]/60 text-xs font-sans text-[#FF85A2] mx-2 font-bold select-none align-middle">
                      {ayah.numberInSurah}
                    </span>
                  </span>
                );
              })}
            </div>

            {/* Translation List */}
            <div className="space-y-3 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                English Meanings for Page {pageMemorization.pageNumber}:
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pageMemorization.ayahs.map(a => (
                  <div 
                    key={a.numberInSurah} 
                    className={`p-3 rounded-2xl border text-xs flex items-start gap-2.5 ${
                      pageMemorization.completedAyahNumbers.includes(a.numberInSurah)
                        ? 'bg-emerald-50/50 border-emerald-200 text-slate-700'
                        : isNight ? 'bg-slate-800/80 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-[#FF85A2] text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                      {a.numberInSurah}
                    </span>
                    <p className="leading-relaxed">"{a.translation}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* VIEW D: INTERACTIVE 5x REPEAT FOCUS DESK                       */}
      {/* ============================================================== */}
      {activeTab === 'test' && (
        <div className={`rounded-3xl p-6 md:p-10 border shadow-xs space-y-6 ${
          isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-[#FFE4ED]'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
            <div>
              <span className="text-xs font-mono font-bold text-[#FF85A2] uppercase block mb-1">
                Active Ayah Memorisation Focus
              </span>
              <h3 className="text-xl md:text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-display">
                Surah {pageMemorization.surahNameEnglish} — Ayah {currentAyah.numberInSurah}
              </h3>
            </div>

            {/* Quick Ayah Selector */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {pageMemorization.ayahs.map(a => (
                <button
                  key={a.numberInSurah}
                  onClick={() => setSelectedAyahNumber(a.numberInSurah)}
                  className={`w-8 h-8 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center ${
                    selectedAyahNumber === a.numberInSurah
                      ? 'bg-[#FF85A2] text-white shadow-xs'
                      : pageMemorization.completedAyahNumbers.includes(a.numberInSurah)
                        ? 'bg-emerald-100 text-emerald-700'
                        : isNight ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {a.numberInSurah}
                </button>
              ))}
            </div>
          </div>

          {/* Recitation Card */}
          <div className="text-center py-6 max-w-2xl mx-auto space-y-6">
            <div className={`p-8 md:p-10 rounded-3xl border shadow-xs dir-rtl text-right font-serif text-2.5xl md:text-3.5xl leading-[2.3] ${
              isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-[#FFF9FB] border-[#FFE4ED] text-slate-800'
            } ${testRecallMode ? 'blur-xs select-none' : ''}`}>
              {currentAyah.arabicText}
            </div>

            {currentAyah.transliteration && (
              <p className="text-xs md:text-sm font-mono text-slate-400">
                {currentAyah.transliteration}
              </p>
            )}

            <p className="text-sm md:text-base italic text-slate-600 dark:text-slate-300 font-medium">
              "{currentAyah.translation}"
            </p>

            {/* 5x Repetition Engine */}
            <div className={`p-6 rounded-3xl border flex flex-col items-center justify-center gap-4 ${
              isNight ? 'bg-slate-800/60 border-slate-700' : 'bg-[#FFF0F5]/50 border-[#FFE4ED]'
            }`}>
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Repetition Counter (Repeat 5x to Lock Retention)
                </span>
                <div className="flex items-center justify-center gap-2 mt-2">
                  {[1, 2, 3, 4, 5].map(step => (
                    <div
                      key={step}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs transition-all ${
                        (repeatCounts[currentAyah.numberInSurah] || 0) >= step
                          ? 'bg-[#FF85A2] text-white shadow-2xs scale-105'
                          : isNight ? 'bg-slate-700 text-slate-400' : 'bg-white border border-[#FFE4ED] text-slate-400'
                      }`}
                    >
                      {step}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleIncrementRepeat(currentAyah.numberInSurah)}
                  className="px-5 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white font-bold text-xs transition shadow-sm cursor-pointer flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Count Recitation (+1)</span>
                </button>

                <button
                  onClick={handleToggleAudio}
                  className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition cursor-pointer flex items-center gap-2"
                >
                  <Volume2 className="w-4 h-4 text-[#FF85A2]" />
                  <span>{isPlayingAudio ? 'Playing...' : 'Audio Recite'}</span>
                </button>

                <button
                  onClick={() => handleToggleAyahCompleted(currentAyah.numberInSurah)}
                  className={`px-5 py-2.5 rounded-2xl font-bold text-xs transition cursor-pointer flex items-center gap-2 ${
                    pageMemorization.completedAyahNumbers.includes(currentAyah.numberInSurah)
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{pageMemorization.completedAyahNumbers.includes(currentAyah.numberInSurah) ? 'Memorized ✓' : 'Mark Memorized'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. Complete 1-604 Quran Page Selector Modal */}
      <QuranPageSelectorModal
        isOpen={showPagePicker}
        onClose={() => setShowPagePicker(false)}
        currentPage={pageMemorization.pageNumber}
        onSelectPage={handleSelectPage}
        theme={theme}
        title="Select 1-Page for Today's Memorisation (1 to 604)"
        subtitle="Choose any page from the Madinah Mushaf. Verses will start at Maghrib and consolidate after Dhuhr."
      />

    </div>
  );
}
