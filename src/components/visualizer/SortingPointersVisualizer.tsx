import React, { useState } from 'react';
import { SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import type { VisualizerKind } from '../../types/curriculum';

export const SortingPointersVisualizer: React.FC<{ kind: VisualizerKind }> = ({ kind }) => {
  const [step, setStep] = useState(0);

  if (kind === 'number-bits') {
    return <BitVisualizer />;
  }

  if (kind === 'string-builder') {
    const words = ['dsa', 'in', 'python'];
    return (
      <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3">
        <h4 className="text-sm font-semibold text-zinc-100">
          String Concatenation (+=) vs List + join()
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3 space-y-1.5">
            <div className="font-sans font-semibold text-rose-300">s += w (Copies repeatedly: O(n²))</div>
            <div>Step 1: alloc "dsa" (3 chars)</div>
            <div>Step 2: alloc "dsa in" (6 chars copied)</div>
            <div>Step 3: alloc "dsa in python" (13 chars copied)</div>
          </div>
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1.5">
            <div className="font-sans font-semibold text-emerald-300">parts.append(w) + join (Single pass: O(n))</div>
            <div>parts = {JSON.stringify(words)}</div>
            <div>&quot; &quot;.join(parts) measures total=13 once, allocates 1 string!</div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'sorting-keys') {
    const words = ['pear', 'fig', 'apple', 'kiwi', 'date'];
    const modes = [
      { label: 'Alphabetical', fn: (a: string, b: string) => a.localeCompare(b), keyDesc: 'w' },
      { label: 'key=len (stable)', fn: (a: string, b: string) => a.length - b.length, keyDesc: 'len(w)' },
      {
        label: 'key=lambda w: (-len(w), w)',
        fn: (a: string, b: string) => b.length - a.length || a.localeCompare(b),
        keyDesc: '(-len(w), w)',
      },
    ];
    const active = modes[step % modes.length];
    const sorted = [...words].sort(active.fn);

    return (
      <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-zinc-100">
            Timsort Key Transform: <code className="text-amberlab-400">{active.keyDesc}</code>
          </h4>
          <div className="flex gap-1.5">
            {modes.map((m, idx) => (
              <button
                key={m.label}
                type="button"
                onClick={() => setStep(idx)}
                className={`rounded px-2.5 py-1 text-xs font-medium ${
                  step % modes.length === idx
                    ? 'bg-amberlab-400 text-charcoal-950 font-bold'
                    : 'bg-charcoal-800 text-zinc-300 hover:bg-charcoal-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {sorted.map((w, i) => (
            <div
              key={w}
              className="rounded-lg border border-charcoal-600 bg-charcoal-850 px-3 py-2 text-xs font-mono"
            >
              <div className="text-[10px] text-zinc-500">idx {i}</div>
              <div className="font-bold text-zinc-100">&quot;{w}&quot;</div>
              <div className="text-[11px] text-amberlab-400">
                key: {active.keyDesc === 'w' ? `'${w}'` : active.keyDesc === 'len(w)' ? w.length : `(${-w.length}, '${w}')`}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Default: Two-pointer palindrome visualizer
  const text = 'A man, a plan, a canal: Panama';
  const ptrSteps = [
    { l: 0, r: text.length - 1, note: "Compare 'A'.lower() == 'a'.lower() -> match!" },
    { l: 1, r: text.length - 2, note: "text[1] is ' ' (not isalnum) -> skip left forward." },
    { l: 2, r: text.length - 2, note: "Compare 'm' == 'm' -> match!" },
    { l: 3, r: text.length - 3, note: "Compare 'a' == 'a' -> match!" },
    { l: 4, r: text.length - 4, note: "Compare 'n' == 'n' -> match! Continues until l >= r -> True (O(1) space)." },
  ];
  const cur = ptrSteps[step % ptrSteps.length];

  return (
    <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-zinc-100">Two-Pointer Palindrome Trace</h4>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStep(0)}
            className="rounded border border-charcoal-600 bg-charcoal-800 p-1 text-zinc-300"
            aria-label="Reset pointer trace"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="rounded border border-charcoal-600 bg-charcoal-800 p-1 text-zinc-300"
            aria-label="Previous pointer step"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(ptrSteps.length - 1, s + 1))}
            className="rounded border border-charcoal-600 bg-charcoal-800 p-1 text-zinc-300"
            aria-label="Next pointer step"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 font-mono text-xs">
        {text.split('').map((ch, idx) => {
          const isL = idx === cur.l;
          const isR = idx === cur.r;
          return (
            <div
              key={idx}
              className={`flex flex-col items-center rounded border px-1.5 py-1 ${
                isL
                  ? 'border-amberlab-400 bg-amberlab-400/20 text-amberlab-300'
                  : isR
                    ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                    : 'border-charcoal-700 bg-charcoal-950 text-zinc-400'
              }`}
            >
              <span>{ch === ' ' ? '␣' : ch}</span>
              <span className="text-[9px] font-bold">
                {isL ? 'L' : isR ? 'R' : idx}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-zinc-300">{cur.note}</p>
    </div>
  );
};

const BitVisualizer: React.FC = () => {
  const [val, setVal] = useState(45); // 0b101101
  const bin8 = (n: number) => (n >>> 0).toString(2).padStart(8, '0').slice(-8);
  const clearLowest = val & (val - 1);
  const isolateLowest = val & -val;

  return (
    <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-zinc-100">Interactive Bit Manipulation Lab</h4>
        <label className="flex items-center gap-2 text-xs text-zinc-300">
          x =
          <input
            type="number"
            min={0}
            max={255}
            value={val}
            onChange={(e) => setVal(Math.max(0, Math.min(255, Number(e.target.value) || 0)))}
            className="w-20 rounded border border-charcoal-600 bg-charcoal-950 px-2 py-1 font-mono text-xs text-amberlab-400"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
        <div className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
          <div className="text-zinc-400 mb-1">x ({val})</div>
          <div className="text-base font-bold text-amberlab-400">0b{bin8(val)}</div>
          <div className="text-[11px] text-zinc-500 mt-1">
            bit_count: {bin8(val).split('1').length - 1} | power of 2: {val > 0 && clearLowest === 0 ? 'True' : 'False'}
          </div>
        </div>
        <div className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
          <div className="text-zinc-400 mb-1">x &amp; (x - 1) (clear lowest 1)</div>
          <div className="text-base font-bold text-emerald-400">
            0b{bin8(clearLowest)} ({clearLowest})
          </div>
        </div>
        <div className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
          <div className="text-zinc-400 mb-1">x &amp; -x (isolate lowest 1)</div>
          <div className="text-base font-bold text-sky-400">
            0b{bin8(isolateLowest)} ({isolateLowest})
          </div>
        </div>
      </div>
    </div>
  );
};
