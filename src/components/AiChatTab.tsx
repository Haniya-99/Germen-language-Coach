import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Mic, MicOff, Volume2, Sparkles, AlertTriangle, 
  CheckCircle2, ArrowRight, RotateCcw, Brain, ShieldAlert,
  HelpCircle, BookOpen, Lock, Unlock, Zap, Flame, MessageSquare,
  VolumeX, Check, CornerDownLeft, Play, Lightbulb, SkipForward,
  CheckSquare, Award, RefreshCw, XCircle, Trophy, Shuffle
} from 'lucide-react';
import { TextbookChapter, LearnedConcept, ChapterMasteryLog, ThemeMode } from '../types';
import { 
  generateChapterMasteryQuestions, 
  ChapterMasteryQuestion, 
  MasteryExerciseType 
} from '../utils/textbookQuestionEngine';

interface AiChatTabProps {
  activeChapter: TextbookChapter;
  activeTextbookContext: string;
  learnedConcepts: LearnedConcept[];
  onConceptMastered: (term: string, explanation: string, category?: string) => void;
  chapterMasteryLogs: ChapterMasteryLog[];
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  theme?: ThemeMode;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  isErrorCorrection?: boolean;
  errorDissection?: {
    detectedError?: string;
    grammarRule?: string;
    naturalPhrasing?: string;
    requiredCorrectionToType?: string;
  };
  lockedUntilCorrection?: string;
  audioPhrase?: string;
  categoryBadge?: string;
  questionType?: MasteryExerciseType;
}

export default function AiChatTab({
  activeChapter,
  activeTextbookContext,
  learnedConcepts,
  onConceptMastered,
  chapterMasteryLogs,
  initialPrompt,
  onClearInitialPrompt,
  theme = 'night'
}: AiChatTabProps) {
  const isNight = theme === 'night';
  const effectiveChapterText = activeTextbookContext || activeChapter.rawText || '';

  // Generate EXACTLY 40 Intensive Mastery Mode Questions cycling strictly:
  // Type A (Vocab Match) -> Type B (Register ID) -> Type C (Verb Conjugation) -> Type D (Sentence Scramble)
  const [masteryQuestions, setMasteryQuestions] = useState<ChapterMasteryQuestion[]>(() => {
    return generateChapterMasteryQuestions(activeChapter);
  });

  // Re-generate questions whenever active chapter changes or new textbook text is provided
  useEffect(() => {
    const updated = generateChapterMasteryQuestions(activeChapter);
    setMasteryQuestions(updated);
  }, [activeChapter, activeTextbookContext]);

  // 40-Question Mastery Mode State
  const [drillActive, setDrillActive] = useState<boolean>(false);
  const [currentDrillIdx, setCurrentDrillIdx] = useState<number>(0);
  const [drillScore, setDrillScore] = useState<number>(0);
  const [drillAttemptsCount, setDrillAttemptsCount] = useState<number>(0);

  // Active locked correction: when student makes an error, progress is locked until they type the correction!
  const [activeCorrectionLock, setActiveCorrectionLock] = useState<string | null>(null);

  // Type D Interactive Word Token Scramble State (for clicking words in order)
  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);

  // Initial welcome message with clear English explanations for beginners
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'init_msg',
      role: 'model',
      text: `Salam Haniya dear sister! 🌸 Welcome to DeutschKurs AI Studio!\n\nI am Sister Amina, your personal language companion and tutor. I have loaded and analyzed your textbook chapter ("${activeChapter.title}").\n\nAs you are a beginner, **I explain all grammar rules, vocabulary breakdowns, and errors in clear, gentle English**, while providing German pronunciation audio for every sentence!\n\nI have prepared a **40-Question Chapter Mastery Mode** that cycles systematically through:\n• **Type A:** Vocabulary & Gender Articles (der / die / das)\n• **Type B:** Register Identification (Informal 'du' vs Formal 'Sie')\n• **Type C:** Verb Conjugations in the Present Tense\n• **Type D:** Sentence Scrambles (Position 2 Verb Locking Rule)\n\nClick **"🎯 Start 40-Question Mastery Mode"** above, or ask me any question in English to begin!`,
      timestamp: 'Just now'
    }
  ]);

  const [inputValue, setInputValue] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [audioFeedbackPlaying, setAudioFeedbackPlaying] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition for German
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
          setInputValue(prev => prev ? `${prev} ${transcript}` : transcript);
          setIsListening(false);
        };

        recog.onerror = () => setIsListening(false);
        recog.onend = () => setIsListening(false);
        recognitionRef.current = recog;
      }
    }
  }, []);

  // Handle incoming initial prompt from Learn tab or external triggers
  useEffect(() => {
    if (initialPrompt) {
      if (initialPrompt.toLowerCase().includes('drill') || initialPrompt.toLowerCase().includes('mastery')) {
        startMasteryDrill(0);
      } else {
        sendMessage(initialPrompt);
      }
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isAiThinking, activeCorrectionLock]);

  const playSpeech = (text: string, msgId?: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (msgId) setAudioFeedbackPlaying(msgId);
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE';
      u.rate = 0.88;
      u.onend = () => setAudioFeedbackPlaying(null);
      u.onerror = () => setAudioFeedbackPlaying(null);
      window.speechSynthesis.speak(u);
    }
  };

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) {
      setIsListening(!isListening);
      if (!isListening) {
        setTimeout(() => {
          const sample = drillActive && masteryQuestions[currentDrillIdx]
            ? masteryQuestions[currentDrillIdx].expectedAnswer
            : 'Guten Tag, wie heißen Sie?';
          setInputValue(prev => prev ? `${prev} ${sample}` : sample);
          setIsListening(false);
        }, 1800);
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

  // Start the 40-Question Chapter Mastery Mode
  const startMasteryDrill = (startIdx = 0) => {
    const questions = generateChapterMasteryQuestions(activeChapter);
    setMasteryQuestions(questions);
    setDrillActive(true);
    setCurrentDrillIdx(startIdx);
    setDrillScore(0);
    setDrillAttemptsCount(0);
    setActiveCorrectionLock(null);
    setSelectedTokens([]);

    const firstQ = questions[startIdx];
    const drillStartMsg: ChatMessage = {
      id: `m_drill_${Date.now()}`,
      role: 'model',
      text: `🎯 **Bismillah! 40-Question Chapter Mastery Mode Activated!**\n\nWe will systematically practice **40 exercises** directly from "${activeChapter.title}".\nAll explanations and grammar rules are provided in English to guide you step-by-step as a beginner!\n\n─────────────────────\n📌 **Question 1/40 • ${firstQ.typeBadge}**\n\n${firstQ.prompt}\n\n*${firstQ.subPrompt || ''}*`,
      timestamp: 'Just now',
      categoryBadge: firstQ.typeBadge,
      questionType: firstQ.type,
      audioPhrase: firstQ.sampleAudio
    };

    setMessages(prev => [...prev, drillStartMsg]);
    if (firstQ.sampleAudio) {
      playSpeech(firstQ.sampleAudio, drillStartMsg.id);
    }
  };

  const stopMasteryDrill = () => {
    setDrillActive(false);
    setActiveCorrectionLock(null);
    setSelectedTokens([]);
    const stopMsg: ChatMessage = {
      id: `m_stop_${Date.now()}`,
      role: 'model',
      text: `Mastery Mode paused! 🌸 You answered ${drillScore} out of ${currentDrillIdx} questions correctly on the first attempt (+${drillScore * 10} XP).\n\nWe are now back in open conversation mode. Feel free to ask me any question in English about vocabulary, grammar rules, or sentence phrasing from your textbook!`,
      timestamp: 'Just now'
    };
    setMessages(prev => [...prev, stopMsg]);
  };

  const showDrillHint = () => {
    if (!drillActive || !masteryQuestions[currentDrillIdx]) return;
    const currentQ = masteryQuestions[currentDrillIdx];
    const hintMsg: ChatMessage = {
      id: `m_hint_${Date.now()}`,
      role: 'model',
      text: `💡 **Sister Amina's English Hint for Question ${currentDrillIdx + 1}:**\n${currentQ.hint}`,
      timestamp: 'Just now'
    };
    setMessages(prev => [...prev, hintMsg]);
  };

  const showTextbookReference = () => {
    if (!drillActive || !masteryQuestions[currentDrillIdx]) return;
    const currentQ = masteryQuestions[currentDrillIdx];
    const refMsg: ChatMessage = {
      id: `m_ref_${Date.now()}`,
      role: 'model',
      text: `📖 **Textbook Chapter Context ("${activeChapter.title}"):**\n\n${currentQ.explanation}\n\n👉 Expected German Answer: "${currentQ.expectedAnswer}"`,
      timestamp: 'Just now'
    };
    setMessages(prev => [...prev, refMsg]);
  };

  // Type D Interactive Token Handler
  const handleTokenClick = (token: string) => {
    const updated = [...selectedTokens, token];
    setSelectedTokens(updated);
    const joined = updated.join(' ').replace(/\s+([.?!,])/g, '$1');
    setInputValue(joined);
  };

  const handleResetTokens = () => {
    setSelectedTokens([]);
    setInputValue('');
  };

  // Advance to next question after passing or unlocking
  const advanceToNextMasteryQuestion = (wasFirstTimeCorrect: boolean, praiseMessage: string) => {
    setSelectedTokens([]);
    setActiveCorrectionLock(null);
    const nextIdx = currentDrillIdx + 1;

    if (nextIdx < masteryQuestions.length) {
      setCurrentDrillIdx(nextIdx);
      const nextQ = masteryQuestions[nextIdx];

      const nextMsg: ChatMessage = {
        id: `m_q_${nextIdx}_${Date.now()}`,
        role: 'model',
        text: `${praiseMessage}\n\n─────────────────────\n📌 **Question ${nextIdx + 1}/40 • ${nextQ.typeBadge}**\n\n${nextQ.prompt}\n\n*${nextQ.subPrompt || ''}*`,
        timestamp: 'Just now',
        categoryBadge: nextQ.typeBadge,
        questionType: nextQ.type,
        audioPhrase: nextQ.sampleAudio
      };

      setMessages(prev => [...prev, nextMsg]);
      if (nextQ.sampleAudio) {
        playSpeech(nextQ.sampleAudio, nextMsg.id);
      }
    } else {
      // Completed all 40 questions!
      setDrillActive(false);
      const finalScore = wasFirstTimeCorrect ? drillScore + 1 : drillScore;
      const earnedXP = finalScore * 10;
      
      const completionMsg: ChatMessage = {
        id: `m_finish_${Date.now()}`,
        role: 'model',
        text: `🏆 **MASHAALLAH HANIYA! ALL 40 QUESTIONS MASTERED!** 🌸🎉\n\nYou have successfully completed the entire 40-question mastery cycle for "${activeChapter.title}"!\n\n⭐ **Final Result:** ${finalScore}/40 questions answered correctly on first try.\n⚡ **Earned XP:** +${earnedXP} XP.\n\nAll 4 essential task types (Vocabulary Articles, Formal/Informal Register, Verb Conjugations, Sentence Word Order) are firmly locked into your foundation! Would you like to practice another chapter or ask any questions in English?`,
        timestamp: 'Just now'
      };
      setMessages(prev => [...prev, completionMsg]);
      onConceptMastered(`Chapter ${activeChapter.chapterNumber} Mastery`, `Completed all 40 questions across Type A, B, C, D`, 'Wortschatz');
    }
  };

  // Submit an answer (from button or typing)
  const submitAnswer = (customAnswer?: string) => {
    sendMessage(customAnswer ?? inputValue);
  };

  // Main Send Message Handler
  const sendMessage = async (customText?: string) => {
    const textToSend = (customText ?? inputValue).trim();
    if (!textToSend || isAiThinking) return;

    // =========================================================================
    // 1. LOCKED CORRECTION ENFORCEMENT
    // If the student made an error, progress is strictly locked until they type
    // the exact required correction!
    // =========================================================================
    if (activeCorrectionLock) {
      const cleanInput = textToSend.toLowerCase().replace(/[.,!?;:]/g, '').trim();
      const cleanRequired = activeCorrectionLock.toLowerCase().replace(/[.,!?;:]/g, '').trim();

      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: textToSend,
        timestamp: 'Just now'
      };

      if (cleanInput === cleanRequired || cleanInput.includes(cleanRequired) || cleanRequired.includes(cleanInput)) {
        // Successfully typed correction!
        setActiveCorrectionLock(null);
        setInputValue('');

        const unlockedMsg: ChatMessage = {
          id: `m_${Date.now()}`,
          role: 'model',
          text: `Awesome job, dear Haniya! 🎉 You typed the exact correction: "${activeCorrectionLock}". That cements the rule into your muscle memory!`,
          timestamp: 'Just now',
          audioPhrase: activeCorrectionLock
        };

        setMessages(prev => [...prev, userMsg, unlockedMsg]);
        playSpeech(activeCorrectionLock);

        // If in mastery drill, advance to the next question!
        if (drillActive) {
          setTimeout(() => {
            advanceToNextMasteryQuestion(false, '✅ Correction confirmed! Moving to the next exercise:');
          }, 1000);
        }
        return;
      } else {
        // Still not correct -> keep locked!
        setInputValue('');
        const stillLockedMsg: ChatMessage = {
          id: `m_${Date.now()}`,
          role: 'model',
          text: `Not quite yet, dear sister! You typed: "${textToSend}".\n\n🔒 **Progress is locked:** Please type this exact German phrase to continue:\n👉 **"${activeCorrectionLock}"**`,
          timestamp: 'Just now',
          lockedUntilCorrection: activeCorrectionLock
        };
        setMessages(prev => [...prev, userMsg, stillLockedMsg]);
        return;
      }
    }

    // =========================================================================
    // 2. ACTIVE 40-QUESTION MASTERY DRILL EVALUATION
    // =========================================================================
    if (drillActive && masteryQuestions[currentDrillIdx]) {
      const currentQ = masteryQuestions[currentDrillIdx];
      const cleanAnswer = textToSend.toLowerCase().replace(/[.,!?;:]/g, '').trim();

      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: textToSend,
        timestamp: 'Just now'
      };

      setMessages(prev => [...prev, userMsg]);
      setInputValue('');

      const isCorrect = currentQ.acceptableAnswers.some(acc => {
        const cleanAcc = acc.toLowerCase().replace(/[.,!?;:]/g, '').trim();
        return cleanAnswer === cleanAcc || cleanAnswer.includes(cleanAcc) || cleanAcc.includes(cleanAnswer);
      });

      if (isCorrect) {
        // Accurate on first attempt!
        setDrillScore(prev => prev + 1);
        onConceptMastered(currentQ.expectedAnswer, currentQ.explanation, 'Grammatik');
        const praise = `Spot on, dear sister Haniya! Excellent! 🎉 (+10 XP)\n\n${currentQ.explanation}`;
        advanceToNextMasteryQuestion(true, praise);
        return;
      } else {
        // INCORRECT! Enforce strict lock until correction is typed!
        const requiredCorrection = currentQ.targetSentence || currentQ.expectedAnswer;
        setActiveCorrectionLock(requiredCorrection);

        // English explanations for beginners
        let errorReason = `The expected German answer is: "${currentQ.expectedAnswer}".`;
        if (currentQ.type === 'type_a_vocab') {
          errorReason = `Incorrect article choice. In German, "${currentQ.genderNoun}" is ${currentQ.correctArticle === 'der' ? 'masculine (der)' : currentQ.correctArticle === 'die' ? 'feminine (die)' : 'neuter (das)'}: "${currentQ.correctArticle} ${currentQ.genderNoun}".`;
        } else if (currentQ.type === 'type_b_register') {
          errorReason = `Register mismatch. ${currentQ.registerExplanation || 'Review whether "du" (informal) or "Sie" (formal) is being used.'}`;
        } else if (currentQ.type === 'type_c_conjugation') {
          errorReason = `Verb conjugation ending is incorrect for subject pronoun "${currentQ.subjectPronoun}".`;
        } else if (currentQ.type === 'type_d_scramble') {
          errorReason = `Word order error. In German main clauses and questions, the conjugated verb must lock into Position 2 (the V2 rule).`;
        }

        const errorMsg: ChatMessage = {
          id: `m_err_${Date.now()}`,
          role: 'model',
          text: `Not quite, dear sister Haniya! 🌸 Here is the breakdown in English:\n\n🔍 **Error Breakdown:**\n${errorReason}\n\n📚 **Grammar Rule:**\n${currentQ.hint}\n\n💎 **Correct German Formulation:**\n👉 "${requiredCorrection}"\n\n🔒 **PROGRESS LOCKED:**\nTo build your memory, please type this exact German phrase to unlock and continue:\n👉 **"${requiredCorrection}"**`,
          timestamp: 'Just now',
          isErrorCorrection: true,
          errorDissection: {
            detectedError: `Your submission: "${textToSend}"`,
            grammarRule: currentQ.explanation,
            naturalPhrasing: requiredCorrection,
            requiredCorrectionToType: requiredCorrection
          },
          lockedUntilCorrection: requiredCorrection,
          audioPhrase: requiredCorrection
        };

        setMessages(prev => [...prev, errorMsg]);
        playSpeech(requiredCorrection);
        return;
      }
    }

    // =========================================================================
    // 3. OPEN CONVERSATIONAL MODE -> SERVER / GEMINI
    // =========================================================================
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp: 'Just now'
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsAiThinking(true);

    try {
      const conversationHistory = messages.slice(-6).map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          chapterText: effectiveChapterText,
          chapterTitle: activeChapter.title,
          learnedConcepts,
          chapterMasteryLogs,
          conversationHistory,
          mode: 'interactive_tutor'
        })
      });

      if (!res.ok) throw new Error('AI service error');
      const data = await res.json();

      let replyText = data.reply || 'Very good, dear Haniya!';
      let isError = !!data.isErrorCorrection;
      let dissection = data.errorDissection;

      if (isError && dissection?.requiredCorrectionToType) {
        setActiveCorrectionLock(dissection.requiredCorrectionToType);
      }

      const modelMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: replyText,
        timestamp: 'Just now',
        isErrorCorrection: isError,
        errorDissection: dissection,
        lockedUntilCorrection: isError ? dissection?.requiredCorrectionToType : undefined,
        audioPhrase: data.audioPhrase
      };

      setMessages(prev => [...prev, modelMsg]);

      if (data.masteredConcept?.term) {
        onConceptMastered(data.masteredConcept.term, data.masteredConcept.explanation, 'Wortschatz');
      }
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: `Nicely said, Haniya! 🌸 In "${activeChapter.title}", remember the fundamental V2 rule: the conjugated verb must always sit in Position 2.\n\nWould you like to try the 40-Question Mastery Mode? Just click "Start 40-Question Mastery Mode" above!`,
        timestamp: 'Just now'
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsAiThinking(false);
    }
  };

  const currentQ = drillActive ? masteryQuestions[currentDrillIdx] : null;

  return (
    <div className="max-w-4xl mx-auto py-4 md:py-6 px-3 md:px-4 space-y-3 flex flex-col h-[calc(100vh-130px)] min-h-[600px]">
      
      {/* Top Sister Amina & Mastery Mode Header */}
      <div className="rounded-3xl p-4 bg-[#18252B] border-2 border-slate-700 text-white shadow-lg shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          
          {/* Avatar and Status */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FF85A2] to-[#58CC02] border-2 border-white flex items-center justify-center shadow-md">
                <span className="text-2xl select-none">🌸</span>
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#18252B]" title="Sister Amina Active" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm md:text-base font-black text-white">
                  Sister Amina • Language Sister 🌸
                </h2>
                <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                  drillActive 
                    ? 'bg-[#58CC02]/20 text-[#58CC02] border-[#58CC02]/40 animate-pulse' 
                    : 'bg-[#FF85A2]/20 text-[#FF85A2] border-[#FF85A2]/30'
                }`}>
                  {drillActive ? 'Mastery Mode 🎯' : 'English Explanations for Beginners'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Chapter Lock: <span className="text-slate-200 font-bold">{activeChapter.title}</span>
              </p>
            </div>
          </div>

          {/* Drill Launcher / Status Button */}
          <div className="flex items-center gap-2">
            {!drillActive ? (
              <button
                onClick={() => startMasteryDrill(0)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-2xl btn-duo-green text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md hover:scale-[1.02] transition"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Start 40-Q Mastery Mode</span>
              </button>
            ) : (
              <button
                onClick={stopMasteryDrill}
                className="px-3.5 py-2 rounded-2xl bg-[#202F36] hover:bg-[#283A43] border border-slate-700 text-slate-300 text-xs font-black transition cursor-pointer flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4 text-rose-400" />
                <span>Pause Drill</span>
              </button>
            )}
          </div>

        </div>

        {/* 40-Question Progress Banner when active */}
        {drillActive && currentQ && (
          <div className="mt-3 pt-3 border-t border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-black">
              <div className="flex items-center gap-2">
                <span className="text-[#58CC02] font-mono">
                  Question {currentDrillIdx + 1} of 40
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#202F36] border border-slate-700 text-slate-300">
                  {currentQ.typeBadge}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-mono text-amber-300">
                <span>⭐ Score: {drillScore}/40</span>
                <span>(+{drillScore * 10} XP)</span>
              </div>
            </div>

            {/* Segmented Progress Bar */}
            <div className="w-full h-2.5 rounded-full bg-[#202F36] overflow-hidden p-0.5 border border-slate-700">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-[#58CC02] to-[#1CB0F6] transition-all duration-300"
                style={{ width: `${((currentDrillIdx + 1) / 40) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Active Lock Alert Banner if correction required */}
        {activeCorrectionLock && (
          <div className="mt-3 p-3 rounded-2xl bg-amber-500/10 border-2 border-amber-500/50 text-amber-300 text-xs font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-md animate-pulse">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Progress Locked! Type exact German correction to proceed: <code className="bg-black/40 px-2 py-0.5 rounded text-white font-mono">{activeCorrectionLock}</code></span>
            </div>
            <button
              onClick={() => setInputValue(activeCorrectionLock)}
              className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider hover:bg-amber-500/30 transition shrink-0 cursor-pointer self-end sm:self-auto"
            >
              Copy to input
            </button>
          </div>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-3.5 p-4 rounded-3xl bg-[#131F24] border-2 border-slate-800 shadow-inner">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div className={`flex items-start gap-3 max-w-[92%] md:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                
                {/* Avatar Icon */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold shadow-sm ${
                  isUser 
                    ? 'bg-[#1CB0F6] text-white border-b-2 border-[#1899D6]' 
                    : 'bg-gradient-to-tr from-[#FF85A2] to-[#58CC02] text-white border-b-2 border-[#357A02]'
                }`}>
                  {isUser ? 'H' : '🌸'}
                </div>

                {/* Message Bubble */}
                <div className="space-y-2">
                  <div className={`p-4 rounded-3xl text-xs md:text-sm leading-relaxed shadow-md ${
                    isUser
                      ? 'bg-[#1CB0F6] text-white rounded-tr-xs font-medium'
                      : 'bg-[#202F36] text-slate-100 border-2 border-slate-700/80 rounded-tl-xs'
                  }`}>
                    {msg.categoryBadge && (
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#58CC02] block mb-1">
                        {msg.categoryBadge}
                      </span>
                    )}

                    <p className="whitespace-pre-line">{msg.text}</p>

                    {/* Pronunciation Audio Button for AI German text */}
                    {!isUser && (
                      <div className="mt-2.5 pt-2 border-t border-slate-700/60 flex items-center justify-between">
                        <button
                          onClick={() => playSpeech(msg.audioPhrase || msg.text, msg.id)}
                          className="flex items-center gap-1.5 text-[11px] font-bold text-[#58CC02] hover:text-[#61E002] transition cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{audioFeedbackPlaying === msg.id ? 'Playing Native Audio...' : 'Listen Pronunciation'}</span>
                        </button>
                        <span className="text-[10px] text-slate-400 font-mono">{msg.timestamp}</span>
                      </div>
                    )}
                  </div>

                  {/* Error Dissection Card if user made mistake */}
                  {msg.isErrorCorrection && msg.errorDissection && (
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="p-4 rounded-3xl bg-[#1C1F26] border-2 border-rose-500/50 text-slate-200 text-xs space-y-2 shadow-lg"
                    >
                      <div className="flex items-center gap-2 text-rose-400 font-black uppercase text-[10px] tracking-wider">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Grammar Breakdown & Rule (English)</span>
                      </div>

                      {msg.errorDissection.detectedError && (
                        <div>
                          <span className="text-[11px] text-slate-400 font-bold block">What happened:</span>
                          <p className="text-rose-200 font-medium">{msg.errorDissection.detectedError}</p>
                        </div>
                      )}

                      {msg.errorDissection.grammarRule && (
                        <div className="p-2.5 rounded-2xl bg-slate-800/80 border border-slate-700">
                          <span className="text-[10px] font-black uppercase text-amber-400 block mb-0.5">Grammar Explanation (English):</span>
                          <p className="text-slate-300 font-medium leading-relaxed">{msg.errorDissection.grammarRule}</p>
                        </div>
                      )}

                      {msg.errorDissection.nativePhrasing && (
                        <div className="p-2.5 rounded-2xl bg-emerald-950/40 border border-[#58CC02]/40">
                          <span className="text-[10px] font-black uppercase text-[#58CC02] block mb-0.5">Correct German Phrasing:</span>
                          <p className="text-emerald-300 font-bold font-mono">{msg.errorDissection.nativePhrasing}</p>
                        </div>
                      )}

                      {msg.errorDissection.requiredCorrectionToType && (
                        <div className="pt-1 flex items-center justify-between">
                          <span className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            <span>Type this German phrase to unlock</span>
                          </span>
                          <button
                            onClick={() => setInputValue(msg.errorDissection!.requiredCorrectionToType!)}
                            className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-300 text-[10px] font-black hover:bg-amber-500/30 transition cursor-pointer"
                          >
                            Paste correction
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>

              </div>
            </motion.div>
          );
        })}

        {/* AI Thinking Animation */}
        {isAiThinking && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FF85A2] to-[#58CC02] text-white flex items-center justify-center text-xs font-bold shadow-sm">
              🌸
            </div>
            <div className="p-3.5 rounded-3xl bg-[#202F36] border border-slate-700 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#58CC02] animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-[#58CC02] animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-[#58CC02] animate-bounce [animation-delay:0.4s]" />
              <span className="text-xs text-slate-400 font-bold ml-1">Sister Amina is explaining...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* DEDICATED INTERACTIVE DRILL DOCK (When 40-Q Mode is Active) */}
      {drillActive && currentQ && !activeCorrectionLock && (
        <div className="p-3 rounded-2xl bg-[#1C282E] border-2 border-slate-700 space-y-2 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black text-slate-300">
              Interactive Response Options:
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={showDrillHint}
                className="px-2.5 py-1 rounded-xl bg-[#202F36] text-[10px] font-bold text-amber-300 border border-slate-700 hover:bg-[#283A43] flex items-center gap-1 cursor-pointer"
              >
                <Lightbulb className="w-3 h-3" />
                <span>English Hint</span>
              </button>
              <button
                onClick={showTextbookReference}
                className="px-2.5 py-1 rounded-xl bg-[#202F36] text-[10px] font-bold text-[#1CB0F6] border border-slate-700 hover:bg-[#283A43] flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3 h-3" />
                <span>Textbook Context</span>
              </button>
            </div>
          </div>

          {/* TYPE A: Article / Gender Buttons (der / die / das) */}
          {currentQ.type === 'type_a_vocab' && (
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => submitAnswer('der')}
                className="py-2.5 rounded-xl bg-[#1CB0F6] hover:bg-[#1899D6] text-white font-black text-xs md:text-sm uppercase tracking-wider cursor-pointer shadow-md transition active:scale-95 flex flex-col items-center justify-center"
              >
                <span className="font-mono text-sm">der</span>
                <span className="text-[9px] font-normal opacity-90">Masculine</span>
              </button>
              <button
                onClick={() => submitAnswer('die')}
                className="py-2.5 rounded-xl bg-[#FF4B4B] hover:bg-[#E03A3A] text-white font-black text-xs md:text-sm uppercase tracking-wider cursor-pointer shadow-md transition active:scale-95 flex flex-col items-center justify-center"
              >
                <span className="font-mono text-sm">die</span>
                <span className="text-[9px] font-normal opacity-90">Feminine</span>
              </button>
              <button
                onClick={() => submitAnswer('das')}
                className="py-2.5 rounded-xl bg-[#FFC800] hover:bg-[#E5B400] text-slate-900 font-black text-xs md:text-sm uppercase tracking-wider cursor-pointer shadow-md transition active:scale-95 flex flex-col items-center justify-center"
              >
                <span className="font-mono text-sm">das</span>
                <span className="text-[9px] font-normal opacity-90">Neuter</span>
              </button>
            </div>
          )}

          {/* TYPE B: Register Buttons (Informell du vs Formell Sie) */}
          {currentQ.type === 'type_b_register' && (
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => submitAnswer('Informell (du)')}
                className="py-2.5 px-3 rounded-xl bg-[#202F36] hover:bg-[#283A43] border-2 border-emerald-500/60 text-emerald-300 font-black text-xs md:text-sm cursor-pointer shadow-md transition active:scale-95 flex items-center justify-center gap-1.5"
              >
                <span>👥 Informal (du-form)</span>
              </button>
              <button
                onClick={() => submitAnswer('Formell (Sie)')}
                className="py-2.5 px-3 rounded-xl bg-[#202F36] hover:bg-[#283A43] border-2 border-purple-500/60 text-purple-300 font-black text-xs md:text-sm cursor-pointer shadow-md transition active:scale-95 flex items-center justify-center gap-1.5"
              >
                <span>👔 Formal (Sie-form)</span>
              </button>
            </div>
          )}

          {/* TYPE C: Verb Conjugation Options */}
          {currentQ.type === 'type_c_conjugation' && currentQ.conjugationOptions && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {currentQ.conjugationOptions.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => submitAnswer(opt)}
                  className="py-2 px-2 rounded-xl bg-[#202F36] hover:bg-[#283A43] border border-slate-700 text-white font-bold text-xs cursor-pointer shadow-sm transition active:scale-95 font-mono"
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {/* TYPE D: Sentence Scramble Interactive Chips */}
          {currentQ.type === 'type_d_scramble' && currentQ.scrambleTokens && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {currentQ.scrambleTokens.map((token, i) => {
                  const isUsed = selectedTokens.includes(token);
                  return (
                    <button
                      key={i}
                      disabled={isUsed}
                      onClick={() => handleTokenClick(token)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                        isUsed
                          ? 'opacity-30 bg-slate-800 text-slate-500 border-slate-800'
                          : 'bg-[#202F36] hover:bg-[#283A43] text-white border-slate-600 shadow-sm'
                      }`}
                    >
                      {token}
                    </button>
                  );
                })}

                {selectedTokens.length > 0 && (
                  <button
                    onClick={handleResetTokens}
                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white text-[10px] font-bold flex items-center gap-1 transition cursor-pointer ml-auto"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Chips</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Helper Suggestion Chips (When in Open Chat Mode) */}
      {!drillActive && (
        <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none shrink-0">
          <button
            onClick={() => startMasteryDrill(0)}
            className="px-3.5 py-2 rounded-2xl bg-[#58CC02]/20 border border-[#58CC02] text-xs font-black text-[#58CC02] hover:bg-[#58CC02]/30 transition whitespace-nowrap cursor-pointer shrink-0 flex items-center gap-1.5 shadow-sm"
          >
            <Zap className="w-4 h-4 fill-[#58CC02]" />
            <span>🎯 Start 40-Q Mastery Mode</span>
          </button>
          {[
            'Explain why verb takes Position 2 (V2 rule)',
            'How do I pronounce Ä, Ö, Ü, and ß?',
            'Explain informal (du) vs formal (Sie) register',
            'Why does "der" change to "den" in Akkusativ?',
            'Explain chapter vocabulary with English meanings',
            'Help me practice dialogue from this chapter'
          ].map((chip, idx) => (
            <button
              key={idx}
              onClick={() => sendMessage(chip)}
              className="px-3 py-1.5 rounded-2xl bg-[#202F36] hover:bg-[#283A43] border border-slate-700 text-[11px] font-bold text-slate-300 hover:text-white transition whitespace-nowrap cursor-pointer shrink-0"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {/* Input Box and Action Bar */}
      <div className="rounded-3xl p-3 bg-[#18252B] border-2 border-slate-700 shadow-xl shrink-0">
        <form
          onSubmit={e => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2"
        >
          {/* Microphone Button (Active Listening State) */}
          <button
            type="button"
            onClick={toggleListening}
            className={`p-3 rounded-2xl transition cursor-pointer flex items-center justify-center shrink-0 ${
              isListening
                ? 'bg-rose-500 text-white animate-pulse ring-4 ring-rose-500/30'
                : 'bg-[#202F36] hover:bg-[#283A43] text-slate-300 border border-slate-700'
            }`}
            title={isListening ? 'Listening to speech...' : 'Toggle voice microphone input'}
          >
            {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5 text-slate-400" />}
          </button>

          {/* Text Input Field */}
          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder={
              activeCorrectionLock
                ? `Type exact German phrase: "${activeCorrectionLock}"`
                : drillActive && currentQ
                  ? `Question ${currentDrillIdx + 1}/40: Type your answer...`
                  : 'Ask Sister Amina a question in English or practice German...'
            }
            className="flex-1 bg-transparent px-3 py-2 text-xs md:text-sm font-medium text-white placeholder-slate-500 focus:outline-hidden"
          />

          {/* Send / Submit Button */}
          <button
            type="submit"
            disabled={!inputValue.trim() || isAiThinking}
            className="px-5 py-3 rounded-2xl btn-duo-green text-xs font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <span>{drillActive ? 'Submit' : 'Send'}</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
}
