import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, Clock, Laptop, Plus, 
  CheckCircle, Check, Trash2, ChevronLeft, ChevronRight, 
  Bell, AlertCircle, Bookmark, Tag, Sparkles, Filter, ListTodo, CalendarDays,
  ArrowRight, Eye, Moon, Heart, Home, Briefcase, Dumbbell, BookOpen, Smile,
  Layers, CheckSquare, Search, X, Coins, AlertTriangle
} from 'lucide-react';

import { CalendarScheduledTask, CalendarTaskCategory, CourseClass, TimeBlockId, ThemeMode } from '../types';
import { 
  getHijriForCalendarDay, 
  getHijriMonthRangeForGregorian, 
  getHijriDateInfo, 
  getIslamicWeekday 
} from '../utils/hijriCalendar';
import { 
  isCalendarTaskOver, formatETB, PUNISHMENT_PRESET_OPTIONS, 
  DEFAULT_PUNISHMENT_ETB, PunishmentSummary 
} from '../utils/punishmentService';

interface StudentScheduleCalendarProps {
  tasks: CalendarScheduledTask[];
  courses: CourseClass[];
  onAddTask: (task: Omit<CalendarScheduledTask, 'id' | 'isCompleted'>) => void;
  onToggleTask: (taskId: string) => void;
  onRemoveTask: (taskId: string) => void;
  onOpenPunishmentModal?: () => void;
  punishmentSummary?: PunishmentSummary;
  theme?: ThemeMode;
}

export const TASK_CATEGORIES: {
  id: CalendarTaskCategory;
  name: string;
  short: string;
  emoji: string;
  badge: string;
  dotColor: string;
  description: string;
}[] = [
  { 
    id: 'spiritual', 
    name: 'Spiritual & Worship', 
    short: 'Spiritual',
    emoji: '🌸', 
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800', 
    dotColor: 'bg-emerald-500',
    description: 'Quran recitation, Tahajjud, Adhkar, Sunnah prayers & Fasting'
  },
  { 
    id: 'study', 
    name: 'Study & Academics', 
    short: 'Study',
    emoji: '💻', 
    badge: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800', 
    dotColor: 'bg-indigo-500',
    description: 'Software Engineering, lectures, lab practicals & exams'
  },
  { 
    id: 'health', 
    name: 'Health & Fitness', 
    short: 'Health',
    emoji: '🏃‍♀️', 
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800', 
    dotColor: 'bg-amber-500',
    description: 'Workout, walks, hydration, sleep hygiene & meal prep'
  },
  { 
    id: 'work', 
    name: 'Work & Projects', 
    short: 'Work',
    emoji: '💼', 
    badge: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border border-sky-200 dark:border-sky-800', 
    dotColor: 'bg-sky-500',
    description: 'Side projects, open source code, career goals & meetings'
  },
  { 
    id: 'personal', 
    name: 'Personal & Family', 
    short: 'Personal',
    emoji: '🏡', 
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800', 
    dotColor: 'bg-rose-500',
    description: 'Family time, grocery shopping, errands & home chores'
  },
  { 
    id: 'custom', 
    name: 'Custom / Other Life', 
    short: 'Custom',
    emoji: '✨', 
    badge: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800', 
    dotColor: 'bg-purple-500',
    description: 'Personal hobbies, self-care, reading & life tasks'
  },
];

export const getTaskCategoryMeta = (task: CalendarScheduledTask) => {
  const catId = task.category || (task.courseCode ? 'study' : 'custom');
  const cat = TASK_CATEGORIES.find(c => c.id === catId) || TASK_CATEGORIES[0];
  const displayLabel = task.categoryLabel || (task.courseCode ? `${task.courseCode}` : cat.name);
  return { ...cat, displayLabel };
};

const QUICK_TEMPLATES = [
  { title: 'Morning Quran & Adhkar', category: 'spiritual' as const, label: 'Quran & Dhikr', block: 'after_bed' as const, priority: 'High' as const },
  { title: 'Tahajjud Prayer at 3:00 AM', category: 'spiritual' as const, label: 'Tahajjud', block: 'after_bed' as const, priority: 'High' as const },
  { title: '30-Minute Cardio & Hydration', category: 'health' as const, label: 'Workout', block: 'after_dhuhr' as const, priority: 'Medium' as const },
  { title: 'Software Engineering Coding Lab', category: 'study' as const, label: 'SWE Lab', block: 'after_bed' as const, priority: 'High' as const },
  { title: 'Grocery Run & House Errands', category: 'personal' as const, label: 'Errands', block: 'after_dhuhr' as const, priority: 'Low' as const },
  { title: 'Family Dinner & Evening Tea', category: 'personal' as const, label: 'Family', block: 'before_bed' as const, priority: 'Medium' as const },
  { title: 'Portfolio Project Sprint', category: 'work' as const, label: 'Engineering', block: 'after_bed' as const, priority: 'Medium' as const },
];

const TIME_BLOCK_LABELS: Record<TimeBlockId, { name: string; timeRange: string; color: string; ringColor: string }> = {
  wortschatz: {
    name: 'Sprint 1: Wortschatz (Vocabulary)',
    timeRange: '06:30 AM – 09:00 AM (Textbook Memorization & Gender Recall)',
    color: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300',
    ringColor: 'border-rose-300 dark:border-rose-700'
  },
  grammatik: {
    name: 'Sprint 2: Grammatik (Grammar)',
    timeRange: '09:00 AM – 01:00 PM (Cases, Structure & V2 Rules)',
    color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300',
    ringColor: 'border-purple-300 dark:border-purple-700'
  },
  aktives_lesen: {
    name: 'Sprint 3: Aktives Lesen (Reading)',
    timeRange: '01:00 PM – 04:30 PM (Dialogues & Chapter Exercises)',
    color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300',
    ringColor: 'border-amber-300 dark:border-amber-700'
  },
  wiederholung: {
    name: 'Sprint 4: Wiederholung (Review & Listening)',
    timeRange: '04:30 PM – 06:30 PM (Active Recall Quiz & Shadowing)',
    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300',
    ringColor: 'border-emerald-300 dark:border-emerald-700'
  },
  // Legacy aliases:
  before_bed: { 
    name: 'Sprint 4: Wiederholung', 
    timeRange: '04:30 PM – 06:30 PM (Active Recall)', 
    color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300',
    ringColor: 'border-purple-300 dark:border-purple-700'
  },
  after_bed: { 
    name: 'Sprint 1: Wortschatz', 
    timeRange: '06:30 AM – 09:00 AM (Vocabulary)', 
    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300',
    ringColor: 'border-emerald-300 dark:border-emerald-700'
  },
  before_dhuhr: { 
    name: 'Sprint 2: Grammatik', 
    timeRange: '09:00 AM – 01:00 PM (Grammar)', 
    color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300',
    ringColor: 'border-amber-300 dark:border-amber-700'
  },
  after_dhuhr: { 
    name: 'Sprint 3: Aktives Lesen', 
    timeRange: '01:00 PM – 04:30 PM (Reading)', 
    color: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300',
    ringColor: 'border-rose-300 dark:border-rose-700'
  }
};

/**
 * Sacred Islamic Schedule Temporal Reckoning:
 * The day officially begins at Maghrib (Sunset ~6:30 PM / 18:30) and runs until next sunset.
 * After Maghrib, the schedule automatically anchors to the new incoming day!
 */
export const getIslamicScheduleDateString = (d: Date = new Date()): string => {
  const effective = new Date(d);
  const hourFloat = d.getHours() + (d.getMinutes() / 60);
  if (hourFloat >= 18.5) {
    effective.setDate(effective.getDate() + 1);
  }
  const y = effective.getFullYear();
  const m = String(effective.getMonth() + 1).padStart(2, '0');
  const day = String(effective.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const getLocalDateString = (d: Date = new Date()): string => {
  return getIslamicScheduleDateString(d);
};

export default function StudentScheduleCalendar({
  tasks,
  courses,
  onAddTask,
  onToggleTask,
  onRemoveTask,
  onOpenPunishmentModal,
  punishmentSummary,
  theme = 'day'
}: StudentScheduleCalendarProps) {
  const isNight = theme === 'night';
  const now = new Date();
  const todayStr = getIslamicScheduleDateString(now);
  
  const [activeView, setActiveView] = useState<'calendar' | 'today' | 'list'>('calendar');
  const [currentDate, setCurrentDate] = useState(now);
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Filters
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterCourse, setFilterCourse] = useState<string>('All');
  const [listFilter, setListFilter] = useState<'All' | 'Today' | 'Upcoming' | 'Completed'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CalendarTaskCategory>('spiritual');
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [newCourse, setNewCourse] = useState<string>(courses[0]?.code || 'General');
  const [newDate, setNewDate] = useState(todayStr);
  const [newTimeBlock, setNewTimeBlock] = useState<TimeBlockId>('after_bed');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [newReminder, setNewReminder] = useState(true);
  const [newNotes, setNewNotes] = useState('');
  const [newPunishment, setNewPunishment] = useState<number>(DEFAULT_PUNISHMENT_ETB);
  const [justAddedMsg, setJustAddedMsg] = useState<{ text: string; date: string } | null>(null);

  // Calendar Math
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Dedicated, guaranteed View Today handler (Starts at Maghrib)
  const handleViewToday = () => {
    const today = getIslamicScheduleDateString(new Date());
    setSelectedDateStr(today);
    const parts = today.split('-').map(Number);
    if (parts.length === 3) {
      setCurrentDate(new Date(parts[0], parts[1] - 1, 1));
    }
    if (activeView === 'list') {
      setListFilter('Today');
    } else {
      setActiveView('today');
    }
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const catMeta = TASK_CATEGORIES.find(c => c.id === newCategory) || TASK_CATEGORIES[0];
    const catLabel = newCategory === 'custom' 
      ? (newCategoryLabel.trim() || 'Custom Task')
      : newCategory === 'study'
        ? (newCourse || 'Study')
        : (newCategoryLabel.trim() || catMeta.name);

    onAddTask({
      title: newTitle.trim(),
      category: newCategory,
      categoryLabel: catLabel,
      courseCode: newCategory === 'study' ? (newCourse !== 'General' ? newCourse : undefined) : undefined,
      date: newDate,
      timeBlockId: newTimeBlock,
      priority: newPriority,
      reminderEnabled: newReminder,
      notes: newNotes.trim() || undefined,
      punishmentAmount: Number(newPunishment) || DEFAULT_PUNISHMENT_ETB,
      punishmentCurrency: 'ETB'
    });

    // Reset punishment
    setNewPunishment(DEFAULT_PUNISHMENT_ETB);

    // Select the scheduled date so the user immediately sees what they planned
    setSelectedDateStr(newDate);
    const parts = newDate.split('-').map(Number);
    if (parts.length === 3) {
      setCurrentDate(new Date(parts[0], parts[1] - 1, 1));
    }

    if (activeView === 'list') {
      setListFilter('All');
    }

    // Planned confirmation alert
    const timeBlockName = TIME_BLOCK_LABELS[newTimeBlock].name.split(':')[1]?.trim() || 'Scheduled Block';
    setJustAddedMsg({
      text: `Alhamdulillah! Scheduled "${newTitle.trim()}" for ${newDate} (${timeBlockName}).`,
      date: newDate
    });

    // Reset Form
    setNewTitle('');
    setNewCategoryLabel('');
    setNewNotes('');
    setShowAddModal(false);
  };

  const applyTemplate = (tpl: typeof QUICK_TEMPLATES[0]) => {
    setNewTitle(tpl.title);
    setNewCategory(tpl.category);
    setNewCategoryLabel(tpl.label);
    setNewTimeBlock(tpl.block);
    setNewPriority(tpl.priority);
  };

  // Filter tasks helper
  const taskMatchesFilter = (t: CalendarScheduledTask) => {
    const taskCat = t.category || (t.courseCode ? 'study' : 'custom');
    if (filterCategory !== 'All' && taskCat !== filterCategory) {
      return false;
    }
    if (filterCourse !== 'All' && t.courseCode !== filterCourse) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchNotes = t.notes?.toLowerCase().includes(q);
      const matchCat = t.categoryLabel?.toLowerCase().includes(q);
      if (!matchTitle && !matchNotes && !matchCat) return false;
    }
    return true;
  };

  // Filter tasks for selected date
  const selectedDateTasks = tasks.filter(t => t.date === selectedDateStr && taskMatchesFilter(t));
  const todayTasks = tasks.filter(t => t.date === todayStr);

  // List view filtering
  const filteredListTasks = tasks.filter(t => {
    if (!taskMatchesFilter(t)) return false;
    if (listFilter === 'Today') return t.date === todayStr;
    if (listFilter === 'Upcoming') return t.date >= todayStr && !t.isCompleted;
    if (listFilter === 'Completed') return t.isCompleted;
    return true;
  }).sort((a, b) => a.date.localeCompare(b.date));

  const FOUR_BLOCKS: TimeBlockId[] = ['before_bed', 'after_bed', 'before_dhuhr', 'after_dhuhr'];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* 1. Header Banner */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs transition-colors ${
        isNight 
          ? 'bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-r from-white via-[#FFF0F5] to-[#F5F3FF] border-[#FFE4ED] text-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 text-[#FF85A2] text-xs font-bold uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>All-Life Schedule & Islamic Temporal Planner</span>
            </div>

            <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display">
              Schedule & Life Calendar 🗓️ 🌸
            </h2>
            <p className={`text-xs md:text-sm mt-1 max-w-2xl leading-relaxed ${isNight ? 'text-slate-400' : 'text-slate-600'}`}>
              Schedule <strong>whatever you want</strong> — spiritual routines & Quran, workouts & health, engineering studies, personal errands, or work projects — across your 4 sacred daily time blocks!
            </p>

            {/* Sacred Islamic Schedule Reckoning Banner (Starts at Maghrib) */}
            <div className="mt-3.5 p-3 rounded-2xl bg-gradient-to-r from-purple-500/10 via-[#FF85A2]/10 to-amber-500/10 border border-purple-200/60 dark:border-purple-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <Moon className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 fill-current" />
                <span className="text-xs text-purple-900 dark:text-purple-200">
                  <strong>Sacred Islamic Schedule:</strong> The day begins at <strong>Maghrib (6:30 PM Sunset)</strong>, NOT midnight (12:00 AM). Block 1 begins the day tonight!
                </span>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-purple-100 dark:bg-purple-900/70 text-purple-800 dark:text-purple-200 shrink-0 self-start sm:self-auto font-mono">
                Active Day: {getIslamicWeekday().name} ({getIslamicWeekday().full})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {punishmentSummary && (
              <button
                onClick={onOpenPunishmentModal}
                className={`px-4 py-3 rounded-2xl border text-xs font-black transition shadow-xs flex items-center gap-2 cursor-pointer ${
                  punishmentSummary.outstandingETB > 0
                    ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-300 hover:bg-rose-100 ring-2 ring-rose-400/20'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-[#FF85A2]'
                }`}
                title="Open Ethiopian Birr Discipline Ledger & Sadaqah Payment Guide"
              >
                <Coins className="w-4 h-4 text-amber-500" />
                <span>
                  {punishmentSummary.outstandingETB > 0
                    ? `Penalty Debt: ${formatETB(punishmentSummary.outstandingETB)}`
                    : 'Discipline Ledger (All Clean)'}
                </span>
              </button>
            )}

            <button
              onClick={() => {
                setNewDate(todayStr);
                setShowAddModal(true);
              }}
              className="px-5 py-3 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Schedule Anything</span>
            </button>
          </div>
        </div>

        {/* View Switcher & Action Buttons */}
        <div className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className={`p-1 rounded-2xl border flex items-center shadow-2xs ${
              isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-[#FFE4ED]'
            }`}>
              <button
                onClick={() => setActiveView('calendar')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeView === 'calendar'
                    ? 'bg-[#FF85A2] text-white shadow-2xs'
                    : isNight ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-[#FF85A2]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Monthly Calendar</span>
              </button>

              <button
                onClick={() => {
                  setSelectedDateStr(todayStr);
                  setActiveView('today');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeView === 'today'
                    ? 'bg-[#FF85A2] text-white shadow-2xs'
                    : isNight ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-[#FF85A2]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Today's Agenda ({todayTasks.length})</span>
              </button>

              <button
                onClick={() => setActiveView('list')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  activeView === 'list'
                    ? 'bg-[#FF85A2] text-white shadow-2xs'
                    : isNight ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-[#FF85A2]'
                }`}
              >
                <ListTodo className="w-3.5 h-3.5" />
                <span>All Scheduled Tasks ({tasks.length})</span>
              </button>
            </div>

            {/* Guaranteed Working "View Today" Button */}
            <button
              onClick={handleViewToday}
              className={`px-4 py-2 rounded-2xl border text-xs font-bold transition cursor-pointer flex items-center gap-2 shadow-2xs ${
                activeView === 'today' || (activeView === 'calendar' && selectedDateStr === todayStr)
                  ? 'bg-[#FF85A2] text-white border-[#FF85A2]'
                  : isNight 
                    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:border-[#FF85A2]' 
                    : 'bg-white border-[#FFE4ED] text-slate-700 hover:border-[#FF85A2]'
              }`}
              title="Click to view everything planned for Today"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Today ({todayStr})</span>
            </button>
          </div>

          {/* Today Tasks Count Badge */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500 dark:text-slate-400">
              Today's Status:
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FF85A2] text-white font-bold text-[11px]">
              {todayTasks.filter(t => !t.isCompleted).length} pending / {todayTasks.length} total
            </span>
          </div>
        </div>

        {/* Planned confirmation alert */}
        {justAddedMsg && (
          <div className="mt-3 p-3.5 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex flex-wrap items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{justAddedMsg.text}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setSelectedDateStr(justAddedMsg.date);
                  if (justAddedMsg.date === todayStr) {
                    setActiveView('today');
                  } else {
                    setActiveView('calendar');
                  }
                }}
                className="px-3 py-1 rounded-xl bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50 text-[11px] font-bold cursor-pointer transition"
              >
                View Planned Task →
              </button>
              <button
                onClick={handleViewToday}
                className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer transition"
              >
                View Today's Agenda
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Category Filter Bar */}
      <div className={`p-3 rounded-2xl border shadow-2xs flex flex-wrap items-center justify-between gap-2 ${
        isNight ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-[#FFE4ED]'
      }`}>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-bold text-[11px] shrink-0 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Category:</span>
          </span>

          <button
            onClick={() => setFilterCategory('All')}
            className={`px-3 py-1.5 rounded-xl font-bold transition shrink-0 cursor-pointer ${
              filterCategory === 'All'
                ? 'bg-[#FF85A2] text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            All Life Tasks ({tasks.length})
          </button>

          {TASK_CATEGORIES.map(cat => {
            const count = tasks.filter(t => (t.category || (t.courseCode ? 'study' : 'custom')) === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setFilterCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl font-bold transition shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  filterCategory === cat.id
                    ? 'bg-[#FF85A2] text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.short}</span>
                <span className="text-[10px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Quick Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-8 pr-3 py-1 rounded-xl text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-hidden w-40 sm:w-48"
          />
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. DEDICATED VIEW: TODAY'S COMPLETE AGENDA (4 TIME BLOCKS)     */}
      {/* ============================================================== */}
      {activeView === 'today' && (() => {
        const todayHijri = getHijriDateInfo();
        const todayIslamicWeekday = getIslamicWeekday();

        return (
          <div className={`rounded-3xl p-6 md:p-8 border shadow-xs space-y-6 transition-colors ${
            isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2] text-[11px] font-bold uppercase">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Today's Daily Master Schedule</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-slate-800 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-slate-700 text-[11px] font-bold">
                    <Moon className="w-3 h-3 fill-current" />
                    <span>{todayHijri.formatted}</span>
                  </span>
                </div>
                <h3 className="text-xl md:text-2xl font-extrabold tracking-tight">
                  Today's Planned Tasks ({todayStr})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {todayIslamicWeekday.isPastMaghrib 
                    ? `🌙 Maghrib Entered: You are in the evening cycle of ${todayIslamicWeekday.name} (${todayIslamicWeekday.full}). Tasks execute across 4 sacred time blocks.`
                    : `Active Islamic Day: ${todayIslamicWeekday.name} (${todayIslamicWeekday.full}). Daytime deliverables structured across 4 sacred time blocks.`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setNewDate(todayStr);
                    setShowAddModal(true);
                  }}
                  className="px-4 py-2 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-2xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Task for Today</span>
                </button>
              </div>
            </div>

            {/* 4 Time Blocks Grid for Today */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {FOUR_BLOCKS.map(blockId => {
                const meta = TIME_BLOCK_LABELS[blockId];
                const blockTasks = todayTasks.filter(t => t.timeBlockId === blockId && taskMatchesFilter(t));

                return (
                  <div
                    key={blockId}
                    className={`rounded-2xl p-5 border flex flex-col justify-between transition-colors ${
                      isNight 
                        ? 'bg-slate-800/80 border-slate-700' 
                        : 'bg-[#FFF9FB] border-[#FFE4ED]'
                    }`}
                  >
                    <div>
                      {/* Block Header */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div>
                          <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-md ${meta.color}`}>
                            {meta.name}
                          </span>
                          <span className="text-[11px] text-slate-400 block mt-1 font-medium">
                            {meta.timeRange}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-400">
                          {blockTasks.filter(t => t.isCompleted).length} / {blockTasks.length} done
                        </span>
                      </div>

                      {/* Tasks in this block */}
                      {blockTasks.length === 0 ? (
                        <div className="py-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700/60 my-2">
                          <p className="text-xs text-slate-400">No tasks planned for this block today.</p>
                          <button
                            onClick={() => {
                              setNewDate(todayStr);
                              setNewTimeBlock(blockId);
                              setShowAddModal(true);
                            }}
                            className="mt-1 text-xs font-bold text-[#FF85A2] hover:underline cursor-pointer"
                          >
                            + Add a task here
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2.5 mt-3">
                          {blockTasks.map(t => {
                            const catMeta = getTaskCategoryMeta(t);
                            return (
                              <div
                                key={t.id}
                                className={`p-3 rounded-xl border transition flex items-start justify-between gap-3 ${
                                  t.isCompleted
                                    ? 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 opacity-70'
                                    : isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-[#FFE4ED] shadow-xs'
                                }`}
                              >
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <button
                                    onClick={() => onToggleTask(t.id)}
                                    className={`w-5 h-5 rounded-lg border mt-0.5 shrink-0 flex items-center justify-center transition cursor-pointer ${
                                      t.isCompleted
                                        ? 'bg-emerald-500 border-emerald-500 text-white'
                                        : 'border-slate-300 dark:border-slate-600 hover:border-[#FF85A2]'
                                    }`}
                                  >
                                    {t.isCompleted && <Check className="w-3.5 h-3.5" />}
                                  </button>

                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 ${catMeta.badge}`}>
                                        <span>{catMeta.emoji}</span>
                                        <span>{catMeta.displayLabel}</span>
                                      </span>

                                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md ${
                                        t.priority === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                                      }`}>
                                        {t.priority}
                                      </span>
                                    </div>

                                    <h4 className={`text-xs font-bold ${
                                      t.isCompleted ? 'line-through text-slate-400' : isNight ? 'text-slate-200' : 'text-slate-800'
                                    }`}>
                                      {t.title}
                                    </h4>

                                    {t.notes && (
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 italic">
                                        {t.notes}
                                      </p>
                                    )}

                                    {/* Punishment fine indicator */}
                                    {(() => {
                                      const status = isCalendarTaskOver(t, todayStr);
                                      if (status.isOver && !t.isCompleted) {
                                        return (
                                          <div className="flex items-center gap-1.5 mt-1.5">
                                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 font-mono border ${
                                              t.punishmentSettled
                                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                                                : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-900'
                                            }`}>
                                              <AlertTriangle className="w-3 h-3 text-rose-600" />
                                              <span>Overdue: {t.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB} ETB {t.punishmentSettled ? '(Paid ✓)' : '(Unpaid)'}</span>
                                            </span>
                                          </div>
                                        );
                                      }
                                      return (
                                        <div className="flex items-center gap-1.5 mt-1">
                                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
                                            <Coins className="w-2.5 h-2.5 text-amber-500" />
                                            <span>{t.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB} ETB if missed</span>
                                          </span>
                                        </div>
                                      );
                                    })()}
                                  </div>
                                </div>

                                <button
                                  onClick={() => onRemoveTask(t.id)}
                                  className="text-slate-300 hover:text-rose-500 p-1 cursor-pointer transition shrink-0"
                                  title="Delete task"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setNewDate(todayStr);
                        setNewTimeBlock(blockId);
                        setShowAddModal(true);
                      }}
                      className="mt-3 w-full py-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-500 hover:text-[#FF85A2] hover:border-[#FF85A2] transition cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to {meta.name.split(':')[1]?.trim() || 'Block'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* ============================================================== */}
      {/* 3. MONTHLY CALENDAR VIEW                                       */}
      {/* ============================================================== */}
      {activeView === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Month Grid (8 cols) */}
          <div className={`lg:col-span-8 rounded-3xl p-6 border shadow-xs space-y-4 transition-colors ${
            isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
          }`}>
            {/* Month Navigation & Dual Hijri Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-700">
              <div>
                <h3 className="font-extrabold text-xl tracking-tight">
                  {monthNames[month]} {year}
                </h3>
                <span className="text-xs font-semibold text-[#FF85A2] flex items-center gap-1.5 mt-0.5">
                  <Moon className="w-3.5 h-3.5 fill-current" />
                  <span>Hijri: {getHijriMonthRangeForGregorian(year, month)}</span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrevMonth}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday Names */}
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] text-slate-400 py-1 border-b border-slate-100 dark:border-slate-700">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, idx) => (
                <span key={d} className={idx === 5 ? 'text-[#FF85A2]' : ''}>{d}</span>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {/* Blank offset days */}
              {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
                <div key={`offset_${idx}`} className="h-20 sm:h-24 p-1 rounded-2xl bg-slate-50/40 dark:bg-slate-900/30 opacity-30" />
              ))}

              {/* Month Days */}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const isSelected = dateStr === selectedDateStr;
                const isToday = dateStr === todayStr;
                const dayTasks = tasks.filter(t => t.date === dateStr && taskMatchesFilter(t));
                const hijri = getHijriForCalendarDay(year, month, dayNum);

                return (
                  <div
                    key={dateStr}
                    onClick={() => setSelectedDateStr(dateStr)}
                    className={`h-20 sm:h-24 p-1.5 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] ring-2 ring-[#FF85A2]/30 shadow-xs'
                        : isToday
                          ? 'bg-rose-50/60 dark:bg-slate-800/60 border-rose-300 dark:border-slate-600'
                          : isNight ? 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600' : 'bg-white border-slate-100 hover:border-[#FFE4ED]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1">
                        <span className={`font-mono font-bold ${
                          isToday ? 'w-5 h-5 rounded-full bg-[#FF85A2] text-white flex items-center justify-center text-[10px]' : isSelected ? 'text-[#FF85A2]' : 'text-slate-600 dark:text-slate-300'
                        }`}>
                          {dayNum}
                        </span>
                        {/* Dual Hijri day display */}
                        <span 
                          className={`text-[9.5px] font-semibold flex items-center gap-0.5 ${
                            hijri.isWhiteDay ? 'text-amber-500 font-extrabold' : 'text-slate-400 dark:text-slate-500'
                          }`}
                          title={`Hijri: ${hijri.formatted}${hijri.isWhiteDay ? ' (White Day Fast)' : ''}`}
                        >
                          <span className="text-[8px]">☾</span>
                          <span>{hijri.day}</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        {hijri.isWhiteDay && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Ayyam al-Beed (White Day Fast: 13, 14, 15)" />
                        )}
                        {hijri.isSunnahFastDay && (hijri.isMonday || hijri.isThursday) && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Sunnah Fast Day (Mon/Thu)" />
                        )}
                        {dayTasks.length > 0 && (
                          <span className="text-[9px] font-bold px-1.5 rounded-full bg-[#FF85A2]/20 text-[#FF85A2]">
                            {dayTasks.length}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Task Indicators */}
                    <div className="space-y-0.5 overflow-hidden">
                      {dayTasks.slice(0, 2).map(t => {
                        const catMeta = getTaskCategoryMeta(t);
                        return (
                          <div
                            key={t.id}
                            className={`text-[9px] font-semibold truncate px-1 rounded-md flex items-center gap-1 ${
                              t.isCompleted
                                ? 'line-through text-slate-400 bg-slate-100 dark:bg-slate-700'
                                : 'bg-[#FFF9FB] dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${catMeta.dotColor}`} />
                            <span className="truncate">{t.title}</span>
                          </div>
                        );
                      })}
                      {dayTasks.length > 2 && (
                        <span className="text-[8px] text-slate-400 block text-right">
                          +{dayTasks.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Date Detail & Planned Tasks Panel (4 cols) */}
          <div id="selected-date-agenda" className={`lg:col-span-4 rounded-3xl p-6 border shadow-xs flex flex-col justify-between transition-colors ${
            isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
          }`}>
            <div>
              {(() => {
                const selParts = selectedDateStr.split('-').map(Number);
                const selectedHijri = selParts.length === 3 ? getHijriForCalendarDay(selParts[0], selParts[1] - 1, selParts[2]) : null;
                const currentIslamicWeekday = getIslamicWeekday();
                const isSelectedToday = selectedDateStr === todayStr;

                return (
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                      <div>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[10px] font-bold uppercase text-[#FF85A2]">
                            {isSelectedToday ? "Today's Agenda 🌸" : 'Selected Date'}
                          </span>
                          {selectedHijri?.isWhiteDay && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300">
                              White Day
                            </span>
                          )}
                        </div>

                        <h4 className="font-extrabold text-base">
                          {selParts.length === 3 ? new Date(selParts[0], selParts[1] - 1, selParts[2]).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          }) : selectedDateStr}
                        </h4>

                        {selectedHijri && (
                          <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                            <Moon className="w-3 h-3 text-[#FF85A2] fill-current" />
                            <span>{selectedHijri.formatted}</span>
                          </p>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          setNewDate(selectedDateStr);
                          setShowAddModal(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-2xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Schedule</span>
                      </button>
                    </div>

                    {/* Islamic Day notice */}
                    {isSelectedToday && currentIslamicWeekday.isPastMaghrib && (
                      <div className="mt-2.5 p-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-[11px] text-purple-800 dark:text-purple-300 flex items-start gap-1.5">
                        <Moon className="w-3.5 h-3.5 shrink-0 mt-0.5 fill-current" />
                        <span>
                          <strong>Maghrib Cycle:</strong> The new Islamic day has begun! Evening tasks scheduled for tonight belong to incoming <strong>{currentIslamicWeekday.name}</strong>.
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Task list for selected date */}
              <div className="space-y-3 mt-4 max-h-[380px] overflow-y-auto pr-1">
                {selectedDateTasks.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <CalendarIcon className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
                    <p className="text-xs text-slate-400 font-medium">No tasks scheduled for {selectedDateStr}.</p>
                    <button
                      onClick={() => {
                        setNewDate(selectedDateStr);
                        setShowAddModal(true);
                      }}
                      className="text-xs font-bold text-[#FF85A2] hover:underline cursor-pointer"
                    >
                      + Schedule anything for this date
                    </button>
                  </div>
                ) : (
                  selectedDateTasks.map(t => {
                    const blockMeta = TIME_BLOCK_LABELS[t.timeBlockId] || TIME_BLOCK_LABELS.after_bed;
                    const catMeta = getTaskCategoryMeta(t);

                    return (
                      <div
                        key={t.id}
                        className={`p-3.5 rounded-2xl border transition flex flex-col justify-between ${
                          t.isCompleted
                            ? 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 opacity-70'
                            : isNight ? 'bg-slate-800/80 border-slate-700' : 'bg-[#FFF9FB] border-[#FFE4ED]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between text-[10px] mb-1.5">
                            <span className={`px-2 py-0.5 rounded-md font-bold flex items-center gap-1 ${catMeta.badge}`}>
                              <span>{catMeta.emoji}</span>
                              <span>{catMeta.displayLabel}</span>
                            </span>

                            <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] ${blockMeta.color}`}>
                              {blockMeta.name}
                            </span>
                          </div>

                          <div className="flex items-start gap-2.5">
                            <button
                              onClick={() => onToggleTask(t.id)}
                              className={`w-4.5 h-4.5 rounded-md border mt-0.5 shrink-0 flex items-center justify-center transition cursor-pointer ${
                                t.isCompleted
                                  ? 'bg-emerald-500 border-emerald-500 text-white'
                                  : 'border-slate-300 dark:border-slate-600 hover:border-[#FF85A2]'
                              }`}
                            >
                              {t.isCompleted && <Check className="w-3 h-3" />}
                            </button>

                            <div className="min-w-0">
                              <h5 className={`text-xs font-bold ${
                                t.isCompleted ? 'line-through text-slate-400' : isNight ? 'text-slate-200' : 'text-slate-800'
                              }`}>
                                {t.title}
                              </h5>
                              {t.notes && (
                                <p className="text-[11px] text-slate-400 mt-0.5 italic line-clamp-2">
                                  {t.notes}
                                </p>
                              )}

                              {/* Punishment fine indicator */}
                              {(() => {
                                const status = isCalendarTaskOver(t, todayStr);
                                if (status.isOver && !t.isCompleted) {
                                  return (
                                    <div className="flex items-center gap-1 mt-1">
                                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 font-mono border ${
                                        t.punishmentSettled
                                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                                          : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-900'
                                      }`}>
                                        <AlertTriangle className="w-2.5 h-2.5 text-rose-600" />
                                        <span>Overdue: {t.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB} ETB {t.punishmentSettled ? '(Paid ✓)' : '(Unpaid)'}</span>
                                      </span>
                                    </div>
                                  );
                                }
                                return (
                                  <div className="flex items-center gap-1 mt-1">
                                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
                                      <Coins className="w-2.5 h-2.5 text-amber-500" />
                                      <span>{t.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB} ETB if missed</span>
                                    </span>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-[10px]">
                          <span className={`px-1.5 py-0.2 rounded-md font-bold ${
                            t.priority === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'
                          }`}>
                            {t.priority}
                          </span>

                          <button
                            onClick={() => onRemoveTask(t.id)}
                            className="text-slate-300 hover:text-rose-500 p-1 cursor-pointer transition"
                            title="Delete task"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick Action in Panel Footer */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                {selectedDateTasks.filter(t => t.isCompleted).length} of {selectedDateTasks.length} done
              </span>
              <button
                onClick={() => {
                  setNewDate(selectedDateStr);
                  setShowAddModal(true);
                }}
                className="font-bold text-[#FF85A2] hover:underline cursor-pointer"
              >
                + Schedule Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. ALL SCHEDULED TASKS LIST VIEW                               */}
      {/* ============================================================== */}
      {activeView === 'list' && (
        <div className={`rounded-3xl p-6 md:p-8 border shadow-xs space-y-5 transition-colors ${
          isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700">
            <div>
              <h3 className="font-extrabold text-lg">All Planned Life & Academic Tasks 📋</h3>
              <p className="text-xs text-slate-400">Inspect everything you planned across all dates and 4 time blocks.</p>
            </div>

            {/* List Filter Tabs */}
            <div className={`p-1 rounded-2xl border flex items-center text-xs ${
              isNight ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}>
              {(['All', 'Today', 'Upcoming', 'Completed'] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setListFilter(tab)}
                  className={`px-3 py-1 rounded-xl font-bold transition cursor-pointer ${
                    listFilter === tab
                      ? 'bg-[#FF85A2] text-white shadow-2xs'
                      : isNight ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-[#FF85A2]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredListTasks.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <ListTodo className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400 font-medium">No tasks found for filter: "{listFilter}".</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredListTasks.map(t => {
                const blockMeta = TIME_BLOCK_LABELS[t.timeBlockId] || TIME_BLOCK_LABELS.after_bed;
                const catMeta = getTaskCategoryMeta(t);
                const isToday = t.date === todayStr;

                return (
                  <div
                    key={t.id}
                    className={`p-4 rounded-2xl border transition flex items-start justify-between gap-3 ${
                      t.isCompleted
                        ? 'bg-slate-50/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 opacity-70'
                        : isToday
                          ? 'bg-rose-50/50 dark:bg-slate-800/90 border-[#FFD1DC] dark:border-slate-600 ring-1 ring-[#FF85A2]/30'
                          : isNight ? 'bg-slate-800/80 border-slate-700' : 'bg-[#FFF9FB] border-[#FFE4ED]'
                    }`}
                  >
                    <button
                      onClick={() => onToggleTask(t.id)}
                      className={`w-5 h-5 rounded-lg border mt-0.5 shrink-0 flex items-center justify-center transition cursor-pointer ${
                        t.isCompleted
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-600 hover:border-[#FF85A2]'
                      }`}
                    >
                      {t.isCompleted && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1 text-[10px]">
                        <span className={`px-2 py-0.5 rounded-md font-bold flex items-center gap-1 ${catMeta.badge}`}>
                          <span>{catMeta.emoji}</span>
                          <span>{catMeta.displayLabel}</span>
                        </span>

                        <span className={`px-2 py-0.5 rounded-md font-bold ${blockMeta.color}`}>
                          {blockMeta.name}
                        </span>

                        <span className={`font-bold px-2 py-0.5 rounded-md ${
                          isToday ? 'bg-rose-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                        }`}>
                          {isToday ? 'Today' : t.date}
                        </span>
                      </div>

                      <h4 className={`text-xs font-bold block ${
                        t.isCompleted ? 'line-through text-slate-400' : isNight ? 'text-slate-200' : 'text-slate-800'
                      }`}>
                        {t.title}
                      </h4>

                      {t.notes && (
                        <p className="text-[11px] text-slate-400 mt-1 italic leading-relaxed">
                          {t.notes}
                        </p>
                      )}

                      {/* Punishment fine indicator */}
                      {(() => {
                        const status = isCalendarTaskOver(t, todayStr);
                        if (status.isOver && !t.isCompleted) {
                          return (
                            <div className="flex items-center gap-1.5 mt-1.5">
                              <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 font-mono border ${
                                t.punishmentSettled
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                                  : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-900'
                              }`}>
                                <AlertTriangle className="w-3 h-3 text-rose-600" />
                                <span>Overdue Fine: {t.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB} ETB {t.punishmentSettled ? '(Paid ✓)' : '(Unpaid)'}</span>
                              </span>
                            </div>
                          );
                        }
                        return (
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
                              <Coins className="w-2.5 h-2.5 text-amber-500" />
                              <span>{t.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB} ETB if missed</span>
                            </span>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="flex items-center gap-2 self-start shrink-0">
                      <button
                        onClick={() => onRemoveTask(t.id)}
                        className="text-slate-300 hover:text-rose-500 p-1 cursor-pointer transition"
                        title="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: SCHEDULE ANYTHING YOU WANT                              */}
      {/* ============================================================== */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-lg w-full border shadow-xl space-y-4 max-h-[90vh] overflow-y-auto ${
                isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-extrabold text-lg flex items-center gap-2">
                    <span>Schedule Life Task 📝 🌸</span>
                  </h3>
                  <p className="text-xs text-slate-400">Plan anything you want — spiritual, study, fitness, errands, or work</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Template Chips */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Quick Suggestion Presets:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {QUICK_TEMPLATES.map((tpl, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => applyTemplate(tpl)}
                      className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#FFF0F5] hover:text-[#FF85A2] text-[11px] font-semibold text-slate-600 dark:text-slate-300 transition cursor-pointer border border-transparent hover:border-[#FF85A2]"
                    >
                      {tpl.title}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4 pt-1">
                {/* Task Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Task Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Morning Quran revision, Gym workout, Grocery shopping, or Software Lab"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                {/* Category Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Life Category</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {TASK_CATEGORIES.map(cat => (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() => setNewCategory(cat.id)}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer text-left ${
                          newCategory === cat.id
                            ? 'bg-[#FF85A2] text-white border-[#FF85A2] shadow-xs'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <span className="text-base">{cat.emoji}</span>
                        <div className="min-w-0">
                          <span className="block truncate">{cat.short}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conditional Fields: Course for Study, or Custom Tag for others */}
                {newCategory === 'study' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Enrolled Course</label>
                      <select
                        value={newCourse}
                        onChange={e => setNewCourse(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                      >
                        {courses.map(c => (
                          <option key={c.id} value={c.code}>{c.code} ({c.name.slice(0, 16)}...)</option>
                        ))}
                        <option value="General">General / Self-Study</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Study Topic / Lab</label>
                      <input
                        type="text"
                        placeholder="e.g. Graph Algorithms"
                        value={newCategoryLabel}
                        onChange={e => setNewCategoryLabel(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Custom Category Tag (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder={`e.g. ${
                        newCategory === 'spiritual' ? 'Surah Al-Mulk, Tahajjud, Taraweeh' :
                        newCategory === 'health' ? 'Gym Cardio, Yoga, Hydration' :
                        newCategory === 'work' ? 'Side Project, Portfolio, Resume' :
                        newCategory === 'personal' ? 'Family Dinner, Grocery, Chores' : 'Personal Hobby'
                      }`}
                      value={newCategoryLabel}
                      onChange={e => setNewCategoryLabel(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                    />
                  </div>
                )}

                {/* Scheduled Date */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Scheduled Date</label>
                    <input
                      type="date"
                      required
                      value={newDate}
                      onChange={e => setNewDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                    />
                    {(() => {
                      const p = newDate.split('-').map(Number);
                      if (p.length === 3) {
                        const h = getHijriForCalendarDay(p[0], p[1] - 1, p[2]);
                        return (
                          <span className="text-[10px] font-bold text-[#FF85A2] flex items-center gap-1 mt-1">
                            <Moon className="w-3 h-3 fill-current" />
                            <span>Hijri: {h.formatted}</span>
                          </span>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Priority</label>
                    <select
                      value={newPriority}
                      onChange={e => setNewPriority(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                    >
                      <option value="High">High Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="Low">Low Priority</option>
                    </select>
                  </div>
                </div>

                {/* Classified Time Block */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Classified Time Block</label>
                  <select
                    value={newTimeBlock}
                    onChange={e => setNewTimeBlock(e.target.value as TimeBlockId)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                  >
                    <option value="before_bed">Block 1: Before Bed (Maghrib 6:30 PM – 10:00 PM) 🌙 [Day Begins at Sunset]</option>
                    <option value="after_bed">Block 2: After Bed (3:00 AM – 6:30 AM) 🕊️ [Tahajjud, Fajr, Dawn Routine]</option>
                    <option value="before_dhuhr">Block 3: Before Dhuhr (6:30 AM – 1:00 PM) 🌿 [Morning Study & Pre-Dhuhr]</option>
                    <option value="after_dhuhr">Block 4: After Dhuhr (1:00 PM – 6:30 PM) ☀️ [Afternoon Tasks to Maghrib Sunset]</option>
                  </select>
                </div>

                {/* Reminder Alert Checkbox */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="reminderToggle"
                    checked={newReminder}
                    onChange={e => setNewReminder(e.target.checked)}
                    className="w-4 h-4 text-[#FF85A2] rounded-sm cursor-pointer"
                  />
                  <label htmlFor="reminderToggle" className="text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer">
                    Send Reminder Alert on Scheduled Day
                  </label>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Notes / Checklist (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Specific details, checklist items, ingredients, reps, or links..."
                    value={newNotes}
                    onChange={e => setNewNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                  />
                </div>

                {/* Missed Task Punishment (Ethiopian Birr - ETB) */}
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-extrabold text-amber-900 dark:text-amber-200 uppercase flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>Missed Task Punishment (Ethiopian Birr - ETB)</span>
                    </label>
                    <span className="text-xs font-black text-rose-600 dark:text-rose-400 font-mono">
                      {newPunishment} ETB
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Cost to pay as voluntary charity (Sadaqah) if this task is not completed when the time is already over:
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {PUNISHMENT_PRESET_OPTIONS.map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setNewPunishment(amt)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold transition cursor-pointer font-mono ${
                          newPunishment === amt
                            ? 'bg-rose-500 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-rose-300'
                        }`}
                      >
                        {amt} ETB
                      </button>
                    ))}
                  </div>

                  <div className="pt-1.5 flex items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Custom Amount:</span>
                    <div className="relative">
                      <input
                        type="number"
                        min={0}
                        step={10}
                        value={newPunishment}
                        onChange={e => setNewPunishment(Math.max(0, Number(e.target.value)))}
                        className="w-28 pl-3 pr-10 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-black text-slate-800 dark:text-slate-100 outline-hidden font-mono"
                      />
                      <span className="absolute right-2.5 top-1 text-[10px] font-bold text-slate-400 pointer-events-none">
                        ETB
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-700">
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
                    Schedule Task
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
