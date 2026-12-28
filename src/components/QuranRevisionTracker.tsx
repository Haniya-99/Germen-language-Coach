import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Calendar, Search, AlertCircle, CheckCircle, 
  Trash2, Filter, Grid, Award, CalendarDays, Heart, 
  Archive, Package, BookOpen, Clock, RefreshCw, Check, Sparkles, AlertTriangle
} from 'lucide-react';

import { QuranSurahItem, FastingDebtItem, SurahStatus, HourlyQuranConfig, DailyPageMemorization, ThemeMode } from '../types';
import HourlyQuranView from './HourlyQuranView';

interface QuranRevisionTrackerProps {
  surahs: QuranSurahItem[];
  fastingDebts: FastingDebtItem[];
  onAddSurah: (surah: Omit<QuranSurahItem, 'id'>) => void;
  onRemoveSurah: (surahId: string) => void;
  onMarkReviewedToday: (surahId: string) => void;
  onUpdateSurahStatus: (surahId: string, status: SurahStatus) => void;
  onLogFastingDay: (debtId: string) => void;
  onAddFastingDebt: (debt: Omit<FastingDebtItem, 'id'>) => void;
  hourlyConfig: HourlyQuranConfig;
  completedHourly: number[];
  onToggleHourCompleted: (hour: number) => void;
  onUpdateHourlyConfig: (newConfig: Partial<HourlyQuranConfig>) => void;
  onResetTodayHourly: () => void;
  pageMemorization?: DailyPageMemorization;
  onUpdatePageMemorization?: (updated: DailyPageMemorization) => void;
  onOpenPunishmentModal?: () => void;
  theme?: ThemeMode;
}

export default function QuranRevisionTracker({
  surahs,
  fastingDebts,
  onAddSurah,
  onRemoveSurah,
  onMarkReviewedToday,
  onUpdateSurahStatus,
  onLogFastingDay,
  onAddFastingDebt,
  hourlyConfig,
  completedHourly,
  onToggleHourCompleted,
  onUpdateHourlyConfig,
  onResetTodayHourly,
  pageMemorization,
  onUpdatePageMemorization,
  onOpenPunishmentModal,
  theme = 'day'
}: QuranRevisionTrackerProps) {
  const isNight = theme === 'night';
  const [activeTab, setActiveTab] = useState<'hourly' | 'quran' | 'fasting'>('hourly');
  const [showAddSurahModal, setShowAddSurahModal] = useState(false);
  const [showAddFastModal, setShowAddFastModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | SurahStatus>('All');

  // Add Surah Form state
  const [surahNum, setSurahNum] = useState<number>(67);
  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [totalVerses, setTotalVerses] = useState<number>(30);
  const [memorizedVerses, setMemorizedVerses] = useState<number>(30);
  const [reviewCycle, setReviewCycle] = useState<number>(7); // days
  const [surahCat, setSurahCat] = useState<'Juz 30' | 'Special Virtues' | 'Personal Goal'>('Special Virtues');

  // Add Fast Form state
  const [fastTitle, setFastTitle] = useState('');
  const [fastType, setFastType] = useState<'Qada (Missed Ramadan)' | 'Shawwal Six' | 'Monday/Thursday' | 'Ayyam al-Beed' | 'Nadhr (Vow)'>('Qada (Missed Ramadan)');
  const [fastDays, setFastDays] = useState<number>(5);
  const [fastDeadline, setFastDeadline] = useState('2027-02-15');

  // Helper to calculate days since last review and remaining shelf-life
  const getRevisionShelfLifeDetails = (surah: QuranSurahItem) => {
    const today = new Date();
    const lastRev = new Date(surah.lastReviewedDate);
    const diffTime = today.getTime() - lastRev.getTime();
    const daysSince = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    const daysRemaining = surah.reviewCycleDays - daysSince;
    const isExpired = daysRemaining <= 0;
    const isDueSoon = daysRemaining > 0 && daysRemaining <= 2;

    return {
      daysSince,
      daysRemaining,
      isExpired,
      isDueSoon,
      percentRemaining: Math.max(0, Math.min(100, Math.round((daysRemaining / surah.reviewCycleDays) * 100)))
    };
  };

  const handleSurahSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) return;

    onAddSurah({
      surahNumber: Number(surahNum),
      nameEnglish: nameEn.trim(),
      nameArabic: nameAr.trim() || 'سورة',
      totalAyahs: Number(totalVerses),
      memorizedAyahs: Number(memorizedVerses),
      status: Number(memorizedVerses) >= Number(totalVerses) ? 'Memorized' : 'Memorizing',
      lastReviewedDate: new Date().toISOString().split('T')[0],
      reviewCycleDays: Number(reviewCycle),
      category: surahCat
    });

    setNameEn('');
    setNameAr('');
    setShowAddSurahModal(false);
  };

  const handleFastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fastTitle.trim()) return;

    onAddFastingDebt({
      title: fastTitle.trim(),
      type: fastType,
      daysTotal: Number(fastDays),
      daysCompleted: 0,
      deadlineDate: fastDeadline
    });

    setFastTitle('');
    setShowAddFastModal(false);
  };

  const filteredSurahs = surahs.filter(s => {
    const matchesSearch = s.nameEnglish.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.nameArabic.includes(searchTerm);
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header Banner */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors ${
        isNight 
          ? 'bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-r from-white via-[#FFF0F5] to-[#F5F3FF] border-[#FFE4ED] text-slate-800'
      }`}>
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 text-[#FF85A2] text-xs font-bold uppercase mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Spiritual Shelf-Life & Retention</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight font-display">
            Quran Journey & Commitment Expiration Tracker
          </h2>
          <p className={`text-xs md:text-sm mt-1 max-w-2xl leading-relaxed ${isNight ? 'text-slate-400' : 'text-slate-600'}`}>
            The Prophet ﷺ said: "Commit yourselves to the Quran, for by Him in Whose Hand is my soul, it slips away faster than camels from their bonds." (Bukhari). Track retention cycles before your memorization fades!
          </p>
        </div>

        {/* Tab switch & Add button */}
        <div className="flex flex-wrap items-center gap-3">
          <div className={`p-1 rounded-2xl border flex items-center shadow-2xs transition-colors ${
            isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-[#FFE4ED]'
          }`}>
            <button
              onClick={() => setActiveTab('hourly')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'hourly' 
                  ? 'bg-[#FF85A2] text-white shadow-2xs' 
                  : isNight ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-[#FF85A2]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Hourly Ayahs</span>
            </button>
            <button
              onClick={() => setActiveTab('quran')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'quran' 
                  ? 'bg-[#FF85A2] text-white shadow-2xs' 
                  : isNight ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-[#FF85A2]'
              }`}
            >
              Retention Shelf-Life
            </button>
            <button
              onClick={() => setActiveTab('fasting')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeTab === 'fasting' 
                  ? 'bg-[#FF85A2] text-white shadow-2xs' 
                  : isNight ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-[#FF85A2]'
              }`}
            >
              Fasting Deadlines (Qada')
            </button>
          </div>

          {activeTab === 'quran' && (
            <button
              onClick={() => setShowAddSurahModal(true)}
              className="px-4 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Track New Surah</span>
            </button>
          )}

          {activeTab === 'fasting' && (
            <button
              onClick={() => setShowAddFastModal(true)}
              className="px-4 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Fasting Goal</span>
            </button>
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 0: HOURLY QURAN SESSIONS (WAKING HOURS)                    */}
      {/* ============================================================== */}
      {activeTab === 'hourly' && (
        <HourlyQuranView
          config={hourlyConfig}
          completedHours={completedHourly}
          onToggleHourCompleted={onToggleHourCompleted}
          onUpdateConfig={onUpdateHourlyConfig}
          onResetTodayHourly={onResetTodayHourly}
          pageMemorization={pageMemorization}
          onUpdatePageMemorization={onUpdatePageMemorization}
          onOpenPunishmentModal={onOpenPunishmentModal}
          theme={theme}
        />
      )}

      {/* ============================================================== */}
      {/* TAB 1: QURAN RETENTION & SHELF-LIFE                            */}
      {/* ============================================================== */}
      {activeTab === 'quran' && (
        <div className="space-y-6">
          
          {/* Search & Filter Bar */}
          <div className="bg-white rounded-2xl p-4 border border-[#FFE4ED] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search surah name or Arabic..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FFF9FB] border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-400 uppercase">Filter:</span>
              {(['All', 'Memorized', 'Needs Revision', 'Memorizing'] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    statusFilter === status
                      ? 'bg-[#FFF0F5] text-[#FF85A2] border border-[#FF85A2]'
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Surahs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSurahs.map((surah) => {
              const shelfLife = getRevisionShelfLifeDetails(surah);

              return (
                <div
                  key={surah.id}
                  className={`bg-white rounded-3xl p-6 border transition-all shadow-xs flex flex-col justify-between ${
                    shelfLife.isExpired 
                      ? 'border-rose-300 ring-1 ring-rose-200 bg-rose-50/20' 
                      : shelfLife.isDueSoon
                        ? 'border-amber-300 bg-amber-50/20'
                        : 'border-[#FFE4ED] hover:border-[#FF85A2]'
                  }`}
                >
                  <div>
                    {/* Top row: Number, Arabic, and Status Badge */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-xl bg-[#FFF0F5] text-[#FF85A2] flex items-center justify-center font-mono font-bold text-xs">
                          {surah.surahNumber}
                        </span>
                        <div>
                          <h3 className="font-extrabold text-base text-slate-800 font-display">
                            {surah.nameEnglish}
                          </h3>
                          <span className="text-[11px] font-semibold text-slate-400">
                            {surah.category}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-serif text-lg font-bold text-slate-800">
                          {surah.nameArabic}
                        </span>
                        <span className={`block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 ${
                          shelfLife.isExpired
                            ? 'bg-rose-100 text-rose-700 animate-pulse'
                            : shelfLife.isDueSoon
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}>
                          {shelfLife.isExpired ? 'Needs Revision ⚠️' : shelfLife.isDueSoon ? 'Review Due Soon' : 'Fresh in Memory'}
                        </span>
                      </div>
                    </div>

                    {/* Verses memorized tracker */}
                    <div className="my-4">
                      <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
                        <span className="text-slate-500">Memorized Verses</span>
                        <span className="font-bold text-slate-800">
                          {surah.memorizedAyahs} / {surah.totalAyahs} Ayahs ({Math.round((surah.memorizedAyahs / surah.totalAyahs) * 100)}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#FFF0F5] h-2.5 rounded-full overflow-hidden border border-[#FFE4ED]">
                        <div 
                          className="h-full bg-gradient-to-r from-[#FF85A2] to-[#FFA4BA] rounded-full"
                          style={{ width: `${(surah.memorizedAyahs / surah.totalAyahs) * 100}%` }}
                        />
                      </div>
                    </div>

                    {/* Shelf-Life Countdown Indicator */}
                    <div className="bg-[#FFF9FB] rounded-2xl p-3 border border-[#FFE4ED] space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5 text-[#FF85A2]" />
                          Retention Shelf-Life:
                        </span>
                        <span className={`font-bold ${
                          shelfLife.isExpired ? 'text-rose-600' : 'text-slate-700'
                        }`}>
                          {shelfLife.isExpired 
                            ? `Overdue by ${Math.abs(shelfLife.daysRemaining)} days!` 
                            : `${shelfLife.daysRemaining} days remaining`}
                        </span>
                      </div>

                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all ${
                            shelfLife.isExpired ? 'bg-rose-500' : shelfLife.isDueSoon ? 'bg-amber-400' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${shelfLife.percentRemaining}%` }}
                        />
                      </div>

                      <div className="text-[10px] text-slate-400 flex items-center justify-between">
                        <span>Reviewed: {surah.lastReviewedDate}</span>
                        <span>Cycle: Every {surah.reviewCycleDays}d</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="mt-5 pt-4 border-t border-[#FFE4ED] flex items-center justify-between gap-2">
                    <button
                      onClick={() => onMarkReviewedToday(surah.id)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#FFF0F5] hover:bg-[#FFE4ED] text-[#FF85A2] font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Mark Reviewed Today</span>
                    </button>

                    <button
                      onClick={() => onRemoveSurah(surah.id)}
                      className="p-2 rounded-xl text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                      title="Remove from tracking"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: FASTING DEBTS & EXPIRATION DEADLINES (QADA)             */}
      {/* ============================================================== */}
      {activeTab === 'fasting' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {fastingDebts.map((debt) => {
              const remainingDays = debt.daysTotal - debt.daysCompleted;
              const isFinished = remainingDays <= 0;

              return (
                <div 
                  key={debt.id}
                  className="bg-white rounded-3xl p-6 border border-[#FFE4ED] shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF0F5] text-[#FF85A2] uppercase">
                        {debt.type}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        Target: {debt.deadlineDate}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-800 text-base">{debt.title}</h3>
                    
                    {/* Visual days bubbles */}
                    <div className="my-4">
                      <div className="flex items-center justify-between text-xs mb-2 font-medium">
                        <span className="text-slate-500">Days Fasted</span>
                        <span className="font-bold text-slate-800">{debt.daysCompleted} of {debt.daysTotal}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {Array.from({ length: debt.daysTotal }).map((_, i) => (
                          <div
                            key={i}
                            className={`w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-bold ${
                              i < debt.daysCompleted 
                                ? 'bg-emerald-500 border-emerald-500 text-white' 
                                : 'bg-[#FFF9FB] border-slate-200 text-slate-400'
                            }`}
                          >
                            {i < debt.daysCompleted ? '✓' : i + 1}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#FFE4ED] flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      {isFinished ? 'All Days Completed! 🎉' : `${remainingDays} days left to make up`}
                    </span>
                    {!isFinished && (
                      <button
                        onClick={() => onLogFastingDay(debt.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition cursor-pointer"
                      >
                        +1 Fast Completed
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Surah Modal Form */}
      <AnimatePresence>
        {showAddSurahModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full border border-[#FFE4ED] shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-800 text-lg">Add Surah to Retention Shelf</h3>
                <button
                  onClick={() => setShowAddSurahModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-sm"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSurahSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Surah Number</label>
                    <input
                      type="number"
                      min="1"
                      max="114"
                      required
                      value={surahNum}
                      onChange={(e) => setSurahNum(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Surah Name (English)</label>
                    <input
                      type="text"
                      required
                      value={nameEn}
                      onChange={(e) => setNameEn(e.target.value)}
                      placeholder="e.g. Al-Kahf, Yasin..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Arabic Name</label>
                    <input
                      type="text"
                      value={nameAr}
                      onChange={(e) => setNameAr(e.target.value)}
                      placeholder="e.g. الكهف"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Category</label>
                    <select
                      value={surahCat}
                      onChange={(e) => setSurahCat(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    >
                      <option value="Special Virtues">Special Virtues</option>
                      <option value="Juz 30">Juz 30 ('Amma)</option>
                      <option value="Personal Goal">Personal Goal</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Total Verses</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={totalVerses}
                      onChange={(e) => setTotalVerses(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Verses Memorized</label>
                    <input
                      type="number"
                      min="0"
                      max={totalVerses}
                      required
                      value={memorizedVerses}
                      onChange={(e) => setMemorizedVerses(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Review Shelf-Life (Days between reviews)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={reviewCycle}
                    onChange={(e) => setReviewCycle(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Usually 7 days for strong retention, 3 days for recently memorized surahs.</span>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddSurahModal(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594]"
                  >
                    Add to Quran Shelf
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Fast Modal Form */}
      <AnimatePresence>
        {showAddFastModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full border border-[#FFE4ED] shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-800 text-lg">Track Fasting Obligation / Vow</h3>
                <button
                  onClick={() => setShowAddFastModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-sm"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleFastSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={fastTitle}
                    onChange={(e) => setFastTitle(e.target.value)}
                    placeholder="e.g. Qada Fasts from Ramadan 1447"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Category</label>
                    <select
                      value={fastType}
                      onChange={(e) => setFastType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    >
                      <option value="Qada (Missed Ramadan)">Qada (Missed Ramadan)</option>
                      <option value="Shawwal Six">Shawwal Six</option>
                      <option value="Ayyam al-Beed">Ayyam al-Beed</option>
                      <option value="Monday/Thursday">Monday/Thursday</option>
                      <option value="Nadhr (Vow)">Nadhr (Vow)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Total Days</label>
                    <input
                      type="number"
                      min="1"
                      max="60"
                      required
                      value={fastDays}
                      onChange={(e) => setFastDays(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Target Deadline</label>
                  <input
                    type="date"
                    required
                    value={fastDeadline}
                    onChange={(e) => setFastDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddFastModal(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594]"
                  >
                    Save Commitment
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
