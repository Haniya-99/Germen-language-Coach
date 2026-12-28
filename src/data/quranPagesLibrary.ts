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

export const QURAN_PAGES_LIBRARY: Record<number, QuranPageBundle> = {
  562: {
    pageNumber: 562,
    surahNumber: 67,
    surahNameEnglish: 'Al-Mulk',
    surahNameArabic: 'الملك',
    juzNumber: 29,
    ayahRange: '1 - 12',
    ayahs: [
      {
        numberInSurah: 1,
        arabicText: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
        translation: 'Blessed is He in whose hand is dominion, and He is over all things competent.',
        transliteration: 'Tabāraka allaḏī biyadihi al-mulku wahuwa \'alā kulli shay\'in qadīr'
      },
      {
        numberInSurah: 2,
        arabicText: 'الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ',
        translation: '[He] who created death and life to test you [as to] which of you is best in deed — and He is the Exalted in Might, the Forgiving.',
        transliteration: 'Alladhī khalaqa al-mawta wal-ḥayāta liyabluwakum ayyukum aḥsanu \'amalā'
      },
      {
        numberInSurah: 3,
        arabicText: 'الَّذِي خَلَقَ سَبْعَ سَمَاوَاتٍ طِبَاقًا ۖ مَّا تَرَىٰ فِي خَلْقِ الرَّحْمَٰنِ مِن تَفَاوُتٍ ۖ فَارْجِعِ الْبَصَرَ هَلْ تَرَىٰ مِن فُطُورٍ',
        translation: '[And] who created seven heavens in layers. You see no flaw in the creation of the Most Merciful. So turn your vision again; do you see any break?',
        transliteration: 'Alladhī khalaqa sab\'a samāwātin ṭibāqā'
      },
      {
        numberInSurah: 4,
        arabicText: 'ثُمَّ ارْجِعِ الْبَصَرَ كَرَّتَيْنِ يَنقَلِبْ إِلَيْكَ الْبَصَرُ خَاسِئًا وَهُوَ حَسِيرٌ',
        translation: 'Then look again and again: your sight will return to you humbled and weary.',
        transliteration: 'Thumma irji\'i al-baṣara karratayni yanqalib ilayka al-baṣaru khāsi\'an wahuwa ḥasīr'
      },
      {
        numberInSurah: 5,
        arabicText: 'وَلَقَدْ زَيَّنَّا السَّمَاءَ الدُّنْيَا بِمَصَابِيحَ وَجَعَلْنَاهَا رُجُومًا لِّلشَّيَاطِينِ ۖ وَأَعْتَدْنَا لَهُمْ عَذَابَ السَّعِيرِ',
        translation: 'And We have certainly beautified the nearest heaven with lamps and have made from them what is driven by devils and have prepared for them the punishment of the Blaze.',
        transliteration: 'Walaqad zayyannā as-samā\'a ad-dunyā bimaṣābīḥ'
      },
      {
        numberInSurah: 6,
        arabicText: 'وَلِلَّذِينَ كَفَرُوا بِرَبِّهِمْ عَذَابُ جَهَنَّمَ ۖ وَبِئْسَ الْمَصِيرُ',
        translation: 'And for those who disbelieved in their Lord is the punishment of Hell, and wretched is the destination.',
        transliteration: 'Walilladhīna kafarū birabbihim \'adhābu jahannama wabi\'sa al-maṣīr'
      },
      {
        numberInSurah: 7,
        arabicText: 'إِذَا أُلْقُوا فِيهَا سَمِعُوا لَهَا شَهِيقًا وَهِيَ تَفُورُ',
        translation: 'When they are thrown into it, they hear from it a dreadful inhaling while it boils up.',
        transliteration: 'Idhā ulqū fīhā sami\'ū lahā shahīqan wahiya tafūr'
      },
      {
        numberInSurah: 8,
        arabicText: 'تَكَادُ تَمَيَّزُ مِنَ الْغَيْظِ ۖ كُلَّمَا أُلْقِيَ فِيهَا فَوْجٌ سَأَلَهُمْ خَزَنَتُهَا أَلَمْ يَأْتِكُمْ نَذِيرٌ',
        translation: 'It almost bursts with rage. Every time a company is thrown into it, its keepers ask them: "Did there not come to you a warner?"',
        transliteration: 'Takādu tamayyazu mina al-ghayẓ'
      },
      {
        numberInSurah: 9,
        arabicText: 'قَالُوا بَلَىٰ قَدْ جَاءَنَا نَذِيرٌ فَكَذَّبْنَا وَقُلْنَا مَا نَزَّلَ اللَّهُ مِن شَيْءٍ إِنْ أَنتُمْ إِلَّا فِي ضَلَالٍ كَبِيرٍ',
        translation: 'They will say: "Yes, a warner had come to us, but we denied and said, \'Allah has not sent down anything. You are not but in great error.\'"',
        transliteration: 'Qālū balā qad jā\'anā nadhīr'
      },
      {
        numberInSurah: 10,
        arabicText: 'وَقَالُوا لَوْ كُنَّا نَسْمَعُ أَوْ نَعْقِلُ مَا كُنَّا فِي أَصْحَابِ السَّعِيرِ',
        translation: 'And they will say: "If only we had been listening or reasoning, we would not be among the companions of the Blaze."',
        transliteration: 'Waqālū law kunnā nasma\'u aw na\'qilu mā kunnā fī aṣḥābi as-sa\'īr'
      },
      {
        numberInSurah: 11,
        arabicText: 'فَاعْتَرَفُوا بِذَنبِهِمْ فَسُحْقًا لِّأَصْحَابِ السَّعِيرِ',
        translation: 'And they will confess their sin, so a removal for the companions of the Blaze.',
        transliteration: 'Fa\'tarafū bidhanbihim fasuḥqan li\'aṣḥābi as-sa\'īr'
      },
      {
        numberInSurah: 12,
        arabicText: 'إِنَّ الَّذِينَ يَخْشَوْنَ رَبَّهُم بِالْغَيْبِ لَهُم مَّغْفِرَةٌ وَأَجْرٌ كَبِيرٌ',
        translation: 'Indeed, those who fear their Lord unseen will have forgiveness and great reward.',
        transliteration: 'Inna alladhīna yakhshawna rabbahum bil-ghaybi lahum maghfiratun wa\'ajrun kabīr'
      }
    ]
  },
  293: {
    pageNumber: 293,
    surahNumber: 18,
    surahNameEnglish: 'Al-Kahf',
    surahNameArabic: 'الكهف',
    juzNumber: 15,
    ayahRange: '1 - 10',
    ayahs: [
      {
        numberInSurah: 1,
        arabicText: 'الْحَمْدُ لِلَّهِ الَّذِي أَنزَلَ عَلَىٰ عَبْدِهِ الْكِتَابَ وَلَمْ يَجْعَل لَّهُ عِوَجًا ۜ',
        translation: '[All] praise is [due] to Allah, who has sent down upon His Servant the Book and has not made therein any deviance.',
        transliteration: 'Al-ḥamdu lillāhi alladhī anzala \'alā \'abdihi al-kitāba'
      },
      {
        numberInSurah: 2,
        arabicText: 'قَيِّمًا لِّيُنذِرَ بَأْسًا شَدِيدًا مِّن لَّدُنْهُ وَيُبَشِّرَ الْمُؤْمِنِينَ الَّذِينَ يَعْمَلُونَ الصَّالِحَاتِ أَنَّ لَهُمْ أَجْرًا حَسَنًا',
        translation: '[He has made it] straight, to warn of severe punishment from Him and to give good tidings to the believers.',
        transliteration: 'Qayyiman liyundhira ba\'san shadīdan min ladunhu'
      },
      {
        numberInSurah: 3,
        arabicText: 'مَّاكِثِينَ فِيهِ أَبَدًا',
        translation: 'In which they will remain forever.',
        transliteration: 'Mākithīna fīhi abadā'
      },
      {
        numberInSurah: 4,
        arabicText: 'وَيُنذِرَ الَّذِينَ قَالُوا اتَّخَذَ اللَّهُ وَلَدًا',
        translation: 'And to warn those who say, "Allah has taken a son."',
        transliteration: 'Wayundhira alladhīna qālū ittakhaḏa Allāhu waladā'
      },
      {
        numberInSurah: 5,
        arabicText: 'مَّا لَهُم بِهِ مِنْ عِلْمٍ وَلَا لِآبَائِهِمْ ۚ كَبُرَتْ كَلِمَةً تَخْرُجُ مِنْ أَفْوَاهِهِمْ ۚ إِن يَقُولُونَ إِلَّا كَذِبًا',
        translation: 'They have no knowledge thereof, nor did their fathers. Grave is the word that comes out of their mouths.',
        transliteration: 'Mā lahum bihi min \'ilmin walā li\'ābā\'ihim'
      },
      {
        numberInSurah: 10,
        arabicText: 'إِذْ أَوَى الْفِتْيَةُ إِلَى الْكَهْفِ فَقَالُوا رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
        translation: 'When the youths retreated to the cave and said: "Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance."',
        transliteration: 'Idh awā al-fityatu ilā al-kahfi faqālū rabbanā ātinā min ladunka raḥmah'
      }
    ]
  },
  531: {
    pageNumber: 531,
    surahNumber: 55,
    surahNameEnglish: 'Ar-Rahman',
    surahNameArabic: 'الرحمن',
    juzNumber: 27,
    ayahRange: '1 - 25',
    ayahs: [
      {
        numberInSurah: 1,
        arabicText: 'الرَّحْمَٰنُ',
        translation: 'The Most Merciful',
        transliteration: 'Ar-Raḥmān'
      },
      {
        numberInSurah: 2,
        arabicText: 'عَلَّمَ الْقُرْآنَ',
        translation: 'Taught the Quran',
        transliteration: '\'Allama al-Qur\'ān'
      },
      {
        numberInSurah: 3,
        arabicText: 'خَلَقَ الْإِنسَانَ',
        translation: 'Created man',
        transliteration: 'Khalaqa al-insān'
      },
      {
        numberInSurah: 4,
        arabicText: 'عَلَّمَهُ الْبَيَانَ',
        translation: 'And taught him clear speech and expression.',
        transliteration: '\'Allamahu al-bayān'
      },
      {
        numberInSurah: 5,
        arabicText: 'الشَّمْسُ وَالْقَمَرُ بِحُسْبَانٍ',
        translation: 'The sun and the moon move by precise calculation.',
        transliteration: 'Ash-shamsu wal-qamaru biḥusbān'
      },
      {
        numberInSurah: 6,
        arabicText: 'وَالنَّجْمُ وَالشَّجَرُ يَسْجُدَانِ',
        translation: 'And the stars and trees prostrate.',
        transliteration: 'Wan-najmu wash-shajaru yasjudān'
      },
      {
        numberInSurah: 7,
        arabicText: 'وَالسَّمَاءَ رَفَعَهَا وَوَضَعَ الْمِيزَانَ',
        translation: 'And the heaven He raised and imposed the balance.',
        transliteration: 'Was-samā\'a rafa\'ahā wawaḍa\'a al-mīzān'
      },
      {
        numberInSurah: 8,
        arabicText: 'أَلَّا تَطْغَوْا فِي الْمِيزَانِ',
        translation: 'That you not transgress in the balance.',
        transliteration: 'Allā taṭghaw fī al-mīzān'
      },
      {
        numberInSurah: 13,
        arabicText: 'فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ',
        translation: 'So which of the favors of your Lord would you deny?',
        transliteration: 'Fabi\'ayyi ālā\'i rabbikumā tukadhdhibān'
      }
    ]
  },
  604: {
    pageNumber: 604,
    surahNumber: 112,
    surahNameEnglish: 'Al-Ikhlas, Al-Falaq & An-Nas',
    surahNameArabic: 'الإخلاص والمعوذتين',
    juzNumber: 30,
    ayahRange: 'All',
    ayahs: [
      {
        numberInSurah: 1,
        arabicText: 'قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ﴿٤﴾',
        translation: 'Say: He is Allah, [who is] One. Allah, the Eternal Refuge. He neither begets nor is born, Nor is there to Him any equivalent.',
        transliteration: 'Qul huwa Allāhu aḥad'
      },
      {
        numberInSurah: 2,
        arabicText: 'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾',
        translation: 'Say: I seek refuge in the Lord of daybreak. From the evil of that which He created. And from the evil of darkness when it settles.',
        transliteration: 'Qul a\'ūḏu birabbi al-falaq'
      },
      {
        numberInSurah: 3,
        arabicText: 'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾',
        translation: 'Say: I seek refuge in the Lord of mankind. The Sovereign of mankind. The God of mankind. From the evil of the retreating whisperer.',
        transliteration: 'Qul a\'ūḏu birabbi an-nās'
      }
    ]
  }
};

export const ISLAMIC_DAY_WAKING_HOURS: number[] = [
  19, 20, 21,       // 🌙 Phase 1: Maghrib Evening Memorization Start (7:00 PM – 10:00 PM)
  3, 4, 5, 6, 7, 8, 9, 10, 11, 12, // 🕊️ Phase 2: Dawn & Morning Memorization (3:00 AM – 1:00 PM)
  13, 14, 15, 16, 17, 18           // ☀️ Phase 3: After Dhuhr Consolidation & Full Page Recitation (1:00 PM – 6:30 PM)
];

/**
 * Classifies the ayahs of a selected page across the sacred Islamic day:
 * - Phase 1: Starts memorisation at Maghrib (evening cycle begins the day: 7:00 PM – 10:00 PM)
 * - Phase 2: Continues memorisation through Tahajjud, Fajr, and morning hours (3:00 AM – 1:00 PM)
 * - Phase 3: Dedicates After Dhuhr hours (1:00 PM – 6:30 PM) specifically to Consolidation & Full Page Recitation!
 */
export function buildDailyPageAllocation(
  pageBundle: QuranPageBundle,
  wakingHours: number[] = ISLAMIC_DAY_WAKING_HOURS,
  existingCompletedAyahs: number[] = [],
  afterDhuhrCompletedHours: number[] = []
): DailyPageMemorization {
  const ayahs = pageBundle.ayahs || [];
  const totalAyahs = ayahs.length;

  // 1. Strictly order hours according to the sacred Islamic day cycle
  const maghribHours = (wakingHours.filter(h => h >= 19 && h <= 21).length > 0 
    ? wakingHours.filter(h => h >= 19 && h <= 21) 
    : [19, 20, 21]).sort((a, b) => a - b);
  
  const morningHours = (wakingHours.filter(h => h >= 3 && h <= 12).length > 0 
    ? wakingHours.filter(h => h >= 3 && h <= 12) 
    : [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).sort((a, b) => a - b);
    
  const afterDhuhrHours = (wakingHours.filter(h => h >= 13 && h <= 18).length > 0 
    ? wakingHours.filter(h => h >= 13 && h <= 18) 
    : [13, 14, 15, 16, 17, 18]).sort((a, b) => a - b);

  // 2. Determine verse allocation between Maghrib evening & Morning
  // Maghrib starts the page: memorizes initial ~30-35% of the page
  const maghribAyahTarget = totalAyahs <= 3 
    ? Math.max(1, Math.min(totalAyahs, 2)) 
    : Math.max(1, Math.min(totalAyahs, Math.ceil(totalAyahs * 0.35)));

  const maghribAyahsPerHour = Math.max(1, Math.ceil(maghribAyahTarget / maghribHours.length));
  
  const remainingMorningAyahs = totalAyahs - maghribAyahTarget;
  const morningAyahsPerHour = remainingMorningAyahs > 0 
    ? Math.max(1, Math.ceil(remainingMorningAyahs / morningHours.length)) 
    : 1;

  const hourlyAllocations: HourlyPageAllocation[] = [];
  let currentAyahIdx = 0;

  // Helper to format hour label
  const formatTime = (h: number) => {
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    const ampm = h < 12 ? 'AM' : 'PM';
    return `${hour12.toString().padStart(2, '0')}:00 ${ampm}`;
  };

  // ==============================================================
  // 🌙 PHASE 1: MAGHRIB START (Initial Verses Memorisation)
  // ==============================================================
  for (let i = 0; i < maghribHours.length; i++) {
    const hour = maghribHours[i];
    const timeLabel = formatTime(hour);

    if (currentAyahIdx < maghribAyahTarget && currentAyahIdx < totalAyahs) {
      const chunk = ayahs.slice(currentAyahIdx, Math.min(maghribAyahTarget, currentAyahIdx + maghribAyahsPerHour));
      const ayahNumbers = chunk.map(a => a.numberInSurah);
      const isCompleted = ayahNumbers.every(n => existingCompletedAyahs.includes(n));

      hourlyAllocations.push({
        hour,
        timeLabel,
        phase: 'maghrib_start',
        phaseLabel: i === 0 
          ? '🌙 Maghrib Start: Initial Verses Memorisation' 
          : '🌙 Evening Memorisation: Verse Solidification',
        ayahNumbers,
        arabicSnippet: chunk.map(a => a.arabicText).join(' ۝ '),
        translationSnippet: chunk.map(a => `${a.numberInSurah}. ${a.translation}`).join(' '),
        isCompleted,
        isConsolidation: false
      });

      currentAyahIdx += chunk.length;
    } else {
      // Solidify the Maghrib evening verses before sleep
      const eveningChunk = ayahs.slice(0, Math.max(1, currentAyahIdx));
      const ayahNumbers = eveningChunk.map(a => a.numberInSurah);
      const isCompleted = ayahNumbers.every(n => existingCompletedAyahs.includes(n));

      hourlyAllocations.push({
        hour,
        timeLabel,
        phase: 'maghrib_start',
        phaseLabel: '🌙 Evening Bedtime Lock: Maghrib Verses Review',
        ayahNumbers,
        arabicSnippet: eveningChunk.map(a => a.arabicText).join(' ۝ '),
        translationSnippet: `Consolidate verses ${ayahNumbers.join(', ')} of Page ${pageBundle.pageNumber} before sleep so they solidify in your memory overnight.`,
        isCompleted,
        isConsolidation: false
      });
    }
  }

  // ==============================================================
  // 🕊️ PHASE 2: DAWN & MORNING (Verse Memorisation & Completion)
  // ==============================================================
  for (let i = 0; i < morningHours.length; i++) {
    const hour = morningHours[i];
    const timeLabel = formatTime(hour);

    if (currentAyahIdx < totalAyahs) {
      const chunk = ayahs.slice(currentAyahIdx, Math.min(totalAyahs, currentAyahIdx + morningAyahsPerHour));
      const ayahNumbers = chunk.map(a => a.numberInSurah);
      const isCompleted = ayahNumbers.every(n => existingCompletedAyahs.includes(n));

      const isFajr = hour === 5 || hour === 4 || hour === 3;
      hourlyAllocations.push({
        hour,
        timeLabel,
        phase: 'dawn_morning',
        phaseLabel: isFajr 
          ? '🕊️ Tahajjud & Fajr: High-Focus Memorisation' 
          : '🕊️ Morning Barakah: Verse Memorisation',
        ayahNumbers,
        arabicSnippet: chunk.map(a => a.arabicText).join(' ۝ '),
        translationSnippet: chunk.map(a => `${a.numberInSurah}. ${a.translation}`).join(' '),
        isCompleted,
        isConsolidation: false
      });

      currentAyahIdx += chunk.length;
    } else {
      // Pre-Dhuhr locking of the entire memorized page
      const allNumbers = ayahs.map(a => a.numberInSurah);
      const isCompleted = allNumbers.every(n => existingCompletedAyahs.includes(n));

      hourlyAllocations.push({
        hour,
        timeLabel,
        phase: 'dawn_morning',
        phaseLabel: '🕊️ Pre-Dhuhr Full Page Locking & Verification',
        ayahNumbers: allNumbers,
        arabicSnippet: 'رَبِّ زِدْنِي عِلْمًا • تَثْبِيتُ مَا تَمَّ حِفْظُهُ قَبْلَ صَلَاةِ الظُّهْر 🌸',
        translationSnippet: `Review all memorized verses of Page ${pageBundle.pageNumber} (${pageBundle.surahNameEnglish}) before midday Dhuhr prayer so the whole page is linked seamlessly.`,
        isCompleted,
        isConsolidation: false
      });
    }
  }

  // ==============================================================
  // ☀️ PHASE 3: AFTER DHUHR (Consolidation & Full Page Recitation)
  // ==============================================================
  const allPageAyahNumbers = Array.from({ length: totalAyahs }, (_, idx) => ayahs[idx]?.numberInSurah || (idx + 1));

  for (let i = 0; i < afterDhuhrHours.length; i++) {
    const hour = afterDhuhrHours[i];
    const timeLabel = formatTime(hour);
    const isHourDone = afterDhuhrCompletedHours.includes(hour);

    hourlyAllocations.push({
      hour,
      timeLabel,
      phase: 'after_dhuhr_consolidation',
      phaseLabel: `☀️ After Dhuhr: Consolidation & Full Page Recitation (${timeLabel})`,
      ayahNumbers: allPageAyahNumbers,
      arabicSnippet: 'مُرَاجَعَةٌ وَتَثْبِيت • تِلَاوَة الصَّفْحَة كَامِلَة عَنْ ظَهْرِ قَلْب 🌸',
      translationSnippet: `Dedicated After Dhuhr Consolidation: Recite all ${totalAyahs} memorized verses of Page ${pageBundle.pageNumber} (${pageBundle.surahNameEnglish}) smoothly from memory in your prayer and afternoon study.`,
      isCompleted: isHourDone,
      isConsolidation: true
    });
  }

  const allAyahsDone = existingCompletedAyahs.length >= totalAyahs;

  return {
    id: `page_${pageBundle.pageNumber}_${Date.now()}`,
    pageNumber: pageBundle.pageNumber,
    surahNumber: pageBundle.surahNumber,
    surahNameEnglish: pageBundle.surahNameEnglish,
    surahNameArabic: pageBundle.surahNameArabic,
    juzNumber: pageBundle.juzNumber,
    ayahs,
    totalAyahsOnPage: totalAyahs,
    completedAyahNumbers: existingCompletedAyahs,
    hourlyAllocations,
    isPageCompleted: allAyahsDone,
    repeatTargetPerAyah: 5,
    dateAssigned: new Date().toISOString().split('T')[0],
    afterDhuhrCompletedHours,
    afterDhuhrRecitationsCount: afterDhuhrCompletedHours.length
  };
}

export const DEFAULT_PAGE_MEMORIZATION: DailyPageMemorization = buildDailyPageAllocation(
  QURAN_PAGES_LIBRARY[562],
  ISLAMIC_DAY_WAKING_HOURS,
  [1, 2, 3, 4] // initial memorized verses
);
