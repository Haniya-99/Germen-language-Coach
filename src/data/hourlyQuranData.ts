import { HourlyQuranConfig, HourlyAyahItem, DailyPageMemorization } from '../types';
import { getQuranPageBundleSync } from '../utils/quranDataService';

export const DEFAULT_HOURLY_QURAN_CONFIG: HourlyQuranConfig = {
  enabled: true,
  sleepStartHour: 22, // 10:00 PM (22:00)
  sleepEndHour: 3,    // 03:00 AM (Tahajjud time)
  ayahsPerHour: 1,    // 1 or 2 ayahs
  activeSurahNumber: 67,
  surahNameEnglish: 'Al-Mulk',
  surahNameArabic: 'الملك',
  activePageNumber: 562,
  syncWithDailyPage: true,
  punishmentPerMissedHour: 10,
  punishmentCurrency: 'ETB'
};

export interface SurahAyahBundle {
  surahNumber: number;
  surahNameEnglish: string;
  surahNameArabic: string;
  totalAyahs: number;
  ayahPairs: {
    from: number;
    to: number;
    arabicText: string;
    translation: string;
    tadabbur: string;
    audioUrl?: string;
  }[];
}

export const HOURLY_SURAHS_LIBRARY: Record<number, SurahAyahBundle> = {
  67: {
    surahNumber: 67,
    surahNameEnglish: 'Al-Mulk',
    surahNameArabic: 'الملك',
    totalAyahs: 30,
    ayahPairs: [
      {
        from: 1,
        to: 2,
        arabicText: 'تَبَارَكَ الَّذِي بِيَدِهِ الْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ ﴿١﴾ الَّذِي خَلَقَ الْمَوْتَ وَالْحَيَاةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ الْعَزِيزُ الْغَفُورُ ﴿٢﴾',
        translation: 'Blessed is He in whose hand is dominion, and He is over all things competent — Who created death and life to test you as to which of you is best in deed — and He is the Exalted in Might, the Forgiving.',
        tadabbur: 'Notice the divine metric is "Ahsanu \'Amala" (best in sincerity and excellence), not merely greatest in quantity. Apply this Ihsan to every line of code you write and every prayer you stand for.'
      },
      {
        from: 3,
        to: 4,
        arabicText: 'الَّذِي خَلَقَ سَبْعَ سَمَاوَاتٍ طِبَاقًا ۖ مَّا تَرَىٰ فِي خَلْقِ الرَّحْمَٰنِ مِن تَفَاوُتٍ ۖ فَارْجِعِ الْبَصَرَ هَلْ تَرَىٰ مِن فُطُورٍ ﴿٣﴾ ثُمَّ ارْجِعِ الْبَصَرَ كَرَّتَيْنِ يَنقَلِبْ إِلَيْكَ الْبَصَرُ خَاسِئًا وَهُوَ حَسِيرٌ ﴿٤﴾',
        translation: 'Who created seven heavens in layers. You see no flaw in the creation of the Most Merciful. So turn your vision again; do you see any break? Then look again and again: your sight will return to you humbled and weary.',
        tadabbur: 'The universe is engineered with zero flaws, absolute harmony, and breathtaking precision. Contemplate the Supreme Architect of reality.'
      },
      {
        from: 5,
        to: 6,
        arabicText: 'وَلَقَدْ زَيَّنَّا السَّمَاءَ الدُّنْيَا بِمَصَابِيحَ وَجَعَلْنَاهَا رُجُومًا لِّلشَّيَاطِينِ ۖ وَأَعْتَدْنَا لَهُمْ عَذَابَ السَّعِيرِ ﴿٥﴾ وَلِلَّذِينَ كَفَرُوا بِرَبِّهِمْ عَذَابُ جَهَنَّمَ ۖ وَبِئْسَ الْمَصِيرُ ﴿٦﴾',
        translation: 'And We have certainly beautified the nearest heaven with lamps and have made from them what is driven by devils... And for those who disbelieved in their Lord is the punishment of Hell, and wretched is the destination.',
        tadabbur: 'The stars illuminate the dark expanse of night just as the light of revelation illuminates the human heart in times of perplexity.'
      },
      {
        from: 7,
        to: 8,
        arabicText: 'إِذَا أُلْقُوا فِيهَا سَمِعُوا لَهَا شَهِيقًا وَهِيَ تَفُورُ ﴿٧﴾ تَكَادُ تَمَيَّزُ مِنَ الْغَيْظِ ۖ كُلَّمَا أُلْقِيَ فِيهَا فَوْجٌ سَأَلَهُمْ خَزَنَتُهَا أَلَمْ يَأْتِكُمْ نَذِيرٌ ﴿٨﴾',
        translation: 'When they are thrown into it, they hear from it a dreadful inhaling while it boils up. It almost bursts with rage. Every time a company is thrown into it, its keepers ask them: "Did there not come to you a warner?"',
        tadabbur: 'A solemn reminder to re-align intentions today. Every breath in this world is a second chance to return to Allah in repentance.'
      },
      {
        from: 9,
        to: 11,
        arabicText: 'قَالُوا بَلَىٰ قَدْ جَاءَنَا نَذِيرٌ فَكَذَّبْنَا وَقُلْنَا مَا نَزَّلَ اللَّهُ مِن شَيْءٍ إِنْ أَنتُمْ إِلَّا فِي ضَلَالٍ كَبِيرٍ ﴿٩﴾ وَقَالُوا لَوْ كُنَّا نَسْمَعُ أَوْ نَعْقِلُ مَا كُنَّا فِي أَصْحَابِ السَّعِيرِ ﴿١٠﴾ فَاعْتَرَفُوا بِذَنبِهِمْ فَسُحْقًا لِّأَصْحَابِ السَّعِيرِ ﴿١١﴾',
        translation: 'They will say: "Yes, a warner had come to us, but we denied and said, \'Allah has not sent down anything.\' You are not but in great error." And they will say: "If only we had been listening or reasoning, we would not be among the companions of the Blaze."',
        tadabbur: 'Islam pairs hearing (revelation) with intellect ("Na\'qil"). True reason always points to the majesty and oneness of the Creator.'
      },
      {
        from: 12,
        to: 13,
        arabicText: 'إِنَّ الَّذِينَ يَخْشَوْنَ رَبَّهُم بِالْغَيْبِ لَهُم مَّغْفِرَةٌ وَأَجْرٌ كَبِيرٌ ﴿١٢﴾ وَأَسِرُّوا قَوْلَكُمْ أَوِ اجْهَرُوا بِهِ ۖ إِنَّهُ عَلِيمٌ بِذَاتِ الصُّدُورِ ﴿١٣﴾',
        translation: 'Indeed, those who fear their Lord unseen will have forgiveness and great reward. And conceal your speech or publicize it; indeed, He is Knowing of that within the breasts.',
        tadabbur: 'Worship in private—the silent tears of Tahajjud, secret Sadaqah, quiet du\'as—carries immense weight with Al-\'Aleem.'
      },
      {
        from: 14,
        to: 15,
        arabicText: 'أَلَا يَعْلَمُ مَنْ خَلَقَ وَهُوَ اللَّطِيفُ الْخَبِيرُ ﴿١٤﴾ هُوَ الَّذِي جَعَلَ لَكُمُ الْأَرْضَ ذَلُولًا فَامْشُوا فِي مَنَاكِبِهَا وَكُلُوا مِن رِّزْقِهِ ۖ وَإِلَيْهِ النُّشُورُ ﴿١٥﴾',
        translation: 'Does He who created not know, while He is the Subtle, the Acquainted? It is He who made the earth tame for you — so walk among its slopes and eat of His provision — and to Him is the resurrection.',
        tadabbur: 'How comforting! The One who created you knows your hidden worries, your academic anxieties, and your sincere aspirations intimately.'
      },
      {
        from: 19,
        to: 20,
        arabicText: 'أَوَلَمْ يَرَوْا إِلَى الطَّيْرِ فَوْقَهُمْ صَافَّاتٍ وَيَقْبِضْنَ ۚ مَا يُمْسِكُهُنَّ إِلَّا الرَّحْمَٰنُ ۚ إِنَّهُ بِكُلِّ شَيْءٍ بَصِيرٌ ﴿١٩﴾ أَمَّنْ هَٰذَا الَّذِي هُوَ جُندٌ لَّكُمْ يَنصُرُكُم مِّن دُونِ الرَّحْمَٰنِ ۚ إِنِ الْكَافِرُونَ إِلَّا فِي غُرُورٍ ﴿٢٠﴾',
        translation: 'Do they not see the birds above them with wings outspread and folding in? None holds them up except the Most Merciful. Indeed, He is of all things Seeing.',
        tadabbur: 'Just as Allah suspends birds effortlessly in mid-air through laws of physics He authored, He sustains your life and grants ease in your hardest studies.'
      },
      {
        from: 23,
        to: 24,
        arabicText: 'قُلْ هُوَ الَّذِي أَنشَأَكُمْ وَجَعَلَ لَكُمُ السَّمْعَ وَالْأَبْصَارَ وَالْأَفْئِدَةَ ۖ قَلِيلًا مَّا تَشْكُرُونَ ﴿٢٣﴾ قُلْ هُوَ الَّذِي ذَرَأَكُمْ فِي الْأَرْضِ وَإِلَيْهِ تُحْشَرُونَ ﴿٢٤﴾',
        translation: 'Say: "It is He who has produced you and made for you hearing and vision and hearts; little are you grateful." Say: "It is He who has multiplied you throughout the earth, and to Him you will be gathered."',
        tadabbur: 'Hearing, vision, and cognitive intellect (the mind that writes algorithms) are divine trusts. Say: Alhamdulillah for the faculties of thought and faith.'
      },
      {
        from: 29,
        to: 30,
        arabicText: 'قُلْ هُوَ الرَّحْمَٰنُ آمَنَّا بِهِ وَعَلَيْهِ تَوَكَّلْنَا ۖ فَسَتَعْلَمُونَ مَنْ هُوَ فِي ضَلَالٍ مُّبِينٍ ﴿٢٩﴾ قُلْ أَرَأَيْتُمْ إِنْ أَصْبَحَ مَاؤُكُمْ غَوْرًا فَمَن يَأْتِيكُم بِمَاءٍ مَّعِينٍ ﴿٣٠﴾',
        translation: 'Say: "He is the Most Merciful; we have believed in Him, and upon Him we have relied..." Say: "Have you considered: if your water was to become sunken into the earth, then who could bring you flowing water?"',
        tadabbur: 'Pure water flowing is a constant mercy we take for granted. End this surah by reflecting on complete Tawakkul (reliance) upon Ar-Rahman.'
      }
    ]
  },
  55: {
    surahNumber: 55,
    surahNameEnglish: 'Ar-Rahman',
    surahNameArabic: 'الرحمن',
    totalAyahs: 78,
    ayahPairs: [
      {
        from: 1,
        to: 4,
        arabicText: 'الرَّحْمَٰنُ ﴿١﴾ عَلَّمَ الْقُرْآنَ ﴿٢﴾ خَلَقَ الْإِنسَانَ ﴿٣﴾ عَلَّمَهُ الْبَيَانَ ﴿٤﴾',
        translation: 'The Most Merciful — Taught the Quran — Created man — And taught him clear speech and expression.',
        tadabbur: 'Teaching the Quran is mentioned before the creation of man, signifying that spiritual guidance is the very foundation and purpose of human existence.'
      },
      {
        from: 5,
        to: 8,
        arabicText: 'الشَّمْسُ وَالْقَمَرُ بِحُسْبَانٍ ﴿٥﴾ وَالنَّجْمُ وَالشَّجَرُ يَسْجُدَانِ ﴿٦﴾ وَالسَّمَاءَ رَفَعَهَا وَوَضَعَ الْمِيزَانَ ﴿٧﴾ أَلَّا تَطْغَوْا فِي الْمِيزَانِ ﴿٨﴾',
        translation: 'The sun and the moon move by precise calculation, and the stars and trees prostrate, and the heaven He raised and imposed the balance, that you not transgress in the balance.',
        tadabbur: 'Cosmic mathematics and systemic order govern creation. Maintain justice, balance, and precision in your work, ethics, and character.'
      },
      {
        from: 13,
        to: 16,
        arabicText: 'فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ ﴿١٣﴾ خَلَقَ الْإِنسَانَ مِن صَلْصَالٍ كَالْفَخَّارِ ﴿١٤﴾ وَخَلَقَ الْجَانَّ مِن مَّارِجٍ مِّن نَّارٍ ﴿١٥﴾ فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ ﴿١٦﴾',
        translation: 'So which of the favors of your Lord would you deny? He created man from clay like that of pottery... So which of the favors of your Lord would you deny?',
        tadabbur: 'Count the blessings of this very hour: breath in your lungs, faith in your heart, peace in your dwelling. Which favor could we possibly deny?'
      },
      {
        from: 26,
        to: 28,
        arabicText: 'كُلُّ مَنْ عَلَيْهَا فَانٍ ﴿٢٦﴾ وَيَبْقَىٰ وَجْهُ رَبِّكَ ذُو الْجَلَالِ وَالْإِكْرَامِ ﴿٢٧﴾ فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ ﴿٢٨﴾',
        translation: 'Everyone upon the earth will perish, and there will remain the Face of your Lord, Owner of Majesty and Honor. So which of the favors of your Lord would you deny?',
        tadabbur: 'All fleeting stress, exams, and worldly noise will pass. Only deeds done sincerely for Allah\'s noble Face will endure for eternity.'
      },
      {
        from: 60,
        to: 61,
        arabicText: 'هَلْ جَزَاءُ الْإِحْسَانِ إِلَّا الْإِحْسَانُ ﴿٦٠﴾ فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ ﴿٦١﴾',
        translation: 'Is the reward for good anything other than good? So which of the favors of your Lord would you deny?',
        tadabbur: 'When you strive with Ihsan (excellence), Allah promises and returns good in this life and the ultimate good of Jannah in the next.'
      }
    ]
  },
  93: {
    surahNumber: 93,
    surahNameEnglish: 'Ad-Duha & Ash-Sharh',
    surahNameArabic: 'الضحى والشرح',
    totalAyahs: 19,
    ayahPairs: [
      {
        from: 1,
        to: 3,
        arabicText: 'وَالضُّحَىٰ ﴿١﴾ وَاللَّيْلِ إِذَا سَجَىٰ ﴿٢﴾ مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ ﴿٣﴾',
        translation: 'By the morning brightness, and by the night when it covers with stillness, your Lord has not abandoned you, nor has He become detested.',
        tadabbur: 'Whenever self-doubt whispers to you during demanding study days, remember this soothing promise: Your Lord has not abandoned you.'
      },
      {
        from: 4,
        to: 5,
        arabicText: 'وَلَلْآخِرَةُ خَيْرٌ لَّكَ مِنَ الْأُولَىٰ ﴿٤﴾ وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ ﴿٥﴾',
        translation: 'And the Hereafter is better for you than the first life. And your Lord is going to give you, and you will be well-pleased.',
        tadabbur: 'Anticipate the beautiful future that Allah has written for you. He will grant you success, peace, and content satisfaction.'
      },
      {
        from: 6,
        to: 8,
        arabicText: 'أَلَمْ يَجِدْكَ يَتِيمًا فَآوَىٰ ﴿٦﴾ وَوَجَدَكَ ضَالًّا فَهَدَىٰ ﴿٧﴾ وَوَجَدَكَ عَائِلًا فَأَغْنَىٰ ﴿٨﴾',
        translation: 'Did He not find you an orphan and give you shelter? And He found you lost and guided you? And He found you in need and made you self-sufficient?',
        tadabbur: 'Recall every time you were confused or overwhelmed in the past, and how Allah guided and eased your way. He who carried you then will carry you now.'
      },
      {
        from: 9,
        to: 11,
        arabicText: 'فَأَمَّا الْيَتِيمَ فَلَا تَقْهَرْ ﴿٩﴾ وَأَمَّا السَّائِلَ فَلَا تَنْهَرْ ﴿١٠﴾ وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ ﴿١١﴾',
        translation: 'So as for the orphan, do not oppress him. And as for the petitioner, do not repel him. And as for the favor of your Lord, declare and speak of it.',
        tadabbur: 'Declare Allah\'s favors with a joyful, grateful tongue. Acknowledging blessings invites their increase.'
      }
    ]
  },
  18: {
    surahNumber: 18,
    surahNameEnglish: 'Al-Kahf',
    surahNameArabic: 'الكهف',
    totalAyahs: 110,
    ayahPairs: [
      {
        from: 1,
        to: 2,
        arabicText: 'الْحَمْدُ لِلَّهِ الَّذِي أَنزَلَ عَلَىٰ عَبْدِهِ الْكِتَابَ وَلَمْ يَجْعَل لَّهُ عِوَجًا ﴿١﴾ قَيِّمًا لِّيُنذِرَ بَأْسًا شَدِيدًا مِّن لَّدُنْهُ وَيُبَشِّرَ الْمُؤْمِنِينَ الَّذِينَ يَعْمَلُونَ الصَّالِحَاتِ أَنَّ لَهُمْ أَجْرًا حَسَنًا ﴿٢﴾',
        translation: '[All] praise is [due] to Allah, who has sent down upon His Servant the Book and has not made therein any deviance. [He has made it] straight, to warn of severe punishment from Him and to give good tidings to the believers who do righteous deeds that they will have a good reward.',
        tadabbur: 'The Quran is perfectly balanced and upright, guiding the soul through every storm and trial of modern life.'
      },
      {
        from: 10,
        to: 10,
        arabicText: 'إِذْ أَوَى الْفِتْيَةُ إِلَى الْكَهْفِ فَقَالُوا رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا ﴿١٠﴾',
        translation: 'When the youths retreated to the cave and said: "Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance."',
        tadabbur: 'A profound dua for youth and students: ask Allah for special divine mercy and clarity ("Rushd") in your studies and decisions.'
      },
      {
        from: 46,
        to: 46,
        arabicText: 'الْمَالُ وَالْبَنُونَ زِينَةُ الْحَيَاةِ الدُّنْيَا ۖ وَالْبَاقِيَاتُ الصَّالِحَاتُ خَيْرٌ عِندَ رَبِّكَ ثَوَابًا وَخَيْرٌ أَمَلًا ﴿٤٦﴾',
        translation: 'Wealth and children are [but] adornment of the worldly life. But the enduring good deeds are better to your Lord for reward and better for [one\'s] hope.',
        tadabbur: 'Enduring good deeds (Al-Baqiyat As-Salihat) are the only lasting investment. Anchor your daily work in remembrance of Allah.'
      },
      {
        from: 109,
        to: 110,
        arabicText: 'قُل لَّوْ كَانَ الْبَحْرُ مِدَادًا لِّكَلِمَاتِ رَبِّي لَنَفِدَ الْبَحْرُ قَبْلَ أَن تَنفَدَ كَلِمَاتُ رَبِّي وَلَوْ جِئْنَا بِمِثْلِهِ مَدَدًا ﴿١٠٩﴾',
        translation: 'Say: "If the sea were ink for [writing] the words of my Lord, the sea would be exhausted before the words of my Lord were exhausted, even if We brought the like of it as a supplement."',
        tadabbur: 'Infinite divine wisdom and knowledge. As a software engineering student seeking knowledge, stay humble before the boundless ocean of Allah\'s knowledge.'
      }
    ]
  }
};

/**
 * Helper to generate hourly sessions for all 24 hours of the day
 * Classifies a custom page from the Holy Quran (1 to 604) across waking hours:
 * - Memorisation starts at Maghrib (hours 19, 20, 21)
 * - Memorisation continues through Dawn and Morning hours (hours 3 to 12)
 * - After Dhuhr hours (hours 13 to 18) are dedicated to Consolidation & Full Page Recitation!
 * Micro-sessions are paused during sleep hours.
 */
export function generate24HourQuranSessions(
  config: HourlyQuranConfig,
  completedHours: number[] = [],
  pageMemorization?: DailyPageMemorization
): HourlyAyahItem[] {
  // 1. Determine active page bundle
  const activePageNum = pageMemorization?.pageNumber || config.activePageNumber || 562;
  const pageBundle = pageMemorization || getQuranPageBundleSync(activePageNum);
  const ayahs = pageBundle.ayahs || [];
  const totalAyahs = ayahs.length;

  // 2. Identify sleeping vs waking hours
  const isHourSleeping = (h: number): boolean => {
    if (config.customExcludedHours && config.customExcludedHours.length > 0) {
      return config.customExcludedHours.includes(h);
    }
    if (config.sleepStartHour > config.sleepEndHour) {
      // e.g. 22 (10 PM) to 3 (3 AM): sleeping when h >= 22 or h < 3
      return h >= config.sleepStartHour || h < config.sleepEndHour;
    }
    if (config.sleepStartHour < config.sleepEndHour) {
      return h >= config.sleepStartHour && h < config.sleepEndHour;
    }
    return false;
  };

  // 3. Sacred Islamic day ordering: Maghrib evening first, then Dawn/Morning, then After Dhuhr
  // Memorisation slots: Maghrib hours (19, 20, 21) followed by Dawn/Morning (3 to 12)
  const memoHoursSequence = [19, 20, 21, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(h => !isHourSleeping(h));
  const totalMemoSlots = Math.max(1, memoHoursSequence.length);
  const ayahsPerHour = config.ayahsPerHour && config.ayahsPerHour > 1 ? config.ayahsPerHour : Math.max(1, Math.ceil(totalAyahs / totalMemoSlots));

  const sessions: HourlyAyahItem[] = [];

  for (let h = 0; h < 24; h++) {
    const isSleeping = isHourSleeping(h);
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    const ampm = h < 12 ? 'AM' : 'PM';
    const timeLabel = `${hour12.toString().padStart(2, '0')}:00 ${ampm}`;

    if (isSleeping) {
      sessions.push({
        id: `hr_${h}`,
        hour: h,
        timeLabel,
        isSleepingHour: true,
        pageNumber: activePageNum,
        surahNumber: pageBundle.surahNumber,
        surahNameEnglish: pageBundle.surahNameEnglish,
        surahNameArabic: pageBundle.surahNameArabic,
        ayahNumberFrom: 0,
        ayahNumberTo: 0,
        arabicText: 'سَنَةٌ وَنَوْمٌ 🌙',
        translation: 'Rest & Sleeping Window. Micro-sessions are peacefully paused to protect your sleep.',
        tadabburReflection: 'Sleep is a sign from Allah for bodily restoration and renewed vigor for worship and engineering studies.',
        isCompletedToday: true // Sleeping hours are automatically marked peaceful/complete
      });
    } else if (h >= 13 && h <= 18) {
      // ☀️ AFTER DHUHR HOURS (1:00 PM – 6:30 PM Sunset): Dedicated to Consolidation & Full Page Recitation!
      const isDone = completedHours.includes(h);

      sessions.push({
        id: `hr_${h}`,
        hour: h,
        timeLabel,
        isSleepingHour: false,
        pageNumber: activePageNum,
        surahNumber: pageBundle.surahNumber,
        surahNameEnglish: pageBundle.surahNameEnglish,
        surahNameArabic: pageBundle.surahNameArabic,
        ayahNumberFrom: 1,
        ayahNumberTo: totalAyahs,
        arabicText: 'مُرَاجَعَةٌ وَتَثْبِيت • تِلَاوَة الصَّفْحَة كَامِلَة عَنْ ظَهْرِ قَلْب 🌸',
        translation: `After Dhuhr Consolidation & Full Page Recitation: Consolidate all ${totalAyahs} memorized verses of Page ${activePageNum} (${pageBundle.surahNameEnglish}) smoothly from memory in your prayer and quiet focus.`,
        tadabburReflection: `After Dhuhr hours are sacred for consolidation. Reciting the entire page repeatedly from memory cements the verses into an unbroken chain before the next Maghrib arrives.`,
        isCompletedToday: isDone,
        isConsolidationHour: true
      });
    } else {
      // 🌙 MAGHRIB EVENING (19-21) or 🕊️ DAWN & MORNING (3-12): Memorization Hours!
      const memoSlotIdx = memoHoursSequence.indexOf(h);
      const isDone = completedHours.includes(h);
      const isMaghribHour = h >= 19 && h <= 21;
      const ayahStartIndex = memoSlotIdx >= 0 ? memoSlotIdx * ayahsPerHour : 0;

      if (totalAyahs > 0 && ayahStartIndex < totalAyahs) {
        const chunk = ayahs.slice(ayahStartIndex, Math.min(totalAyahs, ayahStartIndex + ayahsPerHour));
        const firstAyah = chunk[0];
        const lastAyah = chunk[chunk.length - 1];
        const fromNum = firstAyah.numberInSurah;
        const toNum = lastAyah.numberInSurah;
        const arabic = chunk.map(a => a.arabicText).join(' ۝ ');
        const translation = chunk.map(a => `${a.numberInSurah}. ${a.translation}`).join(' ');

        sessions.push({
          id: `hr_${h}`,
          hour: h,
          timeLabel,
          isSleepingHour: false,
          pageNumber: activePageNum,
          surahNumber: pageBundle.surahNumber,
          surahNameEnglish: pageBundle.surahNameEnglish,
          surahNameArabic: pageBundle.surahNameArabic,
          ayahNumberFrom: fromNum,
          ayahNumberTo: toNum,
          arabicText: arabic,
          translation,
          tadabburReflection: isMaghribHour
            ? `🌙 Maghrib Start: Welcome the new Islamic day by memorising ${fromNum === toNum ? `Ayah ${fromNum}` : `Ayahs ${fromNum}–${toNum}`} of Page ${activePageNum} (${pageBundle.surahNameEnglish}). Repeat 5 times tonight!`
            : `🕊️ Morning Barakah: Memorise & recite ${fromNum === toNum ? `Ayah ${fromNum}` : `Ayahs ${fromNum}–${toNum}`} of Page ${activePageNum} (${pageBundle.surahNameEnglish}). Repeat 5 times in prayer or study.`,
          isCompletedToday: isDone,
          isConsolidationHour: false
        });
      } else {
        // Pre-Dhuhr verse review in remaining morning slots
        const reviewAyahs = ayahs.slice(0, Math.min(4, totalAyahs));
        sessions.push({
          id: `hr_${h}`,
          hour: h,
          timeLabel,
          isSleepingHour: false,
          pageNumber: activePageNum,
          surahNumber: pageBundle.surahNumber,
          surahNameEnglish: pageBundle.surahNameEnglish,
          surahNameArabic: pageBundle.surahNameArabic,
          ayahNumberFrom: 1,
          ayahNumberTo: Math.min(4, totalAyahs),
          arabicText: reviewAyahs.map(a => a.arabicText).join(' ۝ ') || 'مُرَاجَعَةٌ وَتَثْبِيت',
          translation: `Review previously memorized verses of Page ${activePageNum} before midday Dhuhr prayer.`,
          tadabburReflection: 'Reviewing and securing verses before Dhuhr ensures readiness for afternoon full page recitation.',
          isCompletedToday: isDone,
          isConsolidationHour: false
        });
      }
    }
  }

  return sessions;
}
