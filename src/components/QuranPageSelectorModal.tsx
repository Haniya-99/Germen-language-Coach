import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Search, X, Check, ArrowRight, 
  ChevronLeft, ChevronRight, Sparkles, Layers, Bookmark
} from 'lucide-react';
import { ALL_114_SURAHS, ALL_30_JUZ, getQuranPageMeta } from '../utils/quranDataService';
import { ThemeMode } from '../types';

interface QuranPageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage: number;
  onSelectPage: (pageNumber: number) => void;
  theme?: ThemeMode;
  title?: string;
  subtitle?: string;
}

const POPULAR_PAGES = [
  { page: 1, label: 'Al-Fatihah (Opening)', surah: 'Al-Fatihah', juz: 1 },
  { page: 2, label: 'Al-Baqarah (Beginning)', surah: 'Al-Baqarah', juz: 1 },
  { page: 293, label: 'Al-Kahf (Friday Light)', surah: 'Al-Kahf', juz: 15 },
  { page: 440, label: 'Ya-Sin (Heart of Quran)', surah: 'Ya-Sin', juz: 22 },
  { page: 531, label: 'Ar-Rahman (Divine Favors)', surah: 'Ar-Rahman', juz: 27 },
  { page: 534, label: 'Al-Waqi\'ah (The Inevitable)', surah: 'Al-Waqi\'ah', juz: 27 },
  { page: 562, label: 'Al-Mulk (Night Protection)', surah: 'Al-Mulk', juz: 29 },
  { page: 574, label: 'Al-Muzzammil (Night Vigil)', surah: 'Al-Muzzammil', juz: 29 },
  { page: 582, label: 'An-Naba (Juz 30 Start)', surah: 'An-Naba', juz: 30 },
  { page: 604, label: 'Al-Ikhlas & Mu\'awwidhatayn', surah: 'Al-Ikhlas', juz: 30 }
];

export default function QuranPageSelectorModal({
  isOpen,
  onClose,
  currentPage,
  onSelectPage,
  theme = 'day',
  title = 'Choose Page from the Holy Quran (1 to 604)',
  subtitle = 'Select any page to classify into hourly verses for memorisation and recitation across waking hours.'
}: QuranPageSelectorModalProps) {
  const isNight = theme === 'night';
  const [selectedPage, setSelectedPage] = useState<number>(currentPage);
  const [inputVal, setInputVal] = useState<string>(String(currentPage));
  const [activeTab, setActiveTab] = useState<'surahs' | 'juz' | 'popular'>('surahs');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync state if modal reopens with different page
  React.useEffect(() => {
    if (isOpen) {
      setSelectedPage(currentPage);
      setInputVal(String(currentPage));
    }
  }, [isOpen, currentPage]);

  const activeMeta = useMemo(() => getQuranPageMeta(selectedPage), [selectedPage]);

  // Filtered surahs for the surah selector tab
  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_114_SURAHS;
    return ALL_114_SURAHS.filter(s => 
      s.nameEnglish.toLowerCase().includes(q) ||
      s.nameArabic.includes(q) ||
      String(s.number).includes(q) ||
      String(s.startPage).includes(q)
    );
  }, [searchQuery]);

  const handleApplyPage = (pageNum: number) => {
    const valid = Math.max(1, Math.min(604, pageNum));
    setSelectedPage(valid);
    setInputVal(String(valid));
  };

  const handleConfirm = () => {
    onSelectPage(selectedPage);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 10 }}
          className={`rounded-3xl max-w-2xl w-full border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-colors ${
            isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
          }`}
        >
          {/* Header */}
          <div className={`p-5 sm:p-6 border-b flex items-start justify-between gap-4 ${
            isNight ? 'bg-slate-800/80 border-slate-700' : 'bg-gradient-to-r from-[#FFF0F5] to-white border-[#FFE4ED]'
          }`}>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FF85A2]/15 text-[#FF85A2] text-[10px] font-extrabold uppercase mb-1">
                <BookOpen className="w-3 h-3" />
                <span>Standard Madinah Mushaf (Pages 1 – 604)</span>
              </div>
              <h3 className="font-extrabold text-lg sm:text-xl tracking-tight">
                {title}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {subtitle}
              </p>
            </div>

            <button
              onClick={onClose}
              className={`p-2 rounded-xl border transition cursor-pointer shrink-0 ${
                isNight ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Page Entry & Stepper Control */}
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 flex-1 min-w-[240px]">
                <button
                  type="button"
                  onClick={() => handleApplyPage(selectedPage - 10)}
                  disabled={selectedPage <= 10}
                  className="px-2.5 py-2 rounded-xl border text-xs font-bold transition disabled:opacity-40 cursor-pointer bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-[#FF85A2]"
                  title="Previous 10 Pages"
                >
                  -10
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPage(selectedPage - 1)}
                  disabled={selectedPage <= 1}
                  className="p-2 rounded-xl border text-xs font-bold transition disabled:opacity-40 cursor-pointer bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-[#FF85A2]"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-1.5 flex-1 max-w-[170px]">
                  <span className="text-xs font-bold text-slate-400">Page:</span>
                  <input
                    type="number"
                    min="1"
                    max="604"
                    value={inputVal}
                    onChange={(e) => {
                      setInputVal(e.target.value);
                      const num = parseInt(e.target.value, 10);
                      if (!isNaN(num) && num >= 1 && num <= 604) {
                        setSelectedPage(num);
                      }
                    }}
                    onBlur={() => {
                      const num = parseInt(inputVal, 10);
                      if (isNaN(num) || num < 1) handleApplyPage(1);
                      else if (num > 604) handleApplyPage(604);
                      else handleApplyPage(num);
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-xl border font-mono font-extrabold text-sm text-center outline-hidden transition ${
                      isNight ? 'bg-slate-800 border-slate-600 focus:border-[#FF85A2]' : 'bg-white border-pink-200 focus:border-[#FF85A2]'
                    }`}
                  />
                  <span className="text-xs font-bold text-slate-400">/ 604</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyPage(selectedPage + 1)}
                  disabled={selectedPage >= 604}
                  className="p-2 rounded-xl border text-xs font-bold transition disabled:opacity-40 cursor-pointer bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-[#FF85A2]"
                  title="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPage(selectedPage + 10)}
                  disabled={selectedPage >= 595}
                  className="px-2.5 py-2 rounded-xl border text-xs font-bold transition disabled:opacity-40 cursor-pointer bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-[#FF85A2]"
                  title="Next 10 Pages"
                >
                  +10
                </button>
              </div>

              {/* Live Preview Badge */}
              <div className={`px-3 py-1.5 rounded-2xl border text-xs flex items-center gap-2 ${
                isNight ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-white border-[#FFE4ED] text-slate-700'
              }`}>
                <span className="font-extrabold text-[#FF85A2]">Surah {activeMeta.surahNameEnglish}</span>
                <span className="font-arabic font-bold text-[#FF85A2]">({activeMeta.surahNameArabic})</span>
                <span className="text-slate-400 font-semibold">• Juz {activeMeta.juzNumber}</span>
              </div>
            </div>

            {/* Range Slider for fast browsing across 1 - 604 */}
            <div className="pt-1">
              <input
                type="range"
                min="1"
                max="604"
                value={selectedPage}
                onChange={(e) => handleApplyPage(Number(e.target.value))}
                className="w-full accent-[#FF85A2] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-0.5">
                <span>Page 1 (Al-Fatihah)</span>
                <span>Page 282 (Juz 15)</span>
                <span>Page 562 (Al-Mulk)</span>
                <span>Page 604 (An-Nas)</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs (Surahs / Juz / Popular) */}
          <div className="flex items-center px-4 pt-3 gap-2 border-b border-slate-100 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('surahs')}
              className={`px-3.5 py-2 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'surahs'
                  ? 'border-[#FF85A2] text-[#FF85A2]'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>All 114 Surahs</span>
            </button>

            <button
              onClick={() => setActiveTab('juz')}
              className={`px-3.5 py-2 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'juz'
                  ? 'border-[#FF85A2] text-[#FF85A2]'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>30 Juz (Parts)</span>
            </button>

            <button
              onClick={() => setActiveTab('popular')}
              className={`px-3.5 py-2 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'popular'
                  ? 'border-[#FF85A2] text-[#FF85A2]'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Recommended Pages</span>
            </button>
          </div>

          {/* Tab Content Body */}
          <div className="p-4 sm:p-5 overflow-y-auto flex-1 max-h-[350px]">
            {/* 1. Surah Jump Tab */}
            {activeTab === 'surahs' && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by Surah name (e.g. Al-Kahf, Mulk, 18)..."
                    className={`w-full pl-9 pr-4 py-2 rounded-2xl border text-xs outline-hidden transition ${
                      isNight ? 'bg-slate-800 border-slate-700 focus:border-[#FF85A2]' : 'bg-white border-[#FFE4ED] focus:border-[#FF85A2]'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[260px] overflow-y-auto pr-1">
                  {filteredSurahs.map(s => {
                    const isSelected = selectedPage === s.startPage;
                    return (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => handleApplyPage(s.startPage)}
                        className={`p-2.5 rounded-2xl border text-left transition flex items-center justify-between cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] text-[#FF85A2] font-bold shadow-2xs'
                            : isNight 
                              ? 'bg-slate-800/40 border-slate-700/80 hover:border-slate-600 text-slate-200' 
                              : 'bg-white border-slate-100 hover:border-pink-200 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-6 h-6 rounded-lg text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-[#FF85A2] text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'
                          }`}>
                            {s.number}
                          </span>
                          <div className="truncate">
                            <span className="text-xs font-bold block truncate">{s.nameEnglish}</span>
                            <span className="text-[10px] text-slate-400 font-mono">Page {s.startPage} • {s.totalAyahs} Ayahs</span>
                          </div>
                        </div>

                        <span className="font-arabic font-bold text-xs shrink-0 pl-1">{s.nameArabic}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. 30 Juz Jump Tab */}
            {activeTab === 'juz' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ALL_30_JUZ.map(j => {
                  const isSelected = selectedPage === j.startPage;
                  return (
                    <button
                      key={j.juzNumber}
                      type="button"
                      onClick={() => handleApplyPage(j.startPage)}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] text-[#FF85A2] shadow-2xs'
                          : isNight 
                            ? 'bg-slate-800/40 border-slate-700 hover:border-slate-600 text-slate-200' 
                            : 'bg-white border-slate-100 hover:border-pink-200 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase text-[#FF85A2]">Juz {j.juzNumber}</span>
                        <span className="font-arabic font-bold text-xs">{j.nameArabic}</span>
                      </div>
                      <div className="mt-1">
                        <span className="text-xs font-bold block">{j.nameEnglish}</span>
                        <span className="text-[10px] text-slate-400 font-mono">Starts on Page {j.startPage}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* 3. Popular Pages Tab */}
            {activeTab === 'popular' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {POPULAR_PAGES.map(p => {
                  const isSelected = selectedPage === p.page;
                  return (
                    <button
                      key={p.page}
                      type="button"
                      onClick={() => handleApplyPage(p.page)}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'bg-[#FFF0F5] dark:bg-slate-800 border-[#FF85A2] text-[#FF85A2] shadow-2xs'
                          : isNight 
                            ? 'bg-slate-800/40 border-slate-700 hover:border-slate-600 text-slate-200' 
                            : 'bg-white border-slate-100 hover:border-pink-200 text-slate-700'
                      }`}
                    >
                      <div>
                        <span className="text-xs font-bold block">{p.label}</span>
                        <span className="text-[10px] text-slate-400 font-mono">Page {p.page} • Juz {p.juz}</span>
                      </div>
                      {isSelected ? (
                        <Check className="w-4 h-4 text-[#FF85A2]" />
                      ) : (
                        <Bookmark className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className={`p-4 sm:p-5 border-t flex flex-col sm:flex-row items-center justify-between gap-3 ${
            isNight ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-50 border-[#FFE4ED]'
          }`}>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div className="text-xs">
                <span className="font-extrabold text-slate-800 dark:text-slate-200">
                  Ready: Page {selectedPage}
                </span>
                <span className="text-slate-400 ml-1">
                  (Surah {activeMeta.surahNameEnglish}, Juz {activeMeta.juzNumber})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer flex-1 sm:flex-initial"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="px-5 py-2.5 rounded-xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-sm cursor-pointer flex items-center justify-center gap-1.5 flex-1 sm:flex-initial"
              >
                <span>Confirm Page {selectedPage}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
