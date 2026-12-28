import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sun, Moon, Sparkles, Plus, Trash2, CheckCircle2, 
  HelpCircle, Archive, ClipboardList, Info, Heart, Save, 
  AlertCircle, ChevronUp, ChevronDown, Clock, Compass, 
  RotateCcw, Play, Pause, Check, BookOpen, Volume2,
  Coins, AlertTriangle, Edit3, Filter, Copy, ArrowRight,
  Eye, Layers, Zap, X, Calendar
} from 'lucide-react';

import { TimeBlock, TimeBlockItem, TimeBlockId, ThemeMode, TimeBlockTemplate, BlockTemplateItem, HistoricalOverduePenalty } from '../types';
import { DEFAULT_TIME_BLOCK_TEMPLATES } from '../data/defaultTemplates';
import { getHijriDateInfo, getDetailedIslamicPlanningCycle } from '../utils/hijriCalendar';
import { 
  isBlockTimeOver, formatETB, PUNISHMENT_PRESET_OPTIONS, 
  DEFAULT_PUNISHMENT_ETB, PunishmentSummary 
} from '../utils/punishmentService';

interface TimeBlockPlannerProps {
  timeBlocks: TimeBlock[];
  selectedBlockId: TimeBlockId;
  onSelectBlock: (blockId: TimeBlockId) => void;
  onToggleItem: (blockId: TimeBlockId, itemId: string) => void;
  onAddItem: (blockId: TimeBlockId, item: Omit<TimeBlockItem, 'id' | 'isCompletedToday'>) => void;
  onRemoveItem: (blockId: TimeBlockId, itemId: string) => void;
  onResetBlock: (blockId: TimeBlockId) => void;
  onMoveItem: (blockId: TimeBlockId, itemId: string, direction: 'up' | 'down') => void;
  onLoadTemplate: (blockId: TimeBlockId, templateId: string, mode?: 'append' | 'replace') => void;
  onUpdateTasbeeh: (blockId: TimeBlockId, itemId: string, count: number) => void;
  onUpdateItemPunishment?: (blockId: TimeBlockId, itemId: string, amountETB: number) => void;
  onOpenPunishmentModal?: (blockId?: TimeBlockId) => void;
  templates?: TimeBlockTemplate[];
  onSaveTemplate?: (template: Omit<TimeBlockTemplate, 'id'> | TimeBlockTemplate) => void;
  onDeleteTemplate?: (templateId: string) => void;
  punishmentSummary?: PunishmentSummary;
  simulatedBlocks?: Partial<Record<TimeBlockId, boolean>>;
  onToggleSimulateBlock?: (blockId: TimeBlockId) => void;
  historicalPenalties?: HistoricalOverduePenalty[];
  timeBlockActiveDate?: string;
  onManualDayRollover?: () => void;
  theme?: ThemeMode;
}

export default function TimeBlockPlanner({
  timeBlocks,
  selectedBlockId,
  onSelectBlock,
  onToggleItem,
  onAddItem,
  onRemoveItem,
  onResetBlock,
  onMoveItem,
  onLoadTemplate,
  onUpdateTasbeeh,
  onUpdateItemPunishment,
  onOpenPunishmentModal,
  templates = DEFAULT_TIME_BLOCK_TEMPLATES,
  onSaveTemplate,
  onDeleteTemplate,
  punishmentSummary,
  simulatedBlocks = {},
  onToggleSimulateBlock,
  historicalPenalties = [],
  timeBlockActiveDate,
  onManualDayRollover,
  theme = 'day'
}: TimeBlockPlannerProps) {
  const isNight = theme === 'night';

  // Islamic 24-Hour Day Cycle & Hijri date
  const now = new Date();
  const hijri = getHijriDateInfo(now);
  const cycleInfo = getDetailedIslamicPlanningCycle(now);
  const formattedTodayDate = cycleInfo.formattedFullDate;

  // Modal states for Planning / Adding Item
  const [showAddForm, setShowAddForm] = useState(false);
  const [showRolloverConfirmModal, setShowRolloverConfirmModal] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<'Salah' | 'Adhkar' | 'Quran' | 'Knowledge' | 'Vitality' | 'Habit'>('Adhkar');
  const [newItemTarget, setNewItemTarget] = useState<number>(33);
  const [newItemNote, setNewItemNote] = useState('');
  const [newItemPunishment, setNewItemPunishment] = useState<number>(DEFAULT_PUNISHMENT_ETB);

  // Inline punishment editing state
  const [editingItemPunishmentId, setEditingItemPunishmentId] = useState<string | null>(null);
  const [tempPunishmentVal, setTempPunishmentVal] = useState<number>(DEFAULT_PUNISHMENT_ETB);

  // Built-in Session Focus Timer state
  const [timerSeconds, setTimerSeconds] = useState(15 * 60); // 15 mins default
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Active Tasbeeh modal/dock within Active Session Hub
  const [activeTasbeehItem, setActiveTasbeehItem] = useState<TimeBlockItem | null>(null);

  // Template Management States
  const [templateFilter, setTemplateFilter] = useState<'current' | 'all' | TimeBlockId>('current');
  const [showCreateTemplateModal, setShowCreateTemplateModal] = useState(false);
  const [showSaveCurrentModal, setShowSaveCurrentModal] = useState(false);
  const [templateToLoadPrompt, setTemplateToLoadPrompt] = useState<TimeBlockTemplate | null>(null);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);

  // Template Creator Form State
  const [tplFormName, setTplFormName] = useState('');
  const [tplFormBlockId, setTplFormBlockId] = useState<TimeBlockId>('before_bed');
  const [tplFormDescription, setTplFormDescription] = useState('');
  const [tplFormItems, setTplFormItems] = useState<BlockTemplateItem[]>([
    { title: '', category: 'Salah', punishmentAmount: 50, punishmentCurrency: 'ETB' }
  ]);

  // Save Current Block as Template Form State
  const [saveCurrentTplName, setSaveCurrentTplName] = useState('');
  const [saveCurrentTplDesc, setSaveCurrentTplDesc] = useState('');

  // Find currently active block
  const activeBlock = timeBlocks.find(b => b.id === selectedBlockId) || timeBlocks[0];

  // Check if active block time window is currently over
  const activeBlockStatus = isBlockTimeOver(activeBlock.id, new Date(), simulatedBlocks[activeBlock.id]);
  const isBlockOver = activeBlockStatus.isOver;

  // Uncompleted and overdue items in active block
  const uncompletedItemsInBlock = activeBlock.items.filter(i => !i.isCompletedToday);
  const blockUnpaidFine = isBlockOver
    ? uncompletedItemsInBlock.filter(i => !i.punishmentSettled).reduce((sum, i) => sum + (i.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB), 0)
    : 0;

  // Cross-block uncompleted metrics for today's active cycle
  const totalUncompletedAllBlocks = timeBlocks.reduce(
    (sum, b) => sum + b.items.filter(i => !i.isCompletedToday).length,
    0
  );
  const totalPotentialFinesAllBlocks = timeBlocks.reduce(
    (sum, b) => sum + b.items.filter(i => !i.isCompletedToday).reduce((s, i) => s + (i.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB), 0),
    0
  );

  // Past unsettled penalties from previous days (Preserved until paid)
  const pastUnpaidPenalties = historicalPenalties.filter(p => !p.punishmentSettled);
  const pastUnpaidForActiveBlock = pastUnpaidPenalties.filter(p => p.blockId === activeBlock.id);
  const totalPastUnpaidETB = pastUnpaidPenalties.reduce((sum, p) => sum + p.punishmentAmount, 0);
  const blockPastUnpaidETB = pastUnpaidForActiveBlock.reduce((sum, p) => sum + p.punishmentAmount, 0);

  // Filter templates list
  const filteredTemplates = templates.filter(t => {
    if (templateFilter === 'all') return true;
    if (templateFilter === 'current') return t.blockId === activeBlock.id;
    return t.blockId === templateFilter;
  });

  // Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const handleCreateItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;

    onAddItem(activeBlock.id, {
      title: newItemTitle.trim(),
      category: newItemCategory,
      tasbeehTarget: newItemCategory === 'Adhkar' ? Number(newItemTarget) : undefined,
      tasbeehCount: 0,
      note: newItemNote.trim() || undefined,
      punishmentAmount: Number(newItemPunishment) || DEFAULT_PUNISHMENT_ETB,
      punishmentCurrency: 'ETB',
      punishmentSettled: false
    });

    setNewItemTitle('');
    setNewItemNote('');
    setNewItemPunishment(DEFAULT_PUNISHMENT_ETB);
    setShowAddForm(false);
  };

  const handleSaveInlinePunishment = (itemId: string) => {
    if (onUpdateItemPunishment) {
      onUpdateItemPunishment(activeBlock.id, itemId, tempPunishmentVal);
    }
    setEditingItemPunishmentId(null);
  };

  const handleTasbeehTap = (item: TimeBlockItem) => {
    const current = item.tasbeehCount || 0;
    const target = item.tasbeehTarget || 33;
    const nextCount = current + 1;
    
    onUpdateTasbeeh(activeBlock.id, item.id, nextCount);

    if (nextCount >= target && !item.isCompletedToday) {
      onToggleItem(activeBlock.id, item.id);
    }
  };

  // Open Template Creator
  const handleOpenCreateTemplate = (targetBlockId: TimeBlockId = activeBlock.id) => {
    setEditingTemplateId(null);
    setTplFormName('');
    setTplFormBlockId(targetBlockId);
    setTplFormDescription('');
    setTplFormItems([
      { title: '', category: 'Salah', punishmentAmount: 50, punishmentCurrency: 'ETB' },
      { title: '', category: 'Quran', punishmentAmount: 50, punishmentCurrency: 'ETB' }
    ]);
    setShowCreateTemplateModal(true);
  };

  // Edit Existing Template
  const handleOpenEditTemplate = (tpl: TimeBlockTemplate) => {
    setEditingTemplateId(tpl.id);
    setTplFormName(tpl.name);
    setTplFormBlockId(tpl.blockId);
    setTplFormDescription(tpl.description);
    setTplFormItems(tpl.items.map(i => ({ ...i })));
    setShowCreateTemplateModal(true);
  };

  // Open Save Current Block as Template
  const handleOpenSaveCurrentBlock = () => {
    setSaveCurrentTplName(`${activeBlock.name} Custom Routine`);
    setSaveCurrentTplDesc(`Custom prepared flow with ${activeBlock.items.length} tasks and discipline penalty commitments.`);
    setShowSaveCurrentModal(true);
  };

  const handleSaveCurrentBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveCurrentTplName.trim() || activeBlock.items.length === 0) return;

    if (onSaveTemplate) {
      onSaveTemplate({
        name: saveCurrentTplName.trim(),
        description: saveCurrentTplDesc.trim() || 'Custom saved time block routine',
        blockId: activeBlock.id,
        items: activeBlock.items.map(it => ({
          title: it.title,
          category: it.category,
          note: it.note,
          tasbeehTarget: it.tasbeehTarget,
          punishmentAmount: it.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB,
          punishmentCurrency: 'ETB'
        }))
      });
    }

    setShowSaveCurrentModal(false);
  };

  // Submit Template Creator / Editor
  const handleTemplateFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplFormName.trim()) return;

    const validItems = tplFormItems.filter(i => i.title.trim().length > 0);
    if (validItems.length === 0) return;

    if (onSaveTemplate) {
      onSaveTemplate({
        ...(editingTemplateId ? { id: editingTemplateId } : {}),
        name: tplFormName.trim(),
        description: tplFormDescription.trim() || 'Custom user prepared flow',
        blockId: tplFormBlockId,
        items: validItems
      });
    }

    setShowCreateTemplateModal(false);
    setEditingTemplateId(null);
  };

  const handleAddTemplateRow = () => {
    setTplFormItems([
      ...tplFormItems,
      { title: '', category: 'Knowledge', punishmentAmount: 50, punishmentCurrency: 'ETB' }
    ]);
  };

  const handleRemoveTemplateRow = (index: number) => {
    if (tplFormItems.length <= 1) return;
    setTplFormItems(tplFormItems.filter((_, idx) => idx !== index));
  };

  const handleUpdateTemplateRow = (index: number, updated: Partial<BlockTemplateItem>) => {
    setTplFormItems(tplFormItems.map((item, idx) => idx === index ? { ...item, ...updated } : item));
  };

  // Execute Load Flow
  const handleExecuteLoadFlow = (mode: 'append' | 'replace') => {
    if (!templateToLoadPrompt) return;
    onLoadTemplate(templateToLoadPrompt.blockId, templateToLoadPrompt.id, mode);
    setTemplateToLoadPrompt(null);
  };

  const completedCount = activeBlock.items.filter(i => i.isCompletedToday).length;
  const progressPercent = activeBlock.items.length > 0 
    ? Math.round((completedCount / activeBlock.items.length) * 100) 
    : 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* ============================================================== */}
      {/* MAGHRIB-TO-MAGHRIB 24H CYCLE BANNER (4 SACRED BLOCKS)          */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs transition-colors ${
        isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FF85A2] text-white tracking-wider flex items-center gap-1 shadow-2xs">
                <span>DeutschKurs Coach 🇩🇪</span>
              </span>
              <h2 className="text-xl md:text-2xl font-extrabold font-display">
                Four Dedicated Language Study Sprints 🇩🇪
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Strict 4-Sprint German curriculum. If a sprint window closes without active practice or uploaded textbook notes, a <strong>50 ETB German Study Accountability Fine</strong> is applied to your ledger. Settle via Telebirr or CBE Birr.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Global Punishment Accountability Trigger */}
            {punishmentSummary && (
              <button
                onClick={() => onOpenPunishmentModal?.()}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl border text-xs font-black transition cursor-pointer shadow-xs ${
                  punishmentSummary.outstandingETB > 0
                    ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-300 hover:bg-rose-100 ring-2 ring-rose-400/20'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                }`}
                title="Open Ethiopian Birr Discipline Ledger & Sadaqah Payment Guide"
              >
                <Coins className="w-4 h-4 text-amber-500" />
                <span>
                  {punishmentSummary.outstandingETB > 0
                    ? `Penalty Debt: ${formatETB(punishmentSummary.outstandingETB)}`
                    : 'Zero Penalties (All Clean) ✓'}
                </span>
              </button>
            )}

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#FFF0F5] dark:bg-slate-800 border border-[#FFD1DC] dark:border-slate-700 text-xs font-bold text-[#FF85A2]">
              <Moon className="w-3.5 h-3.5" />
              <span>Day Start: Maghrib (06:30 PM)</span>
            </div>
          </div>
        </div>

        {/* The 4 Time Blocks Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {timeBlocks.map((block) => {
            const isSelected = block.id === selectedBlockId;
            const itemsDone = block.items.filter(i => i.isCompletedToday).length;
            const total = block.items.length;
            const isAllDone = total > 0 && itemsDone === total;

            const blockStatus = isBlockTimeOver(block.id, new Date(), simulatedBlocks[block.id]);
            const blockUncompleted = block.items.filter(i => !i.isCompletedToday);
            const blockFine = blockStatus.isOver
              ? blockUncompleted.filter(i => !i.punishmentSettled).reduce((s, i) => s + (i.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB), 0)
              : 0;

            return (
              <button
                key={block.id}
                onClick={() => onSelectBlock(block.id)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] shadow-sm ring-2 ring-[#FF85A2]/30'
                    : isNight ? 'bg-slate-800/60 border-slate-700 hover:border-slate-600' : 'bg-[#FFF9FB] border-slate-200 hover:border-[#FFD1DC]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                      {block.id.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {blockFine > 0 && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-300 border border-rose-300 dark:border-rose-900 font-mono animate-pulse">
                          ⚠️ {formatETB(blockFine)}
                        </span>
                      )}
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isAllDone 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : 'bg-[#FFF0F5] dark:bg-slate-700 text-[#FF85A2]'
                      }`}>
                        {itemsDone}/{total} Done
                      </span>
                    </div>
                  </div>

                  <span className={`text-sm font-extrabold block truncate ${
                    isSelected ? 'text-[#FF85A2]' : isNight ? 'text-slate-100' : 'text-slate-800'
                  }`}>
                    {block.name}
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5 font-medium">
                    {block.timeRange}
                  </span>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-400">
                  <span>
                    {blockFine > 0 ? (
                      <span className="text-rose-500 font-bold flex items-center gap-1">
                        <span>⚠️</span> Time Over • Fine Due
                      </span>
                    ) : isAllDone ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">Complete ✓</span>
                    ) : blockStatus.isActive ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Active Window Now
                      </span>
                    ) : blockStatus.isUpcoming ? (
                      <span className="text-sky-600 dark:text-sky-400 font-medium flex items-center gap-1">
                        <span>⏳</span> Upcoming ({blockStatus.startsAt})
                      </span>
                    ) : (
                      'Window Closed'
                    )}
                  </span>
                  {isSelected && <span className="text-[#FF85A2] font-bold">• Active Hub</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================== */}
      {/* ACTIVE SESSION HUB FOR SELECTED BLOCK                          */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 md:p-10 border shadow-xs space-y-6 ${
        isNight ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-[#FFE4ED]'
      }`}>
        
        {/* ACTIVE ISLAMIC DAY PLANNING & MAGHRIB RESET ARCHITECTURE */}
        <div className="p-5 md:p-6 rounded-3xl bg-gradient-to-r from-purple-50/95 via-pink-50/80 to-amber-50/70 dark:from-slate-800/90 dark:via-slate-800/80 dark:to-slate-850 border-2 border-purple-200 dark:border-purple-900/60 shadow-sm space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-md shrink-0 mt-0.5">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-purple-200 dark:bg-purple-950 text-purple-900 dark:text-purple-200 font-mono tracking-wide">
                    Active Planning Day
                  </span>
                  <span className="text-sm md:text-base font-extrabold text-slate-900 dark:text-slate-100 font-display">
                    {cycleInfo.dayFullName}, {cycleInfo.formattedFullDate}
                  </span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold font-mono">
                    🌙 {cycleInfo.hijriFormatted}
                  </span>
                </div>
                
                <div className="text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5">
                  <span className="flex items-center gap-1 font-medium">
                    <Clock className="w-3.5 h-3.5 text-purple-500" />
                    <span><strong>24h Sacred Cycle:</strong> {cycleInfo.cycleWindowDescription}</span>
                  </span>
                  <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">•</span>
                  <span className="flex items-center gap-1 text-purple-700 dark:text-purple-300 font-bold">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span><strong>Next Auto-Reset:</strong> At Maghrib (~06:30 PM) — {cycleInfo.countdownFormatted}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onManualDayRollover && (
                <button
                  type="button"
                  onClick={() => setShowRolloverConfirmModal(true)}
                  className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-700 text-purple-700 dark:text-purple-200 border border-purple-300 dark:border-purple-600 hover:bg-purple-50 dark:hover:bg-slate-600 font-extrabold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs text-xs"
                  title="Manually trigger Maghrib day reset: archives today's incomplete tasks to debt ledger and refreshes all 4 blocks for the new day"
                >
                  <RotateCcw className="w-4 h-4 text-purple-600 dark:text-purple-300" />
                  <span>Advance at Maghrib (Daily Reset)</span>
                </button>
              )}

              {onOpenPunishmentModal && (
                <button
                  type="button"
                  onClick={() => onOpenPunishmentModal()}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white font-extrabold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs text-xs"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>
                    Penalty Ledger ({formatETB(totalPastUnpaidETB + blockUnpaidFine)})
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Educational reassurance callout */}
          <div className="p-3 rounded-2xl bg-white/70 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2 leading-relaxed">
            <Info className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
            <div>
              <strong>Why start each day at Maghrib?</strong> In Islam, the new day begins at sunset (Maghrib). All 4 blocks reset their checkboxes at Maghrib for your new routine. Any uncompleted tasks are <em>never lost</em>—they are permanently carried over into your Sadaqah Penalty Debt Ledger until settled, so you always know exactly which day's task incurred the fine without confusion.
            </div>
          </div>
        </div>

        {/* MAGHRIB DAY ROLLOVER CONFIRMATION MODAL */}
        <AnimatePresence>
          {showRolloverConfirmModal && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 md:p-8 border border-purple-200 dark:border-purple-900 shadow-2xl space-y-5"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-purple-600 text-white shadow-md">
                    <RotateCcw className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 font-mono">
                      Islamic Day Cycle Transition
                    </span>
                    <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 font-display">
                      Advance Routine & Reset at Maghrib
                    </h3>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <p>
                    You are concluding the 4-block cycle for <strong>{cycleInfo.formattedFullDate} ({cycleInfo.hijriFormatted})</strong>.
                  </p>
                  
                  <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 space-y-2">
                    <span className="font-extrabold text-purple-900 dark:text-purple-200 block">
                      Here is what happens upon daily reset:
                    </span>
                    <ul className="list-disc pl-4 space-y-1 text-purple-800 dark:text-purple-300">
                      <li>
                        <strong>{totalUncompletedAllBlocks} uncompleted task(s)</strong> across your 4 blocks will be <strong>archived into your permanent debt ledger</strong> ({formatETB(totalPotentialFinesAllBlocks)}).
                      </li>
                      <li>
                        All 4 time blocks will reset to clean, unchecked states so you can schedule habits and tasks freshly for the new Islamic day.
                      </li>
                      <li>
                        <strong>No penalty debts are deleted</strong>. Past debts ({formatETB(totalPastUnpaidETB)}) remain recorded until you discharge them as voluntary Sadaqah.
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRolloverConfirmModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-100 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onManualDayRollover?.();
                      setShowRolloverConfirmModal(false);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs shadow-md transition cursor-pointer flex items-center gap-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Confirm Reset & Advance Routine</span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* UNSETTLED PAST PENALTIES CARRIED FORWARD (NEVER ELIMINATED) */}
        {pastUnpaidForActiveBlock.length > 0 && (
          <div className="p-4 md:p-5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-500 text-white shrink-0 mt-0.5">
                <Coins className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100 font-mono">
                    Past Day Unsettled Penalties Carried Forward
                  </span>
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
                    {formatETB(blockPastUnpaidETB)} ({pastUnpaidForActiveBlock.length} past task{pastUnpaidForActiveBlock.length > 1 ? 's' : ''})
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                  These tasks were planned in previous <strong>{activeBlock.name}</strong> windows and were not completed. As requested, they remain permanently recorded in your accountability debt ledger until paid as voluntary Sadaqah:
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {pastUnpaidForActiveBlock.map(p => (
                    <span 
                      key={p.id} 
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-slate-800 dark:text-slate-200 font-mono flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      <span>{p.taskTitle}</span>
                      <span className="text-rose-600 dark:text-rose-400 font-black">({p.punishmentAmount} ETB)</span>
                      <span className="text-slate-400 text-[10px]">[{p.dateIncurred}]</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => onOpenPunishmentModal?.(activeBlock.id)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white font-extrabold text-xs shadow-xs transition shrink-0 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Settle Past Debt ({formatETB(blockPastUnpaidETB)})</span>
            </button>
          </div>
        )}

        {/* Global past unsettled notice if not in this block */}
        {pastUnpaidForActiveBlock.length === 0 && totalPastUnpaidETB > 0 && (
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                You have <strong>{formatETB(totalPastUnpaidETB)}</strong> in unsettled penalties carried forward from other time blocks ({pastUnpaidPenalties.length} tasks).
              </span>
            </div>
            <button
              onClick={() => onOpenPunishmentModal?.()}
              className="text-[#FF85A2] font-bold hover:underline cursor-pointer ml-2 text-[11px]"
            >
              View & Settle →
            </button>
          </div>
        )}

        {/* Active Block Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-700 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold uppercase text-[#FF85A2] px-2.5 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800">
                Active Execution Space
              </span>
              <span className="text-xs text-slate-400 font-semibold">{activeBlock.timeRange}</span>
              
              {/* Status pill & test toggle */}
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 font-mono ${
                activeBlockStatus.isOver 
                  ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                  : activeBlockStatus.isActive
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300'
                    : 'bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-300 dark:border-sky-800'
              }`}>
                {activeBlockStatus.isOver && `⚠️ ${activeBlockStatus.statusLabel}`}
                {activeBlockStatus.isActive && `🟢 ${activeBlockStatus.statusLabel}`}
                {activeBlockStatus.isUpcoming && `⏳ ${activeBlockStatus.statusLabel}`}
              </span>

              {onToggleSimulateBlock && (
                <button
                  onClick={() => onToggleSimulateBlock(activeBlock.id)}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border transition cursor-pointer flex items-center gap-1 ${
                    simulatedBlocks[activeBlock.id]
                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border-amber-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                  title="Toggle test simulation of expired window to see penalty calculation immediately"
                >
                  <Zap className="w-3 h-3 text-amber-500" />
                  <span>{simulatedBlocks[activeBlock.id] ? 'Simulated Over: ON' : 'Test Window Over'}</span>
                </button>
              )}
            </div>

            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 font-display">
              {activeBlock.name}
            </h3>
            <p className="text-xs md:text-sm text-slate-500 mt-1 italic max-w-2xl">
              "{activeBlock.intention}"
            </p>
          </div>

          {/* Action Tools: Focus Timer & Add Item */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Session Focus Timer */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#FFF9FB] dark:bg-slate-800 border border-[#FFE4ED] dark:border-slate-700">
              <Clock className="w-4 h-4 text-[#FF85A2]" />
              <span className="font-mono font-bold text-xs text-slate-700 dark:text-slate-200">
                {formatTimer(timerSeconds)}
              </span>
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="p-1 rounded-lg hover:bg-[#FFE4ED] dark:hover:bg-slate-700 text-[#FF85A2] transition cursor-pointer"
                title={isTimerRunning ? 'Pause timer' : 'Start focus timer'}
              >
                {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSeconds(15 * 60);
                }}
                className="p-1 rounded-lg hover:bg-[#FFE4ED] dark:hover:bg-slate-700 text-slate-400 transition cursor-pointer"
                title="Reset timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Plan Task / Todo</span>
            </button>

            <button
              onClick={handleOpenSaveCurrentBlock}
              className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#FF85A2] text-slate-700 dark:text-slate-300 text-xs font-bold transition shadow-2xs flex items-center gap-1.5 cursor-pointer"
              title="Save current tasks as a reusable template flow"
            >
              <Save className="w-3.5 h-3.5 text-[#FF85A2]" />
              <span className="hidden sm:inline">Save as Template</span>
            </button>

            <button
              onClick={() => onResetBlock(activeBlock.id)}
              className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:text-rose-500 text-slate-400 transition cursor-pointer"
              title="Reset today's checks in this block"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* UPCOMING BLOCK INFORMATIVE BANNER */}
        {activeBlockStatus.isUpcoming && (
          <div className="p-4 md:p-5 rounded-3xl bg-gradient-to-r from-sky-50 via-indigo-50/60 to-purple-50/50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-850 border-2 border-sky-200 dark:border-sky-900/60 shadow-xs flex items-start gap-3.5">
            <div className="p-2.5 rounded-2xl bg-sky-500 text-white shrink-0 mt-0.5 shadow-xs">
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-sky-200 dark:bg-sky-950 text-sky-900 dark:text-sky-200 font-mono">
                  Upcoming Block
                </span>
                <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  Window Starts at {activeBlockStatus.startsAt}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                In the Islamic 24-hour day starting at Maghrib, this block arrives tomorrow ({activeBlockStatus.timeRange}). You can plan, customize, and check off habits ahead of time. <strong>No penalties apply while the window is upcoming.</strong>
              </p>
            </div>
          </div>
        )}

        {/* ACTIVE BLOCK OVERDUE PUNISHMENT ALERT BANNER (ON SCREEN) */}
        {isBlockOver && uncompletedItemsInBlock.length > 0 && (
          <div className="p-5 md:p-6 rounded-3xl bg-gradient-to-r from-rose-500/15 via-amber-500/10 to-rose-500/5 border-2 border-rose-400 dark:border-rose-600 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-2xl bg-rose-500 text-white shadow-xs shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-rose-200 dark:bg-rose-950 text-rose-800 dark:text-rose-200 font-mono">
                      Window Concluded • Punishment Incurred
                    </span>
                    <span className="text-xs font-bold text-slate-500">{activeBlock.name}</span>
                  </div>
                  <h4 className="text-base md:text-lg font-extrabold text-rose-700 dark:text-rose-300 mt-1">
                    Overdue Penalty Incurred: {formatETB(blockUnpaidFine)} ({uncompletedItemsInBlock.length} Uncompleted Tasks)
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 max-w-2xl leading-relaxed">
                    The scheduled time window for this block concluded at <strong>{activeBlockStatus.endedAt}</strong>. You planned these tasks for this block, but because the time is already over and they were not completed, you have incurred <strong>{formatETB(blockUnpaidFine)}</strong> in Ethiopian Birr discipline fines to be discharged as voluntary purifying Sadaqah (charity).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => onOpenPunishmentModal?.(activeBlock.id)}
                  className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white font-extrabold text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Coins className="w-4 h-4" />
                  <span>How Should I Pay? / Settle {formatETB(blockUnpaidFine)}</span>
                </button>
              </div>
            </div>

            {/* Overdue Task Items Breakdown on this screen */}
            <div className="pt-3 border-t border-rose-200/60 dark:border-rose-900/60">
              <div className="text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase mb-2 flex items-center gap-1.5">
                <span>Uncompleted Tasks on this screen incurring fines:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {uncompletedItemsInBlock.map(item => (
                  <div 
                    key={item.id}
                    className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-rose-200 dark:border-rose-900/80 flex items-center justify-between text-xs"
                  >
                    <div className="truncate mr-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block truncate">
                        {item.title}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {item.category}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold font-mono text-[11px] shrink-0">
                      {item.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB} ETB
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Block Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
            <span className="text-slate-600 dark:text-slate-300">
              Block Completion: {completedCount} of {activeBlock.items.length} items checked
            </span>
            <span className="text-[#FF85A2]">{progressPercent}%</span>
          </div>
          <div className="w-full bg-[#FFF0F5] dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 border border-[#FFE4ED] dark:border-slate-700">
            <div 
              className="h-full bg-gradient-to-r from-[#FF85A2] to-[#FFA4BA] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Task List in Active Block */}
        <div className="space-y-3">
          {activeBlock.items.length === 0 && (
            <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
              <p className="text-slate-400 text-xs">No tasks currently planned in this time block.</p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594] transition cursor-pointer"
                >
                  + Plan First Task
                </button>
                <button
                  onClick={() => {
                    const tpl = templates.find(t => t.blockId === activeBlock.id);
                    if (tpl) setTemplateToLoadPrompt(tpl);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition cursor-pointer"
                >
                  Load Pre-built Flow
                </button>
              </div>
            </div>
          )}

          {activeBlock.items.map((item, index) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                item.isCompletedToday
                  ? isNight ? 'bg-slate-800/40 border-slate-700/60 opacity-75' : 'bg-[#FFF9FB] border-slate-100 opacity-80'
                  : isBlockOver
                    ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60'
                    : isNight ? 'bg-slate-800 border-slate-700' : 'bg-white border-[#FFE4ED]'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => onToggleItem(activeBlock.id, item.id)}
                  className={`mt-0.5 w-5 h-5 rounded-md border-2 transition flex items-center justify-center cursor-pointer shrink-0 ${
                    item.isCompletedToday
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : isBlockOver
                        ? 'border-rose-400 hover:border-rose-600 bg-white dark:bg-slate-900'
                        : 'border-slate-300 dark:border-slate-600 hover:border-[#FF85A2]'
                  }`}
                >
                  {item.isCompletedToday && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>

                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {item.category}
                    </span>

                    {/* Active Cycle Planning Date Badge */}
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 font-mono flex items-center gap-1">
                      <Calendar className="w-2.5 h-2.5" />
                      <span>{cycleInfo.formattedShortDate}</span>
                    </span>

                    {/* Punishment Badge / Indicator */}
                    {(() => {
                      const amount = item.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB;
                      const isOverdue = isBlockOver && !item.isCompletedToday;

                      if (item.isCompletedToday) {
                        return (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center gap-1 font-mono">
                            <Check className="w-2.5 h-2.5" />
                            <span>Done for {cycleInfo.formattedShortDate} ✓</span>
                          </span>
                        );
                      }

                      if (isOverdue) {
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItemPunishmentId(item.id);
                              setTempPunishmentVal(amount);
                            }}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 font-mono border transition cursor-pointer ${
                              item.punishmentSettled
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                                : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-900 hover:bg-rose-200'
                            }`}
                            title="Click to edit custom punishment cost"
                          >
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            <span>Overdue for {cycleInfo.formattedShortDate}: {amount} ETB {item.punishmentSettled ? '(Paid ✓)' : '(Unpaid)'}</span>
                            <Edit3 className="w-2.5 h-2.5 opacity-60 ml-0.5" />
                          </button>
                        );
                      }

                      return (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItemPunishmentId(item.id);
                            setTempPunishmentVal(amount);
                          }}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-amber-100 hover:text-amber-800 transition flex items-center gap-1 font-mono cursor-pointer"
                          title="Click to edit Ethiopian Birr punishment cost"
                        >
                          <Coins className="w-2.5 h-2.5 text-amber-500" />
                          <span>{amount} ETB fine if missed</span>
                          <Edit3 className="w-2.5 h-2.5 opacity-60 ml-0.5" />
                        </button>
                      );
                    })()}
                  </div>

                  <h4 className={`text-sm font-bold ${
                    item.isCompletedToday ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-100'
                  }`}>
                    {item.title}
                  </h4>

                  {item.note && (
                    <p className="text-xs text-slate-400 mt-0.5">{item.note}</p>
                  )}

                  {/* Inline Edit of Custom Punishment (ETB) */}
                  {editingItemPunishmentId === item.id && (
                    <div className="mt-2.5 p-3 rounded-xl bg-amber-50 dark:bg-slate-800 border border-amber-300 dark:border-amber-800 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-amber-900 dark:text-amber-200">
                        Custom Fine (ETB):
                      </span>
                      <div className="flex items-center gap-1">
                        {PUNISHMENT_PRESET_OPTIONS.map(amt => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setTempPunishmentVal(amt)}
                            className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded-md border transition cursor-pointer ${
                              tempPunishmentVal === amt
                                ? 'bg-rose-500 text-white border-rose-500'
                                : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200'
                            }`}
                          >
                            {amt}
                          </button>
                        ))}
                      </div>
                      <input
                        type="number"
                        min="1"
                        step="5"
                        value={tempPunishmentVal}
                        onChange={e => setTempPunishmentVal(Math.max(0, Number(e.target.value)))}
                        className="w-16 px-2 py-0.5 text-xs font-mono font-bold rounded border bg-white dark:bg-slate-700 text-right"
                      />
                      <span className="text-xs font-bold text-slate-400">ETB</span>
                      <button
                        type="button"
                        onClick={() => handleSaveInlinePunishment(item.id)}
                        className="px-2.5 py-0.5 rounded bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingItemPunishmentId(null)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side: Reordering & Tasbeeh Action */}
              <div className="flex items-center gap-2 self-end sm:self-center">
                {item.category === 'Adhkar' && (
                  <button
                    onClick={() => handleTasbeehTap(item)}
                    className="px-3 py-1.5 rounded-xl bg-[#FFF0F5] dark:bg-slate-700 border border-[#FFE4ED] dark:border-slate-600 text-[#FF85A2] text-xs font-bold font-mono transition flex items-center gap-1.5 cursor-pointer hover:bg-[#FFE4ED]"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{item.tasbeehCount || 0}/{item.tasbeehTarget || 33}</span>
                  </button>
                )}

                <div className="flex items-center gap-1 text-slate-300">
                  <button
                    onClick={() => onMoveItem(activeBlock.id, item.id, 'up')}
                    disabled={index === 0}
                    className="p-1 hover:text-slate-600 disabled:opacity-20 cursor-pointer"
                    title="Move up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onMoveItem(activeBlock.id, item.id, 'down')}
                    disabled={index === activeBlock.items.length - 1}
                    className="p-1 hover:text-slate-600 disabled:opacity-20 cursor-pointer"
                    title="Move down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onRemoveItem(activeBlock.id, item.id)}
                    className="p-1 hover:text-rose-500 cursor-pointer ml-1"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ============================================================== */}
        {/* PRE-BUILT SUNNAH & ENGINEERING TEMPLATES STUDIO                */}
        {/* ============================================================== */}
        <div className="pt-8 border-t border-slate-100 dark:border-slate-700 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 tracking-wider">
                  Flow Templates
                </span>
                <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
                  Pre-built Sunnah & Engineering Templates ({filteredTemplates.length})
                </h4>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Prepare, customize, and load multi-task spiritual and software engineering routines directly into any time block.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleOpenCreateTemplate(activeBlock.id)}
                className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Prepare New Template</span>
              </button>
            </div>
          </div>

          {/* Template Filter Bar */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-bold text-[11px] mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              <span>Show:</span>
            </span>

            <button
              onClick={() => setTemplateFilter('current')}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                templateFilter === 'current'
                  ? 'bg-[#FF85A2] text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Current Block ({activeBlock.name.split(':')[0]})
            </button>

            <button
              onClick={() => setTemplateFilter('all')}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer ${
                templateFilter === 'all'
                  ? 'bg-[#FF85A2] text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              All Flows ({templates.length})
            </button>

            {(['before_bed', 'after_bed', 'before_dhuhr', 'after_dhuhr'] as TimeBlockId[]).map(bId => {
              const count = templates.filter(t => t.blockId === bId).length;
              return (
                <button
                  key={bId}
                  onClick={() => setTemplateFilter(bId)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer text-[11px] ${
                    templateFilter === bId
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {bId === 'before_bed' ? 'Before Bed 🌙' :
                   bId === 'after_bed' ? 'After Bed 🕊️' :
                   bId === 'before_dhuhr' ? 'Before Dhuhr 🌿' : 'After Dhuhr ☀️'} ({count})
                </button>
              );
            })}
          </div>

          {/* Template Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {filteredTemplates.map(tpl => {
              const totalETB = tpl.items.reduce((s, i) => s + (i.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB), 0);
              const targetBlock = timeBlocks.find(b => b.id === tpl.blockId);

              return (
                <div
                  key={tpl.id}
                  className={`p-5 rounded-3xl border transition flex flex-col justify-between space-y-4 shadow-xs ${
                    isNight ? 'bg-slate-800/60 border-slate-700' : 'bg-slate-50/80 border-slate-200 hover:border-[#FFD1DC]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full font-mono ${
                        tpl.isPrebuilt 
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300' 
                          : 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                      }`}>
                        {tpl.isPrebuilt ? 'Pre-built 🌸' : 'Custom Prepared ✏️'}
                      </span>

                      <span className="text-[10px] font-bold text-slate-400">
                        {tpl.blockId.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>

                    <h5 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 line-clamp-1">
                      {tpl.name}
                    </h5>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {tpl.description}
                    </p>

                    {/* Template items summary preview */}
                    <div className="mt-3 p-3 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pb-1 border-b border-slate-100 dark:border-slate-700">
                        <span>{tpl.items.length} Routine Tasks</span>
                        <span className="font-mono text-rose-600 dark:text-rose-400 flex items-center gap-1">
                          <Coins className="w-3 h-3 text-amber-500" />
                          <span>{totalETB} ETB fine pool</span>
                        </span>
                      </div>
                      <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                        {tpl.items.slice(0, 4).map((it, idx) => (
                          <div key={idx} className="flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-300">
                            <span className="truncate mr-2">• {it.title}</span>
                            <span className="text-slate-400 font-mono shrink-0">{it.punishmentAmount ?? 50} ETB</span>
                          </div>
                        ))}
                        {tpl.items.length > 4 && (
                          <div className="text-[10px] text-slate-400 italic">
                            + {tpl.items.length - 4} more tasks...
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/50 dark:border-slate-700/50 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {!tpl.isPrebuilt && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenEditTemplate(tpl)}
                            className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                            title="Edit this template"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {onDeleteTemplate && (
                            <button
                              type="button"
                              onClick={() => onDeleteTemplate(tpl.id)}
                              className="p-1.5 rounded-xl hover:bg-rose-100 dark:hover:bg-rose-950 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                              title="Delete template"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    <button
                      onClick={() => setTemplateToLoadPrompt(tpl)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF85A2] to-[#FF7092] hover:from-[#ff7594] hover:to-[#ff5c81] text-white text-xs font-extrabold transition shadow-xs cursor-pointer shrink-0 flex items-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Load Flow</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* MODAL 1: ADD / PLAN NEW ITEM (WITH ETHIOPIAN BIRR PUNISHMENT)   */}
      {/* ============================================================== */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-lg w-full border shadow-xl space-y-4 my-auto ${
                isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-extrabold text-base">Plan Task for Today into {activeBlock.name}</h3>
                  <p className="text-xs text-slate-400">Scheduled for {formattedTodayDate} • Missed window discipline penalty in ETB</p>
                </div>
                <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-slate-600 p-1">✕</button>
              </div>

              <form onSubmit={handleCreateItemSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Item Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Read 2 Ayahs of Page 562 or Debug Graph BFS"
                    value={newItemTitle}
                    onChange={e => setNewItemTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                    <select
                      value={newItemCategory}
                      onChange={e => setNewItemCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                    >
                      <option value="Salah">Salah (Prayer)</option>
                      <option value="Adhkar">Adhkar (Dhikr)</option>
                      <option value="Quran">Quran</option>
                      <option value="Knowledge">Knowledge / SE</option>
                      <option value="Vitality">Vitality & Health</option>
                      <option value="Habit">Habit / Muhasabah</option>
                    </select>
                  </div>

                  {newItemCategory === 'Adhkar' ? (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Tasbeeh Count Target</label>
                      <input
                        type="number"
                        min="1"
                        value={newItemTarget}
                        onChange={e => setNewItemTarget(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Block Window</label>
                      <div className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-500 truncate font-mono">
                        {activeBlock.timeRange}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Note (Optional)</label>
                  <input
                    type="text"
                    placeholder="Optional details, Hadith reminder, or code notes..."
                    value={newItemNote}
                    onChange={e => setNewItemNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100 outline-hidden"
                  />
                </div>

                {/* Missed Task Punishment Section (Ethiopian Birr - ETB) */}
                <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-extrabold text-amber-900 dark:text-amber-200 uppercase flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>Cost if won't be completed (Ethiopian Birr 🇪🇹)</span>
                    </label>
                    <span className="text-xs font-black text-rose-600 dark:text-rose-400 font-mono">
                      {newItemPunishment} ETB
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    Set the voluntary discipline fine you commit to pay as purifying Sadaqah if this task is not completed before the <strong>{activeBlock.name}</strong> window concludes:
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {PUNISHMENT_PRESET_OPTIONS.map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setNewItemPunishment(amt)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold transition cursor-pointer font-mono ${
                          newItemPunishment === amt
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
                        value={newItemPunishment}
                        onChange={e => setNewItemPunishment(Math.max(0, Number(e.target.value)))}
                        className="w-20 px-2 py-1 rounded-lg text-xs font-mono font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-right"
                      />
                      <span className="text-xs font-bold text-slate-400">ETB</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594] transition cursor-pointer"
                  >
                    Inject Task
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 2: PREPARE / EDIT CUSTOM ROUTINE TEMPLATE                */}
      {/* ============================================================== */}
      <AnimatePresence>
        {showCreateTemplateModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 md:p-6 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className={`rounded-3xl max-w-2xl w-full border shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] ${
                isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold">
                    {editingTemplateId ? 'Edit Prepared Routine Flow' : 'Prepare Custom Time Block Template'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Prepare a reusable multi-task flow with Ethiopian Birr discipline costs for easy one-click loading.
                  </p>
                </div>
                <button onClick={() => setShowCreateTemplateModal(false)} className="text-slate-400 hover:text-slate-600 p-1">✕</button>
              </div>

              <form onSubmit={handleTemplateFormSubmit} className="p-6 overflow-y-auto space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Template Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Exam Cram Night Routine or Tahajjud & Deep Coding"
                      value={tplFormName}
                      onChange={e => setTplFormName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold outline-hidden focus:border-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Target Time Block</label>
                    <select
                      value={tplFormBlockId}
                      onChange={e => setTplFormBlockId(e.target.value as TimeBlockId)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold outline-hidden"
                    >
                      <option value="before_bed">Block 1: Before Bed (Maghrib – 10:00 PM) 🌙</option>
                      <option value="after_bed">Block 2: After Bed (3:00 AM – 6:30 AM) 🕊️</option>
                      <option value="before_dhuhr">Block 3: Before Dhuhr (6:30 AM – 1:00 PM) 🌿</option>
                      <option value="after_dhuhr">Block 4: After Dhuhr (1:00 PM – 6:30 PM) ☀️</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description / Intention</label>
                  <input
                    type="text"
                    placeholder="Short summary of this routine and its spiritual/academic intention..."
                    value={tplFormDescription}
                    onChange={e => setTplFormDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold outline-hidden"
                  />
                </div>

                {/* Items in Template Builder */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-extrabold uppercase text-purple-600 dark:text-purple-400">
                      Routine Tasks ({tplFormItems.length})
                    </label>
                    <button
                      type="button"
                      onClick={handleAddTemplateRow}
                      className="px-3 py-1 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-bold hover:bg-purple-100 transition cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Task Row</span>
                    </button>
                  </div>

                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {tplFormItems.map((item, idx) => (
                      <div 
                        key={idx}
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-slate-400 w-5">#{idx + 1}</span>
                          <input
                            type="text"
                            required
                            placeholder="Task title (e.g. Recite Surah Al-Mulk, Review Algorithmic Proof)"
                            value={item.title}
                            onChange={e => handleUpdateTemplateRow(idx, { title: e.target.value })}
                            className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold outline-hidden"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveTemplateRow(idx)}
                            disabled={tplFormItems.length <= 1}
                            className="p-1.5 text-slate-400 hover:text-rose-500 disabled:opacity-20 cursor-pointer"
                            title="Remove row"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pl-7">
                          <div>
                            <select
                              value={item.category}
                              onChange={e => handleUpdateTemplateRow(idx, { category: e.target.value as any })}
                              className="w-full px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs outline-hidden font-medium"
                            >
                              <option value="Salah">Salah</option>
                              <option value="Adhkar">Adhkar</option>
                              <option value="Quran">Quran</option>
                              <option value="Knowledge">Knowledge / SE</option>
                              <option value="Vitality">Vitality</option>
                              <option value="Habit">Habit</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-bold text-slate-400">Fine:</span>
                            <input
                              type="number"
                              min="0"
                              step="5"
                              value={item.punishmentAmount ?? 50}
                              onChange={e => handleUpdateTemplateRow(idx, { punishmentAmount: Math.max(0, Number(e.target.value)) })}
                              className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-right outline-hidden"
                            />
                            <span className="text-[10px] font-bold text-slate-400">ETB</span>
                          </div>

                          <div>
                            <input
                              type="text"
                              placeholder="Note / guidance"
                              value={item.note || ''}
                              onChange={e => handleUpdateTemplateRow(idx, { note: e.target.value || undefined })}
                              className="w-full px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs outline-hidden"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateTemplateModal(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    {editingTemplateId ? 'Update Flow Template' : 'Save Flow Template'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 3: SAVE CURRENT BLOCK AS TEMPLATE                        */}
      {/* ============================================================== */}
      <AnimatePresence>
        {showSaveCurrentModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-md w-full border shadow-xl space-y-4 ${
                isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="font-extrabold text-base">Save Block as New Template</h3>
                  <p className="text-xs text-slate-400">Save current {activeBlock.items.length} tasks into a reusable template</p>
                </div>
                <button onClick={() => setShowSaveCurrentModal(false)} className="text-slate-400 hover:text-slate-600 p-1">✕</button>
              </div>

              <form onSubmit={handleSaveCurrentBlockSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Template Name</label>
                  <input
                    type="text"
                    required
                    value={saveCurrentTplName}
                    onChange={e => setSaveCurrentTplName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={saveCurrentTplDesc}
                    onChange={e => setSaveCurrentTplDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs outline-hidden"
                  />
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <div className="font-bold text-slate-600 dark:text-slate-300">
                    Tasks that will be saved in this template ({activeBlock.items.length}):
                  </div>
                  <div className="text-[11px] text-slate-400 max-h-24 overflow-y-auto space-y-0.5">
                    {activeBlock.items.map((it, idx) => (
                      <div key={idx} className="truncate">
                        • {it.title} ({it.punishmentAmount ?? 50} ETB)
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSaveCurrentModal(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#FF85A2] text-white text-xs font-bold hover:bg-[#ff7594] transition cursor-pointer"
                  >
                    Save Template
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================== */}
      {/* MODAL 4: LOAD FLOW CONFIRMATION DIALOG (APPEND VS REPLACE)     */}
      {/* ============================================================== */}
      <AnimatePresence>
        {templateToLoadPrompt && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`rounded-3xl p-6 md:p-8 max-w-md w-full border shadow-xl space-y-4 ${
                isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base">Load Flow into Time Block</h3>
                    <span className="text-[10px] font-bold uppercase text-purple-600">
                      {templateToLoadPrompt.blockId.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <button onClick={() => setTemplateToLoadPrompt(null)} className="text-slate-400 hover:text-slate-600 p-1">✕</button>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">
                    {templateToLoadPrompt.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {templateToLoadPrompt.description}
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-600 dark:text-slate-300 font-bold">
                      {templateToLoadPrompt.items.length} Tasks Ready
                    </span>
                    <span className="text-rose-600 dark:text-rose-400 font-bold">
                      {templateToLoadPrompt.items.reduce((s, i) => s + (i.punishmentAmount ?? 50), 0)} ETB Penalty Pool
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  How would you like to load these tasks into <strong>{templateToLoadPrompt.blockId.replace('_', ' ').toUpperCase()}</strong>?
                </p>

                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleExecuteLoadFlow('append')}
                    className="p-3.5 rounded-2xl bg-[#FFF0F5] dark:bg-slate-800 border border-[#FFD1DC] dark:border-slate-700 hover:border-[#FF85A2] text-left transition cursor-pointer flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 group-hover:text-[#FF85A2]">
                        ➕ Add to Current Tasks (Append)
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Keeps existing items and adds {templateToLoadPrompt.items.length} new tasks.
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#FF85A2] group-hover:translate-x-1 transition" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExecuteLoadFlow('replace')}
                    className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 hover:border-rose-400 text-left transition cursor-pointer flex items-center justify-between group"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-rose-700 dark:text-rose-300">
                        🔄 Replace Block Items (Fresh Start)
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Replaces all current items in this block with this flow.
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-rose-500 group-hover:translate-x-1 transition" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
