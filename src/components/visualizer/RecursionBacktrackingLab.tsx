import React, { useEffect, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';

interface StackFrame {
  fn: string;
  args: string;
  localState: string;
  returnVal?: string;
}

interface TraceStep {
  title: string;
  phase: 'base' | 'recurse' | 'return' | 'cache-hit';
  frames: StackFrame[];
  note: string;
  extra?: string;
}

const EXAMPLES: Record<string, { label: string; steps: TraceStep[] }> = {
  factorial: {
    label: 'Factorial(4)',
    steps: [
      { title: 'fact(4)', phase: 'recurse', frames: [{ fn: 'fact', args: 'n=4', localState: 'waiting for fact(3)' }], note: '4 > 1, pushes stack frame and calls fact(3).' },
      { title: 'fact(3)', phase: 'recurse', frames: [{ fn: 'fact', args: 'n=4', localState: 'wait fact(3)' }, { fn: 'fact', args: 'n=3', localState: 'wait fact(2)' }], note: 'Calls fact(2).' },
      { title: 'fact(2)', phase: 'recurse', frames: [{ fn: 'fact', args: 'n=4', localState: 'wait fact(3)' }, { fn: 'fact', args: 'n=3', localState: 'wait fact(2)' }, { fn: 'fact', args: 'n=2', localState: 'wait fact(1)' }], note: 'Calls fact(1).' },
      { title: 'fact(1) base case', phase: 'base', frames: [{ fn: 'fact', args: 'n=4', localState: 'wait' }, { fn: 'fact', args: 'n=3', localState: 'wait' }, { fn: 'fact', args: 'n=2', localState: 'wait' }, { fn: 'fact', args: 'n=1', localState: 'base case', returnVal: '1' }], note: 'Base case n <= 1 returns 1!' },
      { title: 'Unwind to fact(2)', phase: 'return', frames: [{ fn: 'fact', args: 'n=4', localState: 'wait' }, { fn: 'fact', args: 'n=3', localState: 'wait' }, { fn: 'fact', args: 'n=2', localState: '2 * 1', returnVal: '2' }], note: 'fact(2) returns 2 * 1 = 2.' },
      { title: 'Unwind to fact(3)', phase: 'return', frames: [{ fn: 'fact', args: 'n=4', localState: 'wait' }, { fn: 'fact', args: 'n=3', localState: '3 * 2', returnVal: '6' }], note: 'fact(3) returns 3 * 2 = 6.' },
      { title: 'Unwind to fact(4)', phase: 'return', frames: [{ fn: 'fact', args: 'n=4', localState: '4 * 6', returnVal: '24' }], note: 'Final result: 24.' },
    ],
  },
  fibonacci_memo: {
    label: 'Fibonacci(4) + @cache',
    steps: [
      { title: 'fib(4)', phase: 'recurse', frames: [{ fn: 'fib', args: 'n=4', localState: 'cache={}' }], note: 'Cache miss for n=4; calls fib(3) then fib(2).' },
      { title: 'fib(3) -> fib(2) -> fib(1)', phase: 'base', frames: [{ fn: 'fib', args: 'n=4', localState: 'miss' }, { fn: 'fib', args: 'n=3', localState: 'miss' }, { fn: 'fib', args: 'n=2', localState: 'miss' }, { fn: 'fib', args: 'n=1', localState: 'base', returnVal: '1' }], note: 'Reaches base fib(1)=1, caches {1: 1}.' },
      { title: 'fib(0) & fib(2) cached', phase: 'return', frames: [{ fn: 'fib', args: 'n=4', localState: 'wait' }, { fn: 'fib', args: 'n=3', localState: 'wait fib(1)' }, { fn: 'fib', args: 'n=2', localState: '1+0', returnVal: '1' }], note: 'Caches {0: 0, 1: 1, 2: 1}.' },
      { title: 'fib(1) CACHE HIT!', phase: 'cache-hit', frames: [{ fn: 'fib', args: 'n=4', localState: 'wait' }, { fn: 'fib', args: 'n=3', localState: '1 + hit(1)=2', returnVal: '2' }], note: 'fib(1) is already in @cache -> O(1) hit! Caches {3: 2}.' },
      { title: 'fib(2) CACHE HIT! -> fib(4)=3', phase: 'cache-hit', frames: [{ fn: 'fib', args: 'n=4', localState: '2 + hit(2)=3', returnVal: '3' }], note: 'fib(2) hits cache cleanly (hits=2, misses=5). Final answer: 3.' },
    ],
  },
  climbing_stairs: {
    label: 'Climbing Stairs(3)',
    steps: [
      { title: 'climb(3)', phase: 'recurse', frames: [{ fn: 'climb', args: 'n=3', localState: 'climb(2)+climb(1)' }], note: 'Branches into 1-step (climb(2)) and 2-step (climb(1)).' },
      { title: 'climb(2)', phase: 'recurse', frames: [{ fn: 'climb', args: 'n=3', localState: 'wait' }, { fn: 'climb', args: 'n=2', localState: 'climb(1)+climb(0)' }], note: 'Subproblem n=2.' },
      { title: 'Base cases climb(1)=1, climb(0)=1', phase: 'base', frames: [{ fn: 'climb', args: 'n=3', localState: 'wait' }, { fn: 'climb', args: 'n=2', localState: '1+1', returnVal: '2' }], note: 'climb(2) returns 2 ways ([1,1], [2]).' },
      { title: 'climb(3) returns 2 + 1 = 3', phase: 'return', frames: [{ fn: 'climb', args: 'n=3', localState: '2+1', returnVal: '3' }], note: 'Total distinct ways = 3.' },
    ],
  },
  subsets: {
    label: 'Subsets([1, 2]) Backtracking',
    steps: [
      { title: 'dfs(0)', phase: 'recurse', frames: [{ fn: 'dfs', args: 'i=0', localState: 'path=[]', }], note: 'At index 0 (val 1): choose to INCLUDE 1.', extra: 'res = []' },
      { title: 'dfs(1) with [1]', phase: 'recurse', frames: [{ fn: 'dfs', args: 'i=0', localState: 'path=[1]' }, { fn: 'dfs', args: 'i=1', localState: 'path=[1]' }], note: 'At index 1 (val 2): choose to INCLUDE 2.', extra: 'res = []' },
      { title: 'dfs(2) snapshot path[:]', phase: 'base', frames: [{ fn: 'dfs', args: 'i=0', localState: 'path=[1,2]' }, { fn: 'dfs', args: 'i=1', localState: 'path=[1,2]' }, { fn: 'dfs', args: 'i=2', localState: 'append(path[:])', returnVal: 'snap [1,2]' }], note: 'Base case! Copy `path[:]` so later pops do not clear it.', extra: 'res = [[1, 2]]' },
      { title: 'Un-choose 2 (path.pop()) -> skip 2', phase: 'return', frames: [{ fn: 'dfs', args: 'i=0', localState: 'path=[1]' }, { fn: 'dfs', args: 'i=1', localState: 'popped 2 -> path=[1]' }, { fn: 'dfs', args: 'i=2', localState: 'append(path[:])', returnVal: 'snap [1]' }], note: 'Undid 2, explored skip branch, recorded [1].', extra: 'res = [[1, 2], [1]]' },
      { title: 'Un-choose 1 -> explore [2] and []', phase: 'return', frames: [{ fn: 'dfs', args: 'i=0', localState: 'path=[]' }], note: 'Un-chose 1, explored without 1 -> records [2] and [].', extra: 'res = [[1, 2], [1], [2], []]' },
    ],
  },
  permutations: {
    label: 'Permutations([1, 2])',
    steps: [
      { title: 'dfs() path=[]', phase: 'recurse', frames: [{ fn: 'dfs', args: 'used=[F,F]', localState: 'path=[]' }], note: 'Pick first unused item: 1 -> used=[T,F], path=[1].', extra: 'res = []' },
      { title: 'dfs() path=[1]', phase: 'recurse', frames: [{ fn: 'dfs', args: 'used=[T,F]', localState: 'path=[1]' }, { fn: 'dfs', args: 'used=[T,T]', localState: 'path=[1,2]' }], note: 'Skip used[0], pick 2 -> path=[1,2].', extra: 'res = []' },
      { title: 'len(path)==2 -> snapshot [1, 2]', phase: 'base', frames: [{ fn: 'dfs', args: 'used=[T,T]', localState: 'path=[1,2]', returnVal: 'snap [1,2]' }], note: 'Snapshot `path[:]`, then un-choose 2 & 1.', extra: 'res = [[1, 2]]' },
      { title: 'Backtrack -> pick 2 first -> [2, 1]', phase: 'return', frames: [{ fn: 'dfs', args: 'used=[T,T]', localState: 'path=[2,1]', returnVal: 'snap [2,1]' }], note: 'Explores branch starting with 2 -> records [2, 1].', extra: 'res = [[1, 2], [2, 1]]' },
    ],
  },
};

export const RecursionBacktrackingLab: React.FC<{ initialExample?: string }> = ({
  initialExample = 'subsets',
}) => {
  const [selected, setSelected] = useState(
    initialExample in EXAMPLES ? initialExample : 'subsets',
  );
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const trace = EXAMPLES[selected];
  const step = trace.steps[idx] ?? trace.steps[0];

  useEffect(() => {
    setIdx(0);
    setPlaying(false);
  }, [selected]);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setIdx((p) => {
        if (p + 1 >= trace.steps.length) {
          setPlaying(false);
          return p;
        }
        return p + 1;
      });
    }, 1500);
    return () => clearInterval(t);
  }, [playing, trace.steps.length]);

  const phaseColors: Record<TraceStep['phase'], string> = {
    base: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    recurse: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
    return: 'bg-amberlab-400/15 text-amberlab-300 border-amberlab-400/40',
    'cache-hit': 'bg-violet-500/15 text-violet-300 border-violet-500/40',
  };

  return (
    <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-zinc-100">
            Recursion, Memoization &amp; Backtracking Call-Stack Lab
          </h4>
          <p className="text-xs text-zinc-400">
            Inspect active call frames, local state, cache hits, and backtracking snapshots
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {Object.entries(EXAMPLES).map(([key, ex]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                selected === key
                  ? 'bg-amberlab-400 text-charcoal-950 font-bold'
                  : 'bg-charcoal-800 text-zinc-300 hover:bg-charcoal-700'
              }`}
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-charcoal-800 py-2">
        <div className="flex items-center gap-2">
          <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold uppercase ${phaseColors[step.phase]}`}>
            {step.phase}
          </span>
          <span className="font-mono text-xs text-zinc-200">{step.title}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => { setPlaying(false); setIdx(0); }}
            aria-label="Reset recursion trace"
            className="rounded border border-charcoal-600 bg-charcoal-800 p-1.5 text-zinc-300 hover:bg-charcoal-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => { setPlaying(false); setIdx((i) => Math.max(0, i - 1)); }}
            disabled={idx === 0}
            aria-label="Previous recursion step"
            className="rounded border border-charcoal-600 bg-charcoal-800 p-1.5 text-zinc-300 disabled:opacity-40"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded bg-amberlab-400 px-2.5 py-1 text-xs font-bold text-charcoal-950"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => { setPlaying(false); setIdx((i) => Math.min(trace.steps.length - 1, i + 1)); }}
            disabled={idx >= trace.steps.length - 1}
            aria-label="Next recursion step"
            className="rounded border border-charcoal-600 bg-charcoal-800 p-1.5 text-zinc-300 disabled:opacity-40"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Call Stack Frames (top of stack at top) */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Call Stack (Active Frame on Top)
        </div>
        <div className="space-y-1.5">
          {[...step.frames].reverse().map((frame, fIdx) => (
            <div
              key={`${frame.fn}-${frame.args}-${fIdx}`}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-xs ${
                fIdx === 0
                  ? 'border-amberlab-400/60 bg-amberlab-400/10'
                  : 'border-charcoal-700 bg-charcoal-850 opacity-85'
              }`}
            >
              <div>
                <span className="font-bold text-sky-300">{frame.fn}</span>(
                <span className="text-amberlab-300">{frame.args}</span>)
              </div>
              <div className="text-zinc-300">{frame.localState}</div>
              {frame.returnVal && (
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-300">
                  return {frame.returnVal}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {step.extra && (
        <div className="rounded-lg border border-charcoal-700 bg-charcoal-950 px-3 py-2 font-mono text-xs text-emerald-300">
          Accumulated Output: {step.extra}
        </div>
      )}

      <p className="text-xs text-zinc-300">{step.note}</p>
    </div>
  );
};
