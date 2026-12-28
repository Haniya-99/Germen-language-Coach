import { TimeBlockTemplate } from '../types';

export const DEFAULT_TIME_BLOCK_TEMPLATES: TimeBlockTemplate[] = [
  // ==========================================
  // SPRINT 1: WORTSCHATZ (06:30 AM – 09:00 AM)
  // ==========================================
  {
    id: 'tpl_ws_intensive',
    name: 'Wortschatz Intensiv-Drill (06:30 – 09:00) 🇩🇪',
    description: 'High-speed ingestion of raw textbook vocabulary, article genders (der/die/das), and compound nouns.',
    blockId: 'wortschatz',
    isPrebuilt: true,
    items: [
      {
        title: 'Paste & parse new chapter vocabulary list into Textbook Core Engine',
        category: 'Wortschatz',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Textbook glossary ingest with gender markers.'
      },
      {
        title: 'Der/Die/Das gender flashcard recall drill (30 nouns minimum)',
        category: 'Wortschatz',
        tasbeehTarget: 30,
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Always learn nouns with their definite article and plural.'
      },
      {
        title: 'Conjugation review: 20 high-frequency German verbs in Präsens',
        category: 'Wortschatz',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Focus on stem-changing irregular verbs (sprechen, nehmen, sehen).'
      },
      {
        title: 'Morning Du\'a for knowledge & academic focus (Rabbi zidni \'ilma)',
        category: 'Adhkar',
        tasbeehTarget: 33,
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Seek divine barakah in study pace.'
      }
    ]
  },

  // ==========================================
  // SPRINT 2: GRAMMATIK (09:00 AM – 01:00 PM)
  // ==========================================
  {
    id: 'tpl_gr_cases',
    name: 'Grammatik & Kasus Deep-Dive (09:00 – 13:00) 📐',
    description: 'Comprehensive breakdown of German sentence structures, Akkusativ, Dativ, and Nebensatz word order.',
    blockId: 'grammatik',
    isPrebuilt: true,
    items: [
      {
        title: 'Case transformation drill: Nominativ -> Akkusativ -> Dativ',
        category: 'Grammatik',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'der/den/dem, die/die/der, das/das/dem, die/die/den + n.'
      },
      {
        title: 'Wechselpräpositionen mastery (Wo? = Dativ vs. Wohin? = Akkusativ)',
        category: 'Grammatik',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'an, auf, hinter, in, neben, über, unter, vor, zwischen.'
      },
      {
        title: 'Interactive AI tutor granular grammar query & error correction',
        category: 'Grammatik',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Have Gemini explain tricky sentence structures.'
      },
      {
        title: 'Duha prayer & 15-minute cognitive recharge break',
        category: 'Salah',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Renew energy and focus.'
      }
    ]
  },

  // ==========================================
  // SPRINT 3: AKTIVES LESEN (01:00 PM – 04:30 PM)
  // ==========================================
  {
    id: 'tpl_al_dialogues',
    name: 'Aktives Lesen & Übungen (13:00 – 16:30) 📖',
    description: 'Raw textbook dialogues, chapter reading comprehension, and written exercises.',
    blockId: 'aktives_lesen',
    isPrebuilt: true,
    items: [
      {
        title: 'Dhuhr prayer on time with Khushu\'',
        category: 'Salah',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Midday anchor.'
      },
      {
        title: 'Raw textbook dialogue reading out loud (intonation & flow)',
        category: 'Lesen',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Read twice: once for meaning, once for fluid speech.'
      },
      {
        title: 'Complete textbook chapter comprehension questions & fill-in-the-blanks',
        category: 'Lesen',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Write full sentences without shortcuts.'
      },
      {
        title: 'Asr prayer on time with mindful presence',
        category: 'Salah',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Afternoon prayer anchor.'
      }
    ]
  },

  // ==========================================
  // SPRINT 4: WIEDERHOLUNG (04:30 PM – 06:30 PM)
  // ==========================================
  {
    id: 'tpl_wh_recall',
    name: 'Wiederholung & Aktives Hörverstehen (16:30 – 18:30) 🔄',
    description: 'Active recall testing with AI coach, non-linear spaced repetition, and listening practice before Maghrib.',
    blockId: 'wiederholung',
    isPrebuilt: true,
    items: [
      {
        title: 'Rapid-fire active recall quiz with AI coach on today\'s learned concepts',
        category: 'Wiederholung',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Do not peek at notes; test pure retrieval.'
      },
      {
        title: 'Non-linear spaced repetition audit of older chapter terms',
        category: 'Wiederholung',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Inject past chapter vocabulary to prevent forgetting.'
      },
      {
        title: 'Simulated active listening audio shadowing practice',
        category: 'Wiederholung',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Listen and repeat with native German pronunciation.'
      },
      {
        title: 'Evening Muhasabah & German study sprint reflection notes',
        category: 'Habit',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Log gratitude and concepts learned today.'
      },
      {
        title: 'Verify clean accountability ledger / settle fines via Telebirr or CBE Birr',
        category: 'Habit',
        punishmentAmount: 50,
        punishmentCurrency: 'ETB',
        note: 'Discipline standard.'
      }
    ]
  }
];
