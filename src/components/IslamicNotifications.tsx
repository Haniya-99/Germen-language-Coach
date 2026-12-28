import React from 'react';
import { motion } from 'motion/react';
import { 
  Bell, Check, Trash2, Sparkles, Sun, 
  Moon, Calendar, Clock, AlertTriangle, ShieldCheck, Heart, Volume2
} from 'lucide-react';

import { IslamicNotification, ThemeMode } from '../types';

interface IslamicNotificationsProps {
  notifications: IslamicNotification[];
  onMarkRead: (id: string) => void;
  onClearAll: () => void;
  mercyModeActive: boolean;
  onToggleMercyMode: () => void;
  onTriggerAlert: (category: 'fasting' | 'timeblock' | 'sunset' | 'jummuah' | 'quran_expiry' | 'mercy_mode' | 'affirmation') => void;
  theme?: ThemeMode;
}

export default function IslamicNotifications({
  notifications,
  onMarkRead,
  onClearAll,
  mercyModeActive,
  onToggleMercyMode,
  onTriggerAlert,
  theme = 'day'
}: IslamicNotificationsProps) {
  const isNight = theme === 'night';
  const unreadCount = notifications.filter(n => !n.read).length;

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
            <Bell className="w-3.5 h-3.5" />
            <span>Spiritual Push & Notification Engine</span>
          </div>

          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight font-display">
            Sacred Alerts & Women's Spiritual Support
          </h2>
          <p className={`text-xs md:text-sm mt-1 max-w-2xl leading-relaxed ${isNight ? 'text-slate-400' : 'text-slate-600'}`}>
            Timely prompts designed to protect your attention: time-block session transitions, voluntary fasting reminders, sunset accountability checks, and gentle cycle mercy guidance.
          </p>
        </div>

        {notifications.length > 0 && (
          <button
            onClick={onClearAll}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer self-start md:self-auto ${
              isNight ? 'text-slate-400 hover:text-rose-400 hover:bg-slate-800' : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50'
            }`}
          >
            Clear All Alerts
          </button>
        )}
      </div>

      {/* ============================================================== */}
      {/* RUKHSAH / MERCY MODE SPECIALIZED PANEL                         */}
      {/* ============================================================== */}
      <div className={`rounded-3xl p-6 md:p-8 border shadow-xs relative overflow-hidden transition-colors ${
        isNight ? 'bg-[#1E293B] border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
              mercyModeActive ? 'bg-rose-100 text-rose-600' : 'bg-[#FFF0F5] text-[#FF85A2]'
            }`}>
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF0F5] text-[#FF85A2]">
                  Women's Specialized Worship Hub
                </span>
                <span className="text-xs font-bold text-slate-400">Rukhsah Mode</span>
              </div>

              <h3 className="text-lg font-bold text-slate-800 mt-1">
                Menstrual Cycle Spiritual Exemption & Alternative Worship
              </h3>
              <p className="text-xs md:text-sm text-slate-600 mt-1 leading-relaxed max-w-2xl">
                In Islam, resting from prayer and fasting during your cycle is an act of submission to Allah’s divine law—which earns abundant reward! Your worship continues through Dhikr, Du'a, listening to Quran, and seeking knowledge.
              </p>
            </div>
          </div>

          <button
            onClick={onToggleMercyMode}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer shrink-0 ${
              mercyModeActive
                ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                : 'bg-white border-[#FFE4ED] text-[#FF85A2] hover:bg-[#FFF0F5]'
            }`}
          >
            {mercyModeActive ? 'Mercy Mode Active (Resting)' : 'Activate Mercy Mode'}
          </button>
        </div>

        {/* Alternative worship guide when active */}
        {mercyModeActive && (
          <div className="mt-6 pt-5 border-t border-rose-100 bg-rose-50/40 -mx-6 -mb-6 md:-mx-8 md:-mb-8 p-6 md:p-8 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700">
              🌸 Curated Alternative Deeds for Today:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-white rounded-xl border border-rose-200">
                <span className="font-bold text-xs text-rose-800 block">Morning & Evening Adhkar</span>
                <span className="text-[11px] text-slate-600">Ayat al-Kursi, 3 Quls & Sayyid al-Istighfar provide complete protection.</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-rose-200">
                <span className="font-bold text-xs text-rose-800 block">Quran Listening with Tadabbur</span>
                <span className="text-[11px] text-slate-600">Listen to recitations and contemplate the English meaning and Tafsir.</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-rose-200">
                <span className="font-bold text-xs text-rose-800 block">Heartfelt Personal Du'a</span>
                <span className="text-[11px] text-slate-600">Pour out your needs and desires to Al-Mujeeb in the blessed last third of the night.</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Push Simulation Trigger Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#FFE4ED] shadow-2xs">
        <span className="text-[11px] font-bold text-slate-400 uppercase block mb-2">
          Test Push Notification Engine:
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onTriggerAlert('sunset')}
            className="px-3 py-1.5 rounded-xl bg-[#FFF0F5] hover:bg-[#FFE4ED] text-[#FF85A2] text-xs font-bold transition cursor-pointer"
          >
            🌅 Test Sunset Alert
          </button>
          <button
            onClick={() => onTriggerAlert('fasting')}
            className="px-3 py-1.5 rounded-xl bg-[#FFF0F5] hover:bg-[#FFE4ED] text-[#FF85A2] text-xs font-bold transition cursor-pointer"
          >
            🌙 Test Sunnah Fast Alert
          </button>
          <button
            onClick={() => onTriggerAlert('jummuah')}
            className="px-3 py-1.5 rounded-xl bg-[#F5F3FF] hover:bg-[#E9E1FF] text-[#7C6ACF] text-xs font-bold transition cursor-pointer"
          >
            🌿 Test Jummu'ah & Kahf
          </button>
          <button
            onClick={() => onTriggerAlert('quran_expiry')}
            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition cursor-pointer"
          >
            ⚠️ Test Quran Shelf-Life Alert
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
              notif.read 
                ? 'bg-white/80 border-slate-200 opacity-75' 
                : 'bg-white border-[#FF85A2] shadow-2xs ring-1 ring-[#FF85A2]/20'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                notif.category === 'sunset' ? 'bg-amber-100 text-amber-700' :
                notif.category === 'fasting' ? 'bg-emerald-100 text-emerald-700' :
                notif.category === 'jummuah' ? 'bg-[#F5F3FF] text-[#7C6ACF]' :
                notif.category === 'quran_expiry' ? 'bg-rose-100 text-rose-700' :
                'bg-[#FFF0F5] text-[#FF85A2]'
              }`}>
                {notif.category === 'sunset' && <Sun className="w-5 h-5" />}
                {notif.category === 'fasting' && <Moon className="w-5 h-5" />}
                {notif.category === 'jummuah' && <Sparkles className="w-5 h-5" />}
                {notif.category === 'quran_expiry' && <AlertTriangle className="w-5 h-5" />}
                {notif.category !== 'sunset' && notif.category !== 'fasting' && notif.category !== 'jummuah' && notif.category !== 'quran_expiry' && <Bell className="w-5 h-5" />}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-slate-800">{notif.title}</h4>
                  <span className="text-[10px] text-slate-400 font-medium">{notif.timestamp}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {notif.message}
                </p>
              </div>
            </div>

            {!notif.read && (
              <button
                onClick={() => onMarkRead(notif.id)}
                className="px-3 py-1 rounded-xl bg-[#FFF0F5] hover:bg-[#FFE4ED] text-[#FF85A2] text-xs font-bold transition cursor-pointer shrink-0"
              >
                Mark Read
              </button>
            )}
          </div>
        ))}
      </div>

    </div>
  );
}
