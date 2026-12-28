import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Laptop, Code, BookOpen, Calendar, Clock, Plus, 
  CheckCircle, Check, Trash2, AlertCircle, Play, Pause, 
  RotateCcw, Sparkles, Terminal, FileCode, CheckSquare, 
  FolderGit2, Award, ArrowRight, ExternalLink, ShieldCheck,
  Edit2, Filter, FlaskConical, MapPin, User, ChevronRight, X,
  Coins, AlertTriangle
} from 'lucide-react';

import { CourseClass, StudyTask, ClassScheduleSlot, ThemeMode } from '../types';

interface SoftwareEngineeringHubProps {
  courses: CourseClass[];
  tasks: StudyTask[];
  onAddTask: (task: Omit<StudyTask, 'id' | 'isCompleted'>) => void;
  onToggleTask: (taskId: string) => void;
  onRemoveTask: (taskId: string) => void;
  onAddCourse: (course: Omit<CourseClass, 'id'>) => void;
  onRemoveCourse: (courseId: string) => void;
  onUpdateCourse?: (updatedCourse: CourseClass) => void;
  onLogStudySession: (courseCode: string, minutes: number, topic: string) => void;
  theme?: ThemeMode;
}

const DAYS_OF_WEEK = [
  { index: 1, name: 'Monday', short: 'Mon' },
  { index: 2, name: 'Tuesday', short: 'Tue' },
  { index: 3, name: 'Wednesday', short: 'Wed' },
  { index: 4, name: 'Thursday', short: 'Thu' },
  { index: 5, name: 'Friday', short: 'Fri' },
  { index: 6, name: 'Saturday', short: 'Sat' },
  { index: 0, name: 'Sunday', short: 'Sun' },
];

const TIME_PRESETS = [
  { start: '08:30 AM', end: '10:00 AM' },
  { start: '09:00 AM', end: '10:30 AM' },
  { start: '10:00 AM', end: '11:30 AM' },
  { start: '11:30 AM', end: '01:00 PM' },
  { start: '01:30 PM', end: '03:00 PM' },
  { start: '02:00 PM', end: '04:00 PM' },
  { start: '02:00 PM', end: '05:00 PM' },
  { start: '03:30 PM', end: '05:00 PM' },
  { start: '04:00 PM', end: '06:00 PM' },
];

export default function SoftwareEngineeringHub({
  courses,
  tasks,
  onAddTask,
  onToggleTask,
  onRemoveTask,
  onAddCourse,
  onRemoveCourse,
  onUpdateCourse,
  onLogStudySession,
  theme = 'day'
}: SoftwareEngineeringHubProps) {
  const isNight = theme === 'night';
  const [activeTab, setActiveTab] = useState<'schedule' | 'tasks' | 'courses' | 'pomodoro'>('schedule');
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    const d = new Date().getDay();
    return d === 0 || d === 6 ? 1 : d; // Default to Monday on weekends
  });

  // Filter for classes
  const [classFilter, setClassFilter] = useState<'all' | 'Lecture' | 'Lab'>('all');

  // New Task Modal State
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCourse, setTaskCourse] = useState(courses[0]?.code || 'SWE-301');
  const [taskType, setTaskType] = useState<StudyTask['type']>('Coding Assignment');
  const [taskDeadline, setTaskDeadline] = useState(new Date().toISOString().split('T')[0]);
  const [taskTime, setTaskTime] = useState('11:59 PM');
  const [taskPriority, setTaskPriority] = useState<'High' | 'Medium' | 'Low'>('High');
  const [taskHours, setTaskHours] = useState(3);
  const [taskNotes, setTaskNotes] = useState('');
  const [taskPunishment, setTaskPunishment] = useState<number>(50);

  // New Course Modal State (with custom lecture/lab slots)
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [courseProf, setCourseProf] = useState('');
  const [courseCredits, setCourseCredits] = useState(3);
  const [courseColor, setCourseColor] = useState('rose');
  const [courseSlots, setCourseSlots] = useState<ClassScheduleSlot[]>([
    { dayOfWeek: 1, startTime: '10:00 AM', endTime: '11:30 AM', type: 'Lecture', location: 'Hall 101' },
    { dayOfWeek: 3, startTime: '02:00 PM', endTime: '04:00 PM', type: 'Lab', location: 'Software Lab 2' }
  ]);
  const [courseSyllabusInput, setCourseSyllabusInput] = useState('Core Fundamentals, Hands-on Lab Assignments, Final Architecture Project');

  // Direct Class / Lab Entry Modal State
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [targetCourseId, setTargetCourseId] = useState<string>(courses[0]?.id || '__new__');
  const [slotType, setSlotType] = useState<'Lecture' | 'Lab' | 'Tutorial' | 'Code Review'>('Lecture');
  const [slotDay, setSlotDay] = useState<number>(selectedDay);
  const [slotStartTime, setSlotStartTime] = useState('10:00 AM');
  const [slotEndTime, setSlotEndTime] = useState('11:30 AM');
  const [slotLocation, setSlotLocation] = useState('Hall 101');
  
  // Quick course creation fields when adding a class for an unenrolled course
  const [newQuickCourseCode, setNewQuickCourseCode] = useState('');
  const [newQuickCourseName, setNewQuickCourseName] = useState('');
  const [newQuickCourseProf, setNewQuickCourseProf] = useState('');

  // Editing Existing Slot State
  const [editingSlot, setEditingSlot] = useState<{
    courseId: string;
    slotIndex: number;
    courseCode: string;
    courseName: string;
    slot: ClassScheduleSlot;
  } | null>(null);

  // Study Pomodoro State
  const [pomodoroSeconds, setPomodoroSeconds] = useState(25 * 60);
  const [isPomodoroActive, setIsPomodoroActive] = useState(false);
  const [activeCoursePomodoro, setActiveCoursePomodoro] = useState(courses[0]?.code || 'SWE-301');
  const [activeTopicPomodoro, setActiveTopicPomodoro] = useState('DSA Graph Traversals');
  const [duaRecited, setDuaRecited] = useState(false);

  // Timer Effect
  React.useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isPomodoroActive && pomodoroSeconds > 0) {
      timer = setInterval(() => {
        setPomodoroSeconds(prev => prev - 1);
      }, 1000);
    } else if (pomodoroSeconds === 0 && isPomodoroActive) {
      setIsPomodoroActive(false);
      onLogStudySession(activeCoursePomodoro, 25, activeTopicPomodoro);
      alert("Alhamdulillah! Focus study sprint completed. Take a 5-minute break and hydrate, Haniya!");
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPomodoroActive, pomodoroSeconds, activeCoursePomodoro, activeTopicPomodoro, onLogStudySession]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}`;
  };

  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    onAddTask({
      courseCode: taskCourse,
      title: taskTitle.trim(),
      type: taskType,
      deadlineDate: taskDeadline,
      deadlineTime: taskTime,
      priority: taskPriority,
      estimatedHours: Number(taskHours),
      notes: taskNotes.trim() || undefined,
      punishmentAmount: Number(taskPunishment) || 50,
      punishmentCurrency: 'ETB'
    });

    setTaskTitle('');
    setTaskNotes('');
    setTaskPunishment(50);
    setShowAddTaskModal(false);
  };

  // Helper to add or remove slot rows in the course creation modal
  const handleAddSlotToNewCourse = () => {
    setCourseSlots([
      ...courseSlots,
      { dayOfWeek: 2, startTime: '02:00 PM', endTime: '04:00 PM', type: 'Lab', location: 'CS Lab 1' }
    ]);
  };

  const handleRemoveSlotFromNewCourse = (idx: number) => {
    setCourseSlots(courseSlots.filter((_, i) => i !== idx));
  };

  const handleUpdateNewCourseSlot = (idx: number, updated: Partial<ClassScheduleSlot>) => {
    setCourseSlots(courseSlots.map((s, i) => i === idx ? { ...s, ...updated } : s));
  };

  const handleCreateCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode.trim() || !courseName.trim()) return;

    const topics = courseSyllabusInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    onAddCourse({
      code: courseCode.trim().toUpperCase(),
      name: courseName.trim(),
      professor: courseProf.trim() || 'Faculty Member',
      credits: Number(courseCredits),
      color: courseColor,
      syllabusTopics: topics.length > 0 ? topics : ['Core Fundamentals', 'Lab Practical Work', 'Final Architecture Project'],
      schedule: courseSlots
    });

    setCourseCode('');
    setCourseName('');
    setCourseProf('');
    setCourseSlots([
      { dayOfWeek: 1, startTime: '10:00 AM', endTime: '11:30 AM', type: 'Lecture', location: 'Hall 101' },
      { dayOfWeek: 3, startTime: '02:00 PM', endTime: '04:00 PM', type: 'Lab', location: 'Software Lab 2' }
    ]);
    setShowAddCourseModal(false);
  };

  // Handle adding a Lecture or Lab Class directly
  const handleSaveClassSlotSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newSlot: ClassScheduleSlot = {
      dayOfWeek: Number(slotDay),
      startTime: slotStartTime.trim(),
      endTime: slotEndTime.trim(),
      type: slotType,
      location: slotLocation.trim() || (slotType === 'Lab' ? 'Computer Lab 1' : 'Hall 101')
    };

    if (targetCourseId === '__new__') {
      if (!newQuickCourseCode.trim() || !newQuickCourseName.trim()) return;
      onAddCourse({
        code: newQuickCourseCode.trim().toUpperCase(),
        name: newQuickCourseName.trim(),
        professor: newQuickCourseProf.trim() || 'Faculty Member',
        credits: 3,
        color: slotType === 'Lab' ? 'purple' : 'rose',
        syllabusTopics: ['Course Syllabus & Lab Modules'],
        schedule: [newSlot]
      });
      setNewQuickCourseCode('');
      setNewQuickCourseName('');
      setNewQuickCourseProf('');
    } else {
      const targetCourse = courses.find(c => c.id === targetCourseId);
      if (!targetCourse) return;

      const updatedCourse: CourseClass = {
        ...targetCourse,
        schedule: [...targetCourse.schedule, newSlot]
      };

      if (onUpdateCourse) {
        onUpdateCourse(updatedCourse);
      }
    }

    setShowAddClassModal(false);
  };

  // Handle updating an edited slot
  const handleSaveEditedSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSlot) return;

    const targetCourse = courses.find(c => c.id === editingSlot.courseId);
    if (!targetCourse) return;

    const updatedSchedule = [...targetCourse.schedule];
    updatedSchedule[editingSlot.slotIndex] = editingSlot.slot;

    const updatedCourse: CourseClass = {
      ...targetCourse,
      schedule: updatedSchedule
    };

    if (onUpdateCourse) {
      onUpdateCourse(updatedCourse);
    }

    setEditingSlot(null);
  };

  // Delete a specific class slot from a course
  const handleDeleteClassSlot = (courseId: string, slotIndex: number) => {
    const targetCourse = courses.find(c => c.id === courseId);
    if (!targetCourse) return;

    const updatedSchedule = targetCourse.schedule.filter((_, idx) => idx !== slotIndex);
    const updatedCourse: CourseClass = {
      ...targetCourse,
      schedule: updatedSchedule
    };

    if (onUpdateCourse) {
      onUpdateCourse(updatedCourse);
    }
  };

  // Open Add Class Modal with preset day and course
  const handleOpenAddClassModal = (day?: number, preselectedCourseId?: string, defaultType: 'Lecture' | 'Lab' = 'Lecture') => {
    if (day !== undefined) setSlotDay(day);
    if (preselectedCourseId) {
      setTargetCourseId(preselectedCourseId);
    } else if (courses.length > 0) {
      setTargetCourseId(courses[0].id);
    } else {
      setTargetCourseId('__new__');
    }
    setSlotType(defaultType);
    setSlotLocation(defaultType === 'Lab' ? 'Software Lab 3' : 'Hall 101');
    setShowAddClassModal(true);
  };

  // Get classes for selected day
  const getClassesForDay = (dayIndex: number) => {
    const classesForDay: { course: CourseClass; slot: ClassScheduleSlot; slotIndex: number }[] = [];
    courses.forEach(c => {
      c.schedule.forEach((s, slotIndex) => {
        if (s.dayOfWeek === dayIndex) {
          if (classFilter === 'all' || s.type === classFilter) {
            classesForDay.push({ course: c, slot: s, slotIndex });
          }
        }
      });
    });
    // Sort by startTime
    return classesForDay.sort((a, b) => a.slot.startTime.localeCompare(b.slot.startTime));
  };

  const dayClasses = getClassesForDay(selectedDay);

  // Total counts for today
  const allDayClassesRaw = courses.flatMap(c => c.schedule.filter(s => s.dayOfWeek === selectedDay));
  const lecturesToday = allDayClassesRaw.filter(s => s.type === 'Lecture').length;
  const labsToday = allDayClassesRaw.filter(s => s.type === 'Lab').length;

  const pendingTasks = tasks.filter(t => !t.isCompleted);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* ============================================================== */}
      {/* HEADER: HANIYA'S SOFTWARE ENGINEERING HUB                      */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden transition-colors ${
        isNight 
          ? 'bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-r from-white via-[#FFF0F5] to-[#F5F3FF] border-[#FFE4ED] text-slate-800'
      }`}>
        
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-60 h-60 bg-[#FFD1DC]/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 text-[#FF85A2] text-xs font-bold uppercase mb-2">
            <Terminal className="w-3.5 h-3.5" />
            <span>Haniya's Academic & Engineering Sanctuary</span>
          </div>

          <h2 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display">
            Software Engineering & Study Hub 💻 🌸
          </h2>
          <p className={`text-xs md:text-sm mt-1 max-w-2xl leading-relaxed ${isNight ? 'text-slate-400' : 'text-slate-600'}`}>
            Enter and manage your custom <strong>Lectures</strong> and <strong>Lab Sessions</strong> with timings, rooms, and assignments. Balanced with timely prayers and Islamic Barakah.
          </p>

          {/* Student Du'a Banner */}
          <div className={`mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs ${
            isNight ? 'bg-slate-800/80 border-slate-700 text-slate-200' : 'bg-white/90 border-[#FFE4ED] text-slate-700'
          }`}>
            <span className="font-serif text-[#FF85A2] font-bold text-sm">رَبِّ زِدْنِي عِلْمًا</span>
            <span className="text-slate-400 font-semibold">•</span>
            <span className="italic font-medium">"My Lord, increase me in knowledge." (Ta-Ha 20:114)</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center gap-2.5 relative z-10">
          <div className={`p-1 rounded-2xl border flex items-center shadow-2xs transition-colors ${
            isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-[#FFE4ED]'
          }`}>
            {[
              { id: 'schedule', label: 'Class Schedule', icon: Calendar },
              { id: 'tasks', label: 'Assignments', icon: CheckSquare, badge: pendingTasks.length },
              { id: 'courses', label: 'Courses Directory', icon: BookOpen },
              { id: 'pomodoro', label: 'Code Focus', icon: Clock },
            ].map(tab => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#FF85A2] text-white shadow-2xs'
                      : isNight ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-[#FF85A2]'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="ml-1 w-4 h-4 rounded-full bg-white text-[#FF85A2] text-[9px] font-black flex items-center justify-center font-mono">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Add Class Button */}
          <button
            onClick={() => handleOpenAddClassModal(selectedDay)}
            className="px-3.5 py-2 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            title="Enter your Lecture or Lab class session"
          >
            <Plus className="w-4 h-4" />
            <span>+ Enter Class / Lab</span>
          </button>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 1. WEEKLY CLASS & LAB SCHEDULE                                 */}
      {/* ============================================================== */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          
          {/* Day Selector Strip */}
          <div className={`rounded-3xl p-4 border shadow-2xs transition-colors ${
            isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
          }`}>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {DAYS_OF_WEEK.map(day => {
                const isSelected = selectedDay === day.index;
                const count = courses.flatMap(c => c.schedule.filter(s => s.dayOfWeek === day.index)).length;
                const dayLabs = courses.flatMap(c => c.schedule.filter(s => s.dayOfWeek === day.index && s.type === 'Lab')).length;
                const dayLectures = courses.flatMap(c => c.schedule.filter(s => s.dayOfWeek === day.index && s.type === 'Lecture')).length;

                return (
                  <button
                    key={day.index}
                    onClick={() => setSelectedDay(day.index)}
                    className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? isNight ? 'bg-slate-800 border-[#FF85A2] shadow-sm ring-2 ring-[#FF85A2]/30' : 'bg-[#FFF0F5] border-[#FF85A2] shadow-sm ring-2 ring-[#FF85A2]/20'
                        : isNight ? 'bg-slate-800/40 border-slate-700 hover:border-slate-600' : 'bg-white border-slate-100 hover:border-[#FFE4ED]'
                    }`}
                  >
                    <span className={`text-[10px] font-bold uppercase block ${isSelected ? 'text-[#FF85A2]' : 'text-slate-400'}`}>
                      {day.short}
                    </span>
                    <span className={`text-sm font-extrabold block mt-0.5 ${isSelected ? 'text-[#FF85A2]' : isNight ? 'text-slate-200' : 'text-slate-700'}`}>
                      {day.name}
                    </span>
                    <div className="flex items-center justify-center gap-1 mt-1 text-[10px] text-slate-400 font-medium">
                      {count === 0 ? (
                        <span>Free Day</span>
                      ) : (
                        <span>
                          {dayLectures > 0 && `${dayLectures} Lec`}
                          {dayLectures > 0 && dayLabs > 0 && ', '}
                          {dayLabs > 0 && `${dayLabs} Lab`}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Classes for the Selected Day */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Calendar className="w-4.5 h-4.5 text-[#FF85A2]" />
                  <span>{DAYS_OF_WEEK.find(d => d.index === selectedDay)?.name}'s Lectures & Lab Sessions</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {allDayClassesRaw.length} Total Sessions ({lecturesToday} Lectures, {labsToday} Labs)
                </p>
              </div>

              {/* Action Buttons: Filter & Add Class */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className={`p-1 rounded-xl border flex items-center text-xs font-bold ${
                  isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                }`}>
                  {[
                    { id: 'all', label: `All (${allDayClassesRaw.length})` },
                    { id: 'Lecture', label: `📖 Lectures (${lecturesToday})` },
                    { id: 'Lab', label: `🧪 Labs (${labsToday})` }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setClassFilter(f.id as any)}
                      className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                        classFilter === f.id
                          ? 'bg-[#FF85A2] text-white shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handleOpenAddClassModal(selectedDay, undefined, 'Lecture')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Lecture</span>
                </button>

                <button
                  onClick={() => handleOpenAddClassModal(selectedDay, undefined, 'Lab')}
                  className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs transition flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Lab Class</span>
                </button>
              </div>
            </div>

            {dayClasses.length === 0 ? (
              <div className={`rounded-3xl p-8 border text-center space-y-3 transition-colors ${
                isNight ? 'bg-slate-800/60 border-slate-700 text-slate-300' : 'bg-white border-[#FFE4ED] text-slate-700'
              }`}>
                <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] text-[#FF85A2] flex items-center justify-center mx-auto">
                  <Laptop className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
                  No {classFilter !== 'all' ? classFilter : 'University'} Classes on {DAYS_OF_WEEK.find(d => d.index === selectedDay)?.name}
                </h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Have a lecture or practical lab scheduled on this day? Enter your class timings and room location to track it alongside your prayers!
                </p>
                <div className="flex items-center justify-center gap-3 pt-1">
                  <button
                    onClick={() => handleOpenAddClassModal(selectedDay, undefined, 'Lecture')}
                    className="px-4 py-2 rounded-xl bg-[#FFF0F5] hover:bg-[#FFE4ED] text-[#FF85A2] font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Enter Lecture Class</span>
                  </button>

                  <button
                    onClick={() => handleOpenAddClassModal(selectedDay, undefined, 'Lab')}
                    className="px-4 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>Enter Lab Class</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dayClasses.map(({ course, slot, slotIndex }, i) => {
                  const isLab = slot.type === 'Lab';
                  return (
                    <div
                      key={i}
                      className={`rounded-3xl p-6 border transition shadow-xs flex flex-col justify-between ${
                        isNight ? 'bg-slate-800/90 border-slate-700 hover:border-slate-600' : 'bg-white border-[#FFE4ED] hover:border-[#FF85A2]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2] border border-[#FFE4ED] dark:border-slate-600">
                            {course.code}
                          </span>
                          
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                              isLab 
                                ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-200 dark:border-purple-800' 
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            }`}>
                              {isLab ? <FlaskConical className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
                              <span>{slot.type}</span>
                            </span>

                            {/* Edit Slot Button */}
                            <button
                              onClick={() => setEditingSlot({
                                courseId: course.id,
                                slotIndex,
                                courseCode: course.code,
                                courseName: course.name,
                                slot: { ...slot }
                              })}
                              className="p-1 rounded-lg text-slate-400 hover:text-[#FF85A2] hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
                              title="Edit Class Timing or Room"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete Slot Button */}
                            <button
                              onClick={() => {
                                if (confirm(`Remove this ${slot.type} for ${course.code}?`)) {
                                  handleDeleteClassSlot(course.id, slotIndex);
                                }
                              }}
                              className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition cursor-pointer"
                              title="Delete Class Session"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h4 className="font-bold text-base text-slate-800 dark:text-slate-100 font-display">
                          {course.name}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium flex items-center gap-1.5">
                          <User className="w-3 h-3 text-slate-400" />
                          <span>Instructor: {course.professor}</span>
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-bold">
                          <Clock className="w-4 h-4 text-[#FF85A2]" />
                          <span>{slot.startTime} – {slot.endTime}</span>
                        </div>

                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/60 px-2.5 py-1 rounded-xl border border-slate-200/60 dark:border-slate-600 font-medium">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{slot.location}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* 2. ASSIGNMENTS, LABS & LEETCODE TRACKER                         */}
      {/* ============================================================== */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
              Active Software Engineering Deliverables ({pendingTasks.length})
            </h3>
            <button
              onClick={() => setShowAddTaskModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#FFF0F5] hover:bg-[#FFE4ED] text-[#FF85A2] text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Deliverable</span>
            </button>
          </div>

          {pendingTasks.length === 0 ? (
            <div className={`rounded-3xl p-8 border text-center space-y-2 ${
              isNight ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-[#FFE4ED]'
            }`}>
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
              <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm">All Deliverables Completed!</h4>
              <p className="text-xs text-slate-500">Masha'Allah! You have zero pending assignments or lab reports.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingTasks.map(task => (
                <div
                  key={task.id}
                  className={`rounded-2xl p-4 border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isNight ? 'bg-slate-800/90 border-slate-700' : 'bg-white border-[#FFE4ED] shadow-xs'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className="mt-0.5 w-5 h-5 rounded-md border-2 border-slate-300 hover:border-[#FF85A2] transition flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Check className="w-3.5 h-3.5 text-transparent hover:text-[#FF85A2]" />
                    </button>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2]">
                          {task.courseCode}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          {task.type}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          task.priority === 'High' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {task.priority} Priority
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{task.title}</h4>
                      {task.notes && (
                        <p className="text-xs text-slate-500 mt-1 italic leading-relaxed">{task.notes}</p>
                      )}
                      
                      {/* Missed Deadline Punishment (ETB) */}
                      {(() => {
                        const todayStr = new Date().toISOString().split('T')[0];
                        const isOverdue = task.deadlineDate < todayStr && !task.isCompleted;
                        const penalty = task.punishmentAmount ?? 50;

                        if (isOverdue) {
                          return (
                            <div className="flex items-center gap-1.5 mt-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 font-mono border ${
                                task.punishmentSettled
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                                  : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-900 animate-pulse'
                              }`}>
                                <AlertTriangle className="w-3 h-3 text-rose-600" />
                                <span>Overdue Fine: {penalty} ETB {task.punishmentSettled ? '(Paid ✓)' : '(Unpaid Sadaqah)'}</span>
                              </span>
                            </div>
                          );
                        }
                        return (
                          <div className="flex items-center gap-1.5 mt-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center gap-1 font-mono">
                              <Coins className="w-2.5 h-2.5 text-amber-500" />
                              <span>{penalty} ETB penalty if missed</span>
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs shrink-0 self-end sm:self-center">
                    <span className="text-slate-500 font-medium">Due: {task.deadlineDate}</span>
                    <button
                      onClick={() => onRemoveTask(task.id)}
                      className="text-slate-400 hover:text-rose-500 transition cursor-pointer p-1"
                      title="Delete assignment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. COURSE DIRECTORY & LECTURES / LABS SCHEDULE                 */}
      {/* ============================================================== */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                Enrolled Engineering Courses ({courses.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage course information, lecture slots, and lab session hours.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleOpenAddClassModal()}
                className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Class / Lab Slot</span>
              </button>

              <button
                onClick={() => setShowAddCourseModal(true)}
                className="px-3.5 py-1.5 rounded-xl bg-[#FFF0F5] hover:bg-[#FFE4ED] text-[#FF85A2] text-xs font-bold transition cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Enroll New Course</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {courses.map(course => (
              <div
                key={course.id}
                className={`rounded-3xl p-6 border transition shadow-xs flex flex-col justify-between ${
                  isNight ? 'bg-slate-800/90 border-slate-700 hover:border-slate-600' : 'bg-white border-[#FFE4ED] hover:border-[#FF85A2]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-xl bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2] border border-[#FFE4ED] dark:border-slate-600">
                      {course.code}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">
                        {course.credits} Credits
                      </span>
                      <button
                        onClick={() => {
                          if (confirm(`Drop ${course.code} (${course.name})?`)) {
                            onRemoveCourse(course.id);
                          }
                        }}
                        className="p-1 text-slate-300 hover:text-rose-500 transition cursor-pointer"
                        title="Drop Course"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h4 className="font-bold text-lg text-slate-800 dark:text-slate-100 font-display">{course.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Faculty: {course.professor}</p>

                  {/* Class and Lab Schedule Box */}
                  <div className="mt-4 bg-[#FFF9FB] dark:bg-slate-900/60 p-4 rounded-2xl border border-[#FFE4ED] dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Weekly Lectures & Lab Classes:
                      </span>
                      <button
                        onClick={() => handleOpenAddClassModal(undefined, course.id, 'Lab')}
                        className="text-[11px] font-bold text-[#FF85A2] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Slot</span>
                      </button>
                    </div>

                    {course.schedule.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No class or lab slots added yet.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {course.schedule.map((slot, sIdx) => {
                          const dayName = DAYS_OF_WEEK.find(d => d.index === slot.dayOfWeek)?.name || 'Day';
                          const isLab = slot.type === 'Lab';
                          return (
                            <div 
                              key={sIdx} 
                              className={`p-2 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                                isNight ? 'bg-slate-800/80 border-slate-700' : 'bg-white border-slate-200/70'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                                  isLab 
                                    ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300' 
                                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                }`}>
                                  {slot.type}
                                </span>
                                <span className="font-bold text-slate-700 dark:text-slate-200">
                                  {dayName} {slot.startTime}–{slot.endTime}
                                </span>
                                <span className="text-slate-400 truncate">
                                  • {slot.location}
                                </span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  onClick={() => setEditingSlot({
                                    courseId: course.id,
                                    slotIndex: sIdx,
                                    courseCode: course.code,
                                    courseName: course.name,
                                    slot: { ...slot }
                                  })}
                                  className="p-1 text-slate-400 hover:text-[#FF85A2] transition cursor-pointer"
                                  title="Edit slot"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => handleDeleteClassSlot(course.id, sIdx)}
                                  className="p-1 text-slate-400 hover:text-rose-500 transition cursor-pointer"
                                  title="Delete slot"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Topics Checklist */}
                  <div className="mt-3 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Syllabus Topics:
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {course.syllabusTopics.join(' • ')}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs text-slate-400">
                  <span>{course.schedule.length} Class Sessions / Week</span>
                  <button
                    onClick={() => handleOpenAddClassModal(undefined, course.id, 'Lecture')}
                    className="font-bold text-[#FF85A2] hover:underline cursor-pointer"
                  >
                    + Add Lecture Slot
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 4. CODE POMODORO & DEEP STUDY WORKSPACE                        */}
      {/* ============================================================== */}
      {activeTab === 'pomodoro' && (
        <div className={`rounded-3xl p-6 md:p-10 border shadow-sm max-w-2xl mx-auto text-center space-y-6 ${
          isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-gradient-to-br from-white via-[#FFF0F5] to-white border-[#FFE4ED]'
        }`}>
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 text-[#FF85A2] text-xs font-bold uppercase mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Deep Code Sprint</span>
            </div>
            <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-display">
              Software Engineering Focus Session
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Begin in the name of Allah, eliminate browser distractions, and immerse your mind in code.
            </p>
          </div>

          {/* Du'a Button */}
          <div className="bg-[#FFF9FB] dark:bg-slate-800/80 p-4 rounded-2xl border border-[#FFE4ED] dark:border-slate-700 inline-block">
            <span className="font-serif text-lg font-bold text-[#FF85A2] block">
              رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي
            </span>
            <span className="text-[11px] text-slate-600 dark:text-slate-300 italic block mt-1">
              "My Lord, expand for me my chest, and ease for me my task." (Ta-Ha 20:25-26)
            </span>
            <button
              onClick={() => setDuaRecited(!duaRecited)}
              className={`mt-2.5 px-3.5 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                duaRecited 
                  ? 'bg-emerald-500 text-white shadow-2xs' 
                  : 'bg-white dark:bg-slate-700 border border-[#FFE4ED] dark:border-slate-600 text-[#FF85A2] hover:bg-[#FFF0F5]'
              }`}
            >
              {duaRecited ? 'Du\'a Recited with Heart ✓' : 'Recite Du\'a Before Coding 🤲'}
            </button>
          </div>

          {/* Big Timer Display */}
          <div className="my-6">
            <span className="text-6xl md:text-7xl font-black text-slate-800 dark:text-slate-100 font-mono tracking-tight">
              {formatTimer(pomodoroSeconds)}
            </span>
            <span className="block text-xs text-slate-400 font-semibold mt-2 uppercase tracking-wider">
              {isPomodoroActive ? 'Focus Sprint in Progress 🚀' : 'Ready to Code'}
            </span>
          </div>

          {/* Course & Topic Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-md mx-auto">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Target Course</label>
              <select
                value={activeCoursePomodoro}
                onChange={(e) => setActiveCoursePomodoro(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 outline-hidden focus:border-[#FF85A2]"
              >
                {courses.map(c => (
                  <option key={c.id} value={c.code}>{c.code}: {c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Topic / Algorithm</label>
              <input
                type="text"
                value={activeTopicPomodoro}
                onChange={(e) => setActiveTopicPomodoro(e.target.value)}
                placeholder="e.g. Graph BFS Implementation"
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 outline-hidden focus:border-[#FF85A2]"
              />
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setIsPomodoroActive(!isPomodoroActive)}
              className="px-6 py-3 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white font-bold text-sm shadow-md transition active:scale-95 flex items-center gap-2 cursor-pointer"
            >
              {isPomodoroActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
              <span>{isPomodoroActive ? 'Pause Code Sprint' : 'Start 25-Min Sprint'}</span>
            </button>

            <button
              onClick={() => {
                setIsPomodoroActive(false);
                setPomodoroSeconds(25 * 60);
              }}
              className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="Reset Timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL 1: ENTER LECTURE OR LAB CLASS DIRECTLY                   */}
      {/* ============================================================== */}
      <AnimatePresence>
        {showAddClassModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-lg w-full border shadow-xl space-y-4 ${
                isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2] flex items-center justify-center font-bold">
                    {slotType === 'Lab' ? <FlaskConical className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                      Enter {slotType} Session
                    </h3>
                    <p className="text-[11px] text-slate-400">Add to your weekly university study schedule</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowAddClassModal(false)} 
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveClassSlotSubmit} className="space-y-4">
                {/* Course Selection */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Select Course</label>
                  <select
                    value={targetCourseId}
                    onChange={(e) => setTargetCourseId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.code} — {c.name}</option>
                    ))}
                    <option value="__new__">+ Create New Course for This Class...</option>
                  </select>
                </div>

                {/* If user picked "+ Create New Course" */}
                {targetCourseId === '__new__' && (
                  <div className="p-3.5 rounded-2xl bg-[#FFF9FB] dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 space-y-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF85A2] block">
                      New Course Details:
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Code (e.g. CS-305)"
                        value={newQuickCourseCode}
                        onChange={(e) => setNewQuickCourseCode(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800"
                      />
                      <input
                        type="text"
                        placeholder="Instructor"
                        value={newQuickCourseProf}
                        onChange={(e) => setNewQuickCourseProf(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Course Name (e.g. Operating Systems)"
                      value={newQuickCourseName}
                      onChange={(e) => setNewQuickCourseName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800"
                    />
                  </div>
                )}

                {/* Class Type Selector: Lecture vs Lab */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Class Type</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'Lecture', label: '📖 Lecture' },
                      { id: 'Lab', label: '🧪 Lab' },
                      { id: 'Tutorial', label: '💡 Tutorial' },
                      { id: 'Code Review', label: '💻 Review' }
                    ].map(type => (
                      <button
                        type="button"
                        key={type.id}
                        onClick={() => {
                          setSlotType(type.id as any);
                          if (type.id === 'Lab') setSlotLocation('Software Lab 2');
                        }}
                        className={`py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                          slotType === type.id
                            ? type.id === 'Lab'
                              ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                              : 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Day of Week */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Day of the Week</label>
                  <div className="grid grid-cols-7 gap-1">
                    {DAYS_OF_WEEK.map(day => (
                      <button
                        type="button"
                        key={day.index}
                        onClick={() => setSlotDay(day.index)}
                        className={`py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                          slotDay === day.index
                            ? 'bg-[#FF85A2] text-white border-[#FF85A2] shadow-2xs'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {day.short}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timings */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Class Time</label>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <div>
                      <span className="text-[10px] text-slate-400 block mb-0.5">Start Time</span>
                      <input
                        type="text"
                        required
                        value={slotStartTime}
                        onChange={(e) => setSlotStartTime(e.target.value)}
                        placeholder="e.g. 10:00 AM"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block mb-0.5">End Time</span>
                      <input
                        type="text"
                        required
                        value={slotEndTime}
                        onChange={(e) => setSlotEndTime(e.target.value)}
                        placeholder="e.g. 11:30 AM"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden"
                      />
                    </div>
                  </div>

                  {/* Quick Presets */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    <span className="text-[10px] text-slate-400 shrink-0">Presets:</span>
                    {TIME_PRESETS.slice(0, 5).map((p, idx) => (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => {
                          setSlotStartTime(p.start);
                          setSlotEndTime(p.end);
                        }}
                        className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:bg-[#FFF0F5] hover:text-[#FF85A2] transition shrink-0 cursor-pointer"
                      >
                        {p.start}–{p.end}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location / Room */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Room / Location</label>
                  <input
                    type="text"
                    required
                    value={slotLocation}
                    onChange={(e) => setSlotLocation(e.target.value)}
                    placeholder="e.g. Hall 101, Computer Lab 3, Engineering Complex 204"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                  <button 
                    type="button" 
                    onClick={() => setShowAddClassModal(false)} 
                    className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 rounded-xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    Save {slotType} Class
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 2: EDIT CLASS / LAB SESSION                              */}
      {/* ============================================================== */}
      <AnimatePresence>
        {editingSlot && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-lg w-full border shadow-xl space-y-4 ${
                isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <div>
                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-base">
                    Edit {editingSlot.slot.type} — {editingSlot.courseCode}
                  </h3>
                  <p className="text-[11px] text-slate-400">{editingSlot.courseName}</p>
                </div>
                <button 
                  onClick={() => setEditingSlot(null)} 
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEditedSlot} className="space-y-4">
                {/* Type Selection */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Class Type</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: 'Lecture', label: '📖 Lecture' },
                      { id: 'Lab', label: '🧪 Lab' },
                      { id: 'Tutorial', label: '💡 Tutorial' },
                      { id: 'Code Review', label: '💻 Review' }
                    ].map(type => (
                      <button
                        type="button"
                        key={type.id}
                        onClick={() => setEditingSlot({
                          ...editingSlot,
                          slot: { ...editingSlot.slot, type: type.id as any }
                        })}
                        className={`py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                          editingSlot.slot.type === type.id
                            ? type.id === 'Lab'
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Day Selection */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Day of the Week</label>
                  <div className="grid grid-cols-7 gap-1">
                    {DAYS_OF_WEEK.map(day => (
                      <button
                        type="button"
                        key={day.index}
                        onClick={() => setEditingSlot({
                          ...editingSlot,
                          slot: { ...editingSlot.slot, dayOfWeek: day.index }
                        })}
                        className={`py-2 rounded-xl text-xs font-bold transition border cursor-pointer ${
                          editingSlot.slot.dayOfWeek === day.index
                            ? 'bg-[#FF85A2] text-white border-[#FF85A2]'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {day.short}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Timings */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Start Time</label>
                    <input
                      type="text"
                      required
                      value={editingSlot.slot.startTime}
                      onChange={(e) => setEditingSlot({
                        ...editingSlot,
                        slot: { ...editingSlot.slot, startTime: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">End Time</label>
                    <input
                      type="text"
                      required
                      value={editingSlot.slot.endTime}
                      onChange={(e) => setEditingSlot({
                        ...editingSlot,
                        slot: { ...editingSlot.slot, endTime: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden"
                    />
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Room / Location</label>
                  <input
                    type="text"
                    required
                    value={editingSlot.slot.location}
                    onChange={(e) => setEditingSlot({
                      ...editingSlot,
                      slot: { ...editingSlot.slot, location: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                  <button 
                    type="button" 
                    onClick={() => setEditingSlot(null)} 
                    className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 rounded-xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    Update Class Session
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 3: ADD NEW ASSIGNMENT / PROJECT                          */}
      {/* ============================================================== */}
      <AnimatePresence>
        {showAddTaskModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-lg w-full border shadow-xl space-y-4 ${
                isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">Add Engineering Deliverable</h3>
                <button onClick={() => setShowAddTaskModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">✕</button>
              </div>

              <form onSubmit={handleCreateTaskSubmit} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="e.g. Implement Red-Black Tree in C++"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Course</label>
                    <select
                      value={taskCourse}
                      onChange={(e) => setTaskCourse(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                    >
                      {courses.map(c => (
                        <option key={c.id} value={c.code}>{c.code} - {c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Deliverable Type</label>
                    <select
                      value={taskType}
                      onChange={(e) => setTaskType(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                    >
                      <option value="Coding Assignment">Coding Assignment</option>
                      <option value="Sprint / Project">Sprint / Project</option>
                      <option value="Lab Exercise">Lab Exercise</option>
                      <option value="LeetCode Practice">LeetCode Practice</option>
                      <option value="Exam Preparation">Exam Preparation</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Deadline Date</label>
                    <input
                      type="date"
                      required
                      value={taskDeadline}
                      onChange={(e) => setTaskDeadline(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Priority</label>
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                    >
                      <option value="High">High Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="Low">Low Priority</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Estimated Hours</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={taskHours}
                    onChange={(e) => setTaskHours(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Notes / Instructions (Optional)</label>
                  <textarea
                    rows={2}
                    value={taskNotes}
                    onChange={(e) => setTaskNotes(e.target.value)}
                    placeholder="e.g. Include Big-O complexity analysis and test edge cases."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                {/* Missed Deadline Discipline Penalty (Ethiopian Birr - ETB) */}
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-extrabold text-amber-900 dark:text-amber-200 uppercase flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>Missed Deadline Penalty (Ethiopian Birr - ETB 🇪🇹)</span>
                    </label>
                    <span className="text-xs font-black text-rose-600 dark:text-rose-400 font-mono">
                      {taskPunishment} ETB
                    </span>
                  </div>
                  
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Cost committed to voluntary Sadaqah charity if this software engineering deliverable is not completed by the deadline:
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {[25, 50, 100, 150, 200, 500].map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTaskPunishment(amt)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold transition cursor-pointer font-mono ${
                          taskPunishment === amt
                            ? 'bg-rose-500 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-rose-300'
                        }`}
                      >
                        {amt} ETB
                      </button>
                    ))}
                    <div className="flex items-center gap-1.5 ml-auto">
                      <span className="text-[11px] font-bold text-slate-400">Custom:</span>
                      <input
                        type="number"
                        min="1"
                        step="5"
                        value={taskPunishment}
                        onChange={e => setTaskPunishment(Math.max(0, Number(e.target.value)))}
                        className="w-20 px-2 py-1 rounded-lg text-xs font-mono font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-right"
                      />
                      <span className="text-xs font-bold text-slate-400">ETB</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button type="button" onClick={() => setShowAddTaskModal(false)} className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594]">Add to Tracker</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 4: ENROLL NEW COURSE (WITH CUSTOM LECTURES & LABS)        */}
      {/* ============================================================== */}
      <AnimatePresence>
        {showAddCourseModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-xl w-full border shadow-xl space-y-4 max-h-[90vh] overflow-y-auto ${
                isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                <div>
                  <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-lg">Enroll New Course</h3>
                  <p className="text-xs text-slate-400">Specify your course details, lecture hours, and lab classes</p>
                </div>
                <button onClick={() => setShowAddCourseModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">✕</button>
              </div>

              <form onSubmit={handleCreateCourseSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Course Code</label>
                    <input
                      type="text"
                      required
                      value={courseCode}
                      onChange={(e) => setCourseCode(e.target.value)}
                      placeholder="e.g. SWE-410"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Credits</label>
                    <input
                      type="number"
                      min="1"
                      max="6"
                      value={courseCredits}
                      onChange={(e) => setCourseCredits(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Course Name</label>
                  <input
                    type="text"
                    required
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    placeholder="e.g. Cloud Computing & Distributed Systems"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Professor / Lecturer</label>
                  <input
                    type="text"
                    value={courseProf}
                    onChange={(e) => setCourseProf(e.target.value)}
                    placeholder="e.g. Dr. Rayan"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                {/* Custom Lectures and Lab Sessions Builder */}
                <div className="p-4 rounded-2xl bg-[#FFF9FB] dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#FF85A2] uppercase tracking-wider block">
                        Lectures & Lab Classes Schedule:
                      </span>
                      <span className="text-[11px] text-slate-400">Configure your weekly classes for this course</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddSlotToNewCourse}
                      className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-700 border border-[#FFE4ED] dark:border-slate-600 text-[#FF85A2] text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Slot</span>
                    </button>
                  </div>

                  {courseSlots.map((slot, idx) => (
                    <div 
                      key={idx} 
                      className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Session #{idx + 1}</span>
                          <select
                            value={slot.type}
                            onChange={(e) => handleUpdateNewCourseSlot(idx, { type: e.target.value as any })}
                            className="px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-[#FF85A2] bg-white dark:bg-slate-800"
                          >
                            <option value="Lecture">📖 Lecture</option>
                            <option value="Lab">🧪 Lab</option>
                            <option value="Tutorial">💡 Tutorial</option>
                            <option value="Code Review">💻 Code Review</option>
                          </select>
                        </div>
                        {courseSlots.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSlotFromNewCourse(idx)}
                            className="text-slate-300 hover:text-rose-500 cursor-pointer"
                            title="Remove session"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <select
                          value={slot.dayOfWeek}
                          onChange={(e) => handleUpdateNewCourseSlot(idx, { dayOfWeek: Number(e.target.value) })}
                          className="px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        >
                          {DAYS_OF_WEEK.map(d => (
                            <option key={d.index} value={d.index}>{d.name}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={slot.startTime}
                          onChange={(e) => handleUpdateNewCourseSlot(idx, { startTime: e.target.value })}
                          placeholder="Start e.g. 10:00 AM"
                          className="px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        />
                        <input
                          type="text"
                          value={slot.endTime}
                          onChange={(e) => handleUpdateNewCourseSlot(idx, { endTime: e.target.value })}
                          placeholder="End e.g. 11:30 AM"
                          className="px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        />
                      </div>

                      <input
                        type="text"
                        value={slot.location}
                        onChange={(e) => handleUpdateNewCourseSlot(idx, { location: e.target.value })}
                        placeholder="Room / Hall e.g. Hall 101 or Lab 3"
                        className="w-full px-2 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Key Syllabus Topics (Comma-separated)</label>
                  <input
                    type="text"
                    value={courseSyllabusInput}
                    onChange={(e) => setCourseSyllabusInput(e.target.value)}
                    placeholder="e.g. Distributed Consensus, Raft, Microservices"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-700">
                  <button type="button" onClick={() => setShowAddCourseModal(false)} className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594]">Enroll Course with Schedule</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
