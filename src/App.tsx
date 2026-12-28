import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Flame, Coins, Sun, Moon, RefreshCw, 
  Map, BookOpen, MessageSquare, BarChart3, 
  CheckCircle2, AlertTriangle, ShieldCheck, Heart
} from 'lucide-react';

import LearnMapTab from './components/LearnMapTab';
import MyTextbookTab from './components/MyTextbookTab';
import AiChatTab from './components/AiChatTab';
import ProgressTab from './components/ProgressTab';
import MultiDeviceSyncModal from './components/MultiDeviceSyncModal';
import PunishmentPaymentModal from './components/PunishmentPaymentModal';

import { 
  TimeBlock, TimeBlockId, TimeBlockItem, 
  ThemeMode, PunishmentPaymentRecord,
  TextbookChapter, LearnedConcept, ChapterMasteryLog, SyncPayload
} from './types';

import { DEFAULT_TIME_BLOCKS } from './data/defaultIslamicData';
import { 
  DEFAULT_TEXTBOOK_CHAPTERS, 
  DEFAULT_LEARNED_CONCEPTS, 
  DEFAULT_CHAPTER_MASTERY_LOGS 
} from './data/defaultTextbookChapters';
import { calculateAllPunishments, formatETB } from './utils/punishmentService';

export default function App() {
  // Navigation Tabs: 4 Duolingo-style tabs
  // 'learn' (🗺️ Learn) | 'textbook' (📖 My Textbook) | 'chat' (💬 AI Chat) | 'progress' (📊 Progress)
  const [activeTab, setActiveTab] = useState<'learn' | 'textbook' | 'chat' | 'progress'>('learn');

  // Theme Mode: Day / Night
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('haniya_theme') as ThemeMode;
    return saved === 'day' ? 'day' : 'night';
  });
  const isNight = theme === 'night';

  useEffect(() => {
    if (isNight) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isNight]);

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'day' ? 'night' : 'day';
    setTheme(nextTheme);
    localStorage.setItem('haniya_theme', nextTheme);
  };

  // 1. Time Blocks State (4 German study sprints: wortschatz, grammatik, aktives_lesen, wiederholung)
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>(() => {
    const saved = localStorage.getItem('deutsch_timeblocks_v4');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length === 4 && (parsed[0].id === 'wortschatz' || parsed[0].id === 'after_bed')) return parsed;
      } catch {}
    }
    return DEFAULT_TIME_BLOCKS;
  });

  // 2. German Textbook Chapters State
  const [allChapters, setAllChapters] = useState<TextbookChapter[]>(() => {
    const saved = localStorage.getItem('deutsch_chapters');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return DEFAULT_TEXTBOOK_CHAPTERS;
  });

  const [activeChapterId, setActiveChapterId] = useState<string>(() => {
    return localStorage.getItem('deutsch_active_chapter_id') || DEFAULT_TEXTBOOK_CHAPTERS[2].id;
  });

  // Active Textbook Context string (used by AI chat)
  const [activeTextbookContext, setActiveTextbookContext] = useState<string>(() => {
    const current = allChapters.find(c => c.id === activeChapterId) || allChapters[0];
    return current?.rawText || '';
  });

  // 3. Persistent Non-Linear Recall Memory: learnedConcepts
  const [learnedConcepts, setLearnedConcepts] = useState<LearnedConcept[]>(() => {
    const saved = localStorage.getItem('deutsch_learned_concepts');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return DEFAULT_LEARNED_CONCEPTS;
  });

  // 4. Chapter Mastery Logs
  const [chapterMasteryLogs, setChapterMasteryLogs] = useState<ChapterMasteryLog[]>(() => {
    const saved = localStorage.getItem('deutsch_mastery_logs');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return DEFAULT_CHAPTER_MASTERY_LOGS;
  });

  // 5. Accountability Ledger & Fine Settlement
  const [simulatedBlocks, setSimulatedBlocks] = useState<Partial<Record<TimeBlockId, boolean>>>({});
  const [punishmentPayments, setPunishmentPayments] = useState<PunishmentPaymentRecord[]>(() => {
    const saved = localStorage.getItem('haniya_punishment_payments');
    return saved ? JSON.parse(saved) : [];
  });
  const [isPunishmentModalOpen, setIsPunishmentModalOpen] = useState(false);
  const [punishmentModalFilterBlock, setPunishmentModalFilterBlock] = useState<TimeBlockId | undefined>(undefined);

  const activeDate = new Date().toISOString().split('T')[0];
  const punishmentSummary = calculateAllPunishments(
    timeBlocks,
    [],
    punishmentPayments,
    activeDate,
    simulatedBlocks
  );

  // Streak Tracker
  const [streakDays, setStreakDays] = useState<number>(() => {
    const saved = localStorage.getItem('deutsch_streak_days');
    return saved ? Number(saved) : 14;
  });

  // Sync state
  const [syncKey, setSyncKey] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlKey = params.get('syncKey');
      if (urlKey) return urlKey.toUpperCase();
    }
    return localStorage.getItem('haniya_sync_key') || 'HANIYA-DEUTSCH-2026';
  });
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedTimestamp, setLastSyncedTimestamp] = useState<number | null>(() => {
    const saved = localStorage.getItem('haniya_last_sync_time');
    return saved ? Number(saved) : null;
  });

  // Prompt transfer between Learn and Chat tabs
  const [chatInitialPrompt, setChatInitialPrompt] = useState<string | undefined>(undefined);

  const activeChapter = allChapters.find(c => c.id === activeChapterId) || allChapters[0];

  // Save Chapter Handler
  const handleSaveChapter = (newOrUpdated: TextbookChapter) => {
    const existingIdx = allChapters.findIndex(c => c.id === newOrUpdated.id);
    let updated: TextbookChapter[];
    if (existingIdx !== -1) {
      updated = [...allChapters];
      updated[existingIdx] = newOrUpdated;
    } else {
      updated = [...allChapters, newOrUpdated];
    }
    setAllChapters(updated);
    localStorage.setItem('deutsch_chapters', JSON.stringify(updated));
    setActiveTextbookContext(newOrUpdated.rawText);
  };

  const handleSelectChapter = (chapterId: string) => {
    setActiveChapterId(chapterId);
    localStorage.setItem('deutsch_active_chapter_id', chapterId);
    const chap = allChapters.find(c => c.id === chapterId);
    if (chap) {
      setActiveTextbookContext(chap.rawText);
    }
  };

  // Toggle Sprint Task Checkbox
  const handleToggleTimeBlockItem = (blockId: TimeBlockId, itemId: string) => {
    const updated = timeBlocks.map(b => {
      if (b.id === blockId) {
        return {
          ...b,
          items: b.items.map(it => it.id === itemId ? { ...it, isCompletedToday: !it.isCompletedToday } : it)
        };
      }
      return b;
    });
    setTimeBlocks(updated);
    localStorage.setItem('deutsch_timeblocks_v4', JSON.stringify(updated));
  };

  // Add / Update Concept Mastered
  const handleConceptMastered = (term: string, explanation: string, category: string = 'Wortschatz') => {
    const existingIdx = learnedConcepts.findIndex(c => c.term.toLowerCase() === term.toLowerCase());
    let updated: LearnedConcept[];
    if (existingIdx !== -1) {
      updated = [...learnedConcepts];
      updated[existingIdx].masteryLevel = Math.min(100, (updated[existingIdx].masteryLevel || 75) + 10);
      updated[existingIdx].timesReviewed = (updated[existingIdx].timesReviewed || 1) + 1;
    } else {
      const newConcept: LearnedConcept = {
        id: `c_${Date.now()}`,
        term,
        explanation,
        category: category as any,
        dateLearned: new Date().toISOString().split('T')[0],
        masteryLevel: 80,
        timesReviewed: 1
      };
      updated = [newConcept, ...learnedConcepts];
    }
    setLearnedConcepts(updated);
    localStorage.setItem('deutsch_learned_concepts', JSON.stringify(updated));
  };

  // Settle Fine in Ethiopian Birr
  const handleSettlePunishments = (taskIds: string[], record: Omit<PunishmentPaymentRecord, 'id'>) => {
    const payment: PunishmentPaymentRecord = {
      ...record,
      id: `pay_${Date.now()}`
    };
    const updatedHistory = [payment, ...punishmentPayments];
    setPunishmentPayments(updatedHistory);
    localStorage.setItem('haniya_punishment_payments', JSON.stringify(updatedHistory));

    const updatedBlocks = timeBlocks.map(b => ({
      ...b,
      items: b.items.map(it => {
        if (taskIds.includes(it.id)) {
          return { ...it, punishmentSettled: true };
        }
        return it;
      })
    }));
    setTimeBlocks(updatedBlocks);
    localStorage.setItem('deutsch_timeblocks_v4', JSON.stringify(updatedBlocks));
  };

  const handleOpenPunishmentModal = (blockId?: TimeBlockId) => {
    setPunishmentModalFilterBlock(blockId);
    setIsPunishmentModalOpen(true);
  };

  const handleToggleSimulateBlock = (blockId: TimeBlockId) => {
    setSimulatedBlocks(prev => ({
      ...prev,
      [blockId]: !prev[blockId]
    }));
  };

  // Open AI Chat with prompt from Learn Map
  const handleOpenAiChatWithPrompt = (prompt: string) => {
    setChatInitialPrompt(prompt);
    setActiveTab('chat');
  };

  // Cloud Sync Handlers
  const pushCloudSync = async (): Promise<boolean> => {
    setIsSyncing(true);
    try {
      const payload: Partial<SyncPayload> = {
        timeBlocks,
        theme,
        timestamp: Date.now()
      };
      const res = await fetch(`/api/sync?key=${encodeURIComponent(syncKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setLastSyncedTimestamp(Date.now());
        localStorage.setItem('haniya_last_sync_time', String(Date.now()));
        return true;
      }
      return false;
    } catch (e) {
      console.error('Sync failed', e);
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  const handleExportBackup = () => {
    const data = {
      timeBlocks,
      allChapters,
      learnedConcepts,
      chapterMasteryLogs,
      punishmentPayments,
      streakDays
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deutschkurs_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImportBackup = (jsonString: string): boolean => {
    try {
      const data = JSON.parse(jsonString);
      if (data.timeBlocks) setTimeBlocks(data.timeBlocks);
      if (data.allChapters) setAllChapters(data.allChapters);
      if (data.learnedConcepts) setLearnedConcepts(data.learnedConcepts);
      if (data.chapterMasteryLogs) setChapterMasteryLogs(data.chapterMasteryLogs);
      return true;
    } catch (err) {
      console.error('Invalid backup string', err);
      return false;
    }
  };

  // Calculate overall lesson progress
  const totalTasks = timeBlocks.reduce((acc, b) => acc + b.items.length, 0);
  const completedTasks = timeBlocks.reduce((acc, b) => acc + b.items.filter(i => i.isCompletedToday).length, 0);
  const lessonProgressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 65;

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row items-stretch selection:bg-[#58CC02]/30 selection:text-white transition-colors ${
      isNight ? 'bg-[#0E171B] text-slate-100' : 'bg-[#F7F9FA] text-slate-800'
    }`}>
      
      {/* ============================================================== */}
      {/* SIDEBAR NAVIGATION (Duolingo Style Desktop Left Rail)          */}
      {/* ============================================================== */}
      <aside className={`hidden lg:flex w-64 border-r flex-col p-6 shrink-0 sticky top-0 h-screen overflow-y-auto transition-colors z-20 ${
        isNight ? 'bg-[#131F24] border-slate-800' : 'bg-white border-slate-200'
      }`}>
        
        {/* App Logo & Branding */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 bg-gradient-to-br from-[#58CC02] to-[#46A302] rounded-2xl flex items-center justify-center shadow-md border-b-4 border-[#357A02]">
            <span className="text-xl">🇩🇪</span>
          </div>
          <div>
            <span className="font-black text-lg tracking-tight text-[#58CC02] block leading-none">
              DeutschKurs
            </span>
            <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mt-0.5 block">
              Coach • Haniya's Hub 🌸
            </span>
          </div>
        </div>

        {/* Day / Night Theme Toggle */}
        <div className="mb-6">
          <button
            onClick={toggleTheme}
            className={`w-full p-2.5 rounded-2xl border text-xs font-bold transition flex items-center justify-between cursor-pointer ${
              isNight 
                ? 'bg-[#18252B] border-slate-700 text-amber-300 hover:bg-[#202F36]' 
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {isNight ? <Moon className="w-4 h-4 text-amber-300" /> : <Sun className="w-4 h-4 text-amber-500" />}
              <span>{isNight ? 'Night Mode 🌙' : 'Day Mode ☀️'}</span>
            </div>
            <span className="text-[9px] font-mono font-black uppercase text-[#58CC02]">Switch</span>
          </button>
        </div>
        
        {/* 4 Simple Duolingo Navigation Tabs */}
        <nav className="flex-1 space-y-2">
          {[
            { id: 'learn', label: 'Learn', sub: 'Roadmap & Checkpoints', icon: Map, color: '#58CC02' },
            { id: 'textbook', label: 'My Textbook', sub: 'Ingest Chapter Text', icon: BookOpen, color: '#1CB0F6' },
            { id: 'chat', label: 'AI Chat', sub: 'Pedagogical Coach', icon: MessageSquare, color: '#FFC800' },
            { id: 'progress', label: 'Progress', sub: 'Streak & 50 ETB Ledger', icon: BarChart3, color: '#FF4B4B' },
          ].map((tab) => {
            const ActiveIcon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center gap-3.5 p-3 rounded-2xl text-xs font-black transition cursor-pointer text-left ${
                  active 
                    ? isNight 
                      ? 'bg-[#18252B] border-2 border-[#58CC02] text-white shadow-md' 
                      : 'bg-[#58CC02]/10 border-2 border-[#58CC02] text-[#58CC02] shadow-sm' 
                    : isNight 
                      ? 'text-slate-400 hover:text-slate-200 hover:bg-[#18252B]/60 border-2 border-transparent' 
                      : 'text-slate-600 hover:text-[#58CC02] hover:bg-slate-50 border-2 border-transparent'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  active ? 'bg-[#58CC02] text-white' : isNight ? 'bg-[#202F36] text-slate-400' : 'bg-slate-100 text-slate-500'
                }`}>
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-sm font-black block leading-none">{tab.label}</span>
                  <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">{tab.sub}</span>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Multi-Device Cloud Sync Button */}
        <div className="mt-auto pt-4 border-t border-slate-800 space-y-2">
          <button
            onClick={() => setShowSyncModal(true)}
            className={`w-full p-3 rounded-2xl border text-left transition flex items-center justify-between cursor-pointer ${
              isNight ? 'bg-[#18252B] border-slate-700 hover:border-slate-600' : 'bg-slate-50 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <RefreshCw className={`w-4 h-4 text-[#58CC02] ${isSyncing ? 'animate-spin' : ''}`} />
              <div>
                <span className="text-[11px] font-black block leading-none">Cloud Sync</span>
                <span className="text-[9px] text-slate-400 font-mono mt-0.5 block truncate max-w-[120px]">{syncKey}</span>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500" title="Connected" />
          </button>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* MAIN VIEWPORT CONTAINER                                        */}
      {/* ============================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Sticky Header Bar (Duolingo Style Top Rail) */}
        <header className={`px-4 md:px-8 py-3.5 border-b flex items-center justify-between sticky top-0 z-30 transition-colors ${
          isNight ? 'bg-[#131F24]/95 border-slate-800 backdrop-blur-md' : 'bg-white/95 border-slate-200 backdrop-blur-md'
        }`}>
          {/* Brand & Greeting */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#58CC02] text-white flex items-center justify-center font-black lg:hidden">
              🇩🇪
            </div>
            <div>
              <span className="font-black text-sm md:text-base tracking-tight text-white block leading-none">
                DeutschKurs Coach 🇩🇪
              </span>
              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                Assalamu Alaikum, Haniya! 🌸
              </span>
            </div>
          </div>

          {/* Center: Lesson Progress Bar */}
          <div className="hidden md:flex items-center gap-3 max-w-xs w-full mx-6">
            <div className="flex-1 bg-[#202F36] h-3 rounded-full overflow-hidden p-0.5 border border-slate-700">
              <div 
                className="h-full rounded-full bg-[#58CC02] transition-all duration-500"
                style={{ width: `${lessonProgressPercent}%` }}
              />
            </div>
            <span className="text-xs font-black font-mono text-[#58CC02] shrink-0">
              {lessonProgressPercent}%
            </span>
          </div>

          {/* Right: Gamified Badges */}
          <div className="flex items-center gap-2 md:gap-3">
            
            {/* Streak Badge */}
            <div 
              className="px-3 py-1.5 rounded-2xl bg-[#FF9600]/15 border border-[#FF9600]/40 text-[#FF9600] text-xs font-black flex items-center gap-1.5 shadow-xs cursor-pointer"
              onClick={() => setActiveTab('progress')}
              title="14 Days Unbroken German Momentum"
            >
              <Flame className="w-4 h-4 fill-[#FF9600]" />
              <span>{streakDays} Days</span>
            </div>

            {/* Accountability Bank Fine Ledger Badge (Ethiopian Birr - ETB) */}
            <button
              onClick={() => handleOpenPunishmentModal()}
              className={`px-3 py-1.5 rounded-2xl border text-xs font-black transition cursor-pointer flex items-center gap-1.5 shadow-xs ${
                punishmentSummary.outstandingETB > 0
                  ? 'bg-rose-500/20 border-rose-500 text-rose-300 ring-2 ring-rose-500/20 animate-pulse'
                  : 'bg-[#202F36] border-slate-700 text-slate-200 hover:border-[#58CC02]'
              }`}
              title="50 ETB German Study Accountability Fine Ledger. Click to settle via Telebirr or CBE Birr."
            >
              <Coins className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>
                {punishmentSummary.outstandingETB > 0
                  ? `Fine: ${formatETB(punishmentSummary.outstandingETB)}`
                  : 'Fine: 0 ETB'}
              </span>
            </button>

            {/* Quick Day / Night Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-2xl border transition cursor-pointer ${
                isNight 
                  ? 'bg-[#202F36] border-slate-700 text-amber-300 hover:bg-[#283A43]' 
                  : 'bg-slate-100 border-slate-200 text-amber-600 hover:bg-slate-200'
              }`}
              title={isNight ? 'Switch to Day Theme' : 'Switch to Night Theme'}
            >
              {isNight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Cloud Sync Button */}
            <button
              onClick={() => setShowSyncModal(true)}
              className="p-2 rounded-2xl bg-[#202F36] border border-slate-700 text-slate-300 hover:text-[#58CC02] transition cursor-pointer"
              title="Device Sync"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-[#58CC02]' : ''}`} />
            </button>

          </div>
        </header>

        {/* Main View Area */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="min-h-full"
            >
              {/* TAB 1: 🗺️ Learn (Gamified Map Roadmap) */}
              {activeTab === 'learn' && (
                <LearnMapTab 
                  chapters={allChapters}
                  activeChapterId={activeChapterId}
                  onSelectChapter={handleSelectChapter}
                  onOpenAiChatWithPrompt={handleOpenAiChatWithPrompt}
                  learnedConcepts={learnedConcepts}
                  onConceptMastered={handleConceptMastered}
                  streakDays={streakDays}
                  theme={theme}
                />
              )}

              {/* TAB 2: 📖 My Textbook (Isolated Ingestion Data) */}
              {activeTab === 'textbook' && (
                <MyTextbookTab 
                  chapters={allChapters}
                  activeChapterId={activeChapterId}
                  onSelectChapter={handleSelectChapter}
                  onSaveChapter={handleSaveChapter}
                  activeTextbookContext={activeTextbookContext}
                  onUpdateTextbookContext={setActiveTextbookContext}
                  theme={theme}
                />
              )}

              {/* TAB 3: 💬 AI Chat (Interactive Conversation Playground & Error Dissection) */}
              {activeTab === 'chat' && (
                <AiChatTab 
                  activeChapter={activeChapter}
                  activeTextbookContext={activeTextbookContext}
                  learnedConcepts={learnedConcepts}
                  onConceptMastered={handleConceptMastered}
                  chapterMasteryLogs={chapterMasteryLogs}
                  initialPrompt={chatInitialPrompt}
                  onClearInitialPrompt={() => setChatInitialPrompt(undefined)}
                  theme={theme}
                />
              )}

              {/* TAB 4: 📊 Progress (Metrics, Active Streak, 4 Study Sprints, & 50 ETB Ledger) */}
              {activeTab === 'progress' && (
                <ProgressTab 
                  timeBlocks={timeBlocks}
                  onToggleTimeBlockItem={handleToggleTimeBlockItem}
                  learnedConcepts={learnedConcepts}
                  punishmentSummary={punishmentSummary}
                  onOpenPunishmentModal={handleOpenPunishmentModal}
                  streakDays={streakDays}
                  activeChapter={activeChapter}
                  theme={theme}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Global Bottom Navigation Bar for Mobile Screens (Duolingo Style 4 Tabs) */}
        <footer className={`lg:hidden sticky bottom-0 z-40 border-t flex items-center justify-around py-2.5 px-2 shadow-xl transition-colors ${
          isNight ? 'bg-[#131F24] border-slate-800' : 'bg-white border-slate-200'
        }`}>
          {[
            { id: 'learn', label: 'Learn', icon: Map },
            { id: 'textbook', label: 'Textbook', icon: BookOpen },
            { id: 'chat', label: 'AI Chat', icon: MessageSquare },
            { id: 'progress', label: 'Progress', icon: BarChart3 },
          ].map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex flex-col items-center gap-1 p-1 focus:outline-hidden relative shrink-0 transition ${
                  active ? "text-[#58CC02]" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <TabIcon className="w-5 h-5" />
                <span className="text-[10px] font-black leading-none">{tab.label}</span>
              </button>
            );
          })}
        </footer>

      </div>

      {/* Multi-Device Synchronization Modal */}
      <MultiDeviceSyncModal 
        isOpen={showSyncModal}
        onClose={() => setShowSyncModal(false)}
        syncKey={syncKey}
        onUpdateSyncKey={setSyncKey}
        onTriggerSync={pushCloudSync}
        isSyncing={isSyncing}
        lastSyncedTimestamp={lastSyncedTimestamp}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        theme={theme}
      />

      {/* German Study Accountability Settlement Modal (Ethiopian Birr - ETB via Telebirr or CBE Birr) */}
      <PunishmentPaymentModal 
        isOpen={isPunishmentModalOpen}
        onClose={() => setIsPunishmentModalOpen(false)}
        summary={punishmentSummary}
        paymentHistory={punishmentPayments}
        onSettleTasks={handleSettlePunishments}
        activeFilterBlockId={punishmentModalFilterBlock}
        simulatedBlocks={simulatedBlocks}
        onToggleSimulateBlock={handleToggleSimulateBlock}
        theme={theme}
      />

    </div>
  );
}
