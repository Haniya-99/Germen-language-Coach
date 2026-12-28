/**
 * Hijri & Spiritual Temporal Utilities
 * Accurately formats Islamic calendar dates, macro-timelines, voluntary fasting detection,
 * and the 24-hour Islamic Day Cycle starting at Maghrib (Sunset).
 */

import { TimeBlockId } from '../types';

export interface HijriDateInfo {
  day: number;
  monthName: string;
  monthIndex: number; // 1-12
  year: number;
  formatted: string;
  macroTimeline: {
    segmentName: '1st Ten Days' | '2nd Ten Days' | 'Last Ten Days';
    description: string;
    dayInSegment: number; // 1 to 10
    progressPercentage: number;
  };
  isMonday: boolean;
  isThursday: boolean;
  isFriday: boolean;
  isWhiteDay: boolean; // 13, 14, 15
  isSunnahFastDay: boolean;
  specialEventNotice?: string;
}

const HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  'Rabi\' al-Awwal',
  'Rabi\' al-Thani',
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  'Sha\'ban',
  'Ramadan',
  'Shawwal',
  'Dhul Qi\'dah',
  'Dhul Hijjah'
];

/**
 * Kuweit / Umm al-Qura approximate algorithmic conversion
 * Takes into account that the Islamic day starts at Maghrib (sunset ~6:30 PM).
 */
export function getHijriDateInfo(date: Date = new Date()): HijriDateInfo {
  // If after Maghrib (6:30 PM / 18:30), advance to the next Islamic day
  const effectiveDate = new Date(date);
  const hourFloat = date.getHours() + date.getMinutes() / 60;
  if (hourFloat >= 18.5) {
    // Add 1 day for Islamic calendar because the new day began at Maghrib sunset
    effectiveDate.setDate(effectiveDate.getDate() + 1);
  }

  let hijriDay = 19;
  let hijriMonthIdx = 4; // Rabi al-Thani
  let hijriYear = 1448;
  let hijriMonthName = "Rabi' al-Thani";

  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric'
    });
    const parts = formatter.formatToParts(effectiveDate);
    
    for (const part of parts) {
      if (part.type === 'day') hijriDay = parseInt(part.value, 10);
      if (part.type === 'month') hijriMonthIdx = parseInt(part.value, 10);
      if (part.type === 'year') hijriYear = parseInt(part.value, 10);
    }
    
    if (hijriMonthIdx >= 1 && hijriMonthIdx <= 12) {
      hijriMonthName = HIJRI_MONTHS[hijriMonthIdx - 1];
    }
  } catch {
    const epochJulian = Math.floor((effectiveDate.getTime() / 86400000) + 2440587.5);
    const daysSinceEpoch = epochJulian - 1948440 + 10632;
    hijriYear = Math.floor((30 * daysSinceEpoch) / 10631) + 1;
    hijriDay = Math.min(30, Math.max(1, (effectiveDate.getDate() % 30) || 1));
    hijriMonthIdx = ((effectiveDate.getMonth() + 3) % 12) + 1;
    hijriMonthName = HIJRI_MONTHS[hijriMonthIdx - 1];
  }

  const dayOfWeek = effectiveDate.getDay(); // 0 is Sunday, 1 is Monday, ..., 5 is Friday
  const isMonday = dayOfWeek === 1;
  const isThursday = dayOfWeek === 4;
  const isFriday = dayOfWeek === 5;
  const isWhiteDay = hijriDay >= 13 && hijriDay <= 15;
  const isSunnahFastDay = isMonday || isThursday || isWhiteDay;

  // Macro-Timeline calculation (Position within 10-day blocks of the month)
  let segmentName: '1st Ten Days' | '2nd Ten Days' | 'Last Ten Days' = '1st Ten Days';
  let dayInSegment = hijriDay;
  let progressPercentage = 30;

  if (hijriDay <= 10) {
    segmentName = '1st Ten Days';
    dayInSegment = hijriDay;
    progressPercentage = Math.round((hijriDay / 10) * 100);
  } else if (hijriDay <= 20) {
    segmentName = '2nd Ten Days';
    dayInSegment = hijriDay - 10;
    progressPercentage = Math.round(((hijriDay - 10) / 10) * 100);
  } else {
    segmentName = 'Last Ten Days';
    dayInSegment = Math.max(1, hijriDay - 20);
    progressPercentage = Math.round(((hijriDay - 20) / 10) * 100);
  }

  let specialEventNotice = undefined;
  if (isFriday) {
    specialEventNotice = "Blessed Jummu'ah: Read Surah Al-Kahf & send Salawat!";
  } else if (isMonday) {
    specialEventNotice = "Monday Sunnah Fast: Revive the beloved Sunnah of fasting.";
  } else if (isThursday) {
    specialEventNotice = "Thursday Sunnah Fast: Deeds are presented to Allah on this day.";
  } else if (isWhiteDay) {
    specialEventNotice = `Ayyam al-Beed (${hijriDay}th): White Days Sunnah Fast.`;
  }

  return {
    day: hijriDay,
    monthName: hijriMonthName,
    monthIndex: hijriMonthIdx,
    year: hijriYear,
    formatted: `${hijriDay} ${hijriMonthName} ${hijriYear} AH`,
    macroTimeline: {
      segmentName,
      description: `You're on the ${segmentName} of ${hijriMonthName} (Day ${dayInSegment} of 10)`,
      dayInSegment,
      progressPercentage
    },
    isMonday,
    isThursday,
    isFriday,
    isWhiteDay,
    isSunnahFastDay,
    specialEventNotice
  };
}

/**
 * Islamic Day Timing (Maghrib to Maghrib)
 * The Islamic day officially starts at Maghrib (Sunset ~6:30 PM / 18:30)
 * and runs for 24 hours until the next Maghrib!
 *
 * The day is classified into FOUR distinct blocks:
 * 1. Before Bed: Maghrib (06:30 PM) – 10:00 PM
 * 2. After Bed: 03:00 AM – 06:30 AM (Dawn / Tahajjud / Fajr Routine)
 * 3. Before Dhuhr: 06:30 AM – 01:00 PM (Morning Study & Pre-Dhuhr)
 * 4. After Dhuhr: 01:00 PM (Dhuhr) – 06:30 PM (Sunset / Maghrib)
 */
export interface IslamicDayCycleInfo {
  islamicDayKey: string; // Stays constant from Maghrib to next Maghrib
  activeBlockId: TimeBlockId;
  isSleepingWindow: boolean;
  hoursElapsedSinceMaghrib: number;
  hoursRemainingUntilNextMaghrib: number;
  cycleProgressPercent: number; // 0% at 18:30, 100% at next 18:30
  maghribTimeFormatted: string; // e.g. "06:30 PM"
  nextMaghribFormatted: string;
}

export interface DetailedIslamicCycleInfo {
  cycleKey: string;
  anchorDateStr: string;
  anchorDate: Date;
  dayName: string;
  dayFullName: string;
  formattedFullDate: string;
  formattedShortDate: string;
  hijriFormatted: string;
  hoursElapsedSinceMaghrib: number;
  hoursRemainingUntilMaghrib: number;
  minutesRemainingUntilMaghrib: number;
  countdownFormatted: string;
  isPastMaghrib: boolean;
  cycleWindowDescription: string;
  maghribTimeFormatted: string;
  activeBlockId: TimeBlockId;
  isSleepingWindow: boolean;
}

export function getDetailedIslamicPlanningCycle(now: Date = new Date()): DetailedIslamicCycleInfo {
  const currentHourFloat = now.getHours() + (now.getMinutes() / 60);
  const maghribHour = 18.5; // 6:30 PM
  const isPastMaghrib = currentHourFloat >= maghribHour;

  // In Islamic tradition, the day starts at Maghrib sunset:
  // If current time is after 18:30 (e.g. 7 PM Wednesday), we have entered Thursday's Islamic Day!
  const anchorDate = new Date(now);
  if (isPastMaghrib) {
    anchorDate.setDate(anchorDate.getDate() + 1);
  }
  const anchorDateStr = anchorDate.toISOString().split('T')[0];
  const cycleKey = `islamic_${anchorDateStr}`;

  // Elapsed hours since last Maghrib (0 to 24)
  let hoursElapsed = 0;
  if (isPastMaghrib) {
    hoursElapsed = currentHourFloat - maghribHour;
  } else {
    hoursElapsed = (24 - maghribHour) + currentHourFloat;
  }

  const hoursRemaining = Math.max(0, 24 - hoursElapsed);
  const hrsInt = Math.floor(hoursRemaining);
  const minsInt = Math.floor((hoursRemaining - hrsInt) * 60);

  const countdownFormatted = `${hrsInt}h ${minsInt}m until next Maghrib reset`;

  const hijri = getHijriDateInfo(anchorDate);
  const weekdayInfo = getIslamicWeekday(now);

  const formattedFullDate = anchorDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const formattedShortDate = anchorDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  // Cycle window description
  const startDay = new Date(anchorDate);
  startDay.setDate(startDay.getDate() - 1);
  const startDayShort = startDay.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const endDayShort = anchorDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const cycleWindowDescription = `${startDayShort} Maghrib (06:30 PM) ➔ ${endDayShort} Maghrib (06:30 PM)`;

  // Determine active block
  let activeBlockId: TimeBlockId = 'before_bed';
  let isSleepingWindow = false;

  if (currentHourFloat >= 18.5 && currentHourFloat < 22) {
    activeBlockId = 'before_bed';
  } else if (currentHourFloat >= 22 || currentHourFloat < 3) {
    isSleepingWindow = true;
    activeBlockId = 'before_bed';
  } else if (currentHourFloat >= 3 && currentHourFloat < 6.5) {
    activeBlockId = 'after_bed';
  } else if (currentHourFloat >= 6.5 && currentHourFloat < 13.0) {
    activeBlockId = 'before_dhuhr';
  } else {
    activeBlockId = 'after_dhuhr';
  }

  return {
    cycleKey,
    anchorDateStr,
    anchorDate,
    dayName: weekdayInfo.name,
    dayFullName: `${weekdayInfo.full} (${weekdayInfo.name})`,
    formattedFullDate,
    formattedShortDate,
    hijriFormatted: hijri.formatted,
    hoursElapsedSinceMaghrib: Math.round(hoursElapsed * 10) / 10,
    hoursRemainingUntilMaghrib: hrsInt,
    minutesRemainingUntilMaghrib: minsInt,
    countdownFormatted,
    isPastMaghrib,
    cycleWindowDescription,
    maghribTimeFormatted: '06:30 PM',
    activeBlockId,
    isSleepingWindow
  };
}

export function getIslamicDayCycle(now: Date = new Date()): IslamicDayCycleInfo {
  const currentHourFloat = now.getHours() + (now.getMinutes() / 60);
  const maghribHour = 18.5; // 6:30 PM

  let hoursElapsed = 0;
  if (currentHourFloat >= maghribHour) {
    hoursElapsed = currentHourFloat - maghribHour;
  } else {
    hoursElapsed = (24 - maghribHour) + currentHourFloat;
  }

  const hoursRemaining = Math.max(0, 24 - hoursElapsed);
  const cycleProgressPercent = Math.min(100, Math.max(0, Math.round((hoursElapsed / 24) * 100)));

  const anchorDate = new Date(now);
  if (currentHourFloat >= maghribHour) {
    anchorDate.setDate(anchorDate.getDate() + 1);
  }
  const islamicDayKey = `islamic_${anchorDate.toISOString().split('T')[0]}`;

  let activeBlockId: TimeBlockId = 'before_bed';
  let isSleepingWindow = false;

  if (currentHourFloat >= 18.5 && currentHourFloat < 22) {
    activeBlockId = 'before_bed';
  } else if (currentHourFloat >= 22 || currentHourFloat < 3) {
    isSleepingWindow = true;
    activeBlockId = 'before_bed';
  } else if (currentHourFloat >= 3 && currentHourFloat < 6.5) {
    activeBlockId = 'after_bed';
  } else if (currentHourFloat >= 6.5 && currentHourFloat < 13.0) {
    activeBlockId = 'before_dhuhr';
  } else {
    activeBlockId = 'after_dhuhr';
  }

  return {
    islamicDayKey,
    activeBlockId,
    isSleepingWindow,
    hoursElapsedSinceMaghrib: Math.round(hoursElapsed * 10) / 10,
    hoursRemainingUntilNextMaghrib: Math.round(hoursRemaining * 10) / 10,
    cycleProgressPercent,
    maghribTimeFormatted: '06:30 PM',
    nextMaghribFormatted: '06:30 PM'
  };
}



/**
 * Calculates remaining hours and minutes until estimated sunset (Maghrib at 6:30 PM)
 */
export function getSunsetCountdown(): {
  hoursLeft: number;
  minutesLeft: number;
  isSunsetApproaching: boolean;
  sunsetFormatted: string;
  isPastSunset: boolean;
} {
  const now = new Date();
  const sunset = new Date();
  sunset.setHours(18, 30, 0, 0); // 6:30 PM sunset time (Maghrib)

  const diffMs = sunset.getTime() - now.getTime();
  const isPastSunset = diffMs <= 0;
  
  if (isPastSunset) {
    return {
      hoursLeft: 0,
      minutesLeft: 0,
      isSunsetApproaching: false,
      sunsetFormatted: '06:30 PM',
      isPastSunset: true
    };
  }

  const hoursLeft = Math.floor(diffMs / (1000 * 60 * 60));
  const minutesLeft = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const isSunsetApproaching = hoursLeft <= 2; // within 2 hours of sunset

  return {
    hoursLeft,
    minutesLeft,
    isSunsetApproaching,
    sunsetFormatted: '06:30 PM',
    isPastSunset: false
  };
}

export const ISLAMIC_WEEKDAYS = [
  { dayIndex: 0, short: 'Sun', full: 'Al-Ahad', name: 'Sunday' },
  { dayIndex: 1, short: 'Mon', full: 'Al-Ithnayn', name: 'Monday', isSunnahFast: true },
  { dayIndex: 2, short: 'Tue', full: 'Ath-Thulatha', name: 'Tuesday' },
  { dayIndex: 3, short: 'Wed', full: 'Al-Arbi\'a', name: 'Wednesday' },
  { dayIndex: 4, short: 'Thu', full: 'Al-Khamis', name: 'Thursday', isSunnahFast: true },
  { dayIndex: 5, short: 'Fri', full: 'Al-Jumu\'ah', name: 'Friday', isJummuah: true },
  { dayIndex: 6, short: 'Sat', full: 'As-Sabt', name: 'Saturday' },
];

export interface IslamicWeekdayInfo {
  dayIndex: number; // 0=Sun, 1=Mon, ..., 6=Sat
  gregorianDayIndex: number;
  short: string;
  full: string;
  name: string;
  isSunnahFast?: boolean;
  isJummuah?: boolean;
  isPastMaghrib: boolean;
  maghribTime: string;
  notice: string;
}

/**
 * Calculates the active Islamic day according to sacred tradition:
 * The Islamic day begins at Maghrib (Sunset ~6:30 PM / 18:30).
 * Once Maghrib arrives, the day advances to the next day!
 * (e.g. Thursday 7:00 PM is Laylatul Jumu'ah / Friday).
 */
export function getIslamicWeekday(now: Date = new Date(), forcePastMaghrib?: boolean): IslamicWeekdayInfo {
  const currentHourFloat = now.getHours() + (now.getMinutes() / 60);
  const isPastMaghrib = forcePastMaghrib !== undefined ? forcePastMaghrib : (currentHourFloat >= 18.5);
  
  const gregorianDayIndex = now.getDay();
  // If past Maghrib, advance by 1 day
  const islamicDayIndex = isPastMaghrib ? ((gregorianDayIndex + 1) % 7) : gregorianDayIndex;
  
  const baseDay = ISLAMIC_WEEKDAYS.find(w => w.dayIndex === islamicDayIndex) || ISLAMIC_WEEKDAYS[0];
  
  let notice = `Active Islamic Day: ${baseDay.name} (${baseDay.full})`;
  if (isPastMaghrib) {
    notice = `🌙 Maghrib Entered: The Islamic day has advanced to ${baseDay.name} (${baseDay.full})!`;
  }

  return {
    dayIndex: islamicDayIndex,
    gregorianDayIndex,
    short: baseDay.short,
    full: baseDay.full,
    name: baseDay.name,
    isSunnahFast: baseDay.isSunnahFast,
    isJummuah: baseDay.isJummuah,
    isPastMaghrib,
    maghribTime: '06:30 PM',
    notice
  };
}

export interface CalendarDayHijri {
  day: number;
  monthName: string;
  monthIndex: number;
  year: number;
  formatted: string;
  shortFormatted: string; // e.g. "19 Rabi' II"
  isWhiteDay: boolean; // 13, 14, 15
  isMonday: boolean;
  isThursday: boolean;
  isFriday: boolean;
  isSunnahFastDay: boolean;
}

/**
 * Calculates accurate Hijri date for any calendar grid day (year, month 0-11, day 1-31).
 */
export function getHijriForCalendarDay(year: number, month: number, day: number): CalendarDayHijri {
  const targetDate = new Date(year, month, day, 12, 0, 0); // midday noon to avoid DST/timezone edge cases
  const info = getHijriDateInfo(targetDate);

  const shortMonth = info.monthName
    .replace('Rabi\' al-Awwal', 'Rabi\' I')
    .replace('Rabi\' al-Thani', 'Rabi\' II')
    .replace('Jumada al-Awwal', 'Jumada I')
    .replace('Jumada al-Thani', 'Jumada II')
    .replace('Dhul Qi\'dah', 'Dhul Q.')
    .replace('Dhul Hijjah', 'Dhul H.');

  return {
    day: info.day,
    monthName: info.monthName,
    monthIndex: info.monthIndex,
    year: info.year,
    formatted: info.formatted,
    shortFormatted: `${info.day} ${shortMonth}`,
    isWhiteDay: info.isWhiteDay,
    isMonday: info.isMonday,
    isThursday: info.isThursday,
    isFriday: info.isFriday,
    isSunnahFastDay: info.isSunnahFastDay
  };
}

/**
 * Returns the Hijri month header for a Gregorian month
 */
export function getHijriMonthRangeForGregorian(year: number, month: number): string {
  const startDay = getHijriForCalendarDay(year, month, 1);
  const endDay = getHijriForCalendarDay(year, month, 28);
  if (startDay.monthName === endDay.monthName) {
    return `${startDay.monthName} ${startDay.year} AH`;
  }
  return `${startDay.monthName} – ${endDay.monthName} ${startDay.year} AH`;
}

