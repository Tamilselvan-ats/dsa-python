import React, { useEffect, useState } from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Trash2,
  Square,
  Terminal,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { PythonCodeEditor } from './PythonCodeEditor';
import {
  pythonRunner,
  type PythonExecutionResult,
  type RuntimeStatus,
} from '../../features/execution/pythonRunner';

interface PythonRunnerPanelProps {
  initialCode: string;
  starterCode?: string;
  onCodeChange?: (code: string) => void;
  tests?: { id: string; description: string; assertionCode: string }[];
  onResult?: (result: PythonExecutionResult) => void;
  minHeight?: string;
  showStdinByDefault?: boolean;
  title?: string;
}

export const PythonRunnerPanel: React.FC<PythonRunnerPanelProps> = ({
  initialCode,
  starterCode,
  onCodeChange,
  tests,
  onResult,
  minHeight = '210px',
  showStdinByDefault = false,
  title = 'Python Execution Environment (Pyodide Web Worker)',
}) => {
  const [code, setCode] = useState(initialCode);
  const [stdinText, setStdinText] = useState('');
  const [showStdin, setShowStdin] = useState(showStdinByDefault);
  const [timeoutMs, setTimeoutMs] = useState(4000);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<RuntimeStatus>(pythonRunner.getStatus());
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PythonExecutionResult | null>(null);

  useEffect(() => {
    setCode(initialCode);
    setResult(null);
  }, [initialCode]);

  useEffect(() => {
    return pythonRunner.subscribeStatus(setStatus);
  }, []);

  const handleCodeUpdate = (next: string) => {
    setCode(next);
    onCodeChange?.(next);
  };

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    const res = await pythonRunner.runPython({
      code,
      stdin: stdinText,
      timeoutMs,
      tests,
    });
    setResult(res);
    setRunning(false);
    onResult?.(res);
  };

  const handleStop = () => {
    pythonRunner.terminateWorker();
    setRunning(false);
    setResult({
      stdout: '',
      stderr: '',
      timedOut: true,
      error: 'Execution stopped by user. Web Worker terminated cleanly.',
      durationMs: 0,
      testResults: [],
    });
  };

  const handleReset = () => {
    const target = starterCode ?? initialCode;
    handleCodeUpdate(target);
    setResult(null);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const statusBadge = () => {
    if (status === 'loading') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded bg-amberlab-400/15 px-2 py-0.5 text-[11px] font-medium text-amberlab-400">
          <Loader2 className="h-3 w-3 animate-spin" /> Loading Pyodide WASM...
        </span>
      );
    }
    if (running || status === 'running') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded bg-sky-500/15 px-2 py-0.5 text-[11px] font-medium text-sky-300">
          <Loader2 className="h-3 w-3 animate-spin" /> Running...
        </span>
      );
    }
    if (status === 'ready') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
          Worker Ready
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded bg-charcoal-800 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
        Lazy Runtime (Idle)
      </span>
    );
  };

  return (
    <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal-700 bg-charcoal-850 px-3 py-2.5">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-amberlab-400" />
          <span className="text-xs font-semibold text-zinc-200">{title}</span>
          {statusBadge()}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            Timeout:
            <select
              aria-label="Execution timeout"
              value={timeoutMs}
              onChange={(e) => setTimeoutMs(Number(e.target.value))}
              className="rounded border border-charcoal-600 bg-charcoal-900 px-1.5 py-0.5 text-xs text-zinc-200"
            >
              <option value={2000}>2s</option>
              <option value={4000}>4s</option>
              <option value={8000}>8s</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => setShowStdin((s) => !s)}
            className="rounded border border-charcoal-600 bg-charcoal-800 px-2 py-1 text-xs text-zinc-300 hover:bg-charcoal-700"
          >
            {showStdin ? 'Hide stdin' : 'stdin'}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="inline-flex items-center gap-1 rounded border border-charcoal-600 bg-charcoal-800 px-2 py-1 text-xs text-zinc-300 hover:bg-charcoal-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded border border-charcoal-600 bg-charcoal-800 px-2 py-1 text-xs text-zinc-300 hover:bg-charcoal-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>

          {running ? (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-600"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRun}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amberlab-400 px-3 py-1 text-xs font-bold text-charcoal-950 hover:bg-amberlab-300"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Run Python</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="p-3">
        <PythonCodeEditor
          value={code}
          onChange={handleCodeUpdate}
          onRun={handleRun}
          minHeight={minHeight}
        />
      </div>

      {/* Optional stdin */}
      {showStdin && (
        <div className="border-t border-charcoal-700 bg-charcoal-850 px-3 py-2.5">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
            Standard Input (sys.stdin)
          </label>
          <textarea
            rows={3}
            value={stdinText}
            onChange={(e) => setStdinText(e.target.value)}
            placeholder="Optional input lines for input() or sys.stdin.read()..."
            className="w-full rounded-lg border border-charcoal-600 bg-charcoal-950 p-2 font-mono text-xs text-zinc-100 focus:border-amberlab-400 focus:outline-none"
          />
        </div>
      )}

      {/* Output & Error Consoles */}
      {result && (
        <div className="border-t border-charcoal-700 bg-charcoal-950 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-semibold text-zinc-300">Console Output</span>
              <span className="font-mono text-[11px] text-zinc-500">
                {result.durationMs}ms
              </span>
              {result.truncated && (
                <span className="rounded bg-amberlab-400/15 px-1.5 py-0.5 text-[10px] text-amberlab-400">
                  Output truncated
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200"
            >
              <Trash2 className="h-3 w-3" /> Clear output
            </button>
          </div>

          {result.stdout && (
            <pre
              data-testid="python-stdout"
              className="max-h-60 overflow-auto rounded-lg border border-charcoal-700 bg-charcoal-900 p-3 font-mono text-xs text-emerald-300 whitespace-pre-wrap"
            >
              {result.stdout}
            </pre>
          )}

          {!result.stdout && !result.error && !result.stderr && (
            <div className="rounded-lg border border-charcoal-800 bg-charcoal-900/60 p-2.5 font-mono text-xs text-zinc-500">
              (Program finished with no stdout output)
            </div>
          )}

          {(result.error || result.stderr) && (
            <div
              data-testid="python-error"
              className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 font-mono text-xs text-rose-300 whitespace-pre-wrap"
            >
              <div className="mb-1 flex items-center gap-1.5 font-sans font-semibold text-rose-400">
                <AlertCircle className="h-4 w-4" />
                <span>{result.timedOut ? 'Execution Timeout' : 'Python Error'}</span>
              </div>
              {result.stderr}
              {result.error}
            </div>
          )}

          {result.testResults.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="text-xs font-semibold text-zinc-300">
                Test Results ({result.testResults.filter((t) => t.passed).length}/
                {result.testResults.length} passed)
              </div>
              {result.testResults.map((t) => (
                <div
                  key={t.id}
                  className={`flex items-start justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                    t.passed
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                  }`}
                >
                  <div>
                    <span className="font-semibold">{t.passed ? 'PASS' : 'FAIL'}</span>:{' '}
                    {t.description}
                    {t.error && <div className="mt-1 font-mono text-[11px]">{t.error}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Honest execution footer */}
      <div className="flex items-center gap-2 border-t border-charcoal-800 bg-charcoal-900 px-3 py-1.5 text-[11px] text-zinc-500">
        <ShieldCheck className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
        <span>
          Runs locally in an isolated Pyodide Web Worker (Python 3.12 stdlib). No server execution, no access to app storage; output capped at 40k chars.
        </span>
      </div>
    </div>
  );
};
