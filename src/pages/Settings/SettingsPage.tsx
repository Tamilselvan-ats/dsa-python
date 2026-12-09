import React, { useState } from 'react';
import { Download, Upload, Trash2, Sun, Moon, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../../app/providers/AppProvider';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, exportData, importData, resetData } = useApp();
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleDownloadExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `python-foundations-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ kind: 'ok', text: 'Exported your learning progress and notes as JSON.' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importData(String(reader.result ?? ''));
        setStatusMsg({ kind: 'ok', text: 'Successfully imported backup and restored progress.' });
      } catch (err) {
        setStatusMsg({
          kind: 'err',
          text: `Invalid backup JSON: ${err instanceof Error ? err.message : 'parse error'}`,
        });
      }
    };
    reader.readAsText(file);
  };

  const handleImportPaste = () => {
    try {
      importData(importText);
      setImportText('');
      setStatusMsg({ kind: 'ok', text: 'Progress restored cleanly from JSON.' });
    } catch (err) {
      setStatusMsg({
        kind: 'err',
        text: `Invalid JSON: ${err instanceof Error ? err.message : 'validation failed'}`,
      });
    }
  };

  const handleConfirmReset = async () => {
    await resetData();
    setConfirmResetOpen(false);
    setStatusMsg({ kind: 'ok', text: 'All local progress, notes, and bookmarks have been cleared.' });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Settings &amp; Data Management</h1>
        <p className="text-sm text-zinc-400">
          Customize editor preferences, spaced-repetition intervals, and backup/restore your local-first data
        </p>
      </div>

      {statusMsg && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-xs ${
            statusMsg.kind === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
          }`}
        >
          {statusMsg.kind === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Appearance & Accessibility */}
      <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-amberlab-400">
          Appearance &amp; Editor Preferences
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
            <span className="font-medium text-zinc-200">Theme</span>
            <button
              type="button"
              onClick={() =>
                updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal-600 bg-charcoal-850 px-3 py-1.5 font-semibold text-zinc-200"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-amberlab-400" /> Dark Mode
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amberlab-400" /> Light Mode
                </>
              )}
            </button>
          </div>

          <label className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
            <span className="font-medium text-zinc-200">UI Font Size</span>
            <select
              value={settings.fontSize}
              onChange={(e) =>
                updateSettings({ fontSize: e.target.value as 'sm' | 'base' | 'lg' })
              }
              className="rounded border border-charcoal-600 bg-charcoal-900 px-2.5 py-1 text-zinc-100"
            >
              <option value="sm">Small</option>
              <option value="base">Default</option>
              <option value="lg">Large</option>
            </select>
          </label>

          <label className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
            <span className="font-medium text-zinc-200">Editor Font Size (px)</span>
            <input
              type="number"
              min={11}
              max={24}
              value={settings.editorFontSize}
              onChange={(e) =>
                updateSettings({ editorFontSize: Math.max(11, Math.min(24, Number(e.target.value) || 14)) })
              }
              className="w-20 rounded border border-charcoal-600 bg-charcoal-900 px-2.5 py-1 font-mono text-zinc-100"
            />
          </label>

          <label className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
            <span className="font-medium text-zinc-200">Editor Tab Size</span>
            <select
              value={settings.tabSize}
              onChange={(e) => updateSettings({ tabSize: Number(e.target.value) as 2 | 4 })}
              className="rounded border border-charcoal-600 bg-charcoal-900 px-2.5 py-1 text-zinc-100"
            >
              <option value={4}>4 spaces (PEP 8)</option>
              <option value={2}>2 spaces</option>
            </select>
          </label>

          <label className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
            <span className="font-medium text-zinc-200">Reduced Motion</span>
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
              className="accent-amberlab-400 h-4 w-4"
            />
          </label>

          <label className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
            <span className="font-medium text-zinc-200">Feedback Sounds</span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
              className="accent-amberlab-400 h-4 w-4"
            />
          </label>

          <label className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
            <span className="font-medium text-zinc-200">Daily Target (minutes)</span>
            <input
              type="number"
              min={5}
              max={240}
              value={settings.dailyTargetMinutes}
              onChange={(e) =>
                updateSettings({ dailyTargetMinutes: Math.max(5, Number(e.target.value) || 30) })
              }
              className="w-20 rounded border border-charcoal-600 bg-charcoal-900 px-2.5 py-1 font-mono text-zinc-100"
            />
          </label>

          <div className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
            <span className="font-medium text-zinc-200">Spaced Revision (days)</span>
            <span className="font-mono text-amberlab-400">
              {settings.revisionIntervals.join(' → ')}
            </span>
          </div>
        </div>
      </section>

      {/* Export / Import / Clear Data */}
      <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-amberlab-400">
          Backup, Restore &amp; Reset Progress
        </h2>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownloadExport}
            className="inline-flex items-center gap-2 rounded-lg bg-amberlab-400 px-4 py-2 text-xs font-bold text-charcoal-950 hover:bg-amberlab-300"
          >
            <Download className="h-4 w-4" /> EXPORT MY DATA
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-charcoal-600 bg-charcoal-850 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-charcoal-800">
            <Upload className="h-4 w-4 text-amberlab-400" />
            <span>IMPORT MY DATA (JSON File)</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <Trash2 className="h-4 w-4" /> CLEAR MY DATA
          </button>
        </div>

        <div className="space-y-2 pt-2">
          <label className="block text-xs font-medium text-zinc-400">
            Or paste exported JSON directly:
          </label>
          <textarea
            rows={3}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder='{"schemaVersion": 1, ...}'
            className="w-full rounded-lg border border-charcoal-600 bg-charcoal-950 p-2.5 font-mono text-xs text-zinc-100"
          />
          <button
            type="button"
            disabled={!importText.trim()}
            onClick={handleImportPaste}
            className="rounded-lg border border-charcoal-600 bg-charcoal-850 px-3 py-1.5 text-xs font-medium text-zinc-200 disabled:opacity-40 hover:bg-charcoal-800"
          >
            Restore Pasted JSON
          </button>
        </div>

        {confirmResetOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm clear progress"
            className="rounded-lg border border-rose-500/60 bg-rose-950/30 p-4 space-y-3 text-xs"
          >
            <div className="font-bold text-rose-300">
              Confirm: Reset all local progress, notes, bookmarks, and revision schedules?
            </div>
            <p className="text-zinc-300">
              This action cannot be undone unless you exported a JSON backup first.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleConfirmReset()}
                className="rounded-lg bg-rose-500 px-3 py-1.5 font-bold text-white hover:bg-rose-600"
              >
                Yes, Clear All My Data
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-charcoal-600 bg-charcoal-800 px-3 py-1.5 text-zinc-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Source Attribution */}
      <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-2 text-xs">
        <div className="flex items-center gap-2 font-bold text-zinc-100">
          <Info className="h-4 w-4 text-amberlab-400" />
          <span>About the Curriculum &amp; Source Attribution</span>
        </div>
        <p className="leading-relaxed text-zinc-300">
          Authoritative syllabus extracted from{' '}
          <code className="text-amberlab-400">Python_Foundations_for_DSA.docx</code> (Complete Study Guide: Python Foundations for DSA and Google-Style Interviews, 11 chapters, 71 subsections, 26 pitfalls, Chapter 9 complexity tables, and Chapter 11 checklist &amp; quiz).
        </p>
        <p className="text-zinc-400">
          Original source code examples, real outputs, tables, and callout boxes (KEY IDEA, INTERVIEW ANGLE, WATCH OUT, TIP, PRACTICE) are preserved and clearly distinguished from supplementary exercises. Printed page numbers were unavailable in the plain-text source extract and are transparently noted as such rather than fabricated.
        </p>
      </section>
    </div>
  );
};
