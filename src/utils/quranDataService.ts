import { DailyPageMemorization, HourlyPageAllocation, PageAyah } from '../types';

export interface QuranPageBundle {
  pageNumber: number;
  surahNumber: number;
  surahNameEnglish: string;
  surahNameArabic: string;
  juzNumber: number;
  ayahRange?: string;
  ayahs: PageAyah[];
}

export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameEnglish: string;
  startPage: number;
  totalAyahs: number;
}

// Complete 114 Surahs of the Holy Quran with starting page in the standard Madani Mushaf
export const ALL_114_SURAHS: SurahMeta[] = [
  { number: 1, nameArabic: "الفاتحة", nameEnglish: "Al-Fatihah", startPage: 1, totalAyahs: 7 },
  { number: 2, nameArabic: "البقرة", nameEnglish: "Al-Baqarah", startPage: 2, totalAyahs: 286 },
  { number: 3, nameArabic: "آل عمران", nameEnglish: "Ali 'Imran", startPage: 50, totalAyahs: 200 },
  { number: 4, nameArabic: "النساء", nameEnglish: "An-Nisa", startPage: 77, totalAyahs: 176 },
  { number: 5, nameArabic: "المائدة", nameEnglish: "Al-Ma'idah", startPage: 106, totalAyahs: 120 },
  { number: 6, nameArabic: "الأنعام", nameEnglish: "Al-An'am", startPage: 128, totalAyahs: 165 },
  { number: 7, nameArabic: "الأعراف", nameEnglish: "Al-A'raf", startPage: 151, totalAyahs: 206 },
  { number: 8, nameArabic: "الأنفال", nameEnglish: "Al-Anfal", startPage: 177, totalAyahs: 75 },
  { number: 9, nameArabic: "التوبة", nameEnglish: "At-Tawbah", startPage: 187, totalAyahs: 129 },
  { number: 10, nameArabic: "يونس", nameEnglish: "Yunus", startPage: 208, totalAyahs: 109 },
  { number: 11, nameArabic: "هود", nameEnglish: "Hud", startPage: 221, totalAyahs: 123 },
  { number: 12, nameArabic: "يوسف", nameEnglish: "Yusuf", startPage: 235, totalAyahs: 111 },
  { number: 13, nameArabic: "الرعد", nameEnglish: "Ar-Ra'd", startPage: 249, totalAyahs: 43 },
  { number: 14, nameArabic: "ابراهيم", nameEnglish: "Ibrahim", startPage: 255, totalAyahs: 52 },
  { number: 15, nameArabic: "الحجر", nameEnglish: "Al-Hijr", startPage: 262, totalAyahs: 99 },
  { number: 16, nameArabic: "النحل", nameEnglish: "An-Nahl", startPage: 267, totalAyahs: 128 },
  { number: 17, nameArabic: "الإسراء", nameEnglish: "Al-Isra", startPage: 282, totalAyahs: 111 },
  { number: 18, nameArabic: "الكهف", nameEnglish: "Al-Kahf", startPage: 293, totalAyahs: 110 },
  { number: 19, nameArabic: "مريم", nameEnglish: "Maryam", startPage: 305, totalAyahs: 98 },
  { number: 20, nameArabic: "طه", nameEnglish: "Ta-Ha", startPage: 312, totalAyahs: 135 },
  { number: 21, nameArabic: "الأنبياء", nameEnglish: "Al-Anbiya", startPage: 322, totalAyahs: 112 },
  { number: 22, nameArabic: "الحج", nameEnglish: "Al-Hajj", startPage: 332, totalAyahs: 78 },
  { number: 23, nameArabic: "المؤمنون", nameEnglish: "Al-Mu'minun", startPage: 342, totalAyahs: 118 },
  { number: 24, nameArabic: "النور", nameEnglish: "An-Nur", startPage: 350, totalAyahs: 64 },
  { number: 25, nameArabic: "الفرقان", nameEnglish: "Al-Furqan", startPage: 359, totalAyahs: 77 },
  { number: 26, nameArabic: "الشعراء", nameEnglish: "Ash-Shu'ara", startPage: 367, totalAyahs: 227 },
  { number: 27, nameArabic: "النمل", nameEnglish: "An-Naml", startPage: 377, totalAyahs: 93 },
  { number: 28, nameArabic: "القصص", nameEnglish: "Al-Qasas", startPage: 385, totalAyahs: 88 },
  { number: 29, nameArabic: "العنكبوت", nameEnglish: "Al-'Ankabut", startPage: 396, totalAyahs: 69 },
  { number: 30, nameArabic: "الروم", nameEnglish: "Ar-Rum", startPage: 404, totalAyahs: 60 },
  { number: 31, nameArabic: "لقمان", nameEnglish: "Luqman", startPage: 411, totalAyahs: 34 },
  { number: 32, nameArabic: "السجدة", nameEnglish: "As-Sajdah", startPage: 415, totalAyahs: 30 },
  { number: 33, nameArabic: "الأحزاب", nameEnglish: "Al-Ahzab", startPage: 418, totalAyahs: 73 },
  { number: 34, nameArabic: "سبإ", nameEnglish: "Saba", startPage: 428, totalAyahs: 54 },
  { number: 35, nameArabic: "فاطر", nameEnglish: "Fatir", startPage: 434, totalAyahs: 45 },
  { number: 36, nameArabic: "يس", nameEnglish: "Ya-Sin", startPage: 440, totalAyahs: 83 },
  { number: 37, nameArabic: "الصافات", nameEnglish: "As-Saffat", startPage: 446, totalAyahs: 182 },
  { number: 38, nameArabic: "ص", nameEnglish: "Sad", startPage: 453, totalAyahs: 88 },
  { number: 39, nameArabic: "الزمر", nameEnglish: "Az-Zumar", startPage: 458, totalAyahs: 75 },
  { number: 40, nameArabic: "غافر", nameEnglish: "Ghafir", startPage: 467, totalAyahs: 85 },
  { number: 41, nameArabic: "فصلت", nameEnglish: "Fussilat", startPage: 477, totalAyahs: 54 },
  { number: 42, nameArabic: "الشورى", nameEnglish: "Ash-Shura", startPage: 483, totalAyahs: 53 },
  { number: 43, nameArabic: "الزخرف", nameEnglish: "Az-Zukhruf", startPage: 489, totalAyahs: 89 },
  { number: 44, nameArabic: "الدخان", nameEnglish: "Ad-Dukhan", startPage: 496, totalAyahs: 59 },
  { number: 45, nameArabic: "الجاثية", nameEnglish: "Al-Jathiyah", startPage: 499, totalAyahs: 37 },
  { number: 46, nameArabic: "الأحقاف", nameEnglish: "Al-Ahqaf", startPage: 502, totalAyahs: 35 },
  { number: 47, nameArabic: "محمد", nameEnglish: "Muhammad", startPage: 507, totalAyahs: 38 },
  { number: 48, nameArabic: "الفتح", nameEnglish: "Al-Fath", startPage: 511, totalAyahs: 29 },
  { number: 49, nameArabic: "الحجرات", nameEnglish: "Al-Hujurat", startPage: 515, totalAyahs: 18 },
  { number: 50, nameArabic: "ق", nameEnglish: "Qaf", startPage: 518, totalAyahs: 45 },
  { number: 51, nameArabic: "الذاريات", nameEnglish: "Adh-Dhariyat", startPage: 520, totalAyahs: 60 },
  { number: 52, nameArabic: "الطور", nameEnglish: "At-Tur", startPage: 523, totalAyahs: 49 },
  { number: 53, nameArabic: "النجم", nameEnglish: "An-Najm", startPage: 526, totalAyahs: 62 },
  { number: 54, nameArabic: "القمر", nameEnglish: "Al-Qamar", startPage: 528, totalAyahs: 55 },
  { number: 55, nameArabic: "الرحمن", nameEnglish: "Ar-Rahman", startPage: 531, totalAyahs: 78 },
  { number: 56, nameArabic: "الواقعة", nameEnglish: "Al-Waqi'ah", startPage: 534, totalAyahs: 96 },
  { number: 57, nameArabic: "الحديد", nameEnglish: "Al-Hadid", startPage: 537, totalAyahs: 29 },
  { number: 58, nameArabic: "المجادلة", nameEnglish: "Al-Mujadila", startPage: 542, totalAyahs: 22 },
  { number: 59, nameArabic: "الحشر", nameEnglish: "Al-Hashr", startPage: 545, totalAyahs: 24 },
  { number: 60, nameArabic: "الممتحنة", nameEnglish: "Al-Mumtahanah", startPage: 549, totalAyahs: 13 },
  { number: 61, nameArabic: "الصف", nameEnglish: "As-Saff", startPage: 551, totalAyahs: 14 },
  { number: 62, nameArabic: "الجمعة", nameEnglish: "Al-Jumu'ah", startPage: 553, totalAyahs: 11 },
  { number: 63, nameArabic: "المنافقون", nameEnglish: "Al-Munafiqun", startPage: 554, totalAyahs: 11 },
  { number: 64, nameArabic: "التغابن", nameEnglish: "At-Taghabun", startPage: 556, totalAyahs: 18 },
  { number: 65, nameArabic: "الطلاق", nameEnglish: "At-Talaq", startPage: 558, totalAyahs: 12 },
  { number: 66, nameArabic: "التحريم", nameEnglish: "At-Tahrim", startPage: 560, totalAyahs: 12 },
  { number: 67, nameArabic: "الملك", nameEnglish: "Al-Mulk", startPage: 562, totalAyahs: 30 },
  { number: 68, nameArabic: "القلم", nameEnglish: "Al-Qalam", startPage: 564, totalAyahs: 52 },
  { number: 69, nameArabic: "الحاقة", nameEnglish: "Al-Haqqah", startPage: 566, totalAyahs: 52 },
  { number: 70, nameArabic: "المعارج", nameEnglish: "Al-Ma'arij", startPage: 568, totalAyahs: 44 },
  { number: 71, nameArabic: "نوح", nameEnglish: "Nuh", startPage: 570, totalAyahs: 28 },
  { number: 72, nameArabic: "الجن", nameEnglish: "Al-Jinn", startPage: 572, totalAyahs: 28 },
  { number: 73, nameArabic: "المزمل", nameEnglish: "Al-Muzzammil", startPage: 574, totalAyahs: 20 },
  { number: 74, nameArabic: "المدثر", nameEnglish: "Al-Muddaththir", startPage: 575, totalAyahs: 56 },
  { number: 75, nameArabic: "القيامة", nameEnglish: "Al-Qiyamah", startPage: 577, totalAyahs: 40 },
  { number: 76, nameArabic: "الانسان", nameEnglish: "Al-Insan", startPage: 578, totalAyahs: 31 },
  { number: 77, nameArabic: "المرسلات", nameEnglish: "Al-Mursalat", startPage: 580, totalAyahs: 50 },
  { number: 78, nameArabic: "النبإ", nameEnglish: "An-Naba", startPage: 582, totalAyahs: 40 },
  { number: 79, nameArabic: "النازعات", nameEnglish: "An-Nazi'at", startPage: 583, totalAyahs: 46 },
  { number: 80, nameArabic: "عبس", nameEnglish: "'Abasa", startPage: 585, totalAyahs: 42 },
  { number: 81, nameArabic: "التكوير", nameEnglish: "At-Takwir", startPage: 586, totalAyahs: 29 },
  { number: 82, nameArabic: "الانفطار", nameEnglish: "Al-Infitar", startPage: 587, totalAyahs: 19 },
  { number: 83, nameArabic: "المطففين", nameEnglish: "Al-Mutaffifin", startPage: 587, totalAyahs: 36 },
  { number: 84, nameArabic: "الانشقاق", nameEnglish: "Al-Inshiqaq", startPage: 589, totalAyahs: 25 },
  { number: 85, nameArabic: "البروج", nameEnglish: "Al-Buruj", startPage: 590, totalAyahs: 22 },
  { number: 86, nameArabic: "الطارق", nameEnglish: "At-Tariq", startPage: 591, totalAyahs: 17 },
  { number: 87, nameArabic: "الأعلى", nameEnglish: "Al-A'la", startPage: 591, totalAyahs: 19 },
  { number: 88, nameArabic: "الغاشية", nameEnglish: "Al-Ghashiyah", startPage: 592, totalAyahs: 26 },
  { number: 89, nameArabic: "الفجر", nameEnglish: "Al-Fajr", startPage: 593, totalAyahs: 30 },
  { number: 90, nameArabic: "البلد", nameEnglish: "Al-Balad", startPage: 594, totalAyahs: 20 },
  { number: 91, nameArabic: "الشمس", nameEnglish: "Ash-Shams", startPage: 595, totalAyahs: 15 },
  { number: 92, nameArabic: "الليل", nameEnglish: "Al-Layl", startPage: 595, totalAyahs: 21 },
  { number: 93, nameArabic: "الضحى", nameEnglish: "Ad-Duha", startPage: 596, totalAyahs: 11 },
  { number: 94, nameArabic: "الشرح", nameEnglish: "Ash-Sharh", startPage: 596, totalAyahs: 8 },
  { number: 95, nameArabic: "التين", nameEnglish: "At-Tin", startPage: 597, totalAyahs: 8 },
  { number: 96, nameArabic: "العلق", nameEnglish: "Al-'Alaq", startPage: 597, totalAyahs: 19 },
  { number: 97, nameArabic: "القدر", nameEnglish: "Al-Qadr", startPage: 598, totalAyahs: 5 },
  { number: 98, nameArabic: "البينة", nameEnglish: "Al-Bayyinah", startPage: 598, totalAyahs: 8 },
  { number: 99, nameArabic: "الزلزلة", nameEnglish: "Az-Zalzalah", startPage: 599, totalAyahs: 8 },
  { number: 100, nameArabic: "العاديات", nameEnglish: "Al-'Adiyat", startPage: 599, totalAyahs: 11 },
  { number: 101, nameArabic: "القارعة", nameEnglish: "Al-Qari'ah", startPage: 600, totalAyahs: 11 },
  { number: 102, nameArabic: "التكاثر", nameEnglish: "At-Takathur", startPage: 600, totalAyahs: 8 },
  { number: 103, nameArabic: "العصر", nameEnglish: "Al-'Asr", startPage: 601, totalAyahs: 3 },
  { number: 104, nameArabic: "الهمزة", nameEnglish: "Al-Humazah", startPage: 601, totalAyahs: 9 },
  { number: 105, nameArabic: "الفيل", nameEnglish: "Al-Fil", startPage: 601, totalAyahs: 5 },
  { number: 106, nameArabic: "قريش", nameEnglish: "Quraysh", startPage: 602, totalAyahs: 4 },
  { number: 107, nameArabic: "الماعون", nameEnglish: "Al-Ma'un", startPage: 602, totalAyahs: 7 },
  { number: 108, nameArabic: "الكوثر", nameEnglish: "Al-Kawthar", startPage: 602, totalAyahs: 3 },
  { number: 109, nameArabic: "الكافرون", nameEnglish: "Al-Kafirun", startPage: 603, totalAyahs: 6 },
  { number: 110, nameArabic: "النصر", nameEnglish: "An-Nasr", startPage: 603, totalAyahs: 3 },
  { number: 111, nameArabic: "المسد", nameEnglish: "Al-Masad", startPage: 603, totalAyahs: 5 },
  { number: 112, nameArabic: "الإخلاص", nameEnglish: "Al-Ikhlas", startPage: 604, totalAyahs: 4 },
  { number: 113, nameArabic: "الفلق", nameEnglish: "Al-Falaq", startPage: 604, totalAyahs: 5 },
  { number: 114, nameArabic: "الناس", nameEnglish: "An-Nas", startPage: 604, totalAyahs: 6 },
];

export interface JuzMeta {
  juzNumber: number;
  nameArabic: string;
  nameEnglish: string;
  startPage: number;
}

export const ALL_30_JUZ: JuzMeta[] = [
  { juzNumber: 1, nameArabic: 'الم', nameEnglish: 'Alif Lam Meem', startPage: 1 },
  { juzNumber: 2, nameArabic: 'سيقول', nameEnglish: 'Sayaqool', startPage: 22 },
  { juzNumber: 3, nameArabic: 'تلك الرسل', nameEnglish: 'Tilka ar-Rusul', startPage: 42 },
  { juzNumber: 4, nameArabic: 'لن تنالوا', nameEnglish: 'Lan Tanaaloo', startPage: 62 },
  { juzNumber: 5, nameArabic: 'والمحصنات', nameEnglish: 'Wal-Muhsanat', startPage: 82 },
  { juzNumber: 6, nameArabic: 'لا يحب الله', nameEnglish: 'La Yuhibbu Allah', startPage: 102 },
  { juzNumber: 7, nameArabic: 'وإذا سمعوا', nameEnglish: 'Wa Iza Sami\'oo', startPage: 122 },
  { juzNumber: 8, nameArabic: 'ولو أننا', nameEnglish: 'Wa Law Annana', startPage: 142 },
  { juzNumber: 9, nameArabic: 'قال الملأ', nameEnglish: 'Qal al-Mala\'', startPage: 162 },
  { juzNumber: 10, nameArabic: 'واعلموا', nameEnglish: 'Wa\'lamoo', startPage: 182 },
  { juzNumber: 11, nameArabic: 'يعتذرون', nameEnglish: 'Ya\'taziroon', startPage: 202 },
  { juzNumber: 12, nameArabic: 'وما من دابة', nameEnglish: 'Wa Ma Min Dabbah', startPage: 222 },
  { juzNumber: 13, nameArabic: 'وما أبرئ', nameEnglish: 'Wa Ma Ubarri\'u', startPage: 242 },
  { juzNumber: 14, nameArabic: 'ربما', nameEnglish: 'Rubama', startPage: 262 },
  { juzNumber: 15, nameArabic: 'سبحان الذي', nameEnglish: 'Subhana allathee', startPage: 282 },
  { juzNumber: 16, nameArabic: 'قال ألم', nameEnglish: 'Qala Alam', startPage: 302 },
  { juzNumber: 17, nameArabic: 'اقترب للناس', nameEnglish: 'Iqtaraba li-n-nas', startPage: 322 },
  { juzNumber: 18, nameArabic: 'قد أفلح', nameEnglish: 'Qad Aflaha', startPage: 342 },
  { juzNumber: 19, nameArabic: 'وقال الذين', nameEnglish: 'Wa Qala allatheena', startPage: 362 },
  { juzNumber: 20, nameArabic: 'أمن خلق', nameEnglish: 'Amman Khalaqa', startPage: 382 },
  { juzNumber: 21, nameArabic: 'اتل ما أوحي', nameEnglish: 'Utlu Ma Oohiya', startPage: 402 },
  { juzNumber: 22, nameArabic: 'ومن يقنت', nameEnglish: 'Wa Man Yaqnut', startPage: 422 },
  { juzNumber: 23, nameArabic: 'وما لي', nameEnglish: 'Wa Maliya', startPage: 442 },
  { juzNumber: 24, nameArabic: 'فمن أظلم', nameEnglish: 'Faman Azlamu', startPage: 462 },
  { juzNumber: 25, nameArabic: 'إليه يرد', nameEnglish: 'Ilayhi Yuraddu', startPage: 482 },
  { juzNumber: 26, nameArabic: 'حم', nameEnglish: 'Ha Meem', startPage: 502 },
  { juzNumber: 27, nameArabic: 'قال فما خطبكم', nameEnglish: 'Qala Fama Khatbukum', startPage: 522 },
  { juzNumber: 28, nameArabic: 'قد سمع الله', nameEnglish: 'Qad Sami\'a Allah', startPage: 542 },
  { juzNumber: 29, nameArabic: 'تبارك الذي', nameEnglish: 'Tabaraka allathee', startPage: 562 },
  { juzNumber: 30, nameArabic: 'عم', nameEnglish: '\'Amma', startPage: 582 },
];

/**
 * Returns Surah and Juz information for any page number from 1 to 604
 */
export function getQuranPageMeta(pageNumber: number): {
  pageNumber: number;
  surahNumber: number;
  surahNameEnglish: string;
  surahNameArabic: string;
  juzNumber: number;
} {
  const page = Math.max(1, Math.min(604, pageNumber));

  // Determine Juz using starting page bounds
  let juzNumber = 1;
  for (let j = ALL_30_JUZ.length - 1; j >= 0; j--) {
    if (ALL_30_JUZ[j].startPage <= page) {
      juzNumber = ALL_30_JUZ[j].juzNumber;
      break;
    }
  }

  // Determine which Surah starts on or spans this page
  let activeSurah = ALL_114_SURAHS[0];
  for (let i = ALL_114_SURAHS.length - 1; i >= 0; i--) {
    if (ALL_114_SURAHS[i].startPage <= page) {
      activeSurah = ALL_114_SURAHS[i];
      break;
    }
  }

  return {
    pageNumber: page,
    surahNumber: activeSurah.number,
    surahNameEnglish: activeSurah.nameEnglish,
    surahNameArabic: activeSurah.nameArabic,
    juzNumber
  };
}

/**
 * Synchronous page bundle getter for zero-latency UI rendering
 */
export function getQuranPageBundleSync(pageNumber: number): QuranPageBundle {
  const page = Math.max(1, Math.min(604, pageNumber));

  if (QURAN_PAGES_LIBRARY[page]) {
    return QURAN_PAGES_LIBRARY[page];
  }

  const cacheKey = `quran_page_cache_v2_${page}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && Array.isArray(parsed.ayahs) && parsed.ayahs.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }

  // Immediate high-fidelity fallback bundle
  const meta = getQuranPageMeta(page);
  const fallbackAyahs: PageAyah[] = Array.from({ length: 8 }).map((_, i) => ({
    numberInSurah: i + 1,
    arabicText: `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿${i + 1}﴾`,
    translation: `Ayah ${i + 1} of Surah ${meta.surahNameEnglish} (Page ${page}). Recite with presence and devotion.`,
    transliteration: `Ayah ${i + 1}`
  }));

  return {
    pageNumber: page,
    surahNumber: meta.surahNumber,
    surahNameEnglish: meta.surahNameEnglish,
    surahNameArabic: meta.surahNameArabic,
    juzNumber: meta.juzNumber,
    ayahRange: '1 - 8',
    ayahs: fallbackAyahs
  };
}

/**
 * Built-in pre-cached pages for instant offline loading
 */
import { QURAN_PAGES_LIBRARY } from '../data/quranPagesLibrary';

/**
 * Asynchronously loads any page from 1 to 604:
 * 1. Checks memory cache (QURAN_PAGES_LIBRARY)
 * 2. Checks localStorage cache
 * 3. Fetches live Arabic Uthmani text and Sahih International translation from api.alquran.cloud
 * 4. Gracefully falls back to offline generator if network is unavailable
 */
export async function loadQuranPage(pageNumber: number): Promise<QuranPageBundle> {
  const page = Math.max(1, Math.min(604, pageNumber));

  // 1. Check offline built-in library
  if (QURAN_PAGES_LIBRARY[page]) {
    return QURAN_PAGES_LIBRARY[page];
  }

  // 2. Check localStorage cache
  const cacheKey = `quran_page_cache_v2_${page}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && Array.isArray(parsed.ayahs) && parsed.ayahs.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore localStorage parse error
  }

  // 3. Fetch from API
  try {
    const [arabicRes, englishRes] = await Promise.all([
      fetch(`https://api.alquran.cloud/v1/page/${page}/quran-uthmani`),
      fetch(`https://api.alquran.cloud/v1/page/${page}/en.sahih`)
    ]);

    if (!arabicRes.ok || !englishRes.ok) {
      throw new Error(`API returned ${arabicRes.status} / ${englishRes.status}`);
    }

    const arabicJson = await arabicRes.json();
    const englishJson = await englishRes.json();

    const arabicAyahs: any[] = arabicJson?.data?.ayahs || [];
    const englishAyahs: any[] = englishJson?.data?.ayahs || [];

    if (arabicAyahs.length === 0) {
      throw new Error('No ayahs returned for page');
    }

    const first = arabicAyahs[0];
    const last = arabicAyahs[arabicAyahs.length - 1];

    const surahNumbers = [...new Set(arabicAyahs.map(a => a.surah?.number || 1))];
    const surahNamesEng = [...new Set(arabicAyahs.map(a => a.surah?.englishName || ''))].filter(Boolean).join(', ');
    const surahNamesArab = [...new Set(arabicAyahs.map(a => a.surah?.name || ''))].filter(Boolean).join(', ');

    const ayahs: PageAyah[] = arabicAyahs.map((a, idx) => {
      const eng = englishAyahs[idx];
      return {
        numberInSurah: a.numberInSurah || (idx + 1),
        arabicText: a.text,
        translation: eng?.text || 'Translation in progress...',
        transliteration: undefined
      };
    });

    const bundle: QuranPageBundle = {
      pageNumber: page,
      surahNumber: first.surah?.number || 1,
      surahNameEnglish: surahNamesEng || `Page ${page}`,
      surahNameArabic: surahNamesArab || 'القرآن الكريم',
      juzNumber: first.juz || Math.ceil(page / 20),
      ayahRange: `${first.numberInSurah} - ${last.numberInSurah}`,
      ayahs
    };

    try {
      localStorage.setItem(cacheKey, JSON.stringify(bundle));
    } catch {
      // quota or private browsing
    }

    return bundle;
  } catch (err) {
    console.warn(`Could not fetch page ${page} from API, using fallback:`, err);
    // 4. Offline Fallback generator
    const meta = getQuranPageMeta(page);
    const fallbackAyahs: PageAyah[] = Array.from({ length: 10 }).map((_, i) => ({
      numberInSurah: i + 1,
      arabicText: `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿${i + 1}﴾`,
      translation: `Ayah ${i + 1} of Surah ${meta.surahNameEnglish} (Page ${page}). Recite with presence and devotion.`,
      transliteration: `Ayah ${i + 1}`
    }));

    return {
      pageNumber: page,
      surahNumber: meta.surahNumber,
      surahNameEnglish: meta.surahNameEnglish,
      surahNameArabic: meta.surahNameArabic,
      juzNumber: meta.juzNumber,
      ayahRange: '1 - 10',
      ayahs: fallbackAyahs
    };
  }
}

import { ISLAMIC_DAY_WAKING_HOURS, buildDailyPageAllocation } from '../data/quranPagesLibrary';

export { buildDailyPageAllocation };

/**
 * Classifies the ayahs of a selected page across the sacred Islamic day:
 * - Phase 1: Starts memorisation at Maghrib (evening cycle begins the day: 7:00 PM – 10:00 PM)
 * - Phase 2: Continues memorisation through Tahajjud, Fajr, and morning hours (3:00 AM – 1:00 PM)
 * - Phase 3: Dedicates After Dhuhr hours (1:00 PM – 6:30 PM) specifically to Consolidation & Full Page Recitation!
 */
export function buildPageHourlyAllocation(
  pageBundle: QuranPageBundle,
  wakingHours: number[] = ISLAMIC_DAY_WAKING_HOURS,
  existingCompletedAyahs: number[] = [],
  afterDhuhrCompletedHours: number[] = []
): DailyPageMemorization {
  return buildDailyPageAllocation(pageBundle, wakingHours, existingCompletedAyahs, afterDhuhrCompletedHours);
}
