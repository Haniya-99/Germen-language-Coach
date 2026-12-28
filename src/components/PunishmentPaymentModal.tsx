import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertTriangle, CheckCircle2, Smartphone, Building2, 
  HandHeart, Landmark, Clock, Coins, ShieldCheck, 
  X, Check, ChevronRight, Info, Copy, Sparkles, Receipt,
  RotateCcw, ArrowRight, Calendar, Filter
} from 'lucide-react';
import { 
  PunishmentSummary, OverdueTaskItem, 
  PAYMENT_METHODS_GUIDE, formatETB, ETHIOPIAN_BIRR_CURRENCY 
} from '../utils/punishmentService';
import { PunishmentPaymentRecord, TimeBlockId, ThemeMode } from '../types';

interface PunishmentPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  summary: PunishmentSummary;
  paymentHistory: PunishmentPaymentRecord[];
  onSettleTasks: (taskIds: string[], record: Omit<PunishmentPaymentRecord, 'id'>) => void;
  activeFilterBlockId?: TimeBlockId;
  theme?: ThemeMode;
  simulatedBlocks?: Partial<Record<TimeBlockId, boolean>>;
  onToggleSimulateBlock?: (blockId: TimeBlockId) => void;
}

export default function PunishmentPaymentModal({
  isOpen,
  onClose,
  summary,
  paymentHistory,
  onSettleTasks,
  activeFilterBlockId,
  theme = 'day',
  simulatedBlocks = {},
  onToggleSimulateBlock
}: PunishmentPaymentModalProps) {
  const isNight = theme === 'night';
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'pay' | 'how_to_pay' | 'history' | 'simulate'>('pay');
  const [selectedMethod, setSelectedMethod] = useState<'telebirr' | 'cbe_birr' | 'cash_sadaqah' | 'masjid_box' | 'other'>('telebirr');
  const [recipientNote, setRecipientNote] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [justSettled, setJustSettled] = useState(false);
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'past'>('all');

  // Initialize selectedTaskIds when summary changes or modal opens
  React.useEffect(() => {
    if (isOpen) {
      const unsettledIds = summary.overdueTasks
        .filter(t => !t.punishmentSettled && (!activeFilterBlockId || t.blockId === activeFilterBlockId))
        .map(t => t.id);
      setSelectedTaskIds(unsettledIds);
      setJustSettled(false);
    }
  }, [isOpen, activeFilterBlockId, summary.overdueTasks]);

  if (!isOpen) return null;

  const relevantTasks = activeFilterBlockId 
    ? summary.overdueTasks.filter(t => t.blockId === activeFilterBlockId)
    : summary.overdueTasks;

  const todayTasks = relevantTasks.filter(t => !t.isHistorical);
  const pastTasks = relevantTasks.filter(t => t.isHistorical);

  const displayedTasks = relevantTasks.filter(t => {
    if (dateFilter === 'today') return !t.isHistorical;
    if (dateFilter === 'past') return t.isHistorical;
    return true;
  });

  const unsettledRelevantTasks = displayedTasks.filter(t => !t.punishmentSettled);

  // Amount to pay based on current selection
  const selectedAmountETB = summary.overdueTasks
    .filter(t => selectedTaskIds.includes(t.id) && !t.punishmentSettled)
    .reduce((sum, t) => sum + t.punishmentAmount, 0);

  const toggleSelectTask = (id: string) => {
    if (selectedTaskIds.includes(id)) {
      setSelectedTaskIds(selectedTaskIds.filter(x => x !== id));
    } else {
      setSelectedTaskIds([...selectedTaskIds, id]);
    }
  };

  const selectAllUnsettled = () => {
    setSelectedTaskIds(unsettledRelevantTasks.map(t => t.id));
  };

  const deselectAll = () => {
    setSelectedTaskIds([]);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTaskIds.length === 0 || selectedAmountETB === 0) return;

    const chosenGuide = PAYMENT_METHODS_GUIDE.find(m => m.id === selectedMethod);
    const settledTasks = summary.overdueTasks.filter(t => selectedTaskIds.includes(t.id));

    onSettleTasks(selectedTaskIds, {
      date: new Date().toISOString(),
      amountETB: selectedAmountETB,
      paymentMethod: selectedMethod,
      methodLabel: chosenGuide?.name || 'Ethiopian Birr Sadaqah',
      recipientOrCause: recipientNote.trim() || 'Voluntary Sadaqah for Procrastination Atonement',
      notes: transactionRef.trim() || undefined,
      taskTitles: settledTasks.map(t => t.title),
      taskIds: selectedTaskIds
    });

    setJustSettled(true);
    setTimeout(() => {
      setJustSettled(false);
      onClose();
    }, 2200);
  };

  const handleCopyPaymentNotice = () => {
    const text = `🇪🇹 German Study Accountability Calculation\nTotal Penalty: ${formatETB(summary.outstandingETB)}\nTasks Overdue: ${summary.overdueCount}\nPayment Method: ${PAYMENT_METHODS_GUIDE.find(m => m.id === selectedMethod)?.name}\nSettling study accountability fine for missed sprint windows.`;
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 md:p-6 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.96, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.96, opacity: 0, y: 10 }}
        className={`rounded-3xl max-w-4xl w-full border shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] ${
          isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
        }`}
      >
        {/* Modal Top Header */}
        <div className="p-6 md:p-7 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-rose-500/10 via-amber-500/10 to-transparent flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-amber-500 text-white flex items-center justify-center shadow-md">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-mono tracking-wider">
                  Ethiopian Birr (ETB) 🇪🇹
                </span>
                <span className="text-xs text-slate-400 font-bold">Accountability Ledger</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold font-display">
                German Study Accountability Fine & Settlement Hub
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs inside Modal */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 px-6 gap-2 bg-slate-50/50 dark:bg-slate-800/40">
          <button
            onClick={() => setActiveTab('pay')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'pay'
                ? 'border-[#FF85A2] text-[#FF85A2]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Coins className="w-4 h-4" />
            <span>Pay & Settle Penalty ({formatETB(summary.outstandingETB)})</span>
          </button>

          <button
            onClick={() => setActiveTab('how_to_pay')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'how_to_pay'
                ? 'border-[#FF85A2] text-[#FF85A2]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Info className="w-4 h-4" />
            <span>How Should I Pay? (Guides)</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'history'
                ? 'border-[#FF85A2] text-[#FF85A2]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Receipt History ({paymentHistory.length})</span>
          </button>

          {onToggleSimulateBlock && (
            <button
              onClick={() => setActiveTab('simulate')}
              className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'simulate'
                  ? 'border-[#FF85A2] text-[#FF85A2]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Test Time Simulation</span>
            </button>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1">

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className={`p-4 rounded-2xl border ${
              summary.outstandingETB > 0 
                ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60' 
                : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60'
            }`}>
              <span className="text-[11px] font-bold text-slate-500 block uppercase">Outstanding Debt</span>
              <span className={`text-xl md:text-2xl font-black block mt-0.5 ${
                summary.outstandingETB > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}>
                {formatETB(summary.outstandingETB)}
              </span>
              <span className="text-[10px] text-slate-500 font-medium mt-1 block">
                {summary.outstandingETB > 0 ? `${summary.overdueCount} uncompleted tasks` : 'All clear! Alhamdulillah'}
              </span>
            </div>

            <div className="p-4 rounded-2xl border bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-500 block uppercase">Total Incurred</span>
              <span className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 block mt-0.5">
                {formatETB(summary.totalIncurredETB)}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                Across all expired windows
              </span>
            </div>

            <div className="p-4 rounded-2xl border bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-500 block uppercase">Paid as Sadaqah</span>
              <span className="text-xl md:text-2xl font-black text-emerald-600 dark:text-emerald-400 block mt-0.5">
                {formatETB(summary.totalSettledETB)}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                Purified for charity
              </span>
            </div>

            <div className="p-4 rounded-2xl border bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-500 block uppercase">Discipline Status</span>
              <span className="text-sm md:text-base font-extrabold text-[#FF85A2] block mt-1">
                {summary.outstandingETB === 0 ? 'Strict Compliance 🌟' : 'Action Required ⚠️'}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                Ethiopian Birr Standard
              </span>
            </div>
          </div>

          {/* TAB 1: PAY & SETTLE */}
          {activeTab === 'pay' && (
            <div className="space-y-6">
              {/* German Study Accountability Philosophy Callout */}
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  <span className="font-extrabold block mb-0.5">German Study Accountability Engine:</span>
                  Outstanding Study Discipline Debt: <strong>{formatETB(summary.outstandingETB)}</strong>. You have study slots whose windows closed without active practice or uploaded textbook notes. Settle your accountability fine via <strong>Telebirr</strong> or <strong>CBE Birr</strong> to keep your study momentum honest and disciplined.
                </div>
              </div>

              {/* Overdue Task Selection List */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
                      <span>Uncompleted Tasks Requiring Sadaqah Settlement</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-mono">
                        {displayedTasks.length}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Select which tasks you are paying for now via your chosen charity channel.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={selectAllUnsettled}
                      className="text-xs font-bold text-[#FF85A2] hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={deselectAll}
                      className="text-xs font-bold text-slate-400 hover:underline cursor-pointer"
                    >
                      Deselect
                    </button>
                  </div>
                </div>

                {/* Day / Source Sub-Filter */}
                <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-fit">
                  <button
                    type="button"
                    onClick={() => setDateFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      dateFilter === 'all'
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    All Tasks ({relevantTasks.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDateFilter('today')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                      dateFilter === 'today'
                        ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <span>⚡ Today's Cycle</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                      {todayTasks.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDateFilter('past')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                      dateFilter === 'past'
                        ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <span>📜 Past Days Carried Over</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200">
                      {pastTasks.length}
                    </span>
                  </button>
                </div>

                {displayedTasks.length === 0 ? (
                  <div className="p-8 rounded-2xl border border-dashed text-center text-slate-400 space-y-2">
                    <ShieldCheck className="w-10 h-10 mx-auto text-emerald-500" />
                    <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                      {dateFilter === 'today' 
                        ? "No uncompleted tasks from today's cycle!" 
                        : dateFilter === 'past' 
                          ? "No carried-over debts from past days! All clear." 
                          : "No overdue tasks found in this window!"}
                    </p>
                    <p className="text-xs text-slate-400">
                      Tasks either completed on time, or their time window has not closed.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                    {displayedTasks.map(t => {
                      const isSelected = selectedTaskIds.includes(t.id);
                      return (
                        <div
                          key={t.id}
                          onClick={() => !t.punishmentSettled && toggleSelectTask(t.id)}
                          className={`p-3.5 rounded-2xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                            t.punishmentSettled
                              ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40 opacity-70'
                              : isSelected
                                ? 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 shadow-2xs'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-rose-300'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <input
                              type="checkbox"
                              checked={isSelected || t.punishmentSettled}
                              disabled={t.punishmentSettled}
                              onChange={() => toggleSelectTask(t.id)}
                              className="w-4 h-4 rounded text-rose-500 focus:ring-rose-400 mt-0.5 cursor-pointer"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                  {t.title}
                                </span>
                                {t.source === 'quran_hourly' && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 shrink-0">
                                    📖 Hourly Quran (10 ETB)
                                  </span>
                                )}
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-200/60 dark:bg-slate-700 text-slate-600 dark:text-slate-300 shrink-0">
                                  {t.blockName}
                                </span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md font-mono shrink-0 flex items-center gap-1 ${
                                  t.isHistorical
                                    ? 'bg-amber-100 dark:bg-amber-950/90 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
                                    : 'bg-rose-100 dark:bg-rose-950/90 text-rose-800 dark:text-rose-200 border border-rose-300 dark:border-rose-800'
                                }`}>
                                  <Calendar className="w-2.5 h-2.5" />
                                  <span>{t.isHistorical ? `Owed from ${t.dateStr}` : `Active Day: ${t.dateStr || 'Today'}`}</span>
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                {t.cycleLabel ? <strong className="text-slate-600 dark:text-slate-300">{t.cycleLabel}: </strong> : null}
                                {t.reason}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs font-black text-rose-600 dark:text-rose-400 block font-mono">
                              +{formatETB(t.punishmentAmount)}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400 block">
                              {t.punishmentSettled ? '✓ Paid' : 'Unpaid Debt'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Payment Settlement Form */}
              <form onSubmit={handleConfirmPayment} className="p-5 rounded-3xl border border-[#FFE4ED] dark:border-slate-700 bg-white dark:bg-slate-800/80 space-y-4 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-[#FF85A2]" />
                    <h4 className="font-extrabold text-sm">Discharge & Settle Penalty in Ethiopian Birr</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 font-bold mr-2">Selected Total:</span>
                    <span className="text-base font-black text-rose-600 dark:text-rose-400 font-mono">
                      {formatETB(selectedAmountETB)}
                    </span>
                  </div>
                </div>

                {/* Choose Payment Method */}
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
                    Select Ethiopian Payment Method:
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                    {PAYMENT_METHODS_GUIDE.map(method => {
                      const isChosen = selectedMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setSelectedMethod(method.id as any)}
                          className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between cursor-pointer ${
                            isChosen
                              ? 'bg-gradient-to-br from-rose-50 to-pink-50 dark:from-slate-700 dark:to-slate-800 border-[#FF85A2] ring-2 ring-[#FF85A2]/30 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <span className="text-[10px] font-bold text-[#FF85A2] block">{method.badge}</span>
                            <span className="text-xs font-bold block mt-1 text-slate-800 dark:text-slate-100">
                              {method.name.split('/')[0]}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 mt-2">
                            {isChosen ? 'Selected ✓' : 'Choose'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Recipient / Cause Note */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Recipient / Charity Cause (Ethiopian):
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Telebirr to orphan relief / local elderly student"
                      value={recipientNote}
                      onChange={e => setRecipientNote(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                      Transaction Reference / Note (Optional):
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Telebirr Txn #FT12345 or Cash handed in person"
                      value={transactionRef}
                      onChange={e => setTransactionRef(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold outline-hidden"
                    />
                  </div>
                </div>

                {/* Submit Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCopyPaymentNotice}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedSummary ? 'Copied Summary!' : 'Copy Payment Summary'}</span>
                  </button>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="submit"
                      disabled={selectedAmountETB === 0 || selectedTaskIds.length === 0}
                      className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-extrabold text-xs shadow-md transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {justSettled ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Recorded & Purified! Alhamdulillah</span>
                        </>
                      ) : (
                        <>
                          <Coins className="w-4 h-4" />
                          <span>Confirm Payment of {formatETB(selectedAmountETB)}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: HOW TO PAY (GUIDES) */}
          {activeTab === 'how_to_pay' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100">
                  How Should I Pay Because I Didn't Complete the Task?
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
                  In self-discipline (Muhasabah), your punishment amount is a voluntary fine paid as <strong>Sadaqah (charity) in Ethiopian Birr</strong>. Here are the 4 official ways to fulfill and pay it in Ethiopia:
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PAYMENT_METHODS_GUIDE.map(method => (
                  <div
                    key={method.id}
                    className={`p-5 rounded-3xl border ${
                      isNight ? 'bg-slate-800/70 border-slate-700' : 'bg-slate-50/80 border-slate-200'
                    } space-y-3`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                        {method.badge}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-400">Ethiopia 🇪🇹</span>
                    </div>

                    <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                      {method.name}
                    </h4>

                    <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                      {method.instructions.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-bold text-[#FF85A2] shrink-0">{idx + 1}.</span>
                          <span className="leading-snug">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>

              {/* Du'a & Encouragement */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-200 dark:border-emerald-900/40 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                <span className="font-bold block mb-1">🤲 Spiritual Purification (Kaffarah Du'a):</span>
                <em>"O Allah, I ask Your forgiveness for my procrastination and neglect. Accept this charity in Ethiopian Birr to bring comfort to the needy and grant me barakah and steadfastness in my studies and prayers."</em>
              </div>
            </div>
          )}

          {/* TAB 3: RECEIPT HISTORY */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                    Sadaqah & Punishment Settlement History
                  </h3>
                  <p className="text-xs text-slate-500">
                    Permanent record of your paid discipline fines and voluntary charities.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  Total Paid: {formatETB(summary.totalSettledETB)}
                </span>
              </div>

              {paymentHistory.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed text-center text-slate-400 space-y-2">
                  <Receipt className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-sm font-bold">No payment history yet.</p>
                  <p className="text-xs">When you pay penalties via Telebirr or cash, logs appear here.</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {paymentHistory.map(record => (
                    <div
                      key={record.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                            {record.methodLabel}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                            Discharged ✓
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {record.recipientOrCause} {record.notes ? `• ${record.notes}` : ''}
                        </p>
                        <span className="text-[10px] text-slate-400 block mt-1">
                          Settled on {new Date(record.date).toLocaleDateString()} at {new Date(record.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {record.taskTitles.length} tasks resolved
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono">
                          {formatETB(record.amountETB)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: TIME SIMULATION (FOR TESTING ANY BLOCK'S OVERDUE STATE) */}
          {activeTab === 'simulate' && onToggleSimulateBlock && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/50">
                <h4 className="font-extrabold text-sm text-purple-900 dark:text-purple-200 mb-1">
                  🧪 Test Overdue Screen Simulation
                </h4>
                <p className="text-xs text-purple-800 dark:text-purple-300 leading-relaxed">
                  Because punishment only triggers when a time block has already concluded, you can toggle the simulation switch for any block (e.g. <strong>Before Bed</strong>) to immediately see how the overdue alert, punishment calculations, and payment prompts look right now!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'before_bed' as TimeBlockId, name: 'Before Bed (Maghrib – 10:00 PM)', end: '10:00 PM' },
                  { id: 'after_bed' as TimeBlockId, name: 'After Bed (3:00 AM – 6:30 AM)', end: '06:30 AM' },
                  { id: 'before_dhuhr' as TimeBlockId, name: 'Before Dhuhr (6:30 AM – 1:00 PM)', end: '01:00 PM' },
                  { id: 'after_dhuhr' as TimeBlockId, name: 'After Dhuhr (1:00 PM – 6:30 PM)', end: '06:30 PM' }
                ].map(block => {
                  const isSimulated = !!simulatedBlocks[block.id];
                  const naturalStatus = summary.blockPunishmentMap[block.id]?.isOver;

                  return (
                    <div
                      key={block.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-between"
                    >
                      <div>
                        <span className="text-xs font-bold block text-slate-800 dark:text-slate-100">
                          {block.name}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Window closes at {block.end} • {naturalStatus ? 'Currently Past Due' : 'Currently Active/Upcoming'}
                        </span>
                      </div>

                      <button
                        onClick={() => onToggleSimulateBlock(block.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                          isSimulated
                            ? 'bg-purple-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {isSimulated ? 'Simulated Over' : 'Real Clock'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 md:p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Coins className="w-4 h-4 text-[#FF85A2]" />
            <span>Currency: <strong>Ethiopian Birr (ETB)</strong></span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-2xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 text-xs font-bold transition cursor-pointer"
          >
            Close Ledger
          </button>
        </div>
      </motion.div>
    </div>
  );
}
