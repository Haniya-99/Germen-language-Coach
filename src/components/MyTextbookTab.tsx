import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, Plus, Save, Sparkles, CheckCircle2, 
  Trash2, Database, FileText, Check, ArrowRight
} from 'lucide-react';
import { TextbookChapter, ThemeMode } from '../types';

interface MyTextbookTabProps {
  chapters: TextbookChapter[];
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  onSaveChapter: (chapter: TextbookChapter) => void;
  activeTextbookContext: string;
  onUpdateTextbookContext: (text: string) => void;
  theme?: ThemeMode;
}

export default function MyTextbookTab({
  chapters,
  activeChapterId,
  onSelectChapter,
  onSaveChapter,
  activeTextbookContext,
  onUpdateTextbookContext,
  theme = 'night'
}: MyTextbookTabProps) {
  const currentChapter = chapters.find(c => c.id === activeChapterId) || chapters[0];
  
  const [chapterTitle, setChapterTitle] = useState(currentChapter?.title || '');
  const [chapterSubtitle, setChapterSubtitle] = useState(currentChapter?.subtitle || '');
  const [chapterText, setChapterText] = useState(activeTextbookContext || currentChapter?.rawText || '');
  const [savedNotification, setSavedNotification] = useState(false);

  // When switching chapter tab
  const handleSwitchChapter = (chap: TextbookChapter) => {
    onSelectChapter(chap.id);
    setChapterTitle(chap.title);
    setChapterSubtitle(chap.subtitle);
    setChapterText(chap.rawText);
    onUpdateTextbookContext(chap.rawText);
  };

  const handleCreateNewChapter = () => {
    const newId = `kapitel_${Date.now()}`;
    const newChap: TextbookChapter = {
      id: newId,
      chapterNumber: chapters.length + 1,
      title: `Kapitel ${chapters.length + 1}: Neues Thema`,
      subtitle: 'A2 Vorlesung • Text eingeben',
      rawText: '',
      vocabTerms: [],
      grammarRules: [],
      dialogues: [],
      exercisePrompts: [],
      dateLoaded: new Date().toISOString().split('T')[0],
      isCompleted: false
    };

    onSaveChapter(newChap);
    onSelectChapter(newId);
    setChapterTitle(newChap.title);
    setChapterSubtitle(newChap.subtitle);
    setChapterText('');
    onUpdateTextbookContext('');
  };

  const handleSaveTextbookContext = () => {
    onUpdateTextbookContext(chapterText);

    // Parse simple vocab items if text contains lines with articles
    const lines = chapterText.split('\n').filter(l => l.trim().length > 0);
    const parsedVocab: any[] = [];
    lines.forEach(l => {
      if (l.includes('der ') || l.includes('die ') || l.includes('das ')) {
        const art = l.includes('der ') ? 'der' : l.includes('die ') ? 'die' : 'das';
        const parts = l.split('-');
        parsedVocab.push({
          german: parts[0]?.trim() || '',
          article: art,
          english: parts[1]?.trim() || '',
        });
      }
    });

    const updatedChap: TextbookChapter = {
      ...currentChapter,
      title: chapterTitle.trim() || currentChapter.title,
      subtitle: chapterSubtitle.trim() || currentChapter.subtitle,
      rawText: chapterText,
      vocabTerms: parsedVocab.length > 0 ? parsedVocab : currentChapter.vocabTerms
    };

    onSaveChapter(updatedChap);
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 3000);
  };

  const wordCount = chapterText.split(/\s+/).filter(Boolean).length;
  const lineCount = chapterText.split('\n').filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 space-y-6">
      
      {/* Top Banner */}
      <div className="rounded-3xl p-6 bg-[#18252B] border-2 border-slate-700 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#58CC02] bg-[#58CC02]/10 px-3 py-0.5 rounded-full border border-[#58CC02]/30">
              Isolated Ingestion Data 📖
            </span>
            <h1 className="text-xl md:text-2xl font-black mt-1">
              My German Textbook Library
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              The AI tutor strictly hard-locks to this active context. Every question and grammar drill is drawn from here.
            </p>
          </div>

          <button
            onClick={handleCreateNewChapter}
            className="px-4 py-2.5 rounded-2xl btn-duo-green text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Chapter</span>
          </button>
        </div>

        {/* Chapter Selection Tabs */}
        <div className="mt-6 pt-4 border-t border-slate-700/80 flex flex-wrap items-center gap-2">
          {chapters.map(c => {
            const isSelected = c.id === activeChapterId;
            return (
              <button
                key={c.id}
                onClick={() => handleSwitchChapter(c)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-[#58CC02] text-white border-b-4 border-[#46A302] shadow-sm'
                    : 'bg-[#202F36] text-slate-300 border-b-4 border-[#18252B] hover:bg-[#283A43]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Kapitel {c.chapterNumber}</span>
                {isSelected && <Check className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Distraction-Free Text Container */}
      <div className="rounded-3xl p-6 md:p-8 bg-[#18252B] border-2 border-slate-700 text-white shadow-xl space-y-5">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-black uppercase text-slate-400 block mb-1">
              Chapter Title
            </label>
            <input
              type="text"
              value={chapterTitle}
              onChange={e => setChapterTitle(e.target.value)}
              placeholder="e.g. Kapitel 3: In der Stadt & Wegbeschreibung"
              className="w-full p-3.5 rounded-2xl bg-[#202F36] border-2 border-slate-700 text-xs md:text-sm font-bold text-white focus:outline-hidden focus:border-[#58CC02] transition"
            />
          </div>

          <div>
            <label className="text-[11px] font-black uppercase text-slate-400 block mb-1">
              Grammar / Topic Subtitle
            </label>
            <input
              type="text"
              value={chapterSubtitle}
              onChange={e => setChapterSubtitle(e.target.value)}
              placeholder="e.g. A2 • Dativ & Wechselpräpositionen"
              className="w-full p-3.5 rounded-2xl bg-[#202F36] border-2 border-slate-700 text-xs md:text-sm font-bold text-white focus:outline-hidden focus:border-[#58CC02] transition"
            />
          </div>
        </div>

        {/* Large Text Area Box */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#58CC02]" />
              <span>Paste Your Current Textbook Chapter Text / Vocabulary Lists Here</span>
            </label>
            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
              <span>{wordCount} words</span>
              <span>•</span>
              <span>{lineCount} lines</span>
            </div>
          </div>

          <textarea
            rows={14}
            value={chapterText}
            onChange={e => setChapterText(e.target.value)}
            placeholder={`Paste raw chapter dialogues, lecture notes, or vocabulary indices directly here...

Example:
Lektion 3: Orientierung in Berlin
Passant: Entschuldigung! Können Sie mir helfen? Wie komme ich zum Bahnhof?
Haniya: Ja, natürlich! Gehen Sie zuerst geradeaus bis zur Kreuzung. An der Ampel biegen Sie links in die Friedrichstraße ein.

Wortschatzliste:
der Bahnhof (die Bahnhöfe) - train station
die Kreuzung (die Kreuzungen) - intersection
die Ampel (die Ampeln) - traffic light
die Haltestelle (die Haltestellen) - bus stop

Grammatik:
- Dativpräpositionen: aus, bei, mit, nach, seit, von, zu (immer Dativ!)
- zu + dem = zum Bahnhof, zu + der = zur Post`}
            className="w-full p-4 md:p-5 rounded-2xl bg-[#202F36] border-2 border-slate-700 font-mono text-xs md:text-sm leading-relaxed text-slate-100 focus:outline-hidden focus:border-[#58CC02] transition"
          />
        </div>

        {savedNotification && (
          <div className="p-3.5 rounded-2xl bg-emerald-950/80 border border-[#58CC02] text-xs font-bold text-[#58CC02] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Success! Active textbook context saved. The AI tutor is now hard-locked to this content.</span>
          </div>
        )}

        {/* Action Button */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] text-slate-400 font-medium">
            🔒 Hard-locked: AI Tutor draws 100% of questions from this text.
          </span>

          <button
            onClick={handleSaveTextbookContext}
            className="px-8 py-3.5 rounded-2xl btn-duo-green text-xs md:text-sm font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Save className="w-4 h-4" />
            <span>Save & Lock Textbook Context</span>
          </button>
        </div>
      </div>

    </div>
  );
}
