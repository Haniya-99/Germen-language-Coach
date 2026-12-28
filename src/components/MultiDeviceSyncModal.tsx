import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RefreshCw, Smartphone, Laptop, Check, Copy, 
  Download, Upload, ShieldCheck, Sparkles, AlertCircle, Link
} from 'lucide-react';

import { ThemeMode } from '../types';

interface MultiDeviceSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  syncKey: string;
  onUpdateSyncKey: (newKey: string) => void;
  onTriggerSync: () => Promise<boolean>;
  isSyncing: boolean;
  lastSyncedTimestamp: number | null;
  onExportBackup: () => void;
  onImportBackup: (jsonString: string) => boolean;
  theme?: ThemeMode;
}

export default function MultiDeviceSyncModal({
  isOpen,
  onClose,
  syncKey,
  onUpdateSyncKey,
  onTriggerSync,
  isSyncing,
  lastSyncedTimestamp,
  onExportBackup,
  onImportBackup,
  theme = 'day'
}: MultiDeviceSyncModalProps) {
  const isNight = theme === 'night';
  const [keyInput, setKeyInput] = useState(syncKey);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);
  const [importText, setImportText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const shareableSyncUrl = `${currentUrl}?syncKey=${encodeURIComponent(syncKey)}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareableSyncUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(syncKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 3000);
  };

  const handleManualSync = async () => {
    const ok = await onTriggerSync();
    if (ok) {
      setSyncSuccessMsg('Synchronized across all devices successfully! 🌸');
      setTimeout(() => setSyncSuccessMsg(null), 4000);
    }
  };

  const handleSaveKey = () => {
    if (keyInput.trim()) {
      onUpdateSyncKey(keyInput.trim().toUpperCase());
      setSyncSuccessMsg('Sync Key updated! Connecting to cloud store...');
      setTimeout(() => setSyncSuccessMsg(null), 3000);
    }
  };

  const handleDoImport = () => {
    if (!importText.trim()) return;
    const ok = onImportBackup(importText.trim());
    if (ok) {
      setSyncSuccessMsg('Data restored and synced from backup! ✨');
      setShowImportBox(false);
      setImportText('');
      setTimeout(() => setSyncSuccessMsg(null), 4000);
    } else {
      alert('Invalid backup JSON format. Please verify your backup file.');
    }
  };

  const formatLastSync = (ts: number | null) => {
    if (!ts) return 'Not yet synced';
    const diffSecs = Math.floor((Date.now() - ts) / 1000);
    if (diffSecs < 10) return 'Just now';
    if (diffSecs < 60) return `${diffSecs} seconds ago`;
    const diffMins = Math.floor(diffSecs / 60);
    return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className={`rounded-3xl p-6 md:p-8 max-w-lg w-full border shadow-2xl space-y-6 my-8 ${
          isNight ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-[#FFE4ED] text-slate-800'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FFD1DC] to-[#FF85A2] flex items-center justify-center text-white shadow-xs">
              <RefreshCw className={`w-5 h-5 ${isSyncing ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <h3 className="font-extrabold text-lg font-display">Multi-Device Synchronization 🔄</h3>
              <p className="text-xs text-slate-400">Keep phone, laptop, and tablet perfectly in sync.</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Sync Status Alert */}
        <div className={`p-4 rounded-2xl border flex items-center justify-between ${
          isNight ? 'bg-slate-800/80 border-slate-700' : 'bg-[#FFF0F5] border-[#FFD1DC]'
        }`}>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                Cloud Synchronizer Active
              </span>
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block">
              Last synced: {formatLastSync(lastSyncedTimestamp)}
            </span>
          </div>

          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="px-4 py-2 rounded-xl bg-[#FF85A2] hover:bg-[#ff7594] disabled:opacity-50 text-white font-bold text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>

        {syncSuccessMsg && (
          <div className="p-3 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{syncSuccessMsg}</span>
          </div>
        )}

        {/* Device Link / QR Section */}
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-500 uppercase">
            1. Open On Your Phone or Tablet
          </label>
          <p className="text-xs text-slate-500 leading-relaxed">
            Copy this unique sync link and open it in Safari, Chrome, or your phone's browser to instantly connect this account:
          </p>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={shareableSyncUrl}
              className={`flex-1 px-3 py-2 rounded-xl border text-xs font-mono truncate select-all ${
                isNight ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            />
            <button
              onClick={handleCopyLink}
              className="px-3.5 py-2 rounded-xl bg-[#FFF0F5] dark:bg-slate-800 border border-[#FFD1DC] dark:border-slate-700 text-[#FF85A2] text-xs font-bold hover:bg-[#FFD1DC] transition cursor-pointer flex items-center gap-1.5 shrink-0"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>
        </div>

        {/* Sync Key Configuration */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-500 uppercase">
            2. Shared Sync Key
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={keyInput}
              onChange={e => setKeyInput(e.target.value)}
              placeholder="e.g. HANIYA-NOOR-2026"
              className={`flex-1 px-3 py-2 rounded-xl border text-xs font-mono font-bold uppercase ${
                isNight ? 'bg-slate-800 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
              }`}
            />
            <button
              onClick={handleSaveKey}
              className="px-4 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-700 text-white text-xs font-bold transition cursor-pointer"
            >
              Apply Key
            </button>
          </div>
          <span className="text-[10px] text-slate-400 block">
            Any device with this exact Sync Key will share your 4 time blocks, 1-page memorisation progress, study schedule, and habit streaks!
          </span>
        </div>

        {/* Offline Backup & Restore */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase block">
            3. Offline Backup & Export
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onExportBackup}
              className="flex-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download JSON Backup</span>
            </button>
            <button
              onClick={() => setShowImportBox(!showImportBox)}
              className="flex-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Restore from Backup</span>
            </button>
          </div>

          {showImportBox && (
            <div className="pt-2 space-y-2">
              <textarea
                rows={3}
                placeholder="Paste backup JSON here..."
                value={importText}
                onChange={e => setImportText(e.target.value)}
                className={`w-full p-2.5 rounded-xl border text-xs font-mono ${
                  isNight ? 'bg-slate-800 border-slate-700 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
              <button
                onClick={handleDoImport}
                className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Restore Data Now
              </button>
            </div>
          )}
        </div>

      </motion.div>
    </div>
  );
}
