import { 
  TimeBlockId, TimeBlockItem, TimeBlock, CalendarScheduledTask, 
  StudyTask, PunishmentPaymentRecord, HistoricalOverduePenalty,
  HourlyQuranConfig, HourlyAyahItem 
} from '../types';
import { generate24HourQuranSessions } from '../data/hourlyQuranData';

export const ETHIOPIAN_BIRR_CURRENCY = 'ETB';
export const DEFAULT_PUNISHMENT_ETB = 50;
export const DEFAULT_HOURLY_QURAN_PUNISHMENT_ETB = 10;

export const PUNISHMENT_PRESET_OPTIONS = [10, 25, 50, 100, 150, 200, 500];

export interface BlockTimeStatus {
  isOver: boolean;
  isActive: boolean;
  isUpcoming: boolean;
  status: 'upcoming' | 'active' | 'over';
  statusLabel: string;
  reason: string;
  endedAt: string;
  startsAt: string;
  blockLabel: string;
  timeRange: string;
}

export interface OverdueTaskItem {
  id: string;
  source: 'timeblock' | 'calendar' | 'study' | 'quran_hourly';
  blockId: TimeBlockId;
  blockName: string;
  title: string;
  category?: string;
  punishmentAmount: number;
  punishmentSettled: boolean;
  reason: string;
  endedAt: string;
  dateStr?: string;
  cycleLabel?: string;
  isHistorical?: boolean;
  paidDate?: string;
}

export interface PunishmentSummary {
  totalIncurredETB: number;
  totalSettledETB: number;
  outstandingETB: number;
  overdueCount: number;
  overdueTasks: OverdueTaskItem[];
  blockPunishmentMap: Record<TimeBlockId, {
    incurredETB: number;
    outstandingETB: number;
    overdueCount: number;
    isOver: boolean;
  }>;
}

/**
 * Checks whether the time window for a specific 4-interval timeblock has expired.
 * 
 * Islamic Day Architecture (Maghrib to Maghrib):
 * 1. Before Bed: 18:30 (Maghrib) – 22:00 (10:00 PM) -> Over when >= 22:00 or < 18:30 next day
 * 2. After Bed: 03:00 AM – 06:30 AM (Dawn & Fajr)   -> Over when >= 06:30 or < 03:00
 * 3. Before Dhuhr: 06:30 AM – 13:00 (01:00 PM Dhuhr) -> Over when >= 13:00 or < 06:30
 * 4. After Dhuhr: 13:00 – 18:30 (Sunset)            -> Over when >= 18:30 or < 13:00
 */
export function isBlockTimeOver(
  blockId: TimeBlockId, 
  referenceDate: Date = new Date(),
  forceSimulateOver?: boolean
): BlockTimeStatus {
  const blockLabel = getBlockDisplayName(blockId);
  const timeRange = getBlockTimeRange(blockId);

  if (forceSimulateOver) {
    return {
      isOver: true,
      isActive: false,
      isUpcoming: false,
      status: 'over',
      statusLabel: 'Window Closed (Simulated)',
      reason: 'Time window expired (Test Simulation). Uncompleted tasks are subject to discipline fines.',
      endedAt: 'Scheduled window concluded',
      startsAt: 'Scheduled start',
      blockLabel,
      timeRange
    };
  }

  const currentHourFloat = referenceDate.getHours() + (referenceDate.getMinutes() / 60);

  /**
   * Chronological Order of 4 Blocks in the Islamic 24-Hour Day (Maghrib to Maghrib):
   * 
   * 1. Before Bed: 18:30 (Maghrib) – 22:00 (10:00 PM Bedtime)
   *    - Active: 18.5 <= T < 22.0
   *    - Over: T >= 22.0 or T < 18.5 (bedtime passed; sleep & remainder of Islamic cycle)
   *    - Upcoming: Never (it is block #1 starting right at Maghrib)
   * 
   * 2. After Bed: 03:00 AM – 06:30 AM (Tahajjud, Fajr, Dawn Routine)
   *    - Upcoming: T >= 18.5 or T < 3.0 (Evening / Night before wake-up: NEVER over!)
   *    - Active: 3.0 <= T < 6.5 (Early morning / dawn until 06:30 AM)
   *    - Over: 6.5 <= T < 18.5 (Dawn concluded at 06:30 AM)
   * 
   * 3. Before Dhuhr: 06:30 AM – 01:00 PM (Morning Focus, Lectures, Duha & Pre-Dhuhr)
   *    - Upcoming: T >= 18.5 or T < 6.5 (Evening, night, early morning before 06:30 AM: NEVER over!)
   *    - Active: 6.5 <= T < 13.0 (06:30 AM to 1:00 PM Dhuhr prayer)
   *    - Over: 13.0 <= T < 18.5 (Dhuhr prayer arrived at 1:00 PM)
   * 
   * 4. After Dhuhr: 01:00 PM – 06:30 PM (Post-Dhuhr Afternoon until Maghrib)
   *    - Upcoming: T >= 18.5 or T < 13.0 (Evening, night, morning before 1:00 PM: NEVER over!)
   *    - Active: 13.0 <= T < 18.5 (1:00 PM until Maghrib 6:30 PM)
   *    - Over: When next Maghrib arrives (at 18:30, whole cycle rolls over)
   */

  switch (blockId) {
    case 'wortschatz':
    case 'after_bed': {
      // Sprint 1: Wortschatz (06:30 AM - 09:00 AM)
      const isUpcoming = currentHourFloat < 6.5;
      const isActive = currentHourFloat >= 6.5 && currentHourFloat < 9.0;
      const isOver = currentHourFloat >= 9.0;
      return {
        isOver,
        isActive,
        isUpcoming,
        status: isUpcoming ? 'upcoming' : (isActive ? 'active' : 'over'),
        statusLabel: isUpcoming 
          ? 'Upcoming (Starts 06:30 AM)' 
          : (isActive ? 'Active Sprint Now (Ends 09:00 AM)' : 'Window Closed (Ended 09:00 AM)'),
        reason: isOver 
          ? '50 ETB German Study Accountability Fine applied: Sprint 1 (Wortschatz) concluded at 09:00 AM without completed vocabulary notes. Settle via Telebirr or CBE Birr.'
          : (isActive 
            ? 'Currently in active Wortschatz vocabulary sprint (inputting and memorizing new textbook terms until 09:00 AM).' 
            : 'Sprint 1 begins at 06:30 AM.'),
        endedAt: '09:00 AM',
        startsAt: '06:30 AM',
        blockLabel,
        timeRange
      };
    }

    case 'grammatik':
    case 'before_dhuhr': {
      // Sprint 2: Grammatik (09:00 AM - 01:00 PM)
      const isUpcoming = currentHourFloat < 9.0;
      const isActive = currentHourFloat >= 9.0 && currentHourFloat < 13.0;
      const isOver = currentHourFloat >= 13.0;
      return {
        isOver,
        isActive,
        isUpcoming,
        status: isUpcoming ? 'upcoming' : (isActive ? 'active' : 'over'),
        statusLabel: isUpcoming 
          ? 'Upcoming (Starts 09:00 AM)' 
          : (isActive ? 'Active Sprint Now (Ends 01:00 PM)' : 'Window Closed (Ended 01:00 PM)'),
        reason: isOver 
          ? '50 ETB German Study Accountability Fine applied: Sprint 2 (Grammatik) closed at 01:00 PM with unmastered rules. Settle via Telebirr or CBE Birr.'
          : (isActive 
            ? 'Currently in active Grammatik sprint (article cases, der/die/das, and sentence structures until 01:00 PM).' 
            : 'Sprint 2 begins at 09:00 AM.'),
        endedAt: '01:00 PM',
        startsAt: '09:00 AM',
        blockLabel,
        timeRange
      };
    }

    case 'aktives_lesen':
    case 'after_dhuhr': {
      // Sprint 3: Aktives Lesen (01:00 PM - 04:30 PM)
      const isUpcoming = currentHourFloat < 13.0;
      const isActive = currentHourFloat >= 13.0 && currentHourFloat < 16.5;
      const isOver = currentHourFloat >= 16.5;
      return {
        isOver,
        isActive,
        isUpcoming,
        status: isUpcoming ? 'upcoming' : (isActive ? 'active' : 'over'),
        statusLabel: isUpcoming 
          ? 'Upcoming (Starts 01:00 PM)' 
          : (isActive ? 'Active Sprint Now (Ends 04:30 PM)' : 'Window Closed (Ended 04:30 PM)'),
        reason: isOver 
          ? '50 ETB German Study Accountability Fine applied: Sprint 3 (Aktives Lesen) closed at 04:30 PM without completed exercises. Settle via Telebirr or CBE Birr.'
          : (isActive 
            ? 'Currently in active reading sprint (textbook dialogues and exercises until 04:30 PM).' 
            : 'Sprint 3 begins at 01:00 PM.'),
        endedAt: '04:30 PM',
        startsAt: '01:00 PM',
        blockLabel,
        timeRange
      };
    }

    case 'wiederholung':
    case 'before_bed':
    default: {
      // Sprint 4: Wiederholung (04:30 PM - 06:30 PM Maghrib)
      const isUpcoming = currentHourFloat < 16.5;
      const isActive = currentHourFloat >= 16.5 && currentHourFloat < 18.5;
      const isOver = currentHourFloat >= 18.5;
      return {
        isOver,
        isActive,
        isUpcoming,
        status: isUpcoming ? 'upcoming' : (isActive ? 'active' : 'over'),
        statusLabel: isUpcoming 
          ? 'Upcoming (Starts 04:30 PM)' 
          : (isActive ? 'Active Sprint Now (Ends 06:30 PM Maghrib)' : 'Window Closed (Ended 06:30 PM)'),
        reason: isOver 
          ? '50 ETB German Study Accountability Fine applied: Sprint 4 (Wiederholung) closed at 06:30 PM Maghrib. Settle via Telebirr or CBE Birr.'
          : (isActive 
            ? 'Currently in active recall and listening review sprint (until 06:30 PM Maghrib).' 
            : 'Sprint 4 begins at 04:30 PM.'),
        endedAt: '06:30 PM',
        startsAt: '04:30 PM',
        blockLabel,
        timeRange
      };
    }
  }
}

export function getBlockDisplayName(blockId: TimeBlockId): string {
  switch (blockId) {
    case 'wortschatz': return 'Sprint 1: Wortschatz (06:30 AM – 09:00 AM)';
    case 'grammatik': return 'Sprint 2: Grammatik (09:00 AM – 01:00 PM)';
    case 'aktives_lesen': return 'Sprint 3: Aktives Lesen (01:00 PM – 04:30 PM)';
    case 'wiederholung': return 'Sprint 4: Wiederholung (04:30 PM – 06:30 PM)';
    case 'before_bed': return 'Sprint 4: Wiederholung (04:30 PM – 06:30 PM)';
    case 'after_bed': return 'Sprint 1: Wortschatz (06:30 AM – 09:00 AM)';
    case 'before_dhuhr': return 'Sprint 2: Grammatik (09:00 AM – 01:00 PM)';
    case 'after_dhuhr': return 'Sprint 3: Aktives Lesen (01:00 PM – 04:30 PM)';
    default: return 'Study Sprint';
  }
}

export function getBlockTimeRange(blockId: TimeBlockId): string {
  switch (blockId) {
    case 'wortschatz': return '06:30 AM – 09:00 AM';
    case 'grammatik': return '09:00 AM – 01:00 PM';
    case 'aktives_lesen': return '01:00 PM – 04:30 PM';
    case 'wiederholung': return '04:30 PM – 06:30 PM';
    case 'before_bed': return '04:30 PM – 06:30 PM';
    case 'after_bed': return '06:30 AM – 09:00 AM';
    case 'before_dhuhr': return '09:00 AM – 01:00 PM';
    case 'after_dhuhr': return '01:00 PM – 04:30 PM';
    default: return 'Active Sprint Window';
  }
}

/**
 * Islamic 24-hour cycle sequence (Maghrib ~18:00 to next Maghrib):
 * 18:00 is slot 0, 19:00 is slot 1, ..., 03:00 is slot 9, ..., 17:00 is slot 23
 */
export function getHourIslamicSequence(hour: number): number {
  if (hour >= 18) {
    return hour - 18;
  }
  return 6 + hour;
}

export function getCurrentIslamicHourSequence(referenceDate: Date = new Date()): number {
  const currentHour = referenceDate.getHours();
  const currentMinute = referenceDate.getMinutes();
  if (currentHour >= 18) {
    return currentHour - 18 + (currentMinute / 60);
  }
  return 6 + currentHour + (currentMinute / 60);
}

/**
 * Maps any hour of the day (0-23) to its corresponding 4 Time Blocks
 * After Bed is 3:00 AM – 6:30 AM
 * Before Dhuhr is 6:30 AM – 1:00 PM
 * After Dhuhr is 1:00 PM – 6:30 PM
 * Before Bed is 6:30 PM – 10:00 PM (and night rest)
 */
export function getTimeBlockForHour(hour: number): TimeBlockId {
  if (hour >= 6 && hour < 9) return 'wortschatz'; // 06:30 AM – 09:00 AM
  if (hour >= 9 && hour < 13) return 'grammatik'; // 09:00 AM – 01:00 PM
  if (hour >= 13 && hour < 17) return 'aktives_lesen'; // 01:00 PM – 04:30 PM
  return 'wiederholung'; // 04:30 PM – 06:30 PM & evening review
}

/**
 * Checks whether an Hourly Quran micro-session window has expired.
 * In the Islamic day starting at Maghrib, upcoming morning/afternoon hours are never over.
 * Only hours whose 60-minute interval has fully concluded in the current cycle are marked over.
 */
export function isHourlyQuranSessionOver(
  hour: number,
  referenceDate: Date = new Date()
): {
  isOver: boolean;
  isActive: boolean;
  isUpcoming: boolean;
  reason: string;
  endedAt: string;
} {
  const hourSeq = getHourIslamicSequence(hour);
  const currentSeq = getCurrentIslamicHourSequence(referenceDate);

  const hourEnd = (hour + 1) % 24;
  const hourEnd12 = hourEnd % 12 === 0 ? 12 : hourEnd % 12;
  const hourEndAmPm = hourEnd < 12 ? 'AM' : 'PM';
  const endedAt = `${hourEnd12.toString().padStart(2, '0')}:00 ${hourEndAmPm}`;

  if (currentSeq >= hourSeq + 1.0) {
    return {
      isOver: true,
      isActive: false,
      isUpcoming: false,
      reason: `Hourly Quran window (${endedAt}) concluded without completion. 10 ETB discipline fine due.`,
      endedAt
    };
  }

  if (currentSeq >= hourSeq && currentSeq < hourSeq + 1.0) {
    return {
      isOver: false,
      isActive: true,
      isUpcoming: false,
      reason: `Currently in active 1-hour Quran window (ends at ${endedAt}). Recite before window ends to avoid 10 ETB fine.`,
      endedAt
    };
  }

  return {
    isOver: false,
    isActive: false,
    isUpcoming: true,
    reason: `Upcoming hour in today's Islamic cycle. No fine applies.`,
    endedAt
  };
}

/**
 * Checks whether a calendar task is overdue.
 */
export function isCalendarTaskOver(
  task: CalendarScheduledTask,
  todayStr: string,
  referenceDate: Date = new Date()
): { isOver: boolean; reason: string; endedAt: string } {
  if (task.date < todayStr) {
    return {
      isOver: true,
      reason: `Scheduled date (${task.date}) has completely passed without completion.`,
      endedAt: `Passed on ${task.date}`
    };
  }

  if (task.date > todayStr) {
    return {
      isOver: false,
      reason: `Scheduled for future date (${task.date}).`,
      endedAt: `Due ${task.date}`
    };
  }

  // Same date: check if the time block window is over
  const blockStatus = isBlockTimeOver(task.timeBlockId, referenceDate);
  return {
    isOver: blockStatus.isOver,
    reason: blockStatus.reason,
    endedAt: blockStatus.endedAt
  };
}

/**
 * Calculates total punishments across time blocks and calendar tasks.
 */
export function calculateAllPunishments(
  timeBlocks: TimeBlock[],
  calendarTasks: CalendarScheduledTask[],
  paymentRecords: PunishmentPaymentRecord[] = [],
  todayStr: string = new Date().toISOString().split('T')[0],
  forceSimulateOverBlocks?: Partial<Record<TimeBlockId, boolean>>,
  studyTasks: StudyTask[] = [],
  historicalPenalties: HistoricalOverduePenalty[] = [],
  hourlyConfig?: HourlyQuranConfig,
  completedHourly: number[] = [],
  settledHourlyTaskIds: string[] = []
): PunishmentSummary {
  const overdueTasks: OverdueTaskItem[] = [];

  const blockPunishmentMap: Record<TimeBlockId, {
    incurredETB: number;
    outstandingETB: number;
    overdueCount: number;
    isOver: boolean;
  }> = {
    wortschatz: { incurredETB: 0, outstandingETB: 0, overdueCount: 0, isOver: false },
    grammatik: { incurredETB: 0, outstandingETB: 0, overdueCount: 0, isOver: false },
    aktives_lesen: { incurredETB: 0, outstandingETB: 0, overdueCount: 0, isOver: false },
    wiederholung: { incurredETB: 0, outstandingETB: 0, overdueCount: 0, isOver: false },
    before_bed: { incurredETB: 0, outstandingETB: 0, overdueCount: 0, isOver: false },
    after_bed: { incurredETB: 0, outstandingETB: 0, overdueCount: 0, isOver: false },
    before_dhuhr: { incurredETB: 0, outstandingETB: 0, overdueCount: 0, isOver: false },
    after_dhuhr: { incurredETB: 0, outstandingETB: 0, overdueCount: 0, isOver: false }
  };

  // 1. Evaluate TimeBlock Items (Current Day)
  timeBlocks.forEach(block => {
    const isSimulated = forceSimulateOverBlocks?.[block.id];
    const status = isBlockTimeOver(block.id, new Date(), isSimulated);
    blockPunishmentMap[block.id].isOver = status.isOver;

    if (status.isOver) {
      block.items.forEach(item => {
        if (!item.isCompletedToday) {
          const amount = item.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB;
          const isSettled = !!item.punishmentSettled;

          blockPunishmentMap[block.id].incurredETB += amount;
          if (!isSettled) {
            blockPunishmentMap[block.id].outstandingETB += amount;
            blockPunishmentMap[block.id].overdueCount += 1;
          }

          overdueTasks.push({
            id: item.id,
            source: 'timeblock',
            blockId: block.id,
            blockName: block.name,
            title: item.title,
            category: item.category,
            punishmentAmount: amount,
            punishmentSettled: isSettled,
            reason: status.reason,
            endedAt: status.endedAt,
            dateStr: todayStr,
            cycleLabel: `Today's Active Cycle (${todayStr})`,
            isHistorical: false,
            paidDate: item.punishmentPaidDate
          });
        }
      });
    }
  });

  // 2. Evaluate Calendar Scheduled Tasks
  calendarTasks.forEach(task => {
    if (!task.isCompleted) {
      const taskStatus = isCalendarTaskOver(task, todayStr);
      if (taskStatus.isOver) {
        const amount = task.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB;
        const isSettled = !!task.punishmentSettled;

        if (blockPunishmentMap[task.timeBlockId]) {
          blockPunishmentMap[task.timeBlockId].incurredETB += amount;
          if (!isSettled) {
            blockPunishmentMap[task.timeBlockId].outstandingETB += amount;
            blockPunishmentMap[task.timeBlockId].overdueCount += 1;
          }
        }

        overdueTasks.push({
          id: task.id,
          source: 'calendar',
          blockId: task.timeBlockId,
          blockName: getBlockDisplayName(task.timeBlockId),
          title: task.title,
          category: task.categoryLabel || task.category,
          punishmentAmount: amount,
          punishmentSettled: isSettled,
          reason: taskStatus.reason,
          endedAt: taskStatus.endedAt,
          dateStr: task.date,
          cycleLabel: task.date === todayStr ? `Today (${todayStr})` : `Calendar (${task.date})`,
          isHistorical: task.date < todayStr,
          paidDate: task.punishmentPaidDate
        });
      }
    }
  });

  // 3. Evaluate Software Engineering Deliverable Tasks (StudyTasks)
  studyTasks.forEach(task => {
    if (!task.isCompleted && task.deadlineDate && task.deadlineDate < todayStr) {
      const amount = task.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB;
      const isSettled = !!task.punishmentSettled;
      const assignedBlockId: TimeBlockId = task.scheduledTimeBlock || 'after_dhuhr';

      if (blockPunishmentMap[assignedBlockId]) {
        blockPunishmentMap[assignedBlockId].incurredETB += amount;
        if (!isSettled) {
          blockPunishmentMap[assignedBlockId].outstandingETB += amount;
          blockPunishmentMap[assignedBlockId].overdueCount += 1;
        }
      }

      overdueTasks.push({
        id: task.id,
        source: 'study',
        blockId: assignedBlockId,
        blockName: `Software Engineering (${task.courseCode})`,
        title: `[${task.courseCode}] ${task.title}`,
        category: task.type,
        punishmentAmount: amount,
        punishmentSettled: isSettled,
        reason: `Deadline (${task.deadlineDate}) passed without submission.`,
        endedAt: `Passed on ${task.deadlineDate}`,
        dateStr: task.deadlineDate,
        cycleLabel: `Assignment Overdue (${task.deadlineDate})`,
        isHistorical: true,
        paidDate: task.punishmentPaidDate
      });
    }
  });

  // 4. Evaluate Historical Unpaid Penalties from Previous Days (Preserved indefinitely until paid!)
  historicalPenalties.forEach(penalty => {
    if (!penalty.punishmentSettled) {
      if (blockPunishmentMap[penalty.blockId]) {
        blockPunishmentMap[penalty.blockId].incurredETB += penalty.punishmentAmount;
        blockPunishmentMap[penalty.blockId].outstandingETB += penalty.punishmentAmount;
        blockPunishmentMap[penalty.blockId].overdueCount += 1;
      }

      overdueTasks.push({
        id: penalty.id,
        source: penalty.source,
        blockId: penalty.blockId,
        blockName: `${penalty.blockName}`,
        title: penalty.taskTitle,
        category: penalty.category,
        punishmentAmount: penalty.punishmentAmount,
        punishmentSettled: false,
        reason: penalty.reason || `Discipline obligation from past day ${penalty.dateIncurred}.`,
        endedAt: `Incurred on ${penalty.dateIncurred}`,
        dateStr: penalty.dateIncurred,
        cycleLabel: `Past Day Debt (${penalty.dateIncurred})`,
        isHistorical: true,
        paidDate: penalty.paidDate
      });
    }
  });

  // 4b. Evaluate Hourly Quran Sessions (10 ETB fine for each expired uncompleted waking hour)
  if (hourlyConfig && hourlyConfig.enabled !== false) {
    const hourlySessions = generate24HourQuranSessions(hourlyConfig, completedHourly);
    const hourlyFineETB = hourlyConfig.punishmentPerMissedHour ?? DEFAULT_HOURLY_QURAN_PUNISHMENT_ETB;

    hourlySessions.forEach(session => {
      if (!session.isSleepingHour) {
        const hourStatus = isHourlyQuranSessionOver(session.hour, new Date());
        if (hourStatus.isOver && !session.isCompletedToday) {
          const taskId = `quran_hr_${session.hour}_${todayStr}`;
          const isSettled = settledHourlyTaskIds.includes(taskId);
          const blockId = getTimeBlockForHour(session.hour);

          if (blockPunishmentMap[blockId]) {
            blockPunishmentMap[blockId].incurredETB += hourlyFineETB;
            if (!isSettled) {
              blockPunishmentMap[blockId].outstandingETB += hourlyFineETB;
              blockPunishmentMap[blockId].overdueCount += 1;
            }
          }

          overdueTasks.push({
            id: taskId,
            source: 'quran_hourly',
            blockId,
            blockName: `Hourly Quran (${session.timeLabel})`,
            title: `Hourly Quran (${session.timeLabel}) - ${session.isConsolidationHour ? 'Full Page Recitation' : `Ayah ${session.ayahNumberFrom}–${session.ayahNumberTo}`}`,
            category: 'Quran',
            punishmentAmount: hourlyFineETB,
            punishmentSettled: isSettled,
            reason: hourStatus.reason,
            endedAt: hourStatus.endedAt,
            dateStr: todayStr,
            cycleLabel: `Hourly Quran (${session.timeLabel})`,
            isHistorical: false
          });
        }
      }
    });
  }

  // 5. Compute Totals
  const totalIncurredETB = overdueTasks.reduce((sum, t) => sum + t.punishmentAmount, 0);
  const totalSettledFromTasks = overdueTasks
    .filter(t => t.punishmentSettled)
    .reduce((sum, t) => sum + t.punishmentAmount, 0);

  const totalSettledFromLogs = paymentRecords.reduce((sum, r) => sum + r.amountETB, 0);
  const totalSettledETB = Math.max(totalSettledFromTasks, totalSettledFromLogs);

  const outstandingETB = overdueTasks
    .filter(t => !t.punishmentSettled)
    .reduce((sum, t) => sum + t.punishmentAmount, 0);

  const overdueCount = overdueTasks.filter(t => !t.punishmentSettled).length;

  return {
    totalIncurredETB,
    totalSettledETB,
    outstandingETB,
    overdueCount,
    overdueTasks,
    blockPunishmentMap
  };
}

/**
 * Safely rolls over 4 Time Blocks to a new Islamic day cycle:
 * 1. Captures any uncompleted tasks from the concluding cycle and archives them into historicalPenalties
 * 2. Resets isCompletedToday to false and tasbeehCount to 0 for the new day
 * 3. Does NOT eliminate any penalties record! Preserves all past debts until paid as Sadaqah.
 */
export function performTimeBlockDailyRollover(
  currentTimeBlocks: TimeBlock[],
  lastActiveDateStr: string,
  todayDateStr: string,
  existingHistoricalPenalties: HistoricalOverduePenalty[] = [],
  forceArchive: boolean = false,
  hourlyConfig?: HourlyQuranConfig,
  concludingCompletedHours: number[] = [],
  concludingSettledHourlyIds: string[] = []
): {
  updatedTimeBlocks: TimeBlock[];
  updatedHistoricalPenalties: HistoricalOverduePenalty[];
  archivedPenaltiesCount: number;
} {
  const newPenaltiesToArchive: HistoricalOverduePenalty[] = [];

  // If there was a previous cycle active or rollover is forced, archive any uncompleted items
  const shouldArchive = forceArchive || (Boolean(lastActiveDateStr) && lastActiveDateStr !== todayDateStr);
  const archiveDateKey = lastActiveDateStr || todayDateStr || new Date().toISOString().split('T')[0];

  if (shouldArchive) {
    currentTimeBlocks.forEach(block => {
      block.items.forEach(item => {
        if (!item.isCompletedToday) {
          // Check if this item is already recorded in unsettled historicalPenalties for that date
          const alreadyArchived = existingHistoricalPenalties.some(
            p => p.originalItemId === item.id && p.dateIncurred === archiveDateKey && !p.punishmentSettled
          );

          if (!alreadyArchived) {
            newPenaltiesToArchive.push({
              id: `hist_${item.id}_${archiveDateKey}_${Date.now()}`,
              source: 'timeblock',
              originalItemId: item.id,
              taskTitle: item.title,
              blockId: block.id,
              blockName: block.name,
              category: item.category,
              punishmentAmount: item.punishmentAmount ?? DEFAULT_PUNISHMENT_ETB,
              punishmentCurrency: 'ETB',
              punishmentSettled: !!item.punishmentSettled,
              dateIncurred: archiveDateKey,
              islamicDayLabel: `Cycle concluded at Maghrib (${archiveDateKey})`,
              reason: `Uncompleted in ${block.name} when Islamic day concluded at Maghrib on ${archiveDateKey}`
            });
          }
        }
      });
    });

    // Also archive uncompleted waking hours of Hourly Quran
    if (hourlyConfig && hourlyConfig.enabled !== false) {
      const hourlySessions = generate24HourQuranSessions(hourlyConfig, concludingCompletedHours);
      const hourlyFineETB = hourlyConfig.punishmentPerMissedHour ?? DEFAULT_HOURLY_QURAN_PUNISHMENT_ETB;

      hourlySessions.forEach(session => {
        if (!session.isSleepingHour && !concludingCompletedHours.includes(session.hour)) {
          const originalId = `quran_hr_${session.hour}_${archiveDateKey}`;
          const alreadyArchived = existingHistoricalPenalties.some(
            p => p.originalItemId === originalId && p.dateIncurred === archiveDateKey && !p.punishmentSettled
          );

          if (!alreadyArchived) {
            const isSettled = concludingSettledHourlyIds.includes(originalId);
            const blockId = getTimeBlockForHour(session.hour);
            newPenaltiesToArchive.push({
              id: `hist_quran_hr_${session.hour}_${archiveDateKey}_${Date.now()}`,
              source: 'quran_hourly',
              originalItemId: originalId,
              taskTitle: `Hourly Quran (${session.timeLabel}) - ${session.isConsolidationHour ? 'Full Page Recitation' : `Ayah ${session.ayahNumberFrom}–${session.ayahNumberTo}`}`,
              blockId,
              blockName: `Hourly Quran (${session.timeLabel})`,
              category: 'Quran',
              punishmentAmount: hourlyFineETB,
              punishmentCurrency: 'ETB',
              punishmentSettled: isSettled,
              dateIncurred: archiveDateKey,
              islamicDayLabel: `Cycle concluded at Maghrib (${archiveDateKey})`,
              reason: `Hourly Quran micro-session missed in cycle ${archiveDateKey} (${session.timeLabel}). 10 ETB discipline fine due.`
            });
          }
        }
      });
    }
  }

  // Reset completion checkmarks for the new day so the user can complete habits and schedule tasks anew
  const updatedTimeBlocks = currentTimeBlocks.map(block => ({
    ...block,
    items: block.items.map(item => ({
      ...item,
      isCompletedToday: false,
      tasbeehCount: 0,
      punishmentSettled: false,
      punishmentPaidDate: undefined,
      punishmentPaidNote: undefined
    }))
  }));

  return {
    updatedTimeBlocks,
    updatedHistoricalPenalties: [...newPenaltiesToArchive, ...existingHistoricalPenalties],
    archivedPenaltiesCount: newPenaltiesToArchive.length
  };
}

export function formatETB(amount: number): string {
  return `${amount.toLocaleString()} ETB`;
}

/**
 * Clear guidance on how to pay the discipline penalty in Ethiopian Birr.
 */
export const PAYMENT_METHODS_GUIDE = [
  {
    id: 'telebirr',
    name: 'Telebirr Mobile Money',
    badge: 'Fastest in Ethiopia 🇪🇹',
    icon: 'Smartphone',
    color: 'from-amber-500 to-amber-600',
    instructions: [
      'Open the Telebirr App on your phone, or dial *127# on Ethio Telecom.',
      'Select "Send Money" or "Pay / Donate".',
      'Transfer the exact penalty amount to a verified Ethiopian charity, orphan relief foundation (e.g. Mary Joy, local orphan fund), or a needy family.',
      'Save the SMS confirmation reference or screenshot as your record.',
      'Click "Mark as Paid / Settled" below to clear your accountability balance.'
    ]
  },
  {
    id: 'cbe_birr',
    name: 'CBE Birr / Commercial Bank of Ethiopia',
    badge: 'Bank Transfer 🏦',
    icon: 'Building2',
    color: 'from-purple-600 to-indigo-700',
    instructions: [
      'Open CBE Mobile Banking or CBE Birr App.',
      'Select "Transfer" -> enter account number for local masjid fund, student of knowledge sponsor fund, or local Islamic charity.',
      'Input the calculated penalty amount in Ethiopian Birr (ETB).',
      'In the transfer description/remark, write "Sadaqah / Kaffarah Procrastination".',
      'Record your payment confirmation below.'
    ]
  },
  {
    id: 'cash_sadaqah',
    name: 'Direct Cash to the Needy (Fuqara / Masakin)',
    badge: 'Immediate Sunnah 🤝',
    icon: 'HandHeart',
    color: 'from-emerald-600 to-teal-700',
    instructions: [
      'Withdraw the exact cash amount in Ethiopian Birr notes.',
      'Give it with sincerity and a smile directly to a local elderly person, destitute mother, or student in need in your area.',
      'Make intention: "O Allah, accept this charity as atonement for my negligence and bless my time with barakah."',
      'Mark as paid once handed over.'
    ]
  },
  {
    id: 'masjid_box',
    name: 'Local Masjid Sadaqah Box',
    badge: 'House of Allah 🕌',
    icon: 'Landmark',
    color: 'from-rose-500 to-pink-600',
    instructions: [
      'Before or after your next prayer (Maghrib, Isha, Fajr, Dhuhr, Asr), head to your local mosque.',
      'Place the cash into the designated Sadaqah / Masjid Maintenance / Orphan box.',
      'Ask Allah for steadfastness in your software studies and Quran memorization.'
    ]
  }
];
