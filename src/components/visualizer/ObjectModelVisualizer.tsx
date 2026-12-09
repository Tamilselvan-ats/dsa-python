import React, { useEffect, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import type { VisualizerKind } from '../../types/curriculum';

interface RefStep {
  line: string;
  explanation: string;
  names: { label: string; targetId: string }[];
  objects: { id: string; type: string; value: string; highlight?: boolean }[];
}

const SCENARIOS: Record<string, { title: string; steps: RefStep[] }> = {
  'object-references': {
    title: 'Names Point at Objects (Aliasing vs Slice Copy)',
    steps: [
      {
        line: 'a = [1, 2, 3]',
        explanation: 'Creates a list object (0x101) in memory and binds label `a` to it.',
        names: [{ label: 'a', targetId: '0x101' }],
        objects: [{ id: '0x101', type: 'list', value: '[1, 2, 3]', highlight: true }],
      },
      {
        line: 'b = a',
        explanation: '`b = a` copies NO data—it attaches a second label `b` to the SAME object 0x101.',
        names: [
          { label: 'a', targetId: '0x101' },
          { label: 'b', targetId: '0x101' },
        ],
        objects: [{ id: '0x101', type: 'list', value: '[1, 2, 3]', highlight: true }],
      },
      {
        line: 'b.append(4)',
        explanation: 'Mutating 0x101 via `b` changes what BOTH `a` and `b` see (`a is b` is True).',
        names: [
          { label: 'a', targetId: '0x101' },
          { label: 'b', targetId: '0x101' },
        ],
        objects: [{ id: '0x101', type: 'list', value: '[1, 2, 3, 4]', highlight: true }],
      },
      {
        line: 'c = a[:]',
        explanation: 'Slicing `a[:]` allocates a brand-new list object (0x205) and binds `c` to it.',
        names: [
          { label: 'a', targetId: '0x101' },
          { label: 'b', targetId: '0x101' },
          { label: 'c', targetId: '0x205' },
        ],
        objects: [
          { id: '0x101', type: 'list', value: '[1, 2, 3, 4]' },
          { id: '0x205', type: 'list', value: '[1, 2, 3, 4]', highlight: true },
        ],
      },
      {
        line: 'c.append(5)',
        explanation: '`c` mutates 0x205 independently; `a` and `b` remain `[1, 2, 3, 4]` (`a is c` is False).',
        names: [
          { label: 'a', targetId: '0x101' },
          { label: 'b', targetId: '0x101' },
          { label: 'c', targetId: '0x205' },
        ],
        objects: [
          { id: '0x101', type: 'list', value: '[1, 2, 3, 4]' },
          { id: '0x205', type: 'list', value: '[1, 2, 3, 4, 5]', highlight: true },
        ],
      },
    ],
  },
  'mutability-hash': {
    title: 'Immutable Rebinding vs Mutable In-Place Change',
    steps: [
      {
        line: 'x = 10; y = x',
        explanation: 'Both `x` and `y` label the immutable `int(10)` object (0x301).',
        names: [
          { label: 'x', targetId: '0x301' },
          { label: 'y', targetId: '0x301' },
        ],
        objects: [{ id: '0x301', type: 'int (immutable)', value: '10' }],
      },
      {
        line: 'y += 1',
        explanation: 'Integers cannot mutate, so `y += 1` creates `int(11)` (0x302) and rebinds `y`. `x` stays 10.',
        names: [
          { label: 'x', targetId: '0x301' },
          { label: 'y', targetId: '0x302' },
        ],
        objects: [
          { id: '0x301', type: 'int (immutable)', value: '10' },
          { id: '0x302', type: 'int (immutable)', value: '11', highlight: true },
        ],
      },
      {
        line: 't = (1, [3])',
        explanation: 'Tuple 0x401 is immutable in its slots, yet slot 1 points to mutable list 0x402.',
        names: [{ label: 't', targetId: '0x401' }],
        objects: [
          { id: '0x401', type: 'tuple (unhashable here!)', value: '(1, ->0x402)' },
          { id: '0x402', type: 'list (mutable)', value: '[3]', highlight: true },
        ],
      },
      {
        line: 't[1].append(4)',
        explanation: 'Slot 1 still points to 0x402, whose contents mutated to `[3, 4]`. Hence `t` cannot be a dict key!',
        names: [{ label: 't', targetId: '0x401' }],
        objects: [
          { id: '0x401', type: 'tuple', value: '(1, ->0x402)' },
          { id: '0x402', type: 'list', value: '[3, 4]', highlight: true },
        ],
      },
    ],
  },
  'grid-aliasing': {
    title: 'Why [[0]*3]*3 Corrupts All Rows',
    steps: [
      {
        line: 'bad = [[0] * 3] * 3',
        explanation: 'Creates ONE row object `0x500 = [0, 0, 0]` and stores 3 pointers to that SAME row.',
        names: [
          { label: 'bad[0]', targetId: '0x500' },
          { label: 'bad[1]', targetId: '0x500' },
          { label: 'bad[2]', targetId: '0x500' },
        ],
        objects: [{ id: '0x500', type: 'shared row list', value: '[0, 0, 0]', highlight: true }],
      },
      {
        line: 'bad[0][0] = 1',
        explanation: 'Mutating `bad[0][0]` edits `0x500`, so `bad[0]`, `bad[1]`, and `bad[2]` all print `[1, 0, 0]`!',
        names: [
          { label: 'bad[0]', targetId: '0x500' },
          { label: 'bad[1]', targetId: '0x500' },
          { label: 'bad[2]', targetId: '0x500' },
        ],
        objects: [{ id: '0x500', type: 'shared row list', value: '[1, 0, 0]', highlight: true }],
      },
      {
        line: 'good = [[0]*3 for _ in range(3)]',
        explanation: 'List comprehension executes `[0]*3` three separate times -> 3 independent row objects.',
        names: [
          { label: 'good[0]', targetId: '0x601' },
          { label: 'good[1]', targetId: '0x602' },
          { label: 'good[2]', targetId: '0x603' },
        ],
        objects: [
          { id: '0x601', type: 'row 0', value: '[0, 0, 0]' },
          { id: '0x602', type: 'row 1', value: '[0, 0, 0]' },
          { id: '0x603', type: 'row 2', value: '[0, 0, 0]' },
        ],
      },
      {
        line: 'good[0][0] = 1',
        explanation: 'Only `0x601` changes; `good[1]` and `good[2]` stay `[0, 0, 0]`.',
        names: [
          { label: 'good[0]', targetId: '0x601' },
          { label: 'good[1]', targetId: '0x602' },
          { label: 'good[2]', targetId: '0x603' },
        ],
        objects: [
          { id: '0x601', type: 'row 0', value: '[1, 0, 0]', highlight: true },
          { id: '0x602', type: 'row 1', value: '[0, 0, 0]' },
          { id: '0x603', type: 'row 2', value: '[0, 0, 0]' },
        ],
      },
    ],
  },
  'copy-depth': {
    title: 'Shallow Copy vs Deep Copy',
    steps: [
      {
        line: 'a = [[1, 2], [3]]',
        explanation: 'Outer list `a` holds pointers to two inner lists: `0x701` and `0x702`.',
        names: [
          { label: 'a[0]', targetId: '0x701' },
          { label: 'a[1]', targetId: '0x702' },
        ],
        objects: [
          { id: '0x701', type: 'inner list', value: '[1, 2]' },
          { id: '0x702', type: 'inner list', value: '[3]' },
        ],
      },
      {
        line: 'shallow = a.copy()',
        explanation: '`shallow` is a new outer list, yet `shallow[0]` STILL points to `0x701`!',
        names: [
          { label: 'a[0] & shallow[0]', targetId: '0x701' },
          { label: 'a[1] & shallow[1]', targetId: '0x702' },
        ],
        objects: [
          { id: '0x701', type: 'shared inner', value: '[1, 2]', highlight: true },
          { id: '0x702', type: 'shared inner', value: '[3]' },
        ],
      },
      {
        line: 'deep = copy.deepcopy(a)',
        explanation: '`deepcopy` recursively clones inner lists (`0x801`, `0x802`) so nothing is shared.',
        names: [
          { label: 'a[0] & shallow[0]', targetId: '0x701' },
          { label: 'deep[0]', targetId: '0x801' },
        ],
        objects: [
          { id: '0x701', type: 'shared inner', value: '[1, 2]' },
          { id: '0x801', type: 'cloned inner', value: '[1, 2]', highlight: true },
        ],
      },
      {
        line: 'a[0].append(99)',
        explanation: '`shallow[0]` becomes `[1, 2, 99]`, while `deep[0]` stays `[1, 2]`.',
        names: [
          { label: 'a[0] & shallow[0]', targetId: '0x701' },
          { label: 'deep[0]', targetId: '0x801' },
        ],
        objects: [
          { id: '0x701', type: 'shared inner', value: '[1, 2, 99]', highlight: true },
          { id: '0x801', type: 'cloned inner', value: '[1, 2]' },
        ],
      },
    ],
  },
  'slicing-cost': {
    title: 'Recursive Slicing O(n²) vs Index Passing O(n)',
    steps: [
      {
        line: 'sum_slicing([0, 1, 2, 3, 4])',
        explanation: 'Call 1 slices `a[1:]` -> copies 4 elements into a new list.',
        names: [{ label: 'copied_so_far', targetId: 'c1' }],
        objects: [{ id: 'c1', type: 'slice [1, 2, 3, 4]', value: '4 elements copied (total: 4)', highlight: true }],
      },
      {
        line: 'sum_slicing([1, 2, 3, 4])',
        explanation: 'Call 2 slices `a[1:]` -> copies 3 more elements.',
        names: [{ label: 'copied_so_far', targetId: 'c2' }],
        objects: [{ id: 'c2', type: 'slice [2, 3, 4]', value: '3 elements copied (total: 7)', highlight: true }],
      },
      {
        line: '... down to []',
        explanation: 'Total copied across `n` elements = `n*(n-1)/2` -> O(n²) time and extra memory!',
        names: [{ label: 'for n=500', targetId: 'c3' }],
        objects: [{ id: 'c3', type: 'quadratic blowup', value: '124,750 elements copied!', highlight: true }],
      },
      {
        line: 'sum_index(a, i + 1)',
        explanation: 'Passing index `i + 1` reuses the single original list `a` -> 0 elements copied (O(n) total).',
        names: [{ label: 'a (shared read-only)', targetId: 'c4' }],
        objects: [{ id: 'c4', type: 'zero copies', value: '0 elements copied!', highlight: true }],
      },
    ],
  },
};

export const ObjectModelVisualizer: React.FC<{ kind: VisualizerKind }> = ({ kind }) => {
  const scenarioKey = kind in SCENARIOS ? kind : 'object-references';
  const scenario = SCENARIOS[scenarioKey];
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [scenarioKey]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= scenario.steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(id);
  }, [playing, scenario.steps.length]);

  const step = scenario.steps[stepIdx] ?? scenario.steps[0];

  return (
    <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-zinc-100">{scenario.title}</h4>
          <p className="text-xs text-zinc-400">
            Step {stepIdx + 1} of {scenario.steps.length}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reset visualizer"
            className="rounded border border-charcoal-600 bg-charcoal-800 p-1.5 text-zinc-300 hover:bg-charcoal-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            disabled={stepIdx === 0}
            aria-label="Step backward"
            className="rounded border border-charcoal-600 bg-charcoal-800 p-1.5 text-zinc-300 disabled:opacity-40 hover:bg-charcoal-700"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded bg-amberlab-400 px-2.5 py-1 text-xs font-bold text-charcoal-950 hover:bg-amberlab-300"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(scenario.steps.length - 1, i + 1));
            }}
            disabled={stepIdx >= scenario.steps.length - 1}
            aria-label="Step forward"
            className="rounded border border-charcoal-600 bg-charcoal-800 p-1.5 text-zinc-300 disabled:opacity-40 hover:bg-charcoal-700"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-charcoal-700 bg-charcoal-950 px-3 py-2 font-mono text-xs text-amberlab-300">
        &gt;&gt;&gt; {step.line}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-charcoal-700 bg-charcoal-850 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
            Names / References (Namespace)
          </div>
          <div className="space-y-2">
            {step.names.map((n) => (
              <div
                key={n.label}
                className="flex items-center justify-between rounded border border-charcoal-600 bg-charcoal-900 px-3 py-1.5 font-mono text-xs"
              >
                <span className="font-semibold text-sky-300">{n.label}</span>
                <span className="text-zinc-500">──▶</span>
                <span className="rounded bg-charcoal-800 px-1.5 py-0.5 text-amberlab-400">
                  {n.targetId}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-charcoal-700 bg-charcoal-850 p-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
            Objects in Memory (Heap)
          </div>
          <div className="space-y-2">
            {step.objects.map((o) => (
              <div
                key={o.id}
                className={`rounded border px-3 py-2 font-mono text-xs transition ${
                  o.highlight
                    ? 'border-amberlab-400 bg-amberlab-400/10'
                    : 'border-charcoal-600 bg-charcoal-900'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                  <span>{o.id}</span>
                  <span>{o.type}</span>
                </div>
                <div className="font-semibold text-zinc-100">{o.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-zinc-300">{step.explanation}</p>
    </div>
  );
};
