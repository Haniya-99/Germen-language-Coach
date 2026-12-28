import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Calendar, Heart, Camera, Trash2, Tag, 
  Sparkles, Coffee, BookOpen, AlertCircle, Check, 
  Smile, Eye, Award, Droplets, Sun, Moon, ShieldCheck
} from 'lucide-react';

import { MuhasabahEntry, SpiritualHeartState, ThemeMode } from '../types';

interface MuhasabahJournalProps {
  entries: MuhasabahEntry[];
  onAddEntry: (entry: Omit<MuhasabahEntry, 'id'>) => void;
  onRemoveEntry: (entryId: string) => void;
  mercyModeActive: boolean;
  theme?: ThemeMode;
}

const HEART_STATES: SpiritualHeartState[] = [
  'Peaceful (Itminan)',
  'Khushu\'',
  'Striving (Mujahadah)',
  'Distracted',
  'Heavy Heart (Tawbah)',
  'Radiant (Shukr)'
];

const PREBUILT_SPIRITUAL_STICKERS = [
  { id: 'prayer-nook', emoji: '📿', label: 'Prayer Nook', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=300', desc: 'Serene rug, soft natural light, and tasbeeh' },
  { id: 'quran-flower', emoji: '🌸', label: 'Quran & Bloom', image: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&q=80&w=300', desc: 'Open sacred pages with morning petals' },
  { id: 'dawn-sky', emoji: '🕊️', label: 'Fajr Dawn Sky', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=300', desc: 'Pink and violet pastel horizon at dawn' },
  { id: 'tea-tasbeeh', emoji: '🍵', label: 'Warm Tea & Dhikr', image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=300', desc: 'Chamomile tea after evening Maghrib reflection' }
];

export default function MuhasabahJournal({
  entries,
  onAddEntry,
  onRemoveEntry,
  mercyModeActive,
  theme = 'day'
}: MuhasabahJournalProps) {
  const isNight = theme === 'night';
  const [showLogForm, setShowLogForm] = useState(false);
  const [filterHeartState, setFilterHeartState] = useState<string>('All');

  // Form states
  const [rating, setRating] = useState(5);
  const [selectedStates, setSelectedStates] = useState<SpiritualHeartState[]>(['Peaceful (Itminan)', 'Khushu\'']);
  const [gratitude1, setGratitude1] = useState('');
  const [gratitude2, setGratitude2] = useState('');
  const [gratitude3, setGratitude3] = useState('');
  const [secretDeed, setSecretDeed] = useState('');
  const [reflectionNotes, setReflectionNotes] = useState('');
  const [customPhotoUrl, setCustomPhotoUrl] = useState('');
  const [selectedStickerId, setSelectedStickerId] = useState('prayer-nook');
  const [waterCups, setWaterCups] = useState(6);
  const [prayersDone, setPrayersDone] = useState({
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: false,
    isha: false
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Please upload a photo under 2MB to keep your sacred journal fast and lightweight.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomPhotoUrl(reader.result as string);
        setSelectedStickerId('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectionNotes.trim()) return;

    const chosenPhoto = customPhotoUrl || 
      (selectedStickerId ? PREBUILT_SPIRITUAL_STICKERS.find(s => s.id === selectedStickerId)?.image : undefined);

    const gratitudeList = [gratitude1, gratitude2, gratitude3].filter(g => g.trim().length > 0);

    onAddEntry({
      date: new Date().toISOString().split('T')[0],
      rating,
      heartState: selectedStates,
      gratitudeList: gratitudeList.length > 0 ? gratitudeList : ['The gift of another day in Islam', 'Health and breath', 'Peace of the heart'],
      secretGoodDeed: secretDeed.trim() || undefined,
      reflectionNotes: reflectionNotes.trim(),
      photoUrl: chosenPhoto,
      timeBlocksCompleted: prayersDone,
      mercyModeActive,
      waterCups
    });

    // Reset
    setReflectionNotes('');
    setGratitude1('');
    setGratitude2('');
    setGratitude3('');
    setSecretDeed('');
    setShowLogForm(false);
  };

  const toggleHeartState = (st: SpiritualHeartState) => {
    if (selectedStates.includes(st)) {
      if (selectedStates.length > 1) {
        setSelectedStates(selectedStates.filter(s => s !== st));
      }
    } else {
      setSelectedStates([...selectedStates, st]);
    }
  };

  const filteredEntries = entries.filter(e => {
    if (filterHeartState === 'All') return true;
    return e.heartState.includes(filterHeartState as any);
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* Header Banner */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors ${
        isNight 
          ? 'bg-gradient-to-r from-[#1E293B] via-[#0F172A] to-[#1E293B] border-slate-700 text-slate-100' 
          : 'bg-gradient-to-r from-white via-[#FFF0F5] to-[#F5F3FF] border-[#FFE4ED] text-slate-800'
      }`}>
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 border border-[#FFE4ED] dark:border-slate-700 text-[#FF85A2] text-xs font-bold uppercase mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Spiritual Reflection Journal</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight font-display">
            Daily Muhasabah & Heart Diary
          </h2>
          <p className={`text-xs md:text-sm mt-1 max-w-2xl leading-relaxed ${isNight ? 'text-slate-400' : 'text-slate-600'}`}>
            'Umar ibn al-Khattab (RA) said: "Hold yourselves to account before you are held to account, and weigh your deeds before they are weighed for you." Record your heart states, gratitude, and process snapshots with tenderness.
          </p>
        </div>

        <button
          onClick={() => setShowLogForm(true)}
          className="px-5 py-3 rounded-2xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs flex items-center gap-2 cursor-pointer self-start md:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Muhasabah Entry</span>
        </button>
      </div>

      {/* Filter by Heart State */}
      <div className={`rounded-2xl p-4 border shadow-2xs flex flex-wrap items-center gap-2 transition-colors ${
        isNight ? 'bg-[#1E293B] border-slate-700 text-slate-200' : 'bg-white border-[#FFE4ED] text-slate-700'
      }`}>
        <span className="text-xs font-bold text-slate-400 uppercase mr-1">Filter Heart State:</span>
        <button
          onClick={() => setFilterHeartState('All')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            filterHeartState === 'All'
              ? 'bg-[#FF85A2] text-white shadow-2xs'
              : isNight ? 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          All Reflections
        </button>
        {HEART_STATES.map(st => (
          <button
            key={st}
            onClick={() => setFilterHeartState(st)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              filterHeartState === st
                ? 'bg-[#FF85A2] text-white shadow-2xs'
                : isNight ? 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* New Muhasabah Form Modal */}
      <AnimatePresence>
        {showLogForm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full border border-[#FFE4ED] shadow-2xl my-8 space-y-5 max-h-[90vh] overflow-y-auto">
              
              <div className="flex items-center justify-between pb-3 border-b border-[#FFE4ED]">
                <div>
                  <h3 className="text-xl font-bold text-slate-800 font-display">Evening Muhasabah & Gratitude Log</h3>
                  <p className="text-xs text-slate-500">Take a deep breath and pause with Allah before entering sleep.</p>
                </div>
                <button
                  onClick={() => setShowLogForm(false)}
                  className="text-slate-400 hover:text-slate-600 text-lg"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                
                {/* 1. Spiritual Heart State Selector */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    How is your heart feeling tonight? (Select all that apply)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {HEART_STATES.map(st => {
                      const selected = selectedStates.includes(st);
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => toggleHeartState(st)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            selected
                              ? 'bg-[#FFF0F5] border-[#FF85A2] text-[#FF85A2] shadow-2xs'
                              : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Rating */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Spiritual Fulfillment Score (1 to 5 Sparkles)
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`text-2xl transition cursor-pointer ${
                          star <= rating ? 'text-[#FF85A2] scale-110' : 'text-slate-200'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                    <span className="text-xs text-slate-500 ml-2 font-medium">
                      {rating === 5 ? 'Profound Sakina & Khushu\'' : rating >= 3 ? 'Striving & Steady' : 'Seeking renewed Tawbah'}
                    </span>
                  </div>
                </div>

                {/* 3. 3 Gratitudes (Shukr) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Three Blessings You Thanked Allah For Today:
                  </label>
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={gratitude1}
                      onChange={(e) => setGratitude1(e.target.value)}
                      placeholder="1. e.g. Woke up in peace and prayed Fajr on time"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    />
                    <input
                      type="text"
                      value={gratitude2}
                      onChange={(e) => setGratitude2(e.target.value)}
                      placeholder="2. e.g. A wholesome conversation with family"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    />
                    <input
                      type="text"
                      value={gratitude3}
                      onChange={(e) => setGratitude3(e.target.value)}
                      placeholder="3. e.g. Safety, running clean water, and guidance"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                    />
                  </div>
                </div>

                {/* 4. Secret Good Deed */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Secret Good Deed / Hidden Sadaqah (Kept between you & Allah):
                  </label>
                  <input
                    type="text"
                    value={secretDeed}
                    onChange={(e) => setSecretDeed(e.target.value)}
                    placeholder="e.g. Made du'a in secret for an estranged sister, smiled at a stranger, discrete charity..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2]"
                  />
                </div>

                {/* 5. Reflection Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Personal Muhasabah Reflections & Lessons Learned:
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={reflectionNotes}
                    onChange={(e) => setReflectionNotes(e.target.value)}
                    placeholder="Reflect on your speech, deeds, where you can improve tomorrow, and quiet dua for forgiveness..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-700 outline-hidden focus:border-[#FF85A2] leading-relaxed"
                  />
                </div>

                {/* 6. Process Snapshot (Upload or choose aesthetic stickers) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Daily Process Snapshot (Photo of prayer space, Quran, or aesthetic sticker):
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                    {PREBUILT_SPIRITUAL_STICKERS.map(stk => (
                      <button
                        key={stk.id}
                        type="button"
                        onClick={() => {
                          setSelectedStickerId(stk.id);
                          setCustomPhotoUrl('');
                        }}
                        className={`p-2 rounded-xl border text-center transition cursor-pointer flex flex-col items-center ${
                          selectedStickerId === stk.id && !customPhotoUrl
                            ? 'bg-[#FFF0F5] border-[#FF85A2] ring-2 ring-[#FF85A2]/20'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <img 
                          src={stk.image} 
                          alt={stk.label} 
                          className="w-full h-16 object-cover rounded-lg mb-1" 
                        />
                        <span className="text-[10px] font-bold text-slate-700 truncate w-full">{stk.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Or upload custom photo */}
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Upload My Own Photo</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageUpload} 
                        className="hidden" 
                      />
                    </label>
                    {customPhotoUrl && (
                      <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                        <Check className="w-3 h-3" /> Photo Loaded
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-[#FFE4ED]">
                  <button
                    type="button"
                    onClick={() => setShowLogForm(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-500 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#FF85A2] hover:bg-[#ff7594] text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    Save Sacred Entry
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Entries Timeline List */}
      <div className="space-y-6">
        {filteredEntries.map((entry) => (
          <div
            key={entry.id}
            className="bg-white rounded-3xl p-6 md:p-8 border border-[#FFE4ED] shadow-xs flex flex-col md:flex-row gap-6 relative overflow-hidden"
          >
            {/* Left: Snapshot Photo */}
            {entry.photoUrl && (
              <div className="w-full md:w-56 shrink-0">
                <img
                  src={entry.photoUrl}
                  alt="Process snapshot"
                  className="w-full h-48 md:h-full object-cover rounded-2xl border border-[#FFE4ED]"
                />
              </div>
            )}

            {/* Right: Content details */}
            <div className="flex-1 flex flex-col justify-between">
              <div>
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700 bg-[#FFF0F5] px-3 py-1 rounded-xl border border-[#FFE4ED]">
                      {entry.date}
                    </span>
                    {entry.mercyModeActive && (
                      <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Mercy Mode
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-[#FF85A2]">
                    {Array.from({ length: entry.rating }).map((_, i) => (
                      <span key={i} className="text-sm">★</span>
                    ))}
                  </div>
                </div>

                {/* Heart states tags */}
                <div className="flex flex-wrap gap-1.5 my-2">
                  {entry.heartState.map(st => (
                    <span
                      key={st}
                      className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-[#F5F3FF] text-[#7C6ACF] border border-[#E9E1FF]"
                    >
                      {st}
                    </span>
                  ))}
                </div>

                {/* Reflection Notes */}
                <p className="text-xs md:text-sm text-slate-700 leading-relaxed mt-3 whitespace-pre-line">
                  {entry.reflectionNotes}
                </p>

                {/* Gratitude List */}
                {entry.gratitudeList && entry.gratitudeList.length > 0 && (
                  <div className="mt-4 bg-[#FFF9FB] p-3.5 rounded-2xl border border-[#FFE4ED]">
                    <span className="text-[10px] font-bold text-[#FF85A2] uppercase tracking-wider block mb-1">
                      🌸 3 Sacred Blessings Noted:
                    </span>
                    <ul className="text-xs text-slate-600 space-y-1">
                      {entry.gratitudeList.map((g, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-[#FF85A2] font-bold">•</span>
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Bottom footer */}
              <div className="mt-4 pt-3 border-t border-[#FFE4ED] flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-sky-400" />
                  <span>{entry.waterCups} glasses logged</span>
                </span>

                <button
                  onClick={() => onRemoveEntry(entry.id)}
                  className="text-slate-300 hover:text-rose-500 transition cursor-pointer"
                  title="Delete entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
