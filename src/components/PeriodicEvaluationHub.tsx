import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Calendar, Award, CheckCircle, 
  ArrowRight, Sparkles, TrendingUp, BookOpen, 
  Heart, Plus, Star, Target, ShieldCheck, Flame
} from 'lucide-react';

import { PeriodicEvaluation, SpiritualGoal, QuranSurahItem, ThemeMode } from '../types';

interface PeriodicEvaluationHubProps {
  evaluations: PeriodicEvaluation[];
  goals: SpiritualGoal[];
  surahs: QuranSurahItem[];
  onAddEvaluation: (evaluation: Omit<PeriodicEvaluation, 'id'>) => void;
  onUpdateGoalProgress: (goalId: string, delta: number) => void;
  onToggleGoalMilestone: (goalId: string, milestoneId: string) => void;
  onAddGoal: (goal: Omit<SpiritualGoal, 'id'>) => void;
  onNavigateToQuran: () => void;
  theme?: ThemeMode;
}

export default function PeriodicEvaluationHub({
  evaluations,
  goals,
  surahs,
  onAddEvaluation,
  onUpdateGoalProgress,
  onToggleGoalMilestone,
  onAddGoal,
  onNavigateToQuran,
  theme = 'day'
}: PeriodicEvaluationHubProps) {
  const isNight = theme === 'night';
  const [evalType, setEvalType] = useState<'10-day' | 'monthly' | 'quarterly' | 'yearly'>('10-day');
  const [showNewEvalModal, setShowNewEvalModal] = useState(false);
  const [showNewGoalModal, setShowNewGoalModal] = useState(false);
  const [selectedGoalDetail, setSelectedGoalDetail] = useState<SpiritualGoal | null>(null);

  // New Evaluation Form State
  const [periodLabel, setPeriodLabel] = useState('2nd Ten Days of Rabi\' al-Thani');
  const [score, setScore] = useState(85);
  const [strengthText, setStrengthText] = useState('Consistent Morning Adhkar\nPunctual Fajr prayers\nDaily Quran recitation');
  const [nurtureText, setNurtureText] = useState('Surah Al-Waqi\'ah review before shelf-life expires\nIncrease Istighfar before sleep');
  const [summary, setSummary] = useState('Felt significant increase in heart tranquility (Sakina). Need to guard my tongue during busy work hours.');
  const [selectedGoalLink, setSelectedGoalLink] = useState<string>(goals[0]?.id || '');

  // New Goal Form State
  const [goalTitle, setGoalTitle] = useState('');
  const [goalCategory, setGoalCategory] = useState<'Quran' | 'Character & Akhlaq' | 'Habits' | 'Knowledge & Books'>('Quran');
  const [goalTargetDate, setGoalTargetDate] = useState('2026-12-31');
  const [goalMilestonesText, setGoalMilestonesText] = useState('');
  const [goalEvalPeriod, setGoalEvalPeriod] = useState<'10-day' | 'monthly' | 'quarterly' | 'yearly'>('monthly');

  // Filter evaluations by active type
  const filteredEvals = evaluations.filter(e => e.type === evalType);

  // Surahs fresh retention %
  const freshSurahs = surahs.filter(s => s.status === 'Memorized');
  const retentionScore = surahs.length > 0 
    ? Math.round((freshSurahs.length / surahs.length) * 100) 
    : 100;

  const handleCreateEvalSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const strengths = strengthText.split('\n').filter(s => s.trim().length > 0);
    const areas = nurtureText.split('\n').filter(s => s.trim().length > 0);

    onAddEvaluation({
      type: evalType,
      periodLabel,
      dateCreated: new Date().toISOString().split('T')[0],
      overallScore: Number(score),
      strengths: strengths.length > 0 ? strengths : ['General spiritual effort'],
      areasToNurture: areas.length > 0 ? areas : ['Continue regular dhikr'],
      quranRevisionHealthScore: retentionScore,
      linkedGoalIds: selectedGoalLink ? [selectedGoalLink] : [],
      reflectionSummary: summary
    });

    setShowNewEvalModal(false);
  };

  const handleCreateGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    const ms = goalMilestonesText.split('\n')
      .filter(m => m.trim().length > 0)
      .map((text, idx) => ({ id: `m_${Date.now()}_${idx}`, text: text.trim(), done: false }));

    onAddGoal({
      title: goalTitle.trim(),
      category: goalCategory,
      targetDate: goalTargetDate,
      progress: 0,
      milestones: ms.length > 0 ? ms : [{ id: `m_${Date.now()}`, text: 'Start with pure intention', done: false }],
      associatedEvaluationPeriod: goalEvalPeriod
    });

    setGoalTitle('');
    setGoalMilestonesText('');
    setShowNewGoalModal(false);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Header Banner */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors ${
        isNight 
          ? 'bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-r from-white via-[#FFF0F5] to-[#F5F3FF] border-[#FFE4ED] text-slate-800'
      }`}>
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 text-[#FF85A2] text-xs font-bold uppercase mb-2">
            <Trophy className="w-3.5 h-3.5" />
            <span>Spiritual Momentum & Periodic Review</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight font-display">
            Spiritual Momentum & Periodic Review
          </h2>
          <p className={`text-xs md:text-sm mt-1 max-w-2xl leading-relaxed ${isNight ? 'text-slate-400' : 'text-slate-600'}`}>
            Progress evaluation hubs for 10-day sprints, monthly Muhasabah reviews, and quarterly milestone check-ins with direct "See Goal" bridges connecting daily habits to lifetime achievements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowNewGoalModal(true)}
            className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer ${
              isNight 
                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-600' 
                : 'bg-white border-[#FFE4ED] hover:bg-[#FFF0F5] text-slate-700 hover:text-[#FF85A2]'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>New Long-Term Goal</span>
          </button>

          <button
            onClick={() => setShowNewEvalModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Periodic Review</span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* FOUR EVALUATION TABS: 10-DAY, MONTHLY, QUARTERLY, YEARLY        */}
      {/* ============================================================== */}
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto">
        {[
          { id: '10-day', label: '10-Day Sprint Evaluation', desc: 'Micro-Consistency & Retention' },
          { id: 'monthly', label: 'Monthly Muhasabah Hub', desc: 'Hijri Month Growth' },
          { id: 'quarterly', label: 'Quarterly Milestone Review', desc: 'Macro Spiritual Vision' },
          { id: 'yearly', label: 'Yearly Milestone Review', desc: 'Annual Spiritual & Academic Legacy' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setEvalType(tab.id as any)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              evalType === tab.id
                ? 'bg-[#FF85A2] text-white shadow-2xs'
                : isNight ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800' : 'text-slate-500 hover:text-[#FF85A2] hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Evaluations List for current type */}
      <div className="space-y-6">
        {filteredEvals.length === 0 ? (
          <div className={`rounded-3xl p-8 border text-center space-y-3 transition-colors ${
            isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
          }`}>
            <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2] flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base">No {evalType} evaluation recorded yet</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Reflect on the past cycle, evaluate your Quran retention and prayer consistency, and record your review.
            </p>
            <button
              onClick={() => setShowNewEvalModal(true)}
              className="px-5 py-2.5 rounded-2xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594] transition cursor-pointer"
            >
              Start {evalType} Evaluation
            </button>
          </div>
        ) : (
          filteredEvals.map((evaluation) => {
            const linkedGoal = goals.find(g => evaluation.linkedGoalIds.includes(g.id));

            return (
              <div
                key={evaluation.id}
                className={`rounded-3xl p-6 md:p-8 border shadow-xs space-y-6 transition-colors ${
                  isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
                }`}
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2]">
                        {evaluation.type.toUpperCase()} EVALUATION
                      </span>
                      <span className="text-xs text-slate-400 font-medium">{evaluation.dateCreated}</span>
                    </div>
                    <h3 className="text-xl font-extrabold font-display mt-1">
                      {evaluation.periodLabel}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="bg-[#FFF9FB] dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 px-4 py-2 rounded-2xl text-center">
                      <span className="text-2xl font-black text-[#FF85A2]">{evaluation.overallScore}%</span>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Consistency Score</span>
                    </div>

                    <div className="bg-[#F5F3FF] dark:bg-slate-800 border border-[#E9E1FF] dark:border-slate-700 px-4 py-2 rounded-2xl text-center">
                      <span className="text-2xl font-black text-[#7C6ACF]">{evaluation.quranRevisionHealthScore}%</span>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Quran Retention</span>
                    </div>
                  </div>
                </div>

                {/* Strengths & Nurture Columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-emerald-50/50 dark:bg-emerald-950/40 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Crown Spiritual Strengths
                    </span>
                    <ul className="text-xs text-slate-700 dark:text-slate-200 space-y-1.5">
                      {evaluation.strengths.map((str, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-500 font-bold">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-rose-50/50 dark:bg-rose-950/40 p-4 rounded-2xl border border-rose-100 dark:border-rose-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300 flex items-center gap-1.5 mb-2">
                      <Sparkles className="w-4 h-4 text-rose-600 dark:text-rose-400" /> Areas to Tenderly Nurture
                    </span>
                    <ul className="text-xs text-slate-700 dark:text-slate-200 space-y-1.5">
                      {evaluation.areasToNurture.map((area, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-rose-400 font-bold">•</span>
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Reflection Summary */}
                <p className={`text-xs md:text-sm leading-relaxed italic p-4 rounded-2xl border ${
                  isNight ? 'bg-slate-800/80 border-slate-700 text-slate-300' : 'bg-[#FFF9FB] border-[#FFE4ED] text-slate-600'
                }`}>
                  "{evaluation.reflectionSummary}"
                </p>

                {/* Direct "See Goal" Bridge */}
                {linkedGoal && (
                  <div className={`pt-2 flex items-center justify-between p-4 rounded-2xl border transition-colors ${
                    isNight ? 'bg-slate-800/90 border-slate-700' : 'bg-gradient-to-r from-[#FFF0F5] to-white border-[#FFD1DC]'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-700 border border-[#FF85A2] text-[#FF85A2] flex items-center justify-center font-bold">
                        <Target className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-[#FF85A2] tracking-wider block">
                          Connected Milestone ("See Goal" Bridge)
                        </span>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{linkedGoal.title}</h4>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedGoalDetail(linkedGoal)}
                      className="px-4 py-2 rounded-xl bg-white dark:bg-slate-700 border border-[#FF85A2] text-[#FF85A2] text-xs font-bold hover:bg-[#FF85A2] hover:text-white transition flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      <span>See Goal Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* ============================================================== */}
      {/* OVERARCHING LONG-TERM GOALS HUB (Slide One Goals Portal)        */}
      {/* ============================================================== */}
      <div className="pt-8 border-t border-[#FFE4ED]">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF0F5] text-[#FF85A2]">
                Goals Hub
              </span>
              <h3 className="text-xl font-extrabold text-slate-800 font-display">Overarching Self-Development Goals</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Long-term Quran memorization, Akhlaq refinement, and sacred life milestones.
            </p>
          </div>

          <button
            onClick={() => setShowNewGoalModal(true)}
            className="px-4 py-2 rounded-2xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594] transition cursor-pointer"
          >
            + Add Goal
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {goals.map((goal) => (
            <div
              key={goal.id}
              className="bg-white rounded-3xl p-6 border border-[#FFE4ED] hover:border-[#FF85A2] transition shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF0F5] text-[#FF85A2] uppercase">
                    {goal.category}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Target: {goal.targetDate}</span>
                </div>

                <h4 className="font-extrabold text-base text-slate-800 font-display mb-2">{goal.title}</h4>

                {/* Progress bar */}
                <div className="my-3">
                  <div className="flex items-center justify-between text-xs mb-1 font-medium">
                    <span className="text-slate-500">Progress</span>
                    <span className="font-bold text-[#FF85A2]">{goal.progress}%</span>
                  </div>
                  <div className="w-full bg-[#FFF0F5] h-2.5 rounded-full overflow-hidden border border-[#FFE4ED]">
                    <div 
                      className="h-full bg-gradient-to-r from-[#FF85A2] to-[#FFA4BA] rounded-full transition-all"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                </div>

                {/* Milestones list */}
                <div className="space-y-1.5 mt-4">
                  {goal.milestones.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => onToggleGoalMilestone(goal.id, m.id)}
                      className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-[#FFF9FB] transition cursor-pointer text-xs"
                    >
                      <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 ${
                        m.done ? 'bg-[#FF85A2] border-[#FF85A2] text-white' : 'border-slate-300'
                      }`}>
                        {m.done && '✓'}
                      </div>
                      <span className={`truncate ${m.done ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}`}>
                        {m.text || m.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress adjustment buttons */}
              <div className="mt-5 pt-3 border-t border-[#FFE4ED] flex items-center justify-between">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Adjust Progress:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onUpdateGoalProgress(goal.id, -5)}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center transition"
                  >
                    -5
                  </button>
                  <button
                    onClick={() => onUpdateGoalProgress(goal.id, 5)}
                    className="w-7 h-7 rounded-lg bg-[#FFF0F5] hover:bg-[#FFE4ED] text-[#FF85A2] text-xs font-bold flex items-center justify-center transition"
                  >
                    +5
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Goal Detail Modal (Bridge) */}
      <AnimatePresence>
        {selectedGoalDetail && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-lg w-full border border-[#FFE4ED] shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#FFF0F5] text-[#FF85A2]">
                    {selectedGoalDetail.category}
                  </span>
                  <h3 className="font-extrabold text-slate-800 text-lg mt-1">{selectedGoalDetail.title}</h3>
                </div>
                <button onClick={() => setSelectedGoalDetail(null)} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>

              <div className="my-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-500">Current Achievement</span>
                  <span className="font-bold text-[#FF85A2]">{selectedGoalDetail.progress}%</span>
                </div>
                <div className="w-full bg-[#FFF0F5] h-3 rounded-full overflow-hidden border border-[#FFE4ED]">
                  <div 
                    className="h-full bg-gradient-to-r from-[#FF85A2] to-[#FFA4BA] rounded-full"
                    style={{ width: `${selectedGoalDetail.progress}%` }}
                  />
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase mb-2">Milestone Checklist:</h4>
                <div className="space-y-2">
                  {selectedGoalDetail.milestones.map(m => (
                    <div
                      key={m.id}
                      onClick={() => onToggleGoalMilestone(selectedGoalDetail.id, m.id)}
                      className="p-2.5 rounded-xl border border-slate-200 flex items-center gap-3 cursor-pointer hover:bg-[#FFF9FB]"
                    >
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                        m.done ? 'bg-[#FF85A2] border-[#FF85A2] text-white' : 'border-slate-300'
                      }`}>
                        {m.done && '✓'}
                      </div>
                      <span className={`text-xs ${m.done ? 'line-through text-slate-400' : 'text-slate-700 font-medium'}`}>
                        {m.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#FFE4ED] flex justify-end">
                <button
                  onClick={() => setSelectedGoalDetail(null)}
                  className="px-5 py-2 rounded-xl bg-[#FF85A2] text-white text-xs font-bold"
                >
                  Close Goal View
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* New Evaluation Modal */}
      <AnimatePresence>
        {showNewEvalModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-lg w-full border shadow-xl space-y-4 transition-colors ${
                isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-lg">Record Periodic Review</h3>
                  <p className="text-xs text-slate-400">Evaluate spiritual consistency and milestone progress</p>
                </div>
                <button onClick={() => setShowNewEvalModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">✕</button>
              </div>

              <form onSubmit={handleCreateEvalSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Evaluation Cycle</label>
                    <select
                      value={evalType}
                      onChange={(e) => setEvalType(e.target.value as any)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                        isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <option value="10-day">10-Day Sprint Evaluation</option>
                      <option value="monthly">Monthly Muhasabah Hub</option>
                      <option value="quarterly">Quarterly Milestone Review</option>
                      <option value="yearly">Yearly Milestone Review (Annual Legacy)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Period Label</label>
                    <input
                      type="text"
                      required
                      value={periodLabel}
                      onChange={(e) => setPeriodLabel(e.target.value)}
                      placeholder="e.g. 1448 AH Annual Legacy"
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                        isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Overall Consistency (0-100%)</label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      required
                      value={score}
                      onChange={(e) => setScore(Number(e.target.value))}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                        isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Link to Goal ("See Goal")</label>
                    <select
                      value={selectedGoalLink}
                      onChange={(e) => setSelectedGoalLink(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                        isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {goals.map(g => (
                        <option key={g.id} value={g.id}>{g.title}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Crown Strengths (One per line)</label>
                  <textarea
                    rows={2}
                    value={strengthText}
                    onChange={(e) => setStrengthText(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                      isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Areas to Nurture (One per line)</label>
                  <textarea
                    rows={2}
                    value={nurtureText}
                    onChange={(e) => setNurtureText(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                      isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Reflection Summary</label>
                  <textarea
                    rows={2}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                      isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setShowNewEvalModal(false)} className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594]">Save Review</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* New Goal Modal */}
      <AnimatePresence>
        {showNewGoalModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-lg w-full border shadow-xl space-y-4 transition-colors ${
                isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-lg">Define New Spiritual Milestone</h3>
                <button onClick={() => setShowNewGoalModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">✕</button>
              </div>

              <form onSubmit={handleCreateGoalSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Goal Title</label>
                  <input
                    type="text"
                    required
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder="e.g. Complete Memorization of Surah Al-Kahf"
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                      isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Category</label>
                    <select
                      value={goalCategory}
                      onChange={(e) => setGoalCategory(e.target.value as any)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                        isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <option value="Quran">Quran</option>
                      <option value="Habits">Habits & Rawatib</option>
                      <option value="Character & Akhlaq">Character & Akhlaq</option>
                      <option value="Knowledge & Books">Knowledge & Books</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Review Cycle</label>
                    <select
                      value={goalEvalPeriod}
                      onChange={(e) => setGoalEvalPeriod(e.target.value as any)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                        isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <option value="10-day">10-Day Sprint</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="yearly">Yearly Milestone</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Target Date</label>
                    <input
                      type="date"
                      required
                      value={goalTargetDate}
                      onChange={(e) => setGoalTargetDate(e.target.value)}
                      className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                        isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Key Milestones (One per line)</label>
                  <textarea
                    rows={3}
                    value={goalMilestonesText}
                    onChange={(e) => setGoalMilestonesText(e.target.value)}
                    placeholder="Memorize Ayahs 1 to 20&#10;Memorize Ayahs 21 to 50&#10;Full continuous recitation with Tajweed"
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-hidden focus:border-[#FF85A2] ${
                      isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setShowNewGoalModal(false)} className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594]">Establish Milestone</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
