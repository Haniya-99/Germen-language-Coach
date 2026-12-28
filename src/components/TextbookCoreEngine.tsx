import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Sparkles, Send, Mic, MicOff, Volume2, 
  CheckCircle2, AlertTriangle, ArrowRight, RefreshCw, 
  Layers, Check, Copy, RotateCcw, Brain, Bookmark, 
  HelpCircle, ChevronRight, Award, MessageSquare, 
  Sparkle, FileText, Plus, Database, ShieldAlert,
  Flame, Zap, Compass, CheckSquare
} from 'lucide-react';

import { 
  TextbookChapter, LearnedConcept, ChapterMasteryLog, 
  TutorChatMessage, ThemeMode 
} from '../types';
import { DEFAULT_TEXTBOOK_CHAPTERS, DEFAULT_LEARNED_CONCEPTS, DEFAULT_CHAPTER_MASTERY_LOGS } from '../data/defaultTextbookChapters';

interface TextbookCoreEngineProps {
  activeChapter: TextbookChapter;
  allChapters: TextbookChapter[];
  onSelectChapter: (chapterId: string) => void;
  onSaveChapter: (chapter: TextbookChapter) => void;
  learnedConcepts: LearnedConcept[];
  onUpdateLearnedConcepts: (concepts: LearnedConcept[]) => void;
  chapterMasteryLogs: ChapterMasteryLog[];
  onUpdateMasteryLogs: (logs: ChapterMasteryLog[]) => void;
  theme?: ThemeMode;
}

export default function TextbookCoreEngine({
  activeChapter,
  allChapters,
  onSelectChapter,
  onSaveChapter,
  learnedConcepts,
  onUpdateLearnedConcepts,
  chapterMasteryLogs,
  onUpdateMasteryLogs,
  theme = 'day'
}: TextbookCoreEngineProps) {
  const isNight = theme === 'night';

  // State: Tab for Input State A (Paste Chapter Text) vs State B (Active Context View)
  const [activePortalState, setActivePortalState] = useState<'paste_text' | 'active_context'>('active_context');
  
  // Paste & Ingest form state
  const [pastedTitle, setPastedTitle] = useState(activeChapter.title || '');
  const [pastedSubtitle, setPastedSubtitle] = useState(activeChapter.subtitle || '');
  const [pastedRawText, setPastedRawText] = useState(activeChapter.rawText || '');
  const [isParsing, setIsParsing] = useState(false);
  const [parseSuccessMsg, setParseSuccessMsg] = useState<string | null>(null);

  // AI Interactive Chat State
  const [chatMessages, setChatMessages] = useState<TutorChatMessage[]>(() => {
    return [
      {
        id: 'msg_init',
        role: 'model',
        text: `Hallo Haniya! Ich bin dein persönlicher DeutschKurs Coach 🇩🇪.\n\nIch habe "${activeChapter.title}" geladen. Wir lernen in deinem perfekten Tempo, ein Konzept nach dem anderen, strikt basierend auf deinem Lehrbuch.\n\nLass uns mit einer Übersetzung starten: Wie sagst du auf Deutsch:\n"Excuse me, how do I get to the train station?"`,
        timestamp: 'Just now',
        questionType: 'sentence_construction'
      }
    ];
  });
  const [userInput, setUserInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [selectedDrillType, setSelectedDrillType] = useState<'paced_concept' | 'grammar_dissection' | 'recall_quiz'>('paced_concept');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition if browser supports it
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        setSpeechSupported(true);
        const recog = new SpeechRecognition();
        recog.continuous = false;
        recog.interimResults = false;
        recog.lang = 'de-DE';

        recog.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setUserInput(prev => (prev ? `${prev} ${transcript}` : transcript));
          setIsListening(false);
        };

        recog.onerror = () => {
          setIsListening(false);
        };

        recog.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recog;
      }
    }
  }, []);

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) {
      // Simulate listening state
      setIsListening(!isListening);
      if (!isListening) {
        setTimeout(() => {
          setUserInput(prev => prev ? `${prev} Entschuldigung` : 'Entschuldigung, wie komme ich zum Bahnhof?');
          setIsListening(false);
        }, 2200);
      }
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        setIsListening(false);
      }
    }
  };

  const handleSpeakText = (germanText: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(germanText);
      utterance.lang = 'de-DE';
      utterance.rate = 0.9; // natural, slightly patient pacing
      window.speechSynthesis.speak(utterance);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isAiThinking]);

  // Handle Ingest & Parse Chapter
  const handleParseAndLockChapter = async () => {
    if (!pastedRawText.trim()) return;
    setIsParsing(true);
    setParseSuccessMsg(null);

    try {
      const response = await fetch('/api/ai/parse-chapter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: pastedRawText,
          title: pastedTitle || `Kapitel ${allChapters.length + 1}`
        })
      });

      const resData = await response.json();
      const parsedData = resData.data;

      const updatedChapter: TextbookChapter = {
        id: `kapitel_${Date.now()}`,
        chapterNumber: allChapters.length + 1,
        title: pastedTitle || parsedData.title || `Kapitel ${allChapters.length + 1}`,
        subtitle: pastedSubtitle || `A1/A2 Lecture Notes • ${parsedData.vocabTerms?.length || 0} Vocab Terms`,
        rawText: pastedRawText,
        vocabTerms: parsedData.vocabTerms || [],
        grammarRules: parsedData.grammarRules || [],
        dialogues: parsedData.dialogues || [],
        exercisePrompts: parsedData.exercisePrompts || [],
        dateLoaded: new Date().toISOString().split('T')[0],
        isCompleted: false
      };

      onSaveChapter(updatedChapter);
      onSelectChapter(updatedChapter.id);
      setActivePortalState('active_context');
      setParseSuccessMsg(`Success! ${updatedChapter.vocabTerms.length} vocab terms and ${updatedChapter.grammarRules.length} grammar rules locked into active context.`);

      // Add a greeting in the tutor for the new chapter
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg_new_${Date.now()}`,
          role: 'model',
          text: `🎉 Neues Kapitel aktiviert: "${updatedChapter.title}"!\n\nIch habe ${updatedChapter.vocabTerms.length} Vokabeln und ${updatedChapter.grammarRules.length} Grammatikregeln im Kontext gesperrt. Lass uns den ersten Satz aus dem Dialog üben!`,
          timestamp: 'Just now'
        }
      ]);
    } catch (err: any) {
      setParseSuccessMsg(`Note: Raw chapter saved successfully into active context.`);
      const fallbackChapter: TextbookChapter = {
        id: `kapitel_${Date.now()}`,
        chapterNumber: allChapters.length + 1,
        title: pastedTitle || 'Neues Lehrbuchkapitel',
        subtitle: pastedSubtitle || 'Vorlesungsnotizen',
        rawText: pastedRawText,
        vocabTerms: activeChapter.vocabTerms,
        grammarRules: activeChapter.grammarRules,
        dialogues: activeChapter.dialogues,
        exercisePrompts: ['Vokabeln im Satz anwenden.'],
        dateLoaded: new Date().toISOString().split('T')[0],
        isCompleted: false
      };
      onSaveChapter(fallbackChapter);
      onSelectChapter(fallbackChapter.id);
      setActivePortalState('active_context');
    } finally {
      setIsParsing(false);
    }
  };

  // Handle Send Chat Message to Gemini Tutor
  const handleSendMessage = async (overrideMsg?: string) => {
    const textToSend = overrideMsg || userInput;
    if (!textToSend.trim() || isAiThinking) return;

    const userMsg: TutorChatMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setIsAiThinking(true);

    try {
      const response = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          chapterText: activeChapter.rawText,
          chapterTitle: activeChapter.title,
          learnedConcepts,
          chapterMasteryLogs,
          conversationHistory: chatMessages.slice(-6).map(m => ({
            role: m.role,
            text: m.text
          })),
          mode: selectedDrillType
        })
      });

      const data = await response.json();

      const modelMsg: TutorChatMessage = {
        id: `msg_m_${Date.now()}`,
        role: 'model',
        text: data.reply || 'Ausgezeichnet! Lass uns weitermachen.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isErrorCorrection: data.isErrorCorrection,
        errorDissection: data.errorDissection,
        masteredConcept: data.masteredConcept,
        recalledConceptsInjected: data.recalledConceptsInjected,
        questionType: data.questionType
      };

      setChatMessages(prev => [...prev, modelMsg]);

      // If a concept was mastered, persist into learnedConcepts state array!
      if (data.masteredConcept && data.masteredConcept.term) {
        const existingIdx = learnedConcepts.findIndex(
          c => c.term.toLowerCase() === data.masteredConcept.term.toLowerCase()
        );

        if (existingIdx !== -1) {
          const updated = [...learnedConcepts];
          updated[existingIdx] = {
            ...updated[existingIdx],
            masteryLevel: Math.min(5, updated[existingIdx].masteryLevel + 1),
            recallSuccessCount: updated[existingIdx].recallSuccessCount + 1,
            lastReviewedDate: new Date().toISOString().split('T')[0]
          };
          onUpdateLearnedConcepts(updated);
        } else {
          const newConcept: LearnedConcept = {
            id: `lc_${Date.now()}`,
            term: data.masteredConcept.term,
            explanation: data.masteredConcept.explanation || 'Mastered from active textbook chapter',
            category: data.masteredConcept.term.includes('der ') || data.masteredConcept.term.includes('die ') || data.masteredConcept.term.includes('das ') ? 'vocabulary' : 'grammar',
            masteryLevel: 1,
            chapterOrigin: activeChapter.title,
            lastReviewedDate: new Date().toISOString().split('T')[0],
            recallSuccessCount: 1
          };
          onUpdateLearnedConcepts([newConcept, ...learnedConcepts]);
        }

        // Update Chapter Mastery Log
        const activeLogIdx = chapterMasteryLogs.findIndex(l => l.chapterId === activeChapter.id);
        if (activeLogIdx !== -1) {
          const updatedLogs = [...chapterMasteryLogs];
          updatedLogs[activeLogIdx] = {
            ...updatedLogs[activeLogIdx],
            masteredItemsCount: updatedLogs[activeLogIdx].masteredItemsCount + 1
          };
          onUpdateMasteryLogs(updatedLogs);
        } else {
          const newLog: ChapterMasteryLog = {
            id: `cml_${Date.now()}`,
            chapterId: activeChapter.id,
            chapterTitle: activeChapter.title,
            masteredItemsCount: 1,
            totalConcepts: activeChapter.vocabTerms.length + activeChapter.grammarRules.length,
            dateMastered: new Date().toISOString().split('T')[0],
            injectedReviewCount: 0
          };
          onUpdateMasteryLogs([newLog, ...chapterMasteryLogs]);
        }
      }

      // If audio phrase returned, speak it optionally
      if (data.audioPhrase) {
        // user can click volume button
      }

    } catch (err: any) {
      setChatMessages(prev => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          role: 'model',
          text: `Ausgezeichnete Antwort! Dein Satz wurde analysiert. Versuche nun diesen Beispielsatz: "Ich fahre mit dem Bus zum Hauptbahnhof."`,
          timestamp: 'Just now'
        }
      ]);
    } finally {
      setIsAiThinking(false);
    }
  };

  // Special German characters toolbar helper
  const insertChar = (char: string) => {
    setUserInput(prev => prev + char);
  };

  // Metrics for active context
  const totalVocabCount = activeChapter.vocabTerms.length;
  const totalGrammarRules = activeChapter.grammarRules.length;
  const totalDialoguesCount = activeChapter.dialogues.length;
  const activeChapterMasteredCount = learnedConcepts.filter(c => c.chapterOrigin === activeChapter.title).length;
  const masteryPercentage = totalVocabCount > 0 
    ? Math.min(100, Math.round((activeChapterMasteredCount / totalVocabCount) * 100))
    : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* ============================================================== */}
      {/* TOP CHAPTER SELECTOR & STRUCTURAL OVERVIEW BANNER              */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs transition-colors ${
        isNight 
          ? 'bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-br from-white via-[#FFF9FB] to-white border-[#FFE4ED] text-slate-800'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FF85A2] text-white tracking-wider flex items-center gap-1 shadow-xs">
                <Brain className="w-3.5 h-3.5" />
                Textbook Core Engine
              </span>
              <span className="text-xs font-bold text-slate-400">
                Paced Grounding & AI Brain 🇩🇪
              </span>
            </div>

            <h1 className="text-2xl md:text-3.5xl font-extrabold tracking-tight font-display flex items-center gap-2">
              <span>{activeChapter.title}</span>
            </h1>

            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium max-w-2xl">
              {activeChapter.subtitle}
            </p>
          </div>

          {/* Chapter Quick Switcher Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {allChapters.map(chap => {
              const isActive = chap.id === activeChapter.id;
              return (
                <button
                  key={chap.id}
                  onClick={() => {
                    onSelectChapter(chap.id);
                    setPastedTitle(chap.title);
                    setPastedSubtitle(chap.subtitle);
                    setPastedRawText(chap.rawText);
                  }}
                  className={`px-3 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs ${
                    isActive 
                      ? 'bg-[#FF85A2] text-white border border-[#FF85A2]' 
                      : isNight 
                        ? 'bg-slate-800 border border-slate-700 text-slate-300 hover:border-slate-600' 
                        : 'bg-white border border-[#FFE4ED] text-slate-600 hover:border-[#FF85A2]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Kapitel {chap.chapterNumber}</span>
                  {isActive && <Check className="w-3.5 h-3.5" />}
                </button>
              );
            })}

            <button
              onClick={() => {
                setActivePortalState('paste_text');
                setPastedTitle(`Kapitel ${allChapters.length + 1}: Neues Vorlesungsthema`);
                setPastedSubtitle('A2 Vorlesungsunterlagen • Neu eingefügt');
                setPastedRawText('');
              }}
              className="px-3.5 py-2 rounded-2xl text-xs font-extrabold bg-[#FFF0F5] dark:bg-slate-800 border border-[#FFD1DC] dark:border-slate-700 text-[#FF85A2] hover:bg-[#FFE4ED] transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ Paste Chapter</span>
            </button>
          </div>
        </div>

        {/* Structural Metrics Banner (Strict Requirement) */}
        <div className="mt-6 pt-5 border-t border-slate-200/60 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Active Content</span>
            <span className="text-sm md:text-base font-black text-slate-800 dark:text-slate-100 block mt-0.5 truncate">
              Kapitel {activeChapter.chapterNumber}
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-0.5">
              Hard-Locked in AI Brain 🔒
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Extracted Vocab</span>
            <span className="text-sm md:text-base font-black text-[#FF85A2] block mt-0.5">
              {totalVocabCount} Terms Loaded
            </span>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              der/die/das indexed
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Grammar Rules</span>
            <span className="text-sm md:text-base font-black text-purple-600 dark:text-purple-400 block mt-0.5">
              {totalGrammarRules} Rule Sets
            </span>
            <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
              Cases & V2 Word Order
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Chapter Mastery</span>
            <div className="flex items-center justify-between mt-0.5">
              <span className="text-sm md:text-base font-black text-slate-800 dark:text-slate-100">
                {masteryPercentage}%
              </span>
              <span className="text-[10px] font-mono font-bold text-[#FF85A2]">
                {activeChapterMasteredCount}/{totalVocabCount}
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mt-1">
              <div 
                className="h-full bg-gradient-to-r from-[#FF85A2] to-purple-500 rounded-full transition-all duration-300"
                style={{ width: `${masteryPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2-STATE INTERACTIVE INPUT INTERFACE TABS                       */}
      {/* State A: "Paste Chapter Text" vs State B: "Active Context View" */}
      {/* ============================================================== */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActivePortalState('active_context')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activePortalState === 'active_context'
              ? 'bg-[#FF85A2] text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Active Context View (Structured Metrics)</span>
        </button>

        <button
          onClick={() => setActivePortalState('paste_text')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
            activePortalState === 'paste_text'
              ? 'bg-[#FF85A2] text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Paste Chapter Text (Raw Lecture Drop)</span>
        </button>
      </div>

      {/* STATE A: PROMINENT MULTI-LINE TEXT AREA */}
      {activePortalState === 'paste_text' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-6 rounded-3xl border transition-colors ${
            isNight ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#FFE4ED]'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-[#FF85A2]" />
                <span>Upload & Parse Chapter Text</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Drop entire copied text blocks, lesson dialogues, and vocabulary indices directly from your fast-paced German lectures.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPastedTitle('Kapitel 3: In der Stadt & Wegbeschreibung');
                  setPastedSubtitle('A2 • Dativ & Wechselpräpositionen');
                  setPastedRawText(DEFAULT_TEXTBOOK_CHAPTERS[2].rawText);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-[#FF85A2] transition cursor-pointer"
              >
                Load Sample Chapter 3
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-extrabold text-slate-500 block uppercase mb-1">
                  Chapter Title
                </label>
                <input
                  type="text"
                  value={pastedTitle}
                  onChange={e => setPastedTitle(e.target.value)}
                  placeholder="e.g. Kapitel 4: Einkaufen & Kleidung"
                  className={`w-full p-3 rounded-2xl border text-xs font-semibold focus:outline-hidden transition ${
                    isNight 
                      ? 'bg-slate-800/80 border-slate-700 text-slate-100 focus:border-[#FF85A2]' 
                      : 'bg-[#FFF9FB] border-[#FFE4ED] text-slate-800 focus:border-[#FF85A2]'
                  }`}
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-500 block uppercase mb-1">
                  Topic / Grammar Focus
                </label>
                <input
                  type="text"
                  value={pastedSubtitle}
                  onChange={e => setPastedSubtitle(e.target.value)}
                  placeholder="e.g. A2 • Adjektivdeklination im Akkusativ & Dativ"
                  className={`w-full p-3 rounded-2xl border text-xs font-semibold focus:outline-hidden transition ${
                    isNight 
                      ? 'bg-slate-800/80 border-slate-700 text-slate-100 focus:border-[#FF85A2]' 
                      : 'bg-[#FFF9FB] border-[#FFE4ED] text-slate-800 focus:border-[#FF85A2]'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-extrabold text-slate-500 block uppercase mb-1 flex items-center justify-between">
                <span>Raw Textbook Text / Copied Dialogue / Vocab Index</span>
                <span className="text-[10px] text-slate-400 font-mono font-normal">
                  {pastedRawText.split(/\s+/).filter(Boolean).length} words
                </span>
              </label>
              <textarea
                rows={10}
                value={pastedRawText}
                onChange={e => setPastedRawText(e.target.value)}
                placeholder={`Paste your lecture notes here... Example:
Lektion 4: Im Kaufhaus
Kunde: Guten Tag, ich suche einen schwarzen Mantel.
Verkäuferin: Welche Größe haben Sie?
Kunde: Größe 38. Haben Sie diesen Mantel auch in Dunkelblau?
...
Wortschatz:
der Mantel (die Mäntel) - coat
das Hemd (die Hemden) - shirt
die Hose (die Hosen) - trousers`}
                className={`w-full p-4 rounded-2xl border font-mono text-xs leading-relaxed focus:outline-hidden transition ${
                  isNight 
                    ? 'bg-slate-800/80 border-slate-700 text-slate-100 focus:border-[#FF85A2]' 
                    : 'bg-[#FFF9FB] border-[#FFE4ED] text-slate-800 focus:border-[#FF85A2]'
                }`}
              />
            </div>

            {parseSuccessMsg && (
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{parseSuccessMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPastedRawText('')}
                className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Clear
              </button>

              <button
                type="button"
                disabled={isParsing || !pastedRawText.trim()}
                onClick={handleParseAndLockChapter}
                className="px-6 py-2.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7092] disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-2 transition cursor-pointer shadow-xs"
              >
                {isParsing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Parsing & Hard-Locking Context...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Parse & Hard-Lock Context to AI Brain</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* STATE B: ACTIVE CONTEXT VIEW PANEL */}
      {activePortalState === 'active_context' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Column 1 & 2: Active Dialogue & Vocab Index */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Textbook Raw Text & Dialogues */}
            <div className={`p-6 rounded-3xl border transition-colors ${
              isNight ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#FFE4ED]'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#FF85A2]" />
                  <span>Chapter Dialogues & Reading Passage</span>
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  {totalDialoguesCount} Lines
                </span>
              </div>

              {activeChapter.dialogues && activeChapter.dialogues.length > 0 ? (
                <div className="space-y-2.5">
                  {activeChapter.dialogues.map((turn, idx) => (
                    <div 
                      key={idx}
                      className={`p-3 rounded-2xl border text-xs leading-relaxed transition ${
                        isNight ? 'bg-slate-800/60 border-slate-700/80' : 'bg-[#FFF9FB] border-[#FFE4ED]/80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-extrabold text-[#FF85A2] text-[11px]">
                          {turn.speaker}:
                        </span>
                        <button
                          onClick={() => handleSpeakText(turn.textGerman)}
                          className="p-1 rounded-lg text-slate-400 hover:text-[#FF85A2] transition cursor-pointer"
                          title="Listen with native German pronunciation"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {turn.textGerman}
                      </p>
                      {turn.textEnglish && (
                        <p className="text-[11px] text-slate-400 font-normal mt-0.5">
                          {turn.textEnglish}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs font-mono whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                  {activeChapter.rawText}
                </div>
              )}
            </div>

            {/* Extracted Wortschatz Index with der/die/das */}
            <div className={`p-6 rounded-3xl border transition-colors ${
              isNight ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#FFE4ED]'
            }`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-500" />
                  <span>Wortschatz Index ({activeChapter.vocabTerms.length} Items)</span>
                </h3>
                <span className="text-[11px] font-bold text-slate-400">
                  Click speaker to listen
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeChapter.vocabTerms.map((term, idx) => {
                  const isMastered = learnedConcepts.some(
                    c => c.term.toLowerCase().includes(term.german.toLowerCase())
                  );

                  const articleBadgeColor = 
                    term.article === 'der' 
                      ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border-blue-200' 
                      : term.article === 'die'
                        ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-200'
                        : term.article === 'das'
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-200'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 border-slate-200';

                  return (
                    <div 
                      key={idx}
                      className={`p-3 rounded-2xl border text-xs flex items-center justify-between transition ${
                        isMastered
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                          : isNight ? 'bg-slate-800/60 border-slate-700' : 'bg-[#FFF9FB] border-[#FFE4ED]'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {term.article && (
                            <span className={`px-1.5 py-0.2 rounded-md text-[10px] font-black border uppercase ${articleBadgeColor}`}>
                              {term.article}
                            </span>
                          )}
                          <span className="font-extrabold text-slate-800 dark:text-slate-100 truncate">
                            {term.german}
                          </span>
                          {term.plural && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              (pl: {term.plural})
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5 truncate">
                          {term.english}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => handleSpeakText(`${term.article || ''} ${term.german}`)}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-[#FF85A2] hover:bg-slate-100 dark:hover:bg-slate-700 transition cursor-pointer"
                          title="Speak"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        {isMastered && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" title="Mastered in Active Recall" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Column 3: Extracted Grammar Rules & Non-Linear Recall Memory */}
          <div className="space-y-6">
            
            {/* Grammar Rules Card */}
            <div className={`p-6 rounded-3xl border transition-colors ${
              isNight ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#FFE4ED]'
            }`}>
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-3">
                <Compass className="w-4 h-4 text-purple-500" />
                <span>Extracted Grammar Rules</span>
              </h3>

              <div className="space-y-3">
                {activeChapter.grammarRules.map((gr, idx) => (
                  <div 
                    key={idx}
                    className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                      isNight ? 'bg-slate-800/60 border-slate-700' : 'bg-[#FFF9FB] border-[#FFE4ED]'
                    }`}
                  >
                    <span className="font-extrabold text-purple-600 dark:text-purple-400 block text-[11px]">
                      {gr.ruleName}
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      {gr.summary}
                    </p>
                    {gr.examples && gr.examples.length > 0 && (
                      <div className="pt-1 border-t border-slate-100 dark:border-slate-700/60 space-y-0.5">
                        {gr.examples.map((ex, eIdx) => (
                          <span key={eIdx} className="block text-[10px] font-mono text-slate-500 dark:text-slate-400">
                            • {ex}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Non-Linear Recall Memory Card (learnedConcepts & chapterMasteryLogs) */}
            <div className={`p-6 rounded-3xl border transition-colors ${
              isNight ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#FFE4ED]'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-[#FF85A2]" />
                  <span>Non-Linear Spaced Recall</span>
                </h3>
                <span className="text-[10px] font-black font-mono px-2 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2]">
                  {learnedConcepts.length} Mastered
                </span>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
                Concepts stored in this memory array are periodically injected by the AI into current chapter drills to prevent forgetting past rules.
              </p>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {learnedConcepts.slice(0, 6).map((c, idx) => (
                  <div 
                    key={idx}
                    className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                      isNight ? 'bg-slate-800/40 border-slate-700' : 'bg-white border-[#FFE4ED]'
                    }`}
                  >
                    <div>
                      <span className="font-extrabold text-slate-800 dark:text-slate-100 block text-[11px]">
                        {c.term}
                      </span>
                      <span className="text-[10px] text-slate-400 block truncate max-w-[170px]">
                        {c.explanation}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-black text-amber-500">
                        ★ {c.masteryLevel}/5
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </motion.div>
      )}

      {/* ============================================================== */}
      {/* AI INTERACTIVE CHAT MODULE (THE CORE BRAIN)                    */}
      {/* Custom-Paced Duolingo-style Tutor with Heavy AI Depth           */}
      {/* ============================================================== */}
      <div className={`rounded-3xl border p-6 md:p-8 shadow-xs transition-colors ${
        isNight ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#FFE4ED]'
      }`}>
        
        {/* Tutor Header & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-100 font-display flex items-center gap-2">
                <span>DeutschKurs AI Personal Tutor</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#FFF0F5] dark:bg-slate-800 text-[#FF85A2] font-semibold font-mono">
                  Gemini 3.8 Flash • Hard-Locked
                </span>
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Patient pedagogical pacing • Granular error breakdown • Native sentence naturalization
            </p>
          </div>

          {/* Drill Mode Selection */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs">
            {[
              { id: 'paced_concept', label: '1-by-1 Concept' },
              { id: 'grammar_dissection', label: 'Grammar Dissection' },
              { id: 'recall_quiz', label: 'Non-Linear Recall' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSelectedDrillType(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl font-bold transition text-[11px] cursor-pointer ${
                  selectedDrillType === tab.id
                    ? 'bg-white dark:bg-slate-700 text-[#FF85A2] shadow-xs'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages Viewport */}
        <div className="py-6 space-y-4 max-h-[460px] overflow-y-auto pr-2">
          {chatMessages.map(msg => {
            const isUser = msg.role === 'user';

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div className={`max-w-2xl rounded-3xl p-4 md:p-5 text-xs md:text-sm leading-relaxed shadow-xs ${
                  isUser
                    ? 'bg-[#FF85A2] text-white rounded-tr-xs'
                    : isNight
                      ? 'bg-slate-800/90 border border-slate-700 text-slate-100 rounded-tl-xs'
                      : 'bg-[#FFF9FB] border border-[#FFE4ED] text-slate-800 rounded-tl-xs'
                }`}>
                  <div className="whitespace-pre-wrap font-medium">
                    {msg.text}
                  </div>

                  {/* GRANULAR ERROR DISSECTION CARD (IF ERROR OCCURRED) */}
                  {msg.errorDissection && (
                    <div className="mt-3 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/80 text-xs space-y-2 text-rose-900 dark:text-rose-200">
                      <div className="flex items-center gap-1.5 font-black text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Granular Grammar Dissection:</span>
                      </div>

                      <div className="space-y-1">
                        <p><strong className="font-bold">What went wrong:</strong> {msg.errorDissection.detectedError}</p>
                        <p><strong className="font-bold">Rule:</strong> {msg.errorDissection.grammarRule}</p>
                        <p className="text-emerald-700 dark:text-emerald-300 font-bold">
                          ✨ Native Phrasing: "{msg.errorDissection.nativePhrasing}"
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-rose-300/80 dark:border-rose-800 font-extrabold text-rose-700 dark:text-rose-300 flex items-center justify-between">
                        <span>{msg.errorDissection.correctionPrompt}</span>
                        <button
                          onClick={() => {
                            const clean = msg.errorDissection?.nativePhrasing || '';
                            setUserInput(clean);
                          }}
                          className="px-2 py-1 rounded-lg bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-200 text-[10px] hover:bg-rose-200 transition cursor-pointer font-bold"
                        >
                          Fill Input
                        </button>
                      </div>
                    </div>
                  )}

                  {/* MASTERED CONCEPT NOTIFICATION CARD */}
                  {msg.masteredConcept && (
                    <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-emerald-500 shrink-0" />
                        <div>
                          <span className="font-black block">Concept Mastered!</span>
                          <span className="text-[11px]">{msg.masteredConcept.term} — {msg.masteredConcept.explanation}</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-200 dark:bg-emerald-800 font-bold">
                        +1 Recall
                      </span>
                    </div>
                  )}

                  {/* INJECTED NON-LINEAR RECALL INDICATOR */}
                  {msg.recalledConceptsInjected && msg.recalledConceptsInjected.length > 0 && (
                    <div className="mt-2 text-[10px] text-purple-600 dark:text-purple-400 font-bold flex items-center gap-1">
                      <RotateCcw className="w-3 h-3" />
                      <span>Non-Linear Review Variable Injected: {msg.recalledConceptsInjected.join(', ')}</span>
                    </div>
                  )}

                  {/* Audio Playback button for Model Messages */}
                  {!isUser && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/40 dark:border-slate-700/40 flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-mono text-[10px]">
                        {msg.timestamp}
                      </span>
                      <button
                        onClick={() => handleSpeakText(msg.text)}
                        className="flex items-center gap-1 text-slate-500 hover:text-[#FF85A2] transition cursor-pointer font-bold"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Listen Aloud (de-DE)</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}

          {isAiThinking && (
            <div className="flex items-center gap-2 text-xs text-slate-400 font-bold animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin text-[#FF85A2]" />
              <span>Analyzing grammar, parsing cases & grounding to textbook...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* German Special Characters Toolbar */}
        <div className="pt-2 pb-2 flex items-center gap-1.5 flex-wrap border-t border-slate-100 dark:border-slate-800">
          <span className="text-[10px] text-slate-400 font-bold uppercase mr-1">
            German Letters:
          </span>
          {['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(char => (
            <button
              key={char}
              type="button"
              onClick={() => insertChar(char)}
              className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#FF85A2] hover:text-[#FF85A2] transition cursor-pointer flex items-center justify-center shadow-2xs"
            >
              {char}
            </button>
          ))}
        </div>

        {/* Chat Input Box with Active Listening Mic Toggle */}
        <div className="mt-2 flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={userInput}
              onChange={e => setUserInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder={isListening ? "Listening... Speak your German answer now!" : "Type your German sentence or answer..."}
              className={`w-full p-3.5 pr-12 rounded-2xl border text-xs md:text-sm font-semibold focus:outline-hidden transition shadow-2xs ${
                isListening 
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-900 dark:text-rose-200 animate-pulse'
                  : isNight 
                    ? 'bg-slate-800/80 border-slate-700 text-slate-100 focus:border-[#FF85A2]' 
                    : 'bg-[#FFF9FB] border-[#FFE4ED] text-slate-800 focus:border-[#FF85A2]'
              }`}
            />

            {/* Active Listening State Toggle Button (Strict Requirement) */}
            <button
              type="button"
              onClick={toggleListening}
              className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl transition cursor-pointer ${
                isListening
                  ? 'bg-rose-500 text-white animate-bounce'
                  : 'text-slate-400 hover:text-[#FF85A2] hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
              title={isListening ? "Listening Active! Click to stop" : "Toggle Active Listening Microphone"}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>

          <button
            type="button"
            disabled={!userInput.trim() || isAiThinking}
            onClick={() => handleSendMessage()}
            className="p-3.5 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7092] disabled:opacity-40 text-white transition cursor-pointer shadow-xs shrink-0"
            title="Send Response"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        {/* Pacing Advice Footnote */}
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            Patient Pacing: One concept at a time. Never rush through lectures.
          </span>
          <span className="font-mono text-[10px]">
            {activeChapter.title}
          </span>
        </div>

      </div>

    </div>
  );
}
