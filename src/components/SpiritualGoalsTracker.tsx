import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Target, Plus, CheckCircle, Check, 
  Sparkles, Calendar, ArrowRight, Trash2, 
  BookOpen, Heart, Laptop, ShieldCheck, Star, 
  Filter, CheckSquare, PlusCircle
} from 'lucide-react';

import { SpiritualGoal, SpiritualGoalMilestone, ThemeMode } from '../types';

interface SpiritualGoalsTrackerProps {
  goals: SpiritualGoal[];
  onUpdateGoalProgress: (goalId: string, delta: number) => void;
  onToggleGoalMilestone: (goalId: string, milestoneId: string) => void;
  onAddGoal: (goal: Omit<SpiritualGoal, 'id'>) => void;
  onRemoveGoal?: (goalId: string) => void;
  onNavigateToEvaluation?: () => void;
  theme?: ThemeMode;
}

const CATEGORY_COLORS: Record<string, { bg: string; text: string; darkBg: string; darkText: string }> = {
  'Quran Memorization': { bg: 'bg-emerald-50', text: 'text-emerald-700', darkBg: 'dark:bg-emerald-950/50', darkText: 'dark:text-emerald-300' },
  'Daily Tahajjud': { bg: 'bg-indigo-50', text: 'text-indigo-700', darkBg: 'dark:bg-indigo-950/50', darkText: 'dark:text-indigo-300' },
  'Knowledge / Study': { bg: 'bg-purple-50', text: 'text-purple-700', darkBg: 'dark:bg-purple-950/50', darkText: 'dark:text-purple-300' },
  'Character & Akhlaq': { bg: 'bg-rose-50', text: 'text-rose-700', darkBg: 'dark:bg-rose-950/50', darkText: 'dark:text-rose-300' },
  'Quran': { bg: 'bg-emerald-50', text: 'text-emerald-700', darkBg: 'dark:bg-emerald-950/50', darkText: 'dark:text-emerald-300' },
  'Habits': { bg: 'bg-amber-50', text: 'text-amber-700', darkBg: 'dark:bg-amber-950/50', darkText: 'dark:text-amber-300' },
  'Knowledge & Books': { bg: 'bg-sky-50', text: 'text-sky-700', darkBg: 'dark:bg-sky-950/50', darkText: 'dark:text-sky-300' }
};

export default function SpiritualGoalsTracker({
  goals,
  onUpdateGoalProgress,
  onToggleGoalMilestone,
  onAddGoal,
  onRemoveGoal,
  onNavigateToEvaluation,
  theme = 'day'
}: SpiritualGoalsTrackerProps) {
  const isNight = theme === 'night';
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Goal Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<SpiritualGoal['category']>('Quran Memorization');
  const [newTargetDate, setNewTargetDate] = useState('2026-12-31');
  const [newMilestonesText, setNewMilestonesText] = useState('');
  const [newEvalPeriod, setNewEvalPeriod] = useState<string>('monthly');
  const [newNotes, setNewNotes] = useState('');

  // Inline milestone addition
  const [addingMilestoneGoalId, setAddingMilestoneGoalId] = useState<string | null>(null);
  const [milestoneInput, setMilestoneInput] = useState('');

  // Filter goals
  const filteredGoals = goals.filter(g => {
    if (selectedCategory === 'All') return true;
    return g.category === selectedCategory;
  });

  // Calculate high-level stats
  const totalGoals = goals.length;
  const completedGoals = goals.filter(g => g.progress >= 100).length;
  const avgProgress = totalGoals > 0 
    ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / totalGoals) 
    : 0;
  
  const allMilestones = goals.flatMap(g => g.milestones);
  const completedMilestones = allMilestones.filter(m => m.done).length;

  const handleCreateGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const ms: SpiritualGoalMilestone[] = newMilestonesText
      .split('\n')
      .filter(line => line.trim().length > 0)
      .map((text, idx) => ({
        id: `ms_${Date.now()}_${idx}`,
        text: text.trim(),
        done: false
      }));

    onAddGoal({
      title: newTitle.trim(),
      category: newCategory,
      targetDate: newTargetDate,
      progress: 0,
      milestones: ms.length > 0 ? ms : [{ id: `ms_${Date.now()}`, text: 'Establish sincere intention & daily action', done: false }],
      associatedEvaluationPeriod: newEvalPeriod,
      notes: newNotes.trim() || undefined
    });

    setNewTitle('');
    setNewMilestonesText('');
    setNewNotes('');
    setShowAddModal(false);
  };

  const categories = ['All', 'Quran Memorization', 'Daily Tahajjud', 'Knowledge / Study', 'Character & Akhlaq', 'Habits'];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* 1. Header Banner */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs transition-colors relative overflow-hidden ${
        isNight 
          ? 'bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-r from-white via-[#FFF0F5] to-[#F5F3FF] border-[#FFE4ED] text-slate-800'
      }`}>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 text-[#FF85A2] text-xs font-bold uppercase mb-2">
              <Trophy className="w-3.5 h-3.5" />
              <span>Spiritual & Academic Growth</span>
            </div>

            <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display">
              Goals & Progress Tracker 🎯 🌸
            </h2>
            <p className={`text-xs md:text-sm mt-1 max-w-2xl leading-relaxed ${isNight ? 'text-slate-400' : 'text-slate-600'}`}>
              Nurture your sacred aspirations. Track long-term Quran memorization, academic milestones, and spiritual habits with milestone breakdowns and live progress indicators.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onNavigateToEvaluation && (
              <button
                onClick={onNavigateToEvaluation}
                className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  isNight 
                    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-600' 
                    : 'bg-white border-[#FFE4ED] text-slate-700 hover:border-[#FF85A2]'
                }`}
              >
                <Target className="w-4 h-4 text-[#7C6ACF]" />
                <span>Periodic Evaluations</span>
              </button>
            )}

            <button
              onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add New Goal</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className={`p-4 rounded-3xl border transition-colors ${
          isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
            <span>Total Goals</span>
            <Target className="w-4 h-4 text-[#FF85A2]" />
          </div>
          <div className="text-2xl font-black">{totalGoals}</div>
          <span className="text-[10px] text-slate-400 font-medium">{completedGoals} fully achieved</span>
        </div>

        <div className={`p-4 rounded-3xl border transition-colors ${
          isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
            <span>Average Progress</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-[#FF85A2]">{avgProgress}%</div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 mt-1.5 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[#FFD1DC] to-[#FF85A2] rounded-full" style={{ width: `${avgProgress}%` }} />
          </div>
        </div>

        <div className={`p-4 rounded-3xl border transition-colors ${
          isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
            <span>Milestones Mastered</span>
            <CheckCircle className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {completedMilestones} <span className="text-sm font-normal text-slate-400">/ {allMilestones.length}</span>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Sub-tasks completed</span>
        </div>

        <div className={`p-4 rounded-3xl border transition-colors ${
          isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
            <span>Istiqamah Focus</span>
            <Heart className="w-4 h-4 text-[#FF85A2]" />
          </div>
          <div className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-1 truncate">
            Consistency with Ihsan
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Small & beloved deeds</span>
        </div>

      </div>

      {/* 3. Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition shrink-0 cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#FF85A2] text-white shadow-2xs'
                : isNight ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white border border-[#FFE4ED] text-slate-600 hover:bg-[#FFF0F5]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 4. Goals Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredGoals.length === 0 ? (
          <div className={`col-span-full rounded-3xl p-12 text-center border ${
            isNight ? 'bg-[#1E293B] border-slate-700 text-slate-300' : 'bg-white border-[#FFE4ED] text-slate-600'
          }`}>
            <Target className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-lg font-bold">No goals in this category</h3>
            <p className="text-xs text-slate-400 mt-1">Add your personal spiritual or study intentions to begin tracking.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 px-4 py-2 rounded-2xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594] transition cursor-pointer"
            >
              + Create a Goal
            </button>
          </div>
        ) : (
          filteredGoals.map((goal) => {
            const catColors = CATEGORY_COLORS[goal.category] || CATEGORY_COLORS['Habits'];
            const doneMilestones = goal.milestones.filter(m => m.done).length;

            return (
              <div
                key={goal.id}
                className={`rounded-3xl p-6 border shadow-xs flex flex-col justify-between transition-colors ${
                  isNight 
                    ? 'bg-[#1E293B] border-slate-700 hover:border-slate-600 text-slate-100' 
                    : 'bg-white border-[#FFE4ED] hover:border-[#FFD1DC] text-slate-800'
                }`}
              >
                <div>
                  {/* Category & Target Date */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${catColors.bg} ${catColors.text} ${catColors.darkBg} ${catColors.darkText}`}>
                      {goal.category}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Target: {goal.targetDate}
                    </span>
                  </div>

                  {/* Goal Title */}
                  <h3 className="text-lg font-extrabold tracking-tight leading-snug">
                    {goal.title}
                  </h3>

                  {goal.notes && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic">
                      "{goal.notes}"
                    </p>
                  )}

                  {/* Live Progress Bar with Quick Adjusters */}
                  <div className="mt-4 p-3.5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
                    <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                      <span className="text-slate-500 dark:text-slate-400">Completion Progress</span>
                      <span className="text-sm font-mono text-[#FF85A2]">{goal.progress}%</span>
                    </div>

                    <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-2.5">
                      <div 
                        className="h-full bg-gradient-to-r from-[#FF85A2] to-[#7C6ACF] rounded-full transition-all duration-300"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>

                    {/* Progress +/- delta buttons */}
                    <div className="flex items-center justify-between gap-1 pt-1 text-[11px]">
                      <span className="text-[10px] text-slate-400">Quick Adjust:</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onUpdateGoalProgress(goal.id, -10)}
                          className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:text-rose-500 font-mono font-bold cursor-pointer"
                        >
                          -10%
                        </button>
                        <button
                          onClick={() => onUpdateGoalProgress(goal.id, -5)}
                          className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:text-rose-500 font-mono font-bold cursor-pointer"
                        >
                          -5%
                        </button>
                        <button
                          onClick={() => onUpdateGoalProgress(goal.id, 5)}
                          className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 hover:text-[#FF85A2] font-mono font-bold cursor-pointer"
                        >
                          +5%
                        </button>
                        <button
                          onClick={() => onUpdateGoalProgress(goal.id, 10)}
                          className="px-2 py-0.5 rounded-lg bg-[#FFF0F5] dark:bg-slate-700 border border-[#FFD1DC] dark:border-slate-600 text-[#FF85A2] hover:bg-[#FFE4ED] font-mono font-bold cursor-pointer"
                        >
                          +10%
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Milestones Checklist */}
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">
                      <span>Actionable Milestones ({doneMilestones}/{goal.milestones.length})</span>
                      {doneMilestones === goal.milestones.length && goal.milestones.length > 0 && (
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-bold">
                          <Check className="w-3.5 h-3.5" /> All Completed!
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      {goal.milestones.map((m) => (
                        <div
                          key={m.id}
                          onClick={() => onToggleGoalMilestone(goal.id, m.id)}
                          className={`p-2.5 rounded-xl border text-xs transition cursor-pointer flex items-start gap-2.5 ${
                            m.done 
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-slate-400 line-through' 
                              : isNight ? 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-slate-600' : 'bg-white border-slate-100 text-slate-700 hover:border-[#FFD1DC]'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-md border mt-0.5 shrink-0 flex items-center justify-center transition ${
                            m.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600'
                          }`}>
                            {m.done && <Check className="w-3 h-3" />}
                          </div>
                          <span className="flex-1 font-medium leading-tight">
                            {m.text || m.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Footer Bar */}
                <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Period: {goal.associatedEvaluationPeriod || 'Custom Goal'}</span>
                  {onRemoveGoal && (
                    <button
                      onClick={() => onRemoveGoal(goal.id)}
                      className="text-slate-400 hover:text-rose-500 transition cursor-pointer p-1"
                      title="Delete goal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* 5. Add Goal Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-lg w-full border shadow-xl space-y-4 ${
                isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-extrabold text-lg flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#FF85A2]" />
                  <span>Create New Spiritual / Study Goal 🌸</span>
                </h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>

              <form onSubmit={handleCreateGoalSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Goal Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Master Surah Al-Kahf with Tajweed & Fluency"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                    <select
                      value={newCategory}
                      onChange={e => setNewCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                    >
                      <option value="Quran Memorization">Quran Memorization</option>
                      <option value="Daily Tahajjud">Daily Tahajjud</option>
                      <option value="Knowledge / Study">Knowledge / Study</option>
                      <option value="Character & Akhlaq">Character & Akhlaq</option>
                      <option value="Habits">Habits & Prayers</option>
                      <option value="Knowledge & Books">Books & Studies</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Date</label>
                    <input
                      type="date"
                      required
                      value={newTargetDate}
                      onChange={e => setNewTargetDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                    >
                    </input>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Associated Evaluation Period</label>
                  <select
                    value={newEvalPeriod}
                    onChange={e => setNewEvalPeriod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                  >
                    <option value="10-day">10-Day Sprint (Micro-consistency)</option>
                    <option value="monthly">Monthly Muhasabah Hub</option>
                    <option value="quarterly">Quarterly Milestone Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Actionable Milestones (One per line)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Ayahs 1-20 memorized&#10;Ayahs 21-50 memorized&#10;Full continuous recitation with Tajweed"
                    value={newMilestonesText}
                    onChange={e => setNewMilestonesText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Intention Notes (Optional)</label>
                  <input
                    type="text"
                    placeholder="Seeking the pleasure of Allah and tranquility in the heart"
                    value={newNotes}
                    onChange={e => setNewNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-sm cursor-pointer"
                  >
                    Save Goal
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
