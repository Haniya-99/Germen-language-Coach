import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Flame, Trophy, Coins, CheckCircle2, Clock, 
  Brain, Volume2, ShieldAlert, AlertTriangle, ArrowRight, 
  Sparkles, CheckSquare, RotateCcw, Calendar, Zap,
  Layers, Check, BookOpen
} from 'lucide-react';
import { 
  TimeBlock, TimeBlockId, TimeBlockItem, LearnedConcept, 
  ThemeMode, TextbookChapter 
} from '../types';
import { formatETB, PunishmentSummary } from '../utils/punishmentService';

interface ProgressTabProps {
  timeBlocks: TimeBlock[];
  onToggleTimeBlockItem: (blockId: TimeBlockId, itemId: string) => void;
  learnedConcepts: LearnedConcept[];
  punishmentSummary: PunishmentSummary;
  onOpenPunishmentModal: (blockId?: TimeBlockId) => void;
  streakDays?: number;
  activeChapter: TextbookChapter;
  theme?: ThemeMode;
}

export default function ProgressTab({
  timeBlocks,
  onToggleTimeBlockItem,
  learnedConcepts,
  punishmentSummary,
  onOpenPunishmentModal,
  streakDays = 14,
  activeChapter,
  theme = 'night'
}: ProgressTabProps) {
  const isNight = theme === 'night';
  const [conceptFilter, setConceptFilter] = useState<'all' | 'Wortschatz' | 'Grammatik'>('all');

  const filteredConcepts = learnedConcepts.filter(c => {
    if (conceptFilter === 'all') return true;
    if (conceptFilter === 'Wortschatz') return c.category === 'Wortschatz' || c.category === 'vocabulary';
    if (conceptFilter === 'Grammatik') return c.category === 'Grammatik' || c.category === 'grammar';
    return true;
  });

  // Calculate sprint completion statistics
  const totalSprintTasks = timeBlocks.reduce((acc, b) => acc + b.items.length, 0);
  const completedSprintTasks = timeBlocks.reduce((acc, b) => acc + b.items.filter(i => i.isCompletedToday).length, 0);
  const sprintPercentage = totalSprintTasks > 0 ? Math.round((completedSprintTasks / totalSprintTasks) * 100) : 0;

  const playSpeech = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE';
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
    }
  };

  const daysOfWeek = [
    { day: 'Mon', completed: true },
    { day: 'Tue', completed: true },
    { day: 'Wed', completed: true },
    { day: 'Thu', completed: true },
    { day: 'Fri', completed: true },
    { day: 'Sat', completed: true },
    { day: 'Sun', completed: true, isToday: true },
  ];

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 space-y-8">
      
      {/* 1. Header & Streaks Banner (Duolingo Style) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Streak Card */}
        <div className="rounded-3xl p-6 bg-gradient-to-br from-[#FF9600] to-[#E55300] text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black uppercase tracking-wider bg-black/20 px-2.5 py-0.5 rounded-full">
                Active Momentum 🔥
              </span>
              <Flame className="w-6 h-6 fill-white" />
            </div>
            <h2 className="text-3xl font-black tracking-tight">
              {streakDays} Days
            </h2>
            <p className="text-xs text-white/90 font-bold mt-1">
              Unbroken German Momentum
            </p>
          </div>

          {/* Week Streak Dots */}
          <div className="mt-6 pt-4 border-t border-white/20 flex items-center justify-between">
            {daysOfWeek.map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shadow-xs ${
                  d.completed 
                    ? 'bg-white text-[#E55300]' 
                    : 'bg-black/20 text-white/50'
                }`}>
                  <Flame className="w-3.5 h-3.5 fill-current" />
                </div>
                <span className="text-[10px] font-bold text-white/80">{d.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Lesson Progress Card */}
        <div className="rounded-3xl p-6 bg-[#18252B] border-2 border-slate-700 text-white shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#58CC02] bg-[#58CC02]/10 px-2.5 py-0.5 rounded-full border border-[#58CC02]/30">
                Lesson Completion
              </span>
              <Trophy className="w-5 h-5 text-[#FFC800] fill-[#FFC800]" />
            </div>
            <h2 className="text-3xl font-black text-white">
              {sprintPercentage}%
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-1">
              {completedSprintTasks} of {totalSprintTasks} Sprint Tasks Completed
            </p>
          </div>

          <div className="mt-6">
            <div className="w-full h-3 rounded-full bg-[#202F36] overflow-hidden p-0.5">
              <div 
                className="h-full rounded-full bg-[#58CC02] transition-all duration-500" 
                style={{ width: `${sprintPercentage}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-400 mt-2">
              <span>Goal: 100% Daily</span>
              <span className="text-[#58CC02] font-mono">+450 XP Today</span>
            </div>
          </div>
        </div>

        {/* Accountability Bank Fine Ledger Card */}
        <div className={`rounded-3xl p-6 border-2 shadow-xl flex flex-col justify-between transition ${
          punishmentSummary.outstandingETB > 0
            ? 'bg-rose-950/40 border-rose-600/80 text-white ring-2 ring-rose-500/20'
            : 'bg-[#18252B] border-slate-700 text-white'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                punishmentSummary.outstandingETB > 0
                  ? 'bg-rose-500 text-white'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                Discipline Ledger
              </span>
              <Coins className="w-5 h-5 text-amber-400 fill-amber-400" />
            </div>
            <h2 className="text-3xl font-black tracking-tight text-white">
              {formatETB(punishmentSummary.outstandingETB)}
            </h2>
            <p className="text-xs text-slate-300 font-bold mt-1">
              {punishmentSummary.outstandingETB > 0 
                ? 'Outstanding Study Discipline Debt' 
                : 'Zero Outstanding Fines • Clean Record!'}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-700/80">
            <button
              onClick={() => onOpenPunishmentModal()}
              className={`w-full py-2.5 px-3 rounded-2xl font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
                punishmentSummary.outstandingETB > 0
                  ? 'btn-duo-red'
                  : 'bg-[#202F36] hover:bg-[#283A43] text-slate-200 border border-slate-700'
              }`}
            >
              <span>{punishmentSummary.outstandingETB > 0 ? 'Settle via Telebirr / CBE' : 'View Ledger History'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* 2. Accountability Engine Notice Panel */}
      {punishmentSummary.outstandingETB > 0 ? (
        <div className="rounded-3xl p-5 bg-rose-950/60 border-2 border-rose-500/60 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-2xl bg-rose-500/20 text-rose-400 shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-black text-rose-300 uppercase tracking-wide">
                Discipline Accountability Notice
              </h3>
              <p className="text-xs text-rose-100 font-medium mt-0.5 max-w-xl leading-relaxed">
                Outstanding Study Discipline Debt: <strong className="text-white font-mono">{formatETB(punishmentSummary.outstandingETB)}</strong>. You have study slots whose windows closed without active practice. Settle your accountability fine via Telebirr or CBE Birr.
              </p>
            </div>
          </div>

          <button
            onClick={() => onOpenPunishmentModal()}
            className="px-5 py-2.5 rounded-2xl btn-duo-red text-xs font-black uppercase tracking-wider cursor-pointer shrink-0"
          >
            Settle Fine
          </button>
        </div>
      ) : (
        <div className="rounded-3xl p-4 bg-emerald-950/30 border border-emerald-800 text-emerald-200 text-xs font-bold flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>
            Accountability Standard: 50 ETB fine triggers if a study sprint window closes without active textbook practice. Current status: In Good Standing.
          </span>
        </div>
      )}

      {/* 3. 4 Language Study Sprints Breakdown */}
      <div className="rounded-3xl p-6 bg-[#18252B] border-2 border-slate-700 text-white shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-700/80 pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#58CC02] bg-[#58CC02]/10 px-2.5 py-0.5 rounded-full border border-[#58CC02]/30">
              Daily Schedule Protocol ⏰
            </span>
            <h2 className="text-lg md:text-xl font-black mt-1">
              4 Dedicated German Study Sprints
            </h2>
            <p className="text-xs text-slate-400">
              Strict time windows for focused vocabulary, grammar analysis, raw dialogue reading, and active recall.
            </p>
          </div>

          <span className="text-xs font-mono font-bold text-slate-300 bg-[#202F36] px-3 py-1.5 rounded-xl border border-slate-700 shrink-0">
            50 ETB Fine per closed sprint
          </span>
        </div>

        {/* Sprints Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {timeBlocks.map((block) => {
            const completedCount = block.items.filter(i => i.isCompletedToday).length;
            const isAllDone = block.items.length > 0 && completedCount === block.items.length;

            return (
              <div 
                key={block.id}
                className={`p-5 rounded-3xl border-2 transition ${
                  isAllDone
                    ? 'bg-emerald-950/20 border-emerald-600/50'
                    : 'bg-[#202F36] border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 block">
                      {block.timeRange}
                    </span>
                    <h3 className="text-sm font-black text-white mt-0.5">
                      {block.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                      {block.subtitle}
                    </p>
                  </div>

                  <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                    isAllDone
                      ? 'bg-[#58CC02] text-white'
                      : 'bg-slate-700 text-slate-300'
                  }`}>
                    {completedCount}/{block.items.length} Done
                  </span>
                </div>

                {/* Items Checklist */}
                <div className="space-y-2 mt-3 pt-3 border-t border-slate-700/60">
                  {block.items.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => onToggleTimeBlockItem(block.id, item.id)}
                      className={`p-2.5 rounded-2xl border text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                        item.isCompletedToday
                          ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300 line-through opacity-80'
                          : 'bg-[#18252B] border-slate-700 text-slate-200 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-5 h-5 rounded-lg flex items-center justify-center border transition ${
                          item.isCompletedToday 
                            ? 'bg-[#58CC02] border-[#46A302] text-white' 
                            : 'border-slate-500 bg-transparent'
                        }`}>
                          {item.isCompletedToday && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <span>{item.title}</span>
                      </div>

                      <span className="text-[10px] font-mono text-slate-400">
                        {item.category}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Memory Bank (Learned Concepts Array) */}
      <div className="rounded-3xl p-6 bg-[#18252B] border-2 border-slate-700 text-white shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-700/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#1CB0F6] bg-[#1CB0F6]/10 px-2.5 py-0.5 rounded-full border border-[#1CB0F6]/30">
                Spaced Repetition Engine 🧠
              </span>
              <span className="text-xs font-mono text-slate-400">
                ({learnedConcepts.length} Concepts Mastered)
              </span>
            </div>
            <h2 className="text-lg md:text-xl font-black mt-1">
              Learned Concepts & Vocabulary Memory Bank
            </h2>
            <p className="text-xs text-slate-400">
              The AI periodically injects these mastered principles into new textbook questions to enforce persistent retention.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-[#202F36] p-1 rounded-2xl border border-slate-700 shrink-0">
            {(['all', 'Wortschatz', 'Grammatik'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setConceptFilter(tab)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                  conceptFilter === tab
                    ? 'bg-[#1CB0F6] text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab === 'all' ? 'All' : tab}
              </button>
            ))}
          </div>
        </div>

        {/* Concepts Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredConcepts.map((concept) => (
            <div 
              key={concept.id}
              className="p-4 rounded-2xl bg-[#202F36] border border-slate-700 hover:border-slate-500 transition text-white flex flex-col justify-between space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black font-mono text-emerald-400">
                      {concept.term}
                    </span>
                    <button
                      onClick={() => playSpeech(concept.term)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                      title="Listen native pronunciation"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-300 font-medium mt-1 leading-relaxed">
                    {concept.explanation}
                  </p>
                </div>

                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0 ${
                  concept.category === 'Grammatik' || concept.category === 'grammar'
                    ? 'bg-purple-900/60 text-purple-300 border border-purple-700'
                    : 'bg-emerald-900/60 text-emerald-300 border border-emerald-700'
                }`}>
                  {concept.category}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Mastery Level: {concept.masteryLevel || 100}%</span>
                <span>Date: {concept.dateLearned || concept.lastReviewedDate || 'Today'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
