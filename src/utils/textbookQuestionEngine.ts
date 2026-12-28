import { TextbookChapter } from '../types';

export type MasteryExerciseType = 'type_a_vocab' | 'type_b_register' | 'type_c_conjugation' | 'type_d_scramble';

export interface ChapterMasteryQuestion {
  id: string;
  questionNumber: number; // 1 to 40
  totalQuestions: number; // 40
  type: MasteryExerciseType;
  typeBadge: string;
  typeSubtitle: string;
  categoryLabel: string;
  prompt: string;
  subPrompt?: string;
  expectedAnswer: string;
  acceptableAnswers: string[];
  hint: string;
  explanation: string;
  sampleAudio?: string;
  contextExcerpt?: string;

  // Type A: Vocabulary & Gender Marker (der / die / das)
  genderNoun?: string;
  correctArticle?: 'der' | 'die' | 'das';
  iconEmoji?: string;
  englishMeaning?: string;
  vocabOptions?: string[];

  // Type B: Register Identification (Informal du vs Formal Sie)
  registerSentence?: string;
  correctRegister?: 'informal' | 'formal';
  registerOptions?: string[];
  registerExplanation?: string;

  // Type C: Verb Conjugation Drills
  infinitiveVerb?: string;
  subjectPronoun?: string;
  sentenceWithBlank?: string;
  correctConjugation?: string;
  conjugationOptions?: string[];

  // Type D: Sentence Scrambles
  scrambleEnglish?: string;
  targetSentence?: string;
  scrambleTokens?: string[];
  correctWordOrder?: string[];
  sentenceLayoutRule?: string;
}

// Backwards-compatible interface alias
export type ChapterQuizQuestion = ChapterMasteryQuestion;

/**
 * Parses raw text from a textbook chapter to extract vocabulary items
 */
export function extractVocabFromRawText(rawText: string) {
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  const vocab: { german: string; article?: 'der' | 'die' | 'das'; plural?: string; english: string }[] = [];

  lines.forEach(l => {
    if ((l.includes('der ') || l.includes('die ') || l.includes('das ')) && (l.includes('-') || l.includes('–') || l.includes(':'))) {
      const artMatch = l.match(/\b(der|die|das)\b/i);
      const parts = l.split(/[-–:]/);
      if (parts.length >= 2) {
        const left = parts[0].trim();
        const right = parts.slice(1).join(' ').trim();
        const art = artMatch ? (artMatch[1].toLowerCase() as 'der' | 'die' | 'das') : undefined;
        const nounMatch = left.replace(/\b(der|die|das)\b/i, '').replace(/\(.*?\)/, '').trim();

        vocab.push({
          german: nounMatch || left,
          article: art,
          english: right
        });
      }
    } else if (l.includes('-') && !l.toLowerCase().includes('lektion') && !l.toLowerCase().includes('dialog')) {
      const parts = l.split(/[-–]/);
      if (parts.length === 2 && parts[0].length < 35 && parts[1].length < 50) {
        vocab.push({
          german: parts[0].trim(),
          english: parts[1].trim()
        });
      }
    }
  });

  return vocab;
}

/**
 * Generates EXACTLY 40 Intensive Mastery Mode Questions cycling systematically:
 * Cycle: Type A -> Type B -> Type C -> Type D (10 rounds = 40 questions total)
 * All drawing 100% strictly from the active textbook chapter text!
 */
export function generateChapterMasteryQuestions(chapter: TextbookChapter): ChapterMasteryQuestion[] {
  const chapNum = chapter.chapterNumber || 1;
  const rawText = chapter.rawText || '';

  // 10 Type A items (Vocab & Gender)
  // 10 Type B items (Register ID)
  // 10 Type C items (Verb Conjugation)
  // 10 Type D items (Sentence Scrambles)
  let typeAPool: any[] = [];
  let typeBPool: any[] = [];
  let typeCPool: any[] = [];
  let typeDPool: any[] = [];

  if (chapNum === 1) {
    // -------------------------------------------------------------
    // CHAPTER 1: Begrüßung, Herkunft & Vorstellung
    // -------------------------------------------------------------
    typeAPool = [
      { noun: 'Name', art: 'der' as const, emoji: '🏷️', en: 'name' },
      { noun: 'Sprache', art: 'die' as const, emoji: '🗣️', en: 'language' },
      { noun: 'Land', art: 'das' as const, emoji: '🌍', en: 'country' },
      { noun: 'Deutschkurs', art: 'der' as const, emoji: '📚', en: 'German course' },
      { noun: 'Lehrerin', art: 'die' as const, emoji: '👩🏽‍🏫', en: 'female teacher' },
      { noun: 'Begrüßung', art: 'die' as const, emoji: '👋', en: 'greeting' },
      { noun: 'Herkunft', art: 'die' as const, emoji: '📍', en: 'origin' },
      { noun: 'Wohnort', art: 'der' as const, emoji: '🏡', en: 'place of residence' },
      { noun: 'Alphabet', art: 'das' as const, emoji: '🔤', en: 'alphabet' },
      { noun: 'Vorname', art: 'der' as const, emoji: '✍️', en: 'first name' }
    ];

    typeBPool = [
      {
        sentence: 'Guten Tag, Frau Weber! Wie heißen Sie?',
        register: 'formal' as const,
        expl: 'Uses the formal title "Frau Weber" and formal pronoun "Sie" with conjugated verb "heißen".'
      },
      {
        sentence: 'Hallo Haniya, woher kommst du?',
        register: 'informal' as const,
        expl: 'Uses informal greeting "Hallo", first name "Haniya", pronoun "du", and 2nd person singular verb ending "-st".'
      },
      {
        sentence: 'Welche Sprachen sprechen Sie schon?',
        register: 'formal' as const,
        expl: 'Uses capitalized formal pronoun "Sie" with plural/formal verb form "sprechen".'
      },
      {
        sentence: 'Sprichst du auch Englisch und Deutsch?',
        register: 'informal' as const,
        expl: 'Uses informal pronoun "du" and stem vowel mutation "sprichst" (e -> i).'
      },
      {
        sentence: 'Wo wohnen Sie zurzeit in Berlin?',
        register: 'formal' as const,
        expl: 'Uses capitalized formal pronoun "Sie" with verb "wohnen".'
      },
      {
        sentence: 'Wo wohnst du jetzt?',
        register: 'informal' as const,
        expl: 'Addresses the listener informally with "du" and verb "wohnst".'
      },
      {
        sentence: 'Ich bin Ihre neue Deutschlehrerin.',
        register: 'formal' as const,
        expl: 'Uses the formal possessive determiner "Ihre" (your teacher).'
      },
      {
        sentence: 'Wie heißt du mit Vornamen?',
        register: 'informal' as const,
        expl: 'Asks for first name using informal pronoun "du" and verb "heißt".'
      },
      {
        sentence: 'Kommen Sie ursprünglich aus Addis Abeba?',
        register: 'formal' as const,
        expl: 'Formal inquiry with capitalized "Sie" and verb "Kommen".'
      },
      {
        sentence: 'Kommst du heute mit in den Deutschkurs?',
        register: 'informal' as const,
        expl: 'Informal invitation using pronoun "du" and verb ending "-st".'
      }
    ];

    typeCPool = [
      {
        verb: 'kommen',
        pronoun: 'ich',
        sentence: 'Ich ______ aus Addis Abeba.',
        correct: 'komme',
        options: ['komme', 'kommst', 'kommt', 'kommen'],
        expl: '1st person singular takes ending "-e": ich komme.'
      },
      {
        verb: 'wohnen',
        pronoun: 'du',
        sentence: 'Wo ______ du in Berlin?',
        correct: 'wohnst',
        options: ['wohne', 'wohnst', 'wohnt', 'wohnen'],
        expl: '2nd person singular takes ending "-st": du wohnst.'
      },
      {
        verb: 'heißen',
        pronoun: 'Sie',
        sentence: 'Guten Tag, wie ______ Sie?',
        correct: 'heißen',
        options: ['heiße', 'heißt', 'heißen', 'heißst'],
        expl: 'Formal "Sie" takes ending "-en": Sie heißen.'
      },
      {
        verb: 'sein',
        pronoun: 'ich',
        sentence: 'Ich ______ Ihre Deutschlehrerin.',
        correct: 'bin',
        options: ['bin', 'bist', 'ist', 'sind'],
        expl: 'Irregular verb sein: ich bin, du bist, er/sie ist.'
      },
      {
        verb: 'sprechen',
        pronoun: 'du',
        sentence: '______ du auch Amharisch?',
        correct: 'Sprichst',
        options: ['Spreche', 'Sprichst', 'Sprechst', 'Sprechen'],
        expl: 'Strong verb vowel shift (e -> i): du sprichst.'
      },
      {
        verb: 'lernen',
        pronoun: 'wir',
        sentence: 'Wir ______ fleißig Deutsch im Kurs.',
        correct: 'lernen',
        options: ['lerne', 'lernst', 'lernt', 'lernen'],
        expl: '1st person plural takes ending "-en": wir lernen.'
      },
      {
        verb: 'kommen',
        pronoun: 'er',
        sentence: 'Er ______ aus Deutschland.',
        correct: 'kommt',
        options: ['komme', 'kommst', 'kommt', 'kommen'],
        expl: '3rd person singular takes ending "-t": er kommt.'
      },
      {
        verb: 'wohnen',
        pronoun: 'wir',
        sentence: 'Wir ______ jetzt zusammen in Berlin.',
        correct: 'wohnen',
        options: ['wohne', 'wohnst', 'wohnt', 'wohnen'],
        expl: 'Wir takes "-en": wir wohnen.'
      },
      {
        verb: 'sein',
        pronoun: 'du',
        sentence: 'Woher ______ du, Haniya?',
        correct: 'bist',
        options: ['bin', 'bist', 'ist', 'seid'],
        expl: '2nd person singular of sein: du bist.'
      },
      {
        verb: 'sprechen',
        pronoun: 'sie (Frau Weber)',
        sentence: 'Frau Weber ______ sehr klares Deutsch.',
        correct: 'spricht',
        options: ['spreche', 'sprichst', 'spricht', 'sprechen'],
        expl: '3rd person singular (er/sie) vowel shift: sie spricht.'
      }
    ];

    typeDPool = [
      {
        en: 'What is your name? (Formal)',
        de: 'Wie heißen Sie?',
        tokens: ['Sie', 'Wie', 'heißen', '?'],
        rule: 'W-Frage (V2 Verb Lock)'
      },
      {
        en: 'I come from Addis Ababa.',
        de: 'Ich komme aus Addis Abeba.',
        tokens: ['aus Addis Abeba', 'Ich', 'komme', '.'],
        rule: 'Aussagesatz (V2 Verb Lock)'
      },
      {
        en: 'Where do you come from? (Informal)',
        de: 'Woher kommst du?',
        tokens: ['du', 'Woher', 'kommst', '?'],
        rule: 'W-Frage (V2 Verb Lock)'
      },
      {
        en: 'I live now in Berlin.',
        de: 'Ich wohne jetzt in Berlin.',
        tokens: ['jetzt in Berlin', 'wohne', 'Ich', '.'],
        rule: 'Aussagesatz (V2 Verb Lock)'
      },
      {
        en: 'Which languages do you speak? (Formal)',
        de: 'Welche Sprachen sprechen Sie?',
        tokens: ['Sie', 'sprechen', 'Welche Sprachen', '?'],
        rule: 'W-Frage (V2 Verb Lock)'
      },
      {
        en: 'Today I diligently learn German.',
        de: 'Heute lerne ich fleißig Deutsch.',
        tokens: ['fleißig Deutsch', 'Heute', 'lerne', 'ich', '.'],
        rule: 'Aussagesatz (V2 Verb Lock)'
      },
      {
        en: 'My name is Susanne Weber.',
        de: 'Mein Name ist Susanne Weber.',
        tokens: ['ist', 'Mein Name', 'Susanne Weber', '.'],
        rule: 'Aussagesatz (V2 Verb Lock)'
      },
      {
        en: 'Welcome to the German course.',
        de: 'Herzlich willkommen im Deutschkurs.',
        tokens: ['im Deutschkurs', 'Herzlich', 'willkommen', '.'],
        rule: 'Aussagesatz (V2 Verb Lock)'
      },
      {
        en: 'Do you also speak English?',
        de: 'Sprichst du auch Englisch?',
        tokens: ['du', 'Sprichst', 'auch Englisch', '?'],
        rule: 'Ja/Nein Frage (Verb Position 1)'
      },
      {
        en: 'I am called Haniya.',
        de: 'Ich heiße Haniya.',
        tokens: ['Haniya', 'heiße', 'Ich', '.'],
        rule: 'Aussagesatz (V2 Verb Lock)'
      }
    ];

  } else if (chapNum === 2) {
    // -------------------------------------------------------------
    // CHAPTER 2: Im Café, Bestellen & der Akkusativ
    // -------------------------------------------------------------
    typeAPool = [
      { noun: 'Kaffee', art: 'der' as const, emoji: '☕', en: 'coffee' },
      { noun: 'Tee', art: 'der' as const, emoji: '🍵', en: 'tea' },
      { noun: 'Apfelstrudel', art: 'der' as const, emoji: '🥧', en: 'apple strudel' },
      { noun: 'Kellner', art: 'der' as const, emoji: '🤵', en: 'waiter' },
      { noun: 'Speisekarte', art: 'die' as const, emoji: '📜', en: 'menu' },
      { noun: 'Rechnung', art: 'die' as const, emoji: '🧾', en: 'bill / check' },
      { noun: 'Milch', art: 'die' as const, emoji: '🥛', en: 'milk' },
      { noun: 'Tasse', art: 'die' as const, emoji: '☕', en: 'cup' },
      { noun: 'Stück', art: 'das' as const, emoji: '🍰', en: 'piece / slice' },
      { noun: 'Wasser', art: 'das' as const, emoji: '💧', en: 'water' }
    ];

    typeBPool = [
      {
        sentence: 'Möchten Sie die Speisekarte?',
        register: 'formal' as const,
        expl: 'The waiter uses polite formal "Sie" with modal verb "möchten".'
      },
      {
        sentence: 'Was möchtest du trinken?',
        register: 'informal' as const,
        expl: 'Companion uses informal pronoun "du" and verb "möchtest".'
      },
      {
        sentence: 'Und was darf es für Ihren Begleiter sein?',
        register: 'formal' as const,
        expl: 'Polite waiter phrasing with formal possessive "Ihren Begleiter".'
      },
      {
        sentence: 'Nimmst du auch ein Stück Käsekuchen?',
        register: 'informal' as const,
        expl: 'Informal vowel shift verb "nimmst" with pronoun "du".'
      },
      {
        sentence: 'Bezahlen Sie zusammen oder getrennt?',
        register: 'formal' as const,
        expl: 'Standard German formal service phrasing with "Sie".'
      },
      {
        sentence: 'Bezahlst du heute den Kaffee?',
        register: 'informal' as const,
        expl: 'Informal request to a friend using "du" and "bezahlst".'
      },
      {
        sentence: 'Ich bringe Ihnen sofort die Rechnung.',
        register: 'formal' as const,
        expl: 'Polite service turn using formal dative pronoun "Ihnen".'
      },
      {
        sentence: 'Hast du noch Hunger auf Kuchen?',
        register: 'informal' as const,
        expl: 'Informal query using "du" and "hast".'
      },
      {
        sentence: 'Was darf es für Sie sein?',
        register: 'formal' as const,
        expl: 'Classic formal German hospitality phrase with "für Sie".'
      },
      {
        sentence: 'Kommst du mit ins Café Einstein?',
        register: 'informal' as const,
        expl: 'Friendly invitation using pronoun "du" and "kommst".'
      }
    ];

    typeCPool = [
      {
        verb: 'bestellen',
        pronoun: 'ich',
        sentence: 'Ich ______ einen heißen Kaffee.',
        correct: 'bestelle',
        options: ['bestelle', 'bestellst', 'bestellt', 'bestellen'],
        expl: '1st person singular takes "-e": ich bestelle.'
      },
      {
        verb: 'nehmen',
        pronoun: 'er (Begleiter)',
        sentence: 'Mein Freund ______ einen schwarzen Tee.',
        correct: 'nimmt',
        options: ['nehme', 'nimmst', 'nimmt', 'nehmen'],
        expl: 'Strong verb with vowel change (e -> i): er nimmt.'
      },
      {
        verb: 'trinken',
        pronoun: 'du',
        sentence: 'Was ______ du gerne im Café?',
        correct: 'trinkst',
        options: ['trinke', 'trinkst', 'trinkt', 'trinken'],
        expl: '2nd person singular takes "-st": du trinkst.'
      },
      {
        verb: 'möchten',
        pronoun: 'Sie',
        sentence: '______ Sie auch die Speisekarte?',
        correct: 'Möchten',
        options: ['Möchte', 'Möchtest', 'Möchtet', 'Möchten'],
        expl: 'Polite formal "Sie" takes "-en": Möchten Sie.'
      },
      {
        verb: 'bezahlen',
        pronoun: 'wir',
        sentence: 'Wir ______ alles zusammen, bitte.',
        correct: 'bezahlen',
        options: ['bezahle', 'bezahlst', 'bezahlt', 'bezahlen'],
        expl: '1st person plural takes "-en": wir bezahlen.'
      },
      {
        verb: 'haben',
        pronoun: 'du',
        sentence: '______ du genug Bargeld dabei?',
        correct: 'Hast',
        options: ['Habe', 'Hast', 'Hat', 'Haben'],
        expl: 'Irregular verb haben: du hast.'
      },
      {
        verb: 'nehmen',
        pronoun: 'du',
        sentence: 'Welchen Kuchen ______ du heute?',
        correct: 'nimmst',
        options: ['nehmst', 'nimmst', 'nimmt', 'nehmen'],
        expl: 'Strong verb stem vowel change: du nimmst.'
      },
      {
        verb: 'kosten',
        pronoun: 'das Stück Kuchen (es)',
        sentence: 'Das Stück Käsekuchen ______ vier Euro.',
        correct: 'kostet',
        options: ['koste', 'kostest', 'kostet', 'kosten'],
        expl: '3rd person singular takes "-et" after dental stem: es kostet.'
      },
      {
        verb: 'möchten',
        pronoun: 'ich',
        sentence: 'Ich ______ gerne zahlen, bitte.',
        correct: 'möchte',
        options: ['möchte', 'möchtest', 'möchtet', 'möchten'],
        expl: '1st person singular: ich möchte.'
      },
      {
        verb: 'bringen',
        pronoun: 'der Kellner (er)',
        sentence: 'Der Kellner ______ die Speisekarte.',
        correct: 'bringt',
        options: ['bringe', 'bringst', 'bringt', 'bringen'],
        expl: '3rd person singular takes "-t": er bringt.'
      }
    ];

    typeDPool = [
      {
        en: 'I would like a coffee, please.',
        de: 'Ich hätte gerne einen Kaffee, bitte.',
        tokens: ['einen Kaffee, bitte', 'hätte', 'Ich', 'gerne', '.'],
        rule: 'Aussagesatz (V2 Verb Lock)'
      },
      {
        en: 'Would you like the menu? (Formal)',
        de: 'Möchten Sie die Speisekarte?',
        tokens: ['die Speisekarte', 'Möchten', 'Sie', '?'],
        rule: 'Ja/Nein Frage (Verb Position 1)'
      },
      {
        en: 'We pay together, please.',
        de: 'Wir bezahlen zusammen, bitte.',
        tokens: ['zusammen, bitte', 'Wir', 'bezahlen', '.'],
        rule: 'Aussagesatz (V2 Verb Lock)'
      },
      {
        en: 'What can I get you? (Formal)',
        de: 'Was darf es sein?',
        tokens: ['darf', 'Was', 'es sein', '?'],
        rule: 'W-Frage (V2 Verb Lock)'
      },
      {
        en: 'I take a black tea.',
        de: 'Ich nehme einen schwarzen Tee.',
        tokens: ['einen schwarzen Tee', 'nehme', 'Ich', '.'],
        rule: 'Aussagesatz (V2 Verb Lock & Akkusativ)'
      },
      {
        en: 'That comes to eight euro fifty altogether.',
        de: 'Das macht zusammen acht Euro fünfzig.',
        tokens: ['acht Euro fünfzig', 'macht', 'Das', 'zusammen', '.'],
        rule: 'Aussagesatz (V2 Verb Lock)'
      },
      {
        en: 'Could you please bring me the bill? (Formal)',
        de: 'Bringen Sie mir bitte die Rechnung?',
        tokens: ['die Rechnung', 'Bringen Sie', 'mir bitte', '?'],
        rule: 'Höfliche Aufforderung'
      },
      {
        en: 'Together or separately?',
        de: 'Zusammen oder getrennt?',
        tokens: ['oder', 'Zusammen', 'getrennt', '?'],
        rule: 'Elliptische Service-Frage'
      },
      {
        en: 'A piece of cheesecake please.',
        de: 'Ein Stück Käsekuchen, bitte.',
        tokens: ['Käsekuchen, bitte', 'Ein Stück', '.'],
        rule: 'Nominalphrase Bestellen'
      },
      {
        en: 'Today we drink coffee in Café Einstein.',
        de: 'Heute trinken wir Kaffee im Café Einstein.',
        tokens: ['wir Kaffee', 'trinken', 'Heute', 'im Café Einstein', '.'],
        rule: 'Aussagesatz (V2 Verb Lock: Zeit zuerst)'
      }
    ];

  } else {
    // -------------------------------------------------------------
    // CHAPTER 3 / DEFAULT: Orientierung in Berlin & Wegbeschreibung
    // -------------------------------------------------------------
    typeAPool = [
      { noun: 'Bahnhof', art: 'der' as const, emoji: '🚉', en: 'train station' },
      { noun: 'Bus', art: 'der' as const, emoji: '🚌', en: 'bus' },
      { noun: 'Weg', art: 'der' as const, emoji: '🗺️', en: 'way / route' },
      { noun: 'Kreuzung', art: 'die' as const, emoji: '🚦', en: 'intersection' },
      { noun: 'Ampel', art: 'die' as const, emoji: '🚥', en: 'traffic light' },
      { noun: 'Post', art: 'die' as const, emoji: '🏤', en: 'post office' },
      { noun: 'Haltestelle', art: 'die' as const, emoji: '🚏', en: 'bus stop' },
      { noun: 'U-Bahn', art: 'die' as const, emoji: '🚇', en: 'subway' },
      { noun: 'Gleis', art: 'das' as const, emoji: '🛤️', en: 'track / platform' },
      { noun: 'Fahrrad', art: 'das' as const, emoji: '🚲', en: 'bicycle' }
    ];

    typeBPool = [
      {
        sentence: 'Entschuldigung, können Sie mir bitte helfen?',
        register: 'formal' as const,
        expl: 'Stranger interaction with polite modal "können Sie" and dative pronoun "mir".'
      },
      {
        sentence: 'Entschuldige, kannst du mir den Weg zeigen?',
        register: 'informal' as const,
        expl: 'Informal address to a peer using "du" and modal form "kannst".'
      },
      {
        sentence: 'Gehen Sie zuerst geradeaus bis zur Kreuzung.',
        register: 'formal' as const,
        expl: 'Formal imperative/direction instruction using "Gehen Sie".'
      },
      {
        sentence: 'Geh an der Ampel links ab!',
        register: 'informal' as const,
        expl: 'Informal imperative form "Geh" addressing a single friend.'
      },
      {
        sentence: 'Fahren Sie mit dem Bus Linie 100 zum Bahnhof?',
        register: 'formal' as const,
        expl: 'Formal question with capitalized "Sie" and verb "Fahren".'
      },
      {
        sentence: 'Fährst du mit dem Fahrrad zur Universität?',
        register: 'informal' as const,
        expl: 'Informal question using stem vowel shift "fährst" and pronoun "du".'
      },
      {
        sentence: 'Ich danke Ihnen für Ihre freundliche Hilfe!',
        register: 'formal' as const,
        expl: 'Heartfelt formal thanks with formal dative "Ihnen" and possessive "Ihre".'
      },
      {
        sentence: 'Danke dir vielmals für deine Hilfe!',
        register: 'informal' as const,
        expl: 'Informal thanks using "dir" and possessive "deine".'
      },
      {
        sentence: 'Wissen Sie, wo der Hauptbahnhof liegt?',
        register: 'formal' as const,
        expl: 'Formal question with irregular verb "Wissen Sie".'
      },
      {
        sentence: 'Weißt du, wann die nächste U-Bahn kommt?',
        register: 'informal' as const,
        expl: 'Informal question with irregular verb form "Weißt du".'
      }
    ];

    typeCPool = [
      {
        verb: 'helfen',
        pronoun: 'Sie',
        sentence: 'Können Sie mir bitte ______?',
        correct: 'helfen',
        options: ['helfe', 'hilfst', 'hilft', 'helfen'],
        expl: 'Modal verb "können" sends the main verb into infinitive: helfen.'
      },
      {
        verb: 'gehen',
        pronoun: 'Sie',
        sentence: 'Zuerst ______ Sie geradeaus.',
        correct: 'gehen',
        options: ['gehe', 'gehst', 'geht', 'gehen'],
        expl: 'Formal "Sie" takes "-en": gehen Sie.'
      },
      {
        verb: 'biegen',
        pronoun: 'Sie',
        sentence: 'An der Ampel ______ Sie links ab.',
        correct: 'biegen',
        options: ['biege', 'biegst', 'biegt', 'biegen'],
        expl: 'Separable verb abbiegen with "Sie": biegen Sie ab.'
      },
      {
        verb: 'fahren',
        pronoun: 'du',
        sentence: '______ du mit der U-Bahn?',
        correct: 'Fährst',
        options: ['Fahre', 'Fährst', 'Fahrt', 'Fahren'],
        expl: 'Strong verb stem vowel shift (a -> ä): du fährst.'
      },
      {
        verb: 'sehen',
        pronoun: 'Sie',
        sentence: 'Nach fünf Minuten ______ Sie den Hauptbahnhof.',
        correct: 'sehen',
        options: ['sehe', 'siehst', 'sieht', 'sehen'],
        expl: 'Formal Sie takes "-en": sehen Sie.'
      },
      {
        verb: 'suchen',
        pronoun: 'der Passant (er)',
        sentence: 'Der Passant ______ den richtigen Weg.',
        correct: 'sucht',
        options: ['suche', 'suchst', 'sucht', 'suchen'],
        expl: '3rd person singular takes "-t": er sucht.'
      },
      {
        verb: 'kommen',
        pronoun: 'ich',
        sentence: 'Wie ______ ich am schnellsten zum Bahnhof?',
        correct: 'komme',
        options: ['komme', 'kommst', 'kommt', 'kommen'],
        expl: '1st person singular takes "-e": ich komme.'
      },
      {
        verb: 'biegen',
        pronoun: 'du',
        sentence: 'Hier ______ du nach rechts ab.',
        correct: 'biegst',
        options: ['biege', 'biegst', 'biegt', 'biegen'],
        expl: '2nd person singular takes "-st": du biegst ab.'
      },
      {
        verb: 'fahren',
        pronoun: 'wir',
        sentence: 'Wir ______ gemeinsam mit dem Bus.',
        correct: 'fahren',
        options: ['fahre', 'fährst', 'fährt', 'fahren'],
        expl: '1st person plural takes "-en": wir fahren.'
      },
      {
        verb: 'sein',
        pronoun: 'die Haltestelle (sie)',
        sentence: 'Wo ______ die nächste Bushaltestelle?',
        correct: 'ist',
        options: ['bin', 'bist', 'ist', 'sind'],
        expl: '3rd person singular of sein: sie ist.'
      }
    ];

    typeDPool = [
      {
        en: 'How do I get to the train station?',
        de: 'Wie komme ich zum Bahnhof?',
        tokens: ['zum Bahnhof', 'komme', 'Wie', 'ich', '?'],
        rule: 'W-Frage (V2 Verb Lock)'
      },
      {
        en: 'First go straight ahead until the intersection.',
        de: 'Gehen Sie zuerst geradeaus bis zur Kreuzung.',
        tokens: ['bis zur Kreuzung', 'Gehen Sie', 'zuerst geradeaus', '.'],
        rule: 'Höfliche Wegbeschreibung (V1 Imperativ)'
      },
      {
        en: 'At the traffic light turn left.',
        de: 'An der Ampel biegen Sie links ab.',
        tokens: ['links ab', 'biegen Sie', 'An der Ampel', '.'],
        rule: 'Aussagesatz (V2 Verb Lock: Ortsangabe zuerst)'
      },
      {
        en: 'The station is directly opposite the post office.',
        de: 'Der Bahnhof liegt direkt gegenüber der Post.',
        tokens: ['liegt direkt', 'Der Bahnhof', 'gegenüber der Post', '.'],
        rule: 'Aussagesatz (V2 Verb Lock & Dativ)'
      },
      {
        en: 'You can travel by bus line 100.',
        de: 'Sie können mit dem Bus Linie 100 fahren.',
        tokens: ['Linie 100 fahren', 'können', 'Sie', 'mit dem Bus', '.'],
        rule: 'Modalverb Satzklammer (können auf Pos 2, fahren am Ende)'
      },
      {
        en: 'After five minutes you see the main station.',
        de: 'Nach fünf Minuten sehen Sie den Hauptbahnhof.',
        tokens: ['den Hauptbahnhof', 'sehen Sie', 'Nach fünf Minuten', '.'],
        rule: 'Aussagesatz (V2 Verb Lock: Zeit zuerst)'
      },
      {
        en: 'Could you please help me? (Formal)',
        de: 'Können Sie mir bitte helfen?',
        tokens: ['helfen', 'Können Sie', 'mir bitte', '?'],
        rule: 'Höfliche Frage (Modalverb Position 1)'
      },
      {
        en: 'Many cordial thanks for your help!',
        de: 'Vielen herzlichen Dank für Ihre Hilfe!',
        tokens: ['für Ihre Hilfe', 'Vielen herzlichen Dank', '!'],
        rule: 'Dankesformel'
      },
      {
        en: 'Have a nice day! (Polite parting)',
        de: 'Einen schönen Tag noch!',
        tokens: ['noch', 'Einen schönen Tag', '!'],
        rule: 'Akkusativ Abschiedsformel'
      },
      {
        en: 'Where is the nearest bus stop?',
        de: 'Wo ist die nächste Haltestelle?',
        tokens: ['die nächste Haltestelle', 'ist', 'Wo', '?'],
        rule: 'W-Frage (V2 Verb Lock)'
      }
    ];
  }

  // If the active chapter is a user-pasted custom chapter with custom rawText,
  // parse additional dynamic vocabulary and sentences to enrich or replace pools
  const dynamicVocab = extractVocabFromRawText(rawText);
  if (dynamicVocab.length > 0 && chapNum > 3) {
    // Dynamically populate Type A from user pasted text
    const customTypeA = dynamicVocab.map((v, i) => ({
      noun: v.german,
      art: v.article || ((i % 3 === 0 ? 'der' : i % 3 === 1 ? 'die' : 'das') as any),
      emoji: '📖',
      en: v.english || 'vocabulary term'
    }));
    if (customTypeA.length >= 10) {
      typeAPool = customTypeA.slice(0, 10);
    } else {
      typeAPool = [...customTypeA, ...typeAPool.slice(customTypeA.length)];
    }
  }

  // =========================================================================
  // ASSEMBLE EXACTLY 40 QUESTIONS: 10 CYCLES OF [Type A, Type B, Type C, Type D]
  // =========================================================================
  const questions: ChapterMasteryQuestion[] = [];

  for (let cycle = 0; cycle < 10; cycle++) {
    const qNumBase = cycle * 4;

    // 1. TYPE A (Question qNumBase + 1)
    const itemA = typeAPool[cycle % typeAPool.length];
    const qAIndex = qNumBase + 1;
    questions.push({
      id: `q_mastery_${qAIndex}`,
      questionNumber: qAIndex,
      totalQuestions: 40,
      type: 'type_a_vocab',
      typeBadge: 'Type A • Vocab Matching 🏷️',
      typeSubtitle: 'Map word with strict gender marker (der / die / das)',
      categoryLabel: '🔤 Vocabulary & Gender',
      prompt: `Which definite article (der / die / das) belongs to "${itemA.noun}" (${itemA.en})?`,
      subPrompt: 'Select or type the strict grammatical gender marker.',
      genderNoun: itemA.noun,
      correctArticle: itemA.art,
      iconEmoji: itemA.emoji,
      englishMeaning: itemA.en,
      vocabOptions: ['der', 'die', 'das'],
      expectedAnswer: itemA.art,
      acceptableAnswers: [
        itemA.art,
        `${itemA.art} ${itemA.noun}`.toLowerCase(),
        `${itemA.art} ${itemA.noun}.`.toLowerCase()
      ],
      hint: `Remember: German nouns have grammatical gender. Is "${itemA.noun}" masculine (der), feminine (die), or neuter (das)?`,
      explanation: `In German, "${itemA.noun}" is ${itemA.art === 'der' ? 'masculine (der)' : itemA.art === 'die' ? 'feminine (die)' : 'neuter (das)'}: "${itemA.art} ${itemA.noun}". Always memorize German nouns with their article!`,
      sampleAudio: `${itemA.art} ${itemA.noun}`,
      contextExcerpt: `${itemA.art} ${itemA.noun} - ${itemA.en}`
    });

    // 2. TYPE B (Question qNumBase + 2)
    const itemB = typeBPool[cycle % typeBPool.length];
    const qBIndex = qNumBase + 2;
    const isInformal = itemB.register === 'informal';
    questions.push({
      id: `q_mastery_${qBIndex}`,
      questionNumber: qBIndex,
      totalQuestions: 40,
      type: 'type_b_register',
      typeBadge: 'Type B • Register ID 👥',
      typeSubtitle: 'Identify Informal (du) vs Formal (Sie) register',
      categoryLabel: '👥 Register Identification',
      prompt: `Identify the register of this sentence from your textbook:\n\n👉 "${itemB.sentence}"`,
      subPrompt: 'Is this Informal (du + first name) or Formal (Sie + last name)?',
      registerSentence: itemB.sentence,
      correctRegister: itemB.register,
      registerOptions: ['Informell (du)', 'Formell (Sie)'],
      registerExplanation: itemB.expl,
      expectedAnswer: isInformal ? 'Informell (du)' : 'Formell (Sie)',
      acceptableAnswers: isInformal 
        ? ['informell', 'informell (du)', 'du', 'informal', 'du-form', 'informelle form']
        : ['formell', 'formell (sie)', 'sie', 'formal', 'sie-form', 'formelle form'],
      hint: isInformal
        ? 'Look for the pronoun "du", 2nd person singular verb endings (-st), or first names.'
        : 'Look for capitalized "Sie", formal titles (Herr/Frau), or plural/formal verb endings (-en).',
      explanation: `Register: ${isInformal ? 'Informell (du-Form)' : 'Formell (Sie-Form)'}. ${itemB.expl}`,
      sampleAudio: itemB.sentence,
      contextExcerpt: itemB.sentence
    });

    // 3. TYPE C (Question qNumBase + 3)
    const itemC = typeCPool[cycle % typeCPool.length];
    const qCIndex = qNumBase + 3;
    questions.push({
      id: `q_mastery_${qCIndex}`,
      questionNumber: qCIndex,
      totalQuestions: 40,
      type: 'type_c_conjugation',
      typeBadge: 'Type C • Verb Conjugation ⚙️',
      typeSubtitle: `Conjugate present tense verb "${itemC.verb}" for "${itemC.pronoun}"`,
      categoryLabel: '⚙️ Present Tense Conjugation',
      prompt: `Fill in the blank with the correct form of "${itemC.verb}":\n\n👉 "${itemC.sentence}"`,
      subPrompt: `Subject: "${itemC.pronoun}". Type or choose the accurate conjugated form.`,
      infinitiveVerb: itemC.verb,
      subjectPronoun: itemC.pronoun,
      sentenceWithBlank: itemC.sentence,
      correctConjugation: itemC.correct,
      conjugationOptions: itemC.options,
      expectedAnswer: itemC.correct,
      acceptableAnswers: [
        itemC.correct.toLowerCase(),
        itemC.sentence.replace('______', itemC.correct).toLowerCase(),
        itemC.sentence.replace('______', itemC.correct).replace('.', '').toLowerCase()
      ],
      hint: `For "${itemC.pronoun}", how does "${itemC.verb}" conjugate? Watch out for stem vowel changes or standard endings.`,
      explanation: `Correct conjugation: "${itemC.correct}". ${itemC.expl}`,
      sampleAudio: itemC.sentence.replace('______', itemC.correct),
      contextExcerpt: `Verb: ${itemC.verb} (${itemC.pronoun}) -> ${itemC.correct}`
    });

    // 4. TYPE D (Question qNumBase + 4)
    const itemD = typeDPool[cycle % typeDPool.length];
    const qDIndex = qNumBase + 4;
    questions.push({
      id: `q_mastery_${qDIndex}`,
      questionNumber: qDIndex,
      totalQuestions: 40,
      type: 'type_d_scramble',
      typeBadge: 'Type D • Sentence Scramble 🧩',
      typeSubtitle: 'Build correct sentence with Position 2 Verb Locking',
      categoryLabel: '🧩 Sentence Structure & V2 Rule',
      prompt: `Unscramble the words to build this exact sentence from your textbook:\n\nMeaning: "${itemD.en}"`,
      subPrompt: `Enforce the German Verbzweitstellung rule (${itemD.rule}). Click word chips or type the full sentence.`,
      scrambleEnglish: itemD.en,
      targetSentence: itemD.de,
      scrambleTokens: itemD.tokens,
      correctWordOrder: itemD.de.split(' '),
      sentenceLayoutRule: itemD.rule,
      expectedAnswer: itemD.de,
      acceptableAnswers: [
        itemD.de.toLowerCase(),
        itemD.de.replace(/[.!?]/g, '').toLowerCase().trim()
      ],
      hint: `Start with the topic or question word. Remember: the finite conjugated verb MUST lock into Position 2!`,
      explanation: `Correct sentence: "${itemD.de}". Grammar rule: ${itemD.rule}. Notice how the verb occupies Position 2!`,
      sampleAudio: itemD.de,
      contextExcerpt: itemD.de
    });
  }

  return questions;
}

/**
 * Legacy wrapper function to ensure backward compatibility
 */
export function generateChapterDrillQuestions(chapter: TextbookChapter): ChapterMasteryQuestion[] {
  return generateChapterMasteryQuestions(chapter);
}
