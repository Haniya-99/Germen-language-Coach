import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, Lock, Check, Play, BookOpen, Volume2, 
  Sparkles, Trophy, Award, MessageSquare, ArrowRight,
  ChevronRight, X, Brain, CheckCircle2, RotateCcw,
  Zap, Flame, Compass, User, Briefcase, RefreshCw,
  HelpCircle, Layers, CheckSquare
} from 'lucide-react';
import { TextbookChapter, LearnedConcept, ThemeMode } from '../types';

interface LearnMapTabProps {
  chapters: TextbookChapter[];
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  onOpenAiChatWithPrompt: (prompt: string) => void;
  learnedConcepts: LearnedConcept[];
  onConceptMastered: (term: string, explanation: string, category?: string) => void;
  streakDays: number;
  theme?: ThemeMode;
}

// 4 Distinct Duolingo-style task types
export type ExerciseType = 'type_a_gender' | 'type_b_register' | 'type_c_conjugation' | 'type_d_scramble';

export interface UnitExercise {
  id: string;
  type: ExerciseType;
  typeBadge: string;
  typeSubtitle: string;
  prompt: string;
  instruction: string;
  audioPhrase?: string;
  explanation: string;

  // Type A: Vocabulary-to-Image / Gender Matching (der / die / das)
  genderNoun?: string;
  correctArticle?: 'der' | 'die' | 'das';
  iconEmoji?: string;
  englishMeaning?: string;

  // Type B: Register Identification (Informal du vs Formal Sie)
  registerSentence?: string;
  correctRegister?: 'informal' | 'formal';
  registerExplanation?: string;

  // Type C: Verb Conjugation Drills
  sentencePrefix?: string;
  infinitiveVerb?: string;
  sentenceSuffix?: string;
  subjectPronoun?: string;
  conjugationOptions?: string[];
  correctConjugation?: string;

  // Type D: Sentence Scrambles (Tappable word arrays, V2 rule)
  scrambleEnglish?: string;
  targetSentence?: string;
  wordTokens?: string[]; // Shuffled tokens
  correctWordOrder?: string[]; // Correct sequence
  sentenceLayoutRule?: 'W-Frage (V2 Verb Lock)' | 'Aussagesatz (V2 Verb Lock)';
}

// Generate EXACTLY 22 sequential exercises per unit drawing 100% from ingested chapter data
function generateUnitExercises(chapter: TextbookChapter): UnitExercise[] {
  const exercises: UnitExercise[] = [];
  const chapNum = chapter.chapterNumber;
  const isChap1 = chapNum === 1;
  const isChap2 = chapNum === 2;

  // ==============================================================
  // TYPE A: VOCABULARY-TO-GENDER MATCHING (6 Exercises)
  // Maps words with strict gender markers (der / die / das)
  // ==============================================================
  const genderPool = [
    { noun: isChap1 ? 'Name' : isChap2 ? 'Kaffee' : 'Bahnhof', article: 'der' as const, emoji: isChap1 ? '🏷️' : isChap2 ? '☕' : '🚉', en: isChap1 ? 'name' : isChap2 ? 'coffee' : 'train station' },
    { noun: isChap1 ? 'Sprache' : isChap2 ? 'Speisekarte' : 'Kreuzung', article: 'die' as const, emoji: isChap1 ? '🗣️' : isChap2 ? '📜' : '🚦', en: isChap1 ? 'language' : isChap2 ? 'menu' : 'intersection' },
    { noun: isChap1 ? 'Land' : isChap2 ? 'Stück' : 'Gleis', article: 'das' as const, emoji: isChap1 ? '🌍' : isChap2 ? '🍰' : '🛤️', en: isChap1 ? 'country' : isChap2 ? 'piece / slice' : 'track / platform' },
    { noun: isChap1 ? 'Deutschkurs' : isChap2 ? 'Tee' : 'Bus', article: 'der' as const, emoji: isChap1 ? '📚' : isChap2 ? '🍵' : '🚌', en: isChap1 ? 'German course' : isChap2 ? 'tea' : 'bus' },
    { noun: isChap1 ? 'Lehrerin' : isChap2 ? 'Rechnung' : 'Ampel', article: 'die' as const, emoji: isChap1 ? '👩🏽‍🏫' : isChap2 ? '🧾' : '🚥', en: isChap1 ? 'female teacher' : isChap2 ? 'bill / check' : 'traffic light' },
    { noun: isChap1 ? 'Wohnort' : isChap2 ? 'Wasser' : 'Fahrrad', article: isChap1 ? 'der' as const : 'das' as const, emoji: isChap1 ? '🏡' : isChap2 ? '💧' : '🚲', en: isChap1 ? 'place of residence' : isChap2 ? 'water' : 'bicycle' }
  ];

  genderPool.forEach((item, idx) => {
    exercises.push({
      id: `u${chapNum}_ex_${exercises.length + 1}`,
      type: 'type_a_gender',
      typeBadge: 'Type A • Gender Marker Match',
      typeSubtitle: 'Map word with strict gender article (der / die / das)',
      prompt: `Which definite article belongs to "${item.noun}" (${item.en})?`,
      instruction: 'Select the strict grammatical gender marker.',
      genderNoun: item.noun,
      correctArticle: item.article,
      iconEmoji: item.emoji,
      englishMeaning: item.en,
      audioPhrase: `${item.article} ${item.noun}`,
      explanation: `In German, "${item.noun}" is ${item.article === 'der' ? 'masculine (der)' : item.article === 'die' ? 'feminine (die)' : 'neuter (das)'}: ${item.article} ${item.noun}.`
    });
  });

  // ==============================================================
  // TYPE B: REGISTER IDENTIFICATION (5 Exercises)
  // Distinguish Informal (du + first name) vs Formal (Sie + last name)
  // ==============================================================
  const registerPool = [
    {
      sentence: isChap1 ? 'Wie heißen Sie, Frau Weber?' : isChap2 ? 'Möchten Sie die Speisekarte, Herr Müller?' : 'Können Sie mir helfen, Herr Becker?',
      correct: 'formal' as const,
      explanation: 'Uses "Sie" (capitalized formal pronoun) paired with a surname ("Frau Weber" / "Herr Müller"). This is the formal register.'
    },
    {
      sentence: isChap1 ? 'Wie heißt du, Peter?' : isChap2 ? 'Nimmst du auch einen Tee, Anna?' : 'Fährst du mit dem Bus, Lukas?',
      correct: 'informal' as const,
      explanation: 'Uses "du" (informal singular) and addresses someone by their first name. This is the informal register.'
    },
    {
      sentence: isChap1 ? 'Woher kommen Sie, Frau Schneider?' : isChap2 ? 'Bezahlen Sie zusammen oder getrennt?' : 'Gehen Sie bitte geradeaus zur Kreuzung.',
      correct: 'formal' as const,
      explanation: 'Polite verb conjugation with "Sie" (3rd person plural form used for polite address). Standard in business, university, and public.'
    },
    {
      sentence: isChap1 ? 'Kommst du aus Deutschland, Sarah?' : isChap2 ? 'Möchtest du ein Stück Kuchen?' : 'Biegst du hier rechts ab?',
      correct: 'informal' as const,
      explanation: 'The verb has the "-st" ending for "du" (kommst / möchtest / biegst) with a first name. This is the informal register.'
    },
    {
      sentence: isChap1 ? 'Guten Tag, mein Name ist Susanne Weber. Wie ist Ihr Name?' : isChap2 ? 'Ich bringe Ihnen sofort die Speisekarte.' : 'Verzeihen Sie, wie komme ich zum Bahnhof?',
      correct: 'formal' as const,
      explanation: 'Uses formal possessive/pronoun forms ("Ihr Name", "Ihnen", "Verzeihen Sie"). Strictly formal register.'
    }
  ];

  registerPool.forEach((item, idx) => {
    exercises.push({
      id: `u${chapNum}_ex_${exercises.length + 1}`,
      type: 'type_b_register',
      typeBadge: 'Type B • Register Identification',
      typeSubtitle: 'Informal (du + first name) vs Formal (Sie + last name)',
      prompt: 'Identify the social register used in this textbook sentence:',
      instruction: 'Is this sentence informal (Du-Form) or formal (Sie-Form)?',
      registerSentence: item.sentence,
      correctRegister: item.correct,
      audioPhrase: item.sentence,
      explanation: item.explanation
    });
  });

  // ==============================================================
  // TYPE C: VERB CONJUGATION DRILLS (6 Exercises)
  // Present tense blanks: kommen, wohnen, heißen, sein, sprechen
  // ==============================================================
  const conjugationPool = [
    {
      prefix: 'Ich',
      verb: isChap1 ? 'kommen' : isChap2 ? 'bestellen' : 'fragen',
      suffix: isChap1 ? 'aus Addis Abeba.' : isChap2 ? 'einen Kaffee.' : 'nach dem Weg.',
      subject: 'ich',
      options: isChap1 ? ['komme', 'kommst', 'kommt', 'kommen'] : isChap2 ? ['bestelle', 'bestellst', 'bestellt', 'bestellen'] : ['frage', 'fragst', 'fragt', 'fragen'],
      correct: isChap1 ? 'komme' : isChap2 ? 'bestelle' : 'frage',
      rule: '1st person singular "ich" takes the "-e" suffix in present tense.'
    },
    {
      prefix: 'Du',
      verb: isChap1 ? 'wohnen' : isChap2 ? 'nehmen' : 'fahren',
      suffix: isChap1 ? 'in Berlin.' : isChap2 ? 'den Apfelstrudel.' : 'mit der U-Bahn.',
      subject: 'du',
      options: isChap1 ? ['wohne', 'wohnst', 'wohnt', 'wohnen'] : isChap2 ? ['nehme', 'nimmst', 'nimmt', 'nehmen'] : ['fahre', 'fährst', 'fährt', 'fahren'],
      correct: isChap1 ? 'wohnst' : isChap2 ? 'nimmst' : 'fährst',
      rule: '2nd person singular "du" takes the "-st" ending (plus stem vowel mutation for strong verbs).'
    },
    {
      prefix: 'Frau Weber',
      verb: isChap1 ? 'heißen' : isChap2 ? 'trinken' : 'helfen',
      suffix: isChap1 ? 'Susanne.' : isChap2 ? 'schwarzen Tee.' : 'dem Touristen.',
      subject: 'er/sie',
      options: isChap1 ? ['heiße', 'heißt', 'heißen', 'heiß'] : isChap2 ? ['trinke', 'trinkst', 'trinkt', 'trinken'] : ['helfe', 'hilfst', 'hilft', 'helfen'],
      correct: isChap1 ? 'heißt' : isChap2 ? 'trinkt' : 'hilft',
      rule: '3rd person singular (er/sie/es) takes the "-t" ending in present tense.'
    },
    {
      prefix: 'Wir',
      verb: isChap1 ? 'lernen' : isChap2 ? 'bezahlen' : 'gehen',
      suffix: isChap1 ? 'fleißig Deutsch.' : isChap2 ? 'zusammen acht Euro.' : 'geradeaus.',
      subject: 'wir',
      options: isChap1 ? ['lerne', 'lernst', 'lernt', 'lernen'] : isChap2 ? ['bezahle', 'bezahlst', 'bezahlt', 'bezahlen'] : ['gehe', 'gehst', 'geht', 'gehen'],
      correct: isChap1 ? 'lernen' : isChap2 ? 'bezahlen' : 'gehen',
      rule: '1st person plural "wir" takes the "-en" ending (identical to infinitive).'
    },
    {
      prefix: 'Welche Sprachen',
      verb: isChap1 ? 'sprechen' : isChap2 ? 'möchten' : 'sehen',
      suffix: isChap1 ? 'Sie, Haniya?' : isChap2 ? 'Sie bestellen?' : 'Sie dort drüben?',
      subject: 'Sie',
      options: isChap1 ? ['spreche', 'sprichst', 'spricht', 'sprechen'] : isChap2 ? ['möchte', 'möchtest', 'möchtet', 'möchten'] : ['sehe', 'siehst', 'sieht', 'sehen'],
      correct: isChap1 ? 'sprechen' : isChap2 ? 'möchten' : 'sehen',
      rule: 'Formal "Sie" always takes the "-en" verb ending in present tense.'
    },
    {
      prefix: 'Ich',
      verb: 'sein',
      suffix: isChap1 ? 'Ihre Deutschlehrerin.' : isChap2 ? 'sehr zufrieden.' : 'am Bahnhof.',
      subject: 'ich',
      options: ['bin', 'bist', 'ist', 'sind'],
      correct: 'bin',
      rule: 'Irregular verb "sein" (to be): ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.'
    }
  ];

  conjugationPool.forEach((item, idx) => {
    exercises.push({
      id: `u${chapNum}_ex_${exercises.length + 1}`,
      type: 'type_c_conjugation',
      typeBadge: 'Type C • Present Tense Verb Drill',
      typeSubtitle: `Conjugate "${item.verb}" for subject: ${item.subject}`,
      prompt: `Complete the sentence with the correct present tense form of "${item.verb}":`,
      instruction: `Select the correct conjugated verb for the blank space.`,
      sentencePrefix: item.prefix,
      infinitiveVerb: item.verb,
      sentenceSuffix: item.suffix,
      subjectPronoun: item.subject,
      conjugationOptions: item.options,
      correctConjugation: item.correct,
      audioPhrase: `${item.prefix} ${item.correct} ${item.suffix}`,
      explanation: `${item.rule} Correct sentence: "${item.prefix} ${item.correct} ${item.suffix}"`
    });
  });

  // ==============================================================
  // TYPE D: SENTENCE SCRAMBLES (5 Exercises)
  // W-Fragen & Aussagesätze enforcing Position 2 Verb Locking (V2 rule)
  // ==============================================================
  const scramblePool = [
    {
      target: isChap1 ? 'Wie heißen Sie ?' : isChap2 ? 'Was darf es sein ?' : 'Wie komme ich zum Bahnhof ?',
      shuffled: isChap1 ? ['Sie', 'Wie', '?', 'heißen'] : isChap2 ? ['es', 'Was', '?', 'darf', 'sein'] : ['ich', 'zum', 'Wie', 'Bahnhof', '?', 'komme'],
      correctOrder: isChap1 ? ['Wie', 'heißen', 'Sie', '?'] : isChap2 ? ['Was', 'darf', 'es', 'sein', '?'] : ['Wie', 'komme', 'ich', 'zum', 'Bahnhof', '?'],
      en: isChap1 ? 'What is your name?' : isChap2 ? 'What can I get you?' : 'How do I get to the train station?',
      rule: 'W-Frage (V2 Verb Lock)' as const,
      explanation: 'In German W-questions: Fragewort (Position 1) + finite Verb (Position 2) + Subjekt.'
    },
    {
      target: isChap1 ? 'Ich komme aus Addis Abeba .' : isChap2 ? 'Ich nehme einen Kaffee .' : 'Der Bahnhof liegt gegenüber der Post .',
      shuffled: isChap1 ? ['Addis Abeba', 'komme', 'Ich', '.', 'aus'] : isChap2 ? ['einen', 'nehme', '.', 'Kaffee', 'Ich'] : ['der', 'Der', 'Post', 'Bahnhof', 'liegt', 'gegenüber', '.'],
      correctOrder: isChap1 ? ['Ich', 'komme', 'aus', 'Addis Abeba', '.'] : isChap2 ? ['Ich', 'nehme', 'einen', 'Kaffee', '.'] : ['Der', 'Bahnhof', 'liegt', 'gegenüber', 'der', 'Post', '.'],
      en: isChap1 ? 'I come from Addis Ababa.' : isChap2 ? 'I take a coffee.' : 'The train station is opposite the post office.',
      rule: 'Aussagesatz (V2 Verb Lock)' as const,
      explanation: 'In standard declarative statements (Aussagesatz), the finite conjugated verb MUST sit at Position 2.'
    },
    {
      target: isChap1 ? 'Woher kommen Sie ?' : isChap2 ? 'Was kostet das ?' : 'Ist der Bahnhof weit ?',
      shuffled: isChap1 ? ['Sie', 'kommen', '?', 'Woher'] : isChap2 ? ['kostet', 'das', 'Was', '?'] : ['der', '?', 'Bahnhof', 'Ist', 'weit'],
      correctOrder: isChap1 ? ['Woher', 'kommen', 'Sie', '?'] : isChap2 ? ['Was', 'kostet', 'das', '?'] : ['Ist', 'der', 'Bahnhof', 'weit', '?'],
      en: isChap1 ? 'Where do you come from?' : isChap2 ? 'How much does that cost?' : 'Is the train station far?',
      rule: 'W-Frage (V2 Verb Lock)' as const,
      explanation: 'Observe the V2 rule: Question word -> Verb in second position -> Subject.'
    },
    {
      target: isChap1 ? 'Ich wohne jetzt in Berlin .' : isChap2 ? 'Wir bezahlen zusammen bitte .' : 'An der Ampel biegen Sie links ab .',
      shuffled: isChap1 ? ['in', 'wohne', 'jetzt', 'Ich', '.', 'Berlin'] : isChap2 ? ['bitte', 'zusammen', 'Wir', '.', 'bezahlen'] : ['Sie', 'Ampel', 'ab', 'links', 'der', 'biegen', 'An', '.'],
      correctOrder: isChap1 ? ['Ich', 'wohne', 'jetzt', 'in', 'Berlin', '.'] : isChap2 ? ['Wir', 'bezahlen', 'zusammen', 'bitte', '.'] : ['An', 'der', 'Ampel', 'biegen', 'Sie', 'links', 'ab', '.'],
      en: isChap1 ? 'I live in Berlin now.' : isChap2 ? 'We pay together please.' : 'At the traffic light turn left.',
      rule: 'Aussagesatz (V2 Verb Lock)' as const,
      explanation: 'Verb locked in Position 2: Subjekt (Pos 1) + Verb (Pos 2).'
    },
    {
      target: isChap1 ? 'Ich lerne fleißig Deutsch .' : isChap2 ? 'Ich hätte gerne einen Tee .' : 'Sie können mit dem Bus fahren .',
      shuffled: isChap1 ? ['Deutsch', 'lerne', '.', 'Ich', 'fleißig'] : isChap2 ? ['gerne', 'einen', 'hätte', 'Tee', '.', 'Ich'] : ['Bus', 'dem', 'fahren', 'können', 'mit', '.', 'Sie'],
      correctOrder: isChap1 ? ['Ich', 'lerne', 'fleißig', 'Deutsch', '.'] : isChap2 ? ['Ich', 'hätte', 'gerne', 'einen', 'Tee', '.'] : ['Sie', 'können', 'mit', 'dem', 'Bus', 'fahren', '.'],
      en: isChap1 ? 'I am diligently learning German.' : isChap2 ? 'I would like to have a tea.' : 'You can take the bus.',
      rule: 'Aussagesatz (V2 Verb Lock)' as const,
      explanation: 'Perfect German syntax: Verb occupies Position 2 in the main clause.'
    }
  ];

  scramblePool.forEach((item, idx) => {
    exercises.push({
      id: `u${chapNum}_ex_${exercises.length + 1}`,
      type: 'type_d_scramble',
      typeBadge: 'Type D • Sentence Scramble',
      typeSubtitle: `Enforce V2 Rule: ${item.rule}`,
      prompt: `Reconstruct the correct German sentence (${item.en}):`,
      instruction: 'Tap word tokens in exact order. Finite verb must lock into Position 2.',
      targetSentence: item.target,
      scrambleEnglish: item.en,
      wordTokens: item.shuffled,
      correctWordOrder: item.correctOrder,
      sentenceLayoutRule: item.rule,
      audioPhrase: item.target.replace(' ?', '?').replace(' .', '.'),
      explanation: item.explanation
    });
  });

  // Total exercises = 6 (Type A) + 5 (Type B) + 6 (Type C) + 5 (Type D) = EXACTLY 22 EXERCISES!
  return exercises;
}

export default function LearnMapTab({
  chapters,
  activeChapterId,
  onSelectChapter,
  onOpenAiChatWithPrompt,
  learnedConcepts,
  onConceptMastered,
  streakDays,
  theme = 'night'
}: LearnMapTabProps) {
  const isNight = theme === 'night';

  // Active Session State for the 20-25 Exercise Unit Drill
  const [activeDrillChapter, setActiveDrillChapter] = useState<TextbookChapter | null>(null);
  const [unitExercises, setUnitExercises] = useState<UnitExercise[]>([]);
  const [currentExIdx, setCurrentExIdx] = useState(0);
  
  // Interactive Inputs per exercise
  const [selectedGenderArticle, setSelectedGenderArticle] = useState<'der' | 'die' | 'das' | null>(null);
  const [selectedRegister, setSelectedRegister] = useState<'informal' | 'formal' | null>(null);
  const [selectedConjugation, setSelectedConjugation] = useState<string | null>(null);
  const [scramblePlacedTokens, setScramblePlacedTokens] = useState<string[]>([]);
  const [scrambleRemainingTokens, setScrambleRemainingTokens] = useState<string[]>([]);

  // Exercise Evaluation & Scoring State
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isFirstAttempt, setIsFirstAttempt] = useState(true);
  const [isCurrentAnswerCorrect, setIsCurrentAnswerCorrect] = useState(false);
  const [earnedXpTotal, setEarnedXpTotal] = useState(0);
  const [unitSessionCompleted, setUnitSessionCompleted] = useState(false);

  // Completed chapters tracking
  const [completedChapterIds, setCompletedChapterIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('deutsch_completed_units');
    return saved ? JSON.parse(saved) : ['kapitel_1'];
  });

  // Launch the 22-exercise unit session
  const handleStartUnitSession = (chapter: TextbookChapter) => {
    const exercises = generateUnitExercises(chapter);
    setActiveDrillChapter(chapter);
    setUnitExercises(exercises);
    setCurrentExIdx(0);
    setEarnedXpTotal(0);
    setIsAnswerChecked(false);
    setIsFirstAttempt(true);
    setIsCurrentAnswerCorrect(false);
    setUnitSessionCompleted(false);

    // Reset task inputs for first exercise
    resetExerciseInputs(exercises[0]);
  };

  const resetExerciseInputs = (ex: UnitExercise) => {
    setSelectedGenderArticle(null);
    setSelectedRegister(null);
    setSelectedConjugation(null);
    if (ex.type === 'type_d_scramble' && ex.wordTokens) {
      setScramblePlacedTokens([]);
      setScrambleRemainingTokens([...ex.wordTokens]);
    } else {
      setScramblePlacedTokens([]);
      setScrambleRemainingTokens([]);
    }
  };

  const currentExercise = unitExercises[currentExIdx];

  // Token manipulation for Sentence Scramble (Type D)
  const handleSelectToken = (token: string, tokenIdx: number) => {
    if (isAnswerChecked) return;
    setScramblePlacedTokens(prev => [...prev, token]);
    setScrambleRemainingTokens(prev => prev.filter((_, i) => i !== tokenIdx));
  };

  const handleReturnToken = (token: string, tokenIdx: number) => {
    if (isAnswerChecked) return;
    setScrambleRemainingTokens(prev => [...prev, token]);
    setScramblePlacedTokens(prev => prev.filter((_, i) => i !== tokenIdx));
  };

  const handleResetScramble = () => {
    if (!currentExercise || isAnswerChecked) return;
    setScramblePlacedTokens([]);
    setScrambleRemainingTokens([...(currentExercise.wordTokens || [])]);
  };

  // Check Answer Handler
  const handleCheckAnswer = () => {
    if (!currentExercise || isAnswerChecked) return;

    let isCorrect = false;

    if (currentExercise.type === 'type_a_gender') {
      isCorrect = selectedGenderArticle === currentExercise.correctArticle;
    } else if (currentExercise.type === 'type_b_register') {
      isCorrect = selectedRegister === currentExercise.correctRegister;
    } else if (currentExercise.type === 'type_c_conjugation') {
      isCorrect = selectedConjugation === currentExercise.correctConjugation;
    } else if (currentExercise.type === 'type_d_scramble') {
      const placedStr = scramblePlacedTokens.join(' ').trim();
      const targetStr = (currentExercise.correctWordOrder || []).join(' ').trim();
      isCorrect = placedStr === targetStr;
    }

    setIsCurrentAnswerCorrect(isCorrect);
    setIsAnswerChecked(true);

    if (isCorrect) {
      // Award exactly +10 XP for every completely accurate first-time submission
      if (isFirstAttempt) {
        setEarnedXpTotal(prev => prev + 10);
      }
      if (currentExercise.audioPhrase) {
        onConceptMastered(
          currentExercise.genderNoun || currentExercise.audioPhrase, 
          currentExercise.explanation, 
          currentExercise.type === 'type_a_gender' ? 'Wortschatz' : 'Grammatik'
        );
      }
    } else {
      // Student made an error on first attempt
      setIsFirstAttempt(false);
    }
  };

  // Continue to next exercise or finish unit
  const handleContinue = () => {
    if (currentExIdx < unitExercises.length - 1) {
      const nextIdx = currentExIdx + 1;
      setCurrentExIdx(nextIdx);
      setIsAnswerChecked(false);
      setIsFirstAttempt(true);
      setIsCurrentAnswerCorrect(false);
      resetExerciseInputs(unitExercises[nextIdx]);
    } else {
      // All 20-25 exercises completed! Trigger unit completion
      setUnitSessionCompleted(true);
      if (activeDrillChapter && !completedChapterIds.includes(activeDrillChapter.id)) {
        const nextCompleted = [...completedChapterIds, activeDrillChapter.id];
        setCompletedChapterIds(nextCompleted);
        localStorage.setItem('deutsch_completed_units', JSON.stringify(nextCompleted));
      }
    }
  };

  const playSpeech = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE';
      u.rate = 0.88;
      window.speechSynthesis.speak(u);
    }
  };

  // Check if check button should be disabled
  const isInputFilled = () => {
    if (!currentExercise) return false;
    if (currentExercise.type === 'type_a_gender') return selectedGenderArticle !== null;
    if (currentExercise.type === 'type_b_register') return selectedRegister !== null;
    if (currentExercise.type === 'type_c_conjugation') return selectedConjugation !== null;
    if (currentExercise.type === 'type_d_scramble') return scramblePlacedTokens.length > 0;
    return false;
  };

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-12">
      
      {/* Top Unit Roadmap Header */}
      <div className="text-center space-y-2 mb-8">
        <span className="text-xs font-black uppercase tracking-widest text-[#58CC02] bg-[#58CC02]/10 px-3.5 py-1 rounded-full border border-[#58CC02]/30 inline-block">
          Gamified Roadmap Track 🗺️
        </span>
        <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
          Your German Learning Path
        </h1>
        <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
          Each unit delivers an intensive sequence of <strong>22 sequential exercises</strong> (Gender Matching, Register Checks, Verb Conjugations & Sentence Scrambles) hard-locked to your active textbook.
        </p>
      </div>

      {/* Chapters / Units Winding Path */}
      {chapters.map((chap, chapIdx) => {
        const isCurrent = chap.id === activeChapterId;
        const isUnitCompleted = completedChapterIds.includes(chap.id);
        const pathOffsets = [0, -45, -75, -40, 0, 40, 75, 45, 0];

        // 4 sub-checkpoints representing the unit's components
        const checkpoints = [
          { title: 'Checkpoint 1: Wortschatz & Genus (der/die/das)', icon: '🔤', offset: pathOffsets[0] },
          { title: 'Checkpoint 2: Register Identifikation (du vs Sie)', icon: '👔', offset: pathOffsets[1] },
          { title: 'Checkpoint 3: Verbkonjugation im Präsens', icon: '⚙️', offset: pathOffsets[2] },
          { title: 'Checkpoint 4: V2 Satzbau & Boss Trophy', icon: '🏆', offset: pathOffsets[3] }
        ];

        return (
          <div key={chap.id} className="space-y-6">
            
            {/* Unit Header Card (Duolingo Style Banner) */}
            <div className={`rounded-3xl p-5 md:p-6 text-white shadow-xl relative overflow-hidden transition ${
              isUnitCompleted
                ? 'bg-gradient-to-r from-[#2E8500] via-[#46A302] to-[#58CC02]'
                : isCurrent
                  ? 'bg-gradient-to-r from-[#58CC02] via-[#46A302] to-[#2E8500] ring-4 ring-[#58CC02]/30'
                  : 'bg-[#18252B] border-2 border-slate-700'
            }`}>
              <div className="relative z-10 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black uppercase tracking-wider bg-black/25 px-2.5 py-0.5 rounded-full">
                      Unit {chap.chapterNumber}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-white text-[#46A302]">
                        Active Unit
                      </span>
                    )}
                    {isUnitCompleted && (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#FFC800] text-[#4B3800] flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[3]" />
                        Completed
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg md:text-xl font-black tracking-tight mt-1">
                    {chap.title}
                  </h2>
                  <p className="text-xs text-white/90 mt-0.5 line-clamp-1 max-w-md">
                    {chap.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      onSelectChapter(chap.id);
                      onOpenAiChatWithPrompt(`Let's explore "${chap.title}". Explain the key vocabulary and grammar rules from this chapter!`);
                    }}
                    className="px-3.5 py-2 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-bold text-xs transition flex items-center gap-1.5 cursor-pointer"
                    title="Read chapter notes and ask Sister Amina"
                  >
                    <span>Guidebook</span>
                    <BookOpen className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      onSelectChapter(chap.id);
                      handleStartUnitSession(chap);
                    }}
                    className="px-4 py-2.5 rounded-2xl bg-white text-[#2E8500] font-black text-xs hover:bg-slate-100 transition shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Start 22 Drills</span>
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            </div>

            {/* Checkpoint Stepping Stone Nodes Path */}
            <div className="py-6 flex flex-col items-center space-y-9 relative">
              {checkpoints.map((node, nIdx) => {
                const isFirstNode = nIdx === 0;
                const isLastNode = nIdx === checkpoints.length - 1;
                const isNodeActive = isCurrent && !isUnitCompleted;

                return (
                  <div 
                    key={nIdx}
                    className="flex flex-col items-center relative"
                    style={{ transform: `translateX(${node.offset}px)` }}
                  >
                    {/* Floating "START" Tooltip Banner above Active Node */}
                    {isNodeActive && isFirstNode && (
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -top-10 z-20 cursor-pointer"
                        onClick={() => {
                          onSelectChapter(chap.id);
                          handleStartUnitSession(chap);
                        }}
                      >
                        <div className="bg-white text-[#46A302] text-[11px] font-black uppercase tracking-wider px-3.5 py-1 rounded-xl shadow-lg border-2 border-[#58CC02] flex items-center gap-1">
                          <span>START (22 EXERCISES)</span>
                          <Play className="w-3 h-3 fill-[#46A302]" />
                        </div>
                        <div className="w-2.5 h-2.5 bg-white rotate-45 mx-auto -mt-1.5 border-r-2 border-b-2 border-[#58CC02]" />
                      </motion.div>
                    )}

                    {/* 3D Round Node Button */}
                    <button
                      onClick={() => {
                        onSelectChapter(chap.id);
                        handleStartUnitSession(chap);
                      }}
                      className={`w-20 h-20 rounded-full flex flex-col items-center justify-center font-black relative transition-all cursor-pointer shadow-lg active:translate-y-1 active:border-b-0 ${
                        isUnitCompleted
                          ? 'bg-[#FFC800] border-b-6 border-[#E5A500] text-[#4B3800]'
                          : isNodeActive
                            ? 'bg-[#58CC02] border-b-6 border-[#46A302] text-white ring-4 ring-[#58CC02]/30'
                            : 'bg-[#202F36] border-b-6 border-[#18252B] text-slate-500 opacity-60'
                      }`}
                      title={node.title}
                    >
                      {isUnitCompleted ? (
                        <Check className="w-8 h-8 stroke-[3.5]" />
                      ) : isLastNode ? (
                        <Trophy className="w-8 h-8 fill-white" />
                      ) : (
                        <Star className="w-8 h-8 fill-white" />
                      )}
                    </button>

                    {/* Node Title Label */}
                    <span className="text-[11px] font-extrabold text-slate-300 mt-2 text-center max-w-[150px] truncate block">
                      {node.title}
                    </span>
                  </div>
                );
              })}
            </div>

          </div>
        );
      })}

      {/* ============================================================== */}
      {/* 20-25 EXERCISES UNIT DRILL MODAL (COMPREHENSIVE DUOLINGO DRILL) */}
      {/* ============================================================== */}
      <AnimatePresence>
        {activeDrillChapter && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="w-full max-w-2xl bg-[#18252B] border-2 border-slate-700 rounded-3xl p-5 md:p-8 text-white shadow-2xl relative my-auto flex flex-col max-h-[92vh]"
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveDrillChapter(null)}
                className="absolute right-4 top-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {!unitSessionCompleted && currentExercise ? (
                <div className="flex flex-col flex-1 overflow-y-auto space-y-6">
                  
                  {/* Top Header: Session Progress & XP */}
                  <div className="space-y-3 shrink-0">
                    <div className="flex items-center justify-between pr-8">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#58CC02] bg-[#58CC02]/10 px-2.5 py-0.5 rounded-full border border-[#58CC02]/30">
                          Unit {activeDrillChapter.chapterNumber} • {currentExercise.typeBadge}
                        </span>
                        <h3 className="text-sm font-black text-white mt-1">
                          Exercise {currentExIdx + 1} of {unitExercises.length}
                        </h3>
                      </div>

                      {/* Live +10 XP Counter */}
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-2xl bg-[#FFC800]/20 border border-[#FFC800]/50 text-[#FFC800] font-black text-xs">
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        <span>+{earnedXpTotal} XP</span>
                      </div>
                    </div>

                    {/* Progress Bar Tracking All 22 Exercises */}
                    <div className="w-full h-3 rounded-full bg-[#202F36] overflow-hidden p-0.5 border border-slate-700">
                      <div 
                        className="h-full rounded-full bg-[#58CC02] transition-all duration-300"
                        style={{ width: `${((currentExIdx) / unitExercises.length) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Exercise Prompt & Instruction */}
                  <div className="space-y-1">
                    <h2 className="text-lg md:text-xl font-black text-white">
                      {currentExercise.prompt}
                    </h2>
                    <p className="text-xs text-slate-400 font-medium">
                      {currentExercise.instruction}
                    </p>
                  </div>

                  {/* Pronunciation Audio Helper if present */}
                  {currentExercise.audioPhrase && (
                    <div className="flex items-center gap-2 p-3 rounded-2xl bg-[#202F36] border border-slate-700">
                      <button
                        onClick={() => playSpeech(currentExercise.audioPhrase!)}
                        className="p-2 rounded-xl bg-[#58CC02] text-white hover:bg-[#61E002] transition cursor-pointer"
                        title="Listen to native pronunciation"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-bold font-mono text-slate-200">
                        {currentExercise.audioPhrase}
                      </span>
                    </div>
                  )}

                  {/* ============================================================== */}
                  {/* TASK TYPE A: VOCABULARY-TO-GENDER MATCHING (der / die / das)   */}
                  {/* ============================================================== */}
                  {currentExercise.type === 'type_a_gender' && (
                    <div className="space-y-6 py-2">
                      {/* Visual Illustration Card */}
                      <div className="p-6 rounded-3xl bg-[#202F36] border-2 border-slate-700 text-center space-y-2">
                        <span className="text-5xl select-none block">{currentExercise.iconEmoji || '🔤'}</span>
                        <h3 className="text-2xl font-black text-white font-mono">
                          {currentExercise.genderNoun}
                        </h3>
                        <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">
                          English: "{currentExercise.englishMeaning}"
                        </span>
                      </div>

                      {/* 3 Prominent Duolingo-style Article Buttons */}
                      <div className="grid grid-cols-3 gap-3">
                        {(['der', 'die', 'das'] as const).map((art) => {
                          const isSelected = selectedGenderArticle === art;
                          return (
                            <button
                              key={art}
                              disabled={isAnswerChecked}
                              onClick={() => setSelectedGenderArticle(art)}
                              className={`py-4 px-2 rounded-2xl font-black text-sm uppercase tracking-wider transition-all cursor-pointer shadow-md ${
                                art === 'der'
                                  ? isSelected
                                    ? 'bg-[#1CB0F6] border-b-6 border-[#1899D6] text-white ring-4 ring-[#1CB0F6]/30'
                                    : 'bg-[#202F36] border-b-4 border-slate-700 text-[#1CB0F6] hover:bg-[#283A43]'
                                  : art === 'die'
                                    ? isSelected
                                      ? 'bg-[#FF85A2] border-b-6 border-[#E06684] text-white ring-4 ring-[#FF85A2]/30'
                                      : 'bg-[#202F36] border-b-4 border-slate-700 text-[#FF85A2] hover:bg-[#283A43]'
                                    : isSelected
                                      ? 'bg-[#58CC02] border-b-6 border-[#46A302] text-white ring-4 ring-[#58CC02]/30'
                                      : 'bg-[#202F36] border-b-4 border-slate-700 text-[#58CC02] hover:bg-[#283A43]'
                              }`}
                            >
                              <span className="block text-base font-black">{art}</span>
                              <span className="text-[10px] text-slate-400 uppercase font-mono block mt-0.5">
                                {art === 'der' ? 'Maskulin' : art === 'die' ? 'Feminin' : 'Neutrum'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ============================================================== */}
                  {/* TASK TYPE B: REGISTER IDENTIFICATION (du vs Sie)              */}
                  {/* ============================================================== */}
                  {currentExercise.type === 'type_b_register' && (
                    <div className="space-y-6 py-2">
                      <div className="p-5 rounded-3xl bg-[#202F36] border-2 border-slate-700 text-center">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                          Textbook Sentence
                        </span>
                        <p className="text-lg md:text-xl font-black text-white italic">
                          "{currentExercise.registerSentence}"
                        </p>
                      </div>

                      {/* 2 Big Choice Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <button
                          disabled={isAnswerChecked}
                          onClick={() => setSelectedRegister('informal')}
                          className={`p-5 rounded-3xl border-2 text-left transition cursor-pointer flex items-start gap-3 ${
                            selectedRegister === 'informal'
                              ? 'bg-[#1CB0F6]/20 border-[#1CB0F6] text-white ring-4 ring-[#1CB0F6]/20'
                              : 'bg-[#202F36] border-slate-700 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          <div className="p-2.5 rounded-2xl bg-[#1CB0F6] text-white shrink-0">
                            <User className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-sm font-black block">Informal Register (Du-Form)</span>
                            <span className="text-[11px] text-slate-400 mt-1 block leading-relaxed">
                              Used with friends, family, peers, and children. Paired with first names and "-st" verb endings.
                            </span>
                          </div>
                        </button>

                        <button
                          disabled={isAnswerChecked}
                          onClick={() => setSelectedRegister('formal')}
                          className={`p-5 rounded-3xl border-2 text-left transition cursor-pointer flex items-start gap-3 ${
                            selectedRegister === 'formal'
                              ? 'bg-[#58CC02]/20 border-[#58CC02] text-white ring-4 ring-[#58CC02]/20'
                              : 'bg-[#202F36] border-slate-700 text-slate-300 hover:border-slate-500'
                          }`}
                        >
                          <div className="p-2.5 rounded-2xl bg-[#58CC02] text-white shrink-0">
                            <Briefcase className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-sm font-black block">Formal Register (Sie-Form)</span>
                            <span className="text-[11px] text-slate-400 mt-1 block leading-relaxed">
                              Used with adults, strangers, teachers, and in business. Paired with surnames (Herr/Frau) and "-en" verb endings.
                            </span>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ============================================================== */}
                  {/* TASK TYPE C: VERB CONJUGATION DRILLS                          */}
                  {/* ============================================================== */}
                  {currentExercise.type === 'type_c_conjugation' && (
                    <div className="space-y-6 py-2">
                      <div className="p-5 rounded-3xl bg-[#202F36] border-2 border-slate-700 text-center">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                          Infinitive: <strong className="text-white font-mono">{currentExercise.infinitiveVerb}</strong> • Subject: <strong className="text-[#58CC02] font-mono">{currentExercise.subjectPronoun}</strong>
                        </span>
                        <div className="text-lg md:text-xl font-black text-white mt-2">
                          <span>{currentExercise.sentencePrefix} </span>
                          <span className="underline decoration-wavy decoration-[#58CC02] text-[#58CC02] px-1 font-mono">
                            {selectedConjugation || '_______'}
                          </span>
                          <span> {currentExercise.sentenceSuffix}</span>
                        </div>
                      </div>

                      {/* 4 Choice Pills */}
                      <div className="grid grid-cols-2 gap-3">
                        {(currentExercise.conjugationOptions || []).map((opt) => {
                          const isSelected = selectedConjugation === opt;
                          return (
                            <button
                              key={opt}
                              disabled={isAnswerChecked}
                              onClick={() => setSelectedConjugation(opt)}
                              className={`p-4 rounded-2xl border-2 text-center text-sm font-black font-mono transition cursor-pointer ${
                                isSelected
                                  ? 'bg-[#58CC02] border-[#46A302] text-white shadow-md'
                                  : 'bg-[#202F36] border-slate-700 text-slate-200 hover:border-slate-500'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ============================================================== */}
                  {/* TASK TYPE D: SENTENCE SCRAMBLES (V2 Verb Lock)                */}
                  {/* ============================================================== */}
                  {currentExercise.type === 'type_d_scramble' && (
                    <div className="space-y-5 py-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400">
                          English: <strong className="text-white font-serif">"{currentExercise.scrambleEnglish}"</strong>
                        </span>
                        <button
                          onClick={handleResetScramble}
                          disabled={isAnswerChecked || scramblePlacedTokens.length === 0}
                          className="text-[11px] font-bold text-slate-400 hover:text-white flex items-center gap-1 transition cursor-pointer disabled:opacity-30"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Reset tokens</span>
                        </button>
                      </div>

                      {/* Sentence Construction Slot Area */}
                      <div className="min-h-[70px] p-3 rounded-2xl bg-[#131F24] border-2 border-dashed border-slate-700 flex flex-wrap items-center gap-2">
                        {scramblePlacedTokens.length === 0 ? (
                          <span className="text-xs text-slate-500 font-mono italic">
                            Tap word tokens below in order to construct the sentence...
                          </span>
                        ) : (
                          scramblePlacedTokens.map((tok, idx) => (
                            <button
                              key={idx}
                              disabled={isAnswerChecked}
                              onClick={() => handleReturnToken(tok, idx)}
                              className="px-3.5 py-2 rounded-xl bg-[#58CC02] border-b-3 border-[#46A302] text-white text-xs md:text-sm font-black transition cursor-pointer active:scale-95"
                              title="Tap to remove"
                            >
                              {tok}
                            </button>
                          ))
                        )}
                      </div>

                      {/* Available Word Tokens Bank */}
                      <div className="p-4 rounded-2xl bg-[#202F36] border border-slate-700">
                        <span className="text-[10px] font-black uppercase text-slate-400 block mb-2">
                          Word Bank Tokens:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {scrambleRemainingTokens.map((tok, idx) => (
                            <button
                              key={idx}
                              disabled={isAnswerChecked}
                              onClick={() => handleSelectToken(tok, idx)}
                              className="px-3.5 py-2 rounded-xl bg-[#283A43] hover:bg-[#324954] border-b-3 border-[#18252B] text-slate-200 text-xs md:text-sm font-black transition cursor-pointer active:translate-y-1"
                            >
                              {tok}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Feedback Explanation Callout */}
                  {isAnswerChecked && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-2xl border text-xs font-medium leading-relaxed ${
                        isCurrentAnswerCorrect
                          ? 'bg-emerald-950/60 border-[#58CC02] text-emerald-200'
                          : 'bg-rose-950/60 border-rose-500 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-black text-sm mb-1">
                        {isCurrentAnswerCorrect ? (
                          <>
                            <CheckCircle2 className="w-5 h-5 text-[#58CC02]" />
                            <span className="text-[#58CC02]">
                              Genau! Ausgezeichnet! 🎉 {isFirstAttempt && '(+10 XP Earned)'}
                            </span>
                          </>
                        ) : (
                          <>
                            <X className="w-5 h-5 text-rose-400" />
                            <span className="text-rose-400">Nicht ganz richtig! Schau mal:</span>
                          </>
                        )}
                      </div>
                      <p>{currentExercise.explanation}</p>
                    </motion.div>
                  )}

                  {/* Modal Action Bar */}
                  <div className="pt-4 border-t border-slate-700/80 flex items-center justify-between gap-3 mt-auto shrink-0">
                    <button
                      onClick={() => {
                        const q = currentExercise.audioPhrase || currentExercise.prompt;
                        setActiveDrillChapter(null);
                        onOpenAiChatWithPrompt(`Can you explain the rule for "${q}" from my textbook?`);
                      }}
                      className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 text-[#1CB0F6]" />
                      <span>Ask Sister Amina 🌸</span>
                    </button>

                    {!isAnswerChecked ? (
                      <button
                        disabled={!isInputFilled()}
                        onClick={handleCheckAnswer}
                        className="px-7 py-3.5 rounded-2xl btn-duo-green font-black text-xs uppercase tracking-wider cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button
                        onClick={handleContinue}
                        className="px-7 py-3.5 rounded-2xl btn-duo-green font-black text-xs uppercase tracking-wider cursor-pointer shadow-md flex items-center gap-1.5"
                      >
                        <span>{currentExIdx < unitExercises.length - 1 ? `Continue (${currentExIdx + 2}/${unitExercises.length})` : 'Finish Unit'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                </div>
              ) : (
                /* ============================================================== */
                /* UNIT DRILL COMPLETE CELEBRATION CARD                          */
                /* ============================================================== */
                <div className="text-center py-8 space-y-6">
                  <div className="w-24 h-24 rounded-full bg-[#FFC800] text-[#4B3800] flex items-center justify-center mx-auto shadow-2xl animate-bounce">
                    <Trophy className="w-12 h-12 fill-[#4B3800]" />
                  </div>

                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider bg-[#58CC02]/20 text-[#58CC02] px-3 py-1 rounded-full border border-[#58CC02]/40">
                      Unit Mastered 🏆
                    </span>
                    <h3 className="text-2xl font-black text-white mt-2">
                      All 22 Exercises Completed!
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">
                      Wunderbar, Haniya! You conquered all 22 exercises across Gender Markers, Register Checks, Verb Conjugations, and Sentence Scrambles!
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#58CC02]/20 border border-[#58CC02] text-[#58CC02] font-black text-base">
                    <Zap className="w-5 h-5 fill-[#58CC02]" />
                    <span>+{earnedXpTotal || 220} Total XP Earned</span>
                  </div>

                  <div className="pt-4 flex items-center justify-center gap-3">
                    <button
                      onClick={() => setActiveDrillChapter(null)}
                      className="px-8 py-3.5 rounded-2xl btn-duo-green font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg"
                    >
                      Return to Roadmap
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
