import React, { useState } from 'react';
import { Plus, Trash2, Search, RotateCcw } from 'lucide-react';

type CollectionTab =
  | 'list'
  | 'tuple'
  | 'dict'
  | 'set'
  | 'defaultdict'
  | 'counter'
  | 'deque'
  | 'stack'
  | 'queue'
  | 'heap'
  | 'bisect';

const META: Record<
  CollectionTab,
  {
    label: string;
    what: string;
    when: string;
    complexity: string;
    mistake: string;
    dsa: string;
  }
> = {
  list: {
    label: 'list',
    what: 'Dynamic array of object pointers.',
    when: 'Random indexing, sequential scans, or LIFO stack.',
    complexity: 'a[i], append, pop(): O(1) | pop(0), insert(0), in: O(n)',
    mistake: 'Using pop(0) as a queue or mutating while iterating.',
    dsa: 'Valid Parentheses, Monotonic Stack, Two Pointers',
  },
  tuple: {
    label: 'tuple',
    what: 'Immutable fixed sequence; hashable if all elements are hashable.',
    when: 'Dict/set composite keys, heap entries, multiple return values.',
    complexity: 't[i]: O(1) | hash(t): O(k) | t1 < t2: O(k)',
    mistake: 'Forgetting trailing comma `(5,)` or putting a `list` inside a key tuple.',
    dsa: 'Visited `(r, c)`, DP memo `(i, rem)`',
  },
  dict: {
    label: 'dict',
    what: 'Insertion-ordered hash map (`key -> value`).',
    when: 'O(1) lookups, Two Sum complement checks, frequency counting.',
    complexity: 'get, set, del, k in d: O(1) avg | v in d.values(): O(n)',
    mistake: 'Checking `v in d.values()` inside a loop or deleting keys while iterating.',
    dsa: 'Two Sum, Subarray Sum Equals K, LRU Cache',
  },
  set: {
    label: 'set',
    what: 'Unordered hash table of unique hashable items.',
    when: 'O(1) membership, deduplication, visited sets, set algebra (`|`, `&`, `-`).',
    complexity: 'add, discard, in: O(1) avg | a & b: O(min(len(a), len(b)))',
    mistake: 'Writing `{}` instead of `set()`, or calling `remove()` instead of `discard()`.',
    dsa: 'Contains Duplicate, Longest Consecutive Sequence, BFS/DFS visited',
  },
  defaultdict: {
    label: 'defaultdict',
    what: 'Dict subclass that auto-initializes missing keys with `factory()`.',
    when: 'Grouping anagrams (`list`), adjacency lists (`list`/`set`), counting (`int`).',
    complexity: 'Same as dict: O(1) avg access',
    mistake: 'Reading `d[missing]` accidentally inserts a ghost key! Use `in` or `.get()`.',
    dsa: 'Group Anagrams, Graph Adjacency Lists, TimeMap',
  },
  counter: {
    label: 'Counter',
    what: 'Multiset dict counting hashable items; missing keys return 0 without inserting.',
    when: 'Frequency histograms, anagram checks, Top-K (`most_common(k)`).',
    complexity: 'Counter(a): O(n) | most_common(k): O(n log k)',
    mistake: 'Rebuilding a fresh `Counter` on every sliding window step instead of +1/-1.',
    dsa: 'Top K Frequent Elements, Ransom Note, Minimum Window Substring',
  },
  deque: {
    label: 'deque',
    what: 'Doubly-ended queue supporting O(1) operations at both left and right ends.',
    when: 'FIFO queues, BFS, and O(n) monotonic sliding-window queues.',
    complexity: 'append/appendleft/pop/popleft: O(1) | dq[mid]: O(n)',
    mistake: 'Trying to slice `dq[1:3]` directly or indexing middle elements in a loop.',
    dsa: 'Number of Islands, Rotting Oranges, Sliding Window Maximum',
  },
  stack: {
    label: 'Stack (LIFO)',
    what: 'Last-In First-Out discipline built on Python `list` (`append`/`pop`).',
    when: 'Matching brackets, DFS iterative traversal, monotonic next-greater element.',
    complexity: 'push, pop, peek: O(1)',
    mistake: 'Peeking `stack[-1]` without checking `if stack:` first.',
    dsa: 'Valid Parentheses, Daily Temperatures, MinStack',
  },
  queue: {
    label: 'Queue (FIFO)',
    what: 'First-In First-Out discipline built on `collections.deque` (`append`/`popleft`).',
    when: 'Level-order tree traversal, unweighted shortest path BFS.',
    complexity: 'enqueue (append), dequeue (popleft): O(1)',
    mistake: 'Using `list.pop(0)` (O(n)) or marking BFS visited on pop instead of push.',
    dsa: 'Binary Tree Level Order, Shortest Path in Binary Matrix',
  },
  heap: {
    label: 'heapq',
    what: 'Binary min-heap operating in-place on a Python `list`.',
    when: 'Repeated min/max extraction, Top-K stream, Merge K lists, Dijkstra.',
    complexity: 'heappush/heappop: O(log n) | heapify: O(n) | h[0]: O(1)',
    mistake: 'Forgetting `-x` negation for max-heap or omitting tuple tie-breakers.',
    dsa: 'Kth Largest, MedianFinder, Network Delay Time',
  },
  bisect: {
    label: 'bisect',
    what: 'Binary search insertion indices on sorted lists (`bisect_left`, `bisect_right`).',
    when: 'Lower/upper bounds, counting occurrences, TimeMap timestamp lookup.',
    complexity: 'bisect_left / bisect_right: O(log n) | insort: O(n) shift',
    mistake: 'Assuming `bisect_left` returns `-1` when absent or assuming `insort` is O(log n).',
    dsa: 'TimeMap, Find First & Last Position, LIS',
  },
};

export const CollectionsLab: React.FC<{ initialTab?: CollectionTab }> = ({
  initialTab = 'dict',
}) => {
  const [tab, setTab] = useState<CollectionTab>(initialTab);
  const [dictState, setDictState] = useState<Record<string, number>>({ a: 1, b: 2 });
  const [dictKey, setDictKey] = useState('c');
  const [dictVal, setDictVal] = useState('3');
  const [dictLog, setDictLog] = useState('Ready.');

  const [setState, setSetState] = useState<number[]>([1, 2, 3]);
  const [setInput, setSetInput] = useState('4');
  const [setLog, setSetLog] = useState('Unique items: {1, 2, 3}');

  const [counterText, setCounterText] = useState('abracadabra');

  const [dqState, setDqState] = useState<number[]>([10, 20, 30]);
  const [dqInput, setDqInput] = useState('40');
  const [dqLog, setDqLog] = useState('O(1) both ends.');

  const [heapState, setHeapState] = useState<number[]>([1, 3, 5, 8]);
  const [maxHeapMode, setMaxHeapMode] = useState(false);
  const [heapInput, setHeapInput] = useState('2');
  const [heapLog, setHeapLog] = useState('Min-heap root is h[0].');

  const [bisectArr] = useState<number[]>([1, 2, 4, 4, 4, 7, 9]);
  const [bisectTarget, setBisectTarget] = useState(4);

  const info = META[tab];

  const heapPush = (raw: number) => {
    const val = maxHeapMode ? -raw : raw;
    const next = [...heapState, val];
    // Sift up
    let i = next.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (next[p] <= next[i]) break;
      [next[p], next[i]] = [next[i], next[p]];
      i = p;
    }
    setHeapState(next);
    setHeapLog(
      maxHeapMode
        ? `heappush(h, -${raw}) -> stored ${val} in min-heap`
        : `heappush(h, ${raw})`,
    );
  };

  const heapPop = () => {
    if (heapState.length === 0) return;
    const top = heapState[0];
    const next = [...heapState];
    const last = next.pop()!;
    if (next.length > 0) {
      next[0] = last;
      let i = 0;
      while (true) {
        let smallest = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < next.length && next[l] < next[smallest]) smallest = l;
        if (r < next.length && next[r] < next[smallest]) smallest = r;
        if (smallest === i) break;
        [next[i], next[smallest]] = [next[smallest], next[i]];
        i = smallest;
      }
    }
    setHeapState(next);
    setHeapLog(maxHeapMode ? `-heappop(h) -> ${-top}` : `heappop(h) -> ${top}`);
  };

  const calcBisectLeft = (arr: number[], x: number) => {
    let lo = 0, hi = arr.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const calcBisectRight = (arr: number[], x: number) => {
    let lo = 0, hi = arr.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid] <= x) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  const bLeft = calcBisectLeft(bisectArr, bisectTarget);
  const bRight = calcBisectRight(bisectArr, bisectTarget);

  const counterCounts = Object.entries(
    counterText.split('').reduce<Record<string, number>>((acc, ch) => {
      acc[ch] = (acc[ch] || 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-zinc-100">
            Collections &amp; Data Structure Interactive Lab
          </h4>
          <p className="text-xs text-zinc-400">
            Mutate structures live and see internal state changes &amp; time complexities
          </p>
        </div>
      </div>

      {/* Selector pills */}
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(META) as CollectionTab[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-md px-2.5 py-1 text-xs font-mono transition ${
              tab === k
                ? 'bg-amberlab-400 text-charcoal-950 font-bold'
                : 'bg-charcoal-800 text-zinc-300 hover:bg-charcoal-700'
            }`}
          >
            {META[k].label}
          </button>
        ))}
      </div>

      {/* Info summary grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-lg border border-charcoal-700 bg-charcoal-850 p-3 text-xs">
        <div>
          <span className="font-semibold text-amberlab-400">What it is:</span>{' '}
          <span className="text-zinc-200">{info.what}</span>
        </div>
        <div>
          <span className="font-semibold text-amberlab-400">When to use:</span>{' '}
          <span className="text-zinc-200">{info.when}</span>
        </div>
        <div>
          <span className="font-semibold text-sky-300">Complexity:</span>{' '}
          <span className="font-mono text-zinc-200">{info.complexity}</span>
        </div>
        <div>
          <span className="font-semibold text-rose-300">Common mistake:</span>{' '}
          <span className="text-zinc-200">{info.mistake}</span>
        </div>
        <div className="md:col-span-2">
          <span className="font-semibold text-emerald-300">DSA Applications:</span>{' '}
          <span className="text-zinc-300">{info.dsa}</span>
        </div>
      </div>

      {/* Interactive Panel per structure */}
      {(tab === 'dict' || tab === 'defaultdict') && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              aria-label="Dictionary key"
              value={dictKey}
              onChange={(e) => setDictKey(e.target.value)}
              placeholder="key"
              className="w-24 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono text-zinc-100"
            />
            <input
              aria-label="Dictionary value"
              value={dictVal}
              onChange={(e) => setDictVal(e.target.value)}
              placeholder="val"
              className="w-20 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono text-zinc-100"
            />
            <button
              type="button"
              onClick={() => {
                if (!dictKey) return;
                setDictState((prev) => ({ ...prev, [dictKey]: Number(dictVal) || 0 }));
                setDictLog(`d['${dictKey}'] = ${Number(dictVal) || 0} (O(1) avg)`);
              }}
              className="inline-flex items-center gap-1 rounded bg-amberlab-400 px-2.5 py-1 font-semibold text-charcoal-950"
            >
              <Plus className="h-3.5 w-3.5" /> Set
            </button>
            <button
              type="button"
              onClick={() => {
                if (tab === 'defaultdict' && !(dictKey in dictState)) {
                  setDictState((prev) => ({ ...prev, [dictKey]: 0 }));
                  setDictLog(`GOTCHA! Reading d['${dictKey}'] inserted default 0 into defaultdict!`);
                } else {
                  const val = dictState[dictKey];
                  setDictLog(
                    val !== undefined
                      ? `d.get('${dictKey}') -> ${val}`
                      : `Key '${dictKey}' missing -> .get() returns None safely`,
                  );
                }
              }}
              className="inline-flex items-center gap-1 rounded border border-charcoal-600 bg-charcoal-800 px-2.5 py-1 text-zinc-200"
            >
              <Search className="h-3.5 w-3.5" /> {tab === 'defaultdict' ? 'Read d[k]' : 'd.get(k)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setDictState((prev) => {
                  const copy = { ...prev };
                  delete copy[dictKey];
                  return copy;
                });
                setDictLog(`Deleted key '${dictKey}' (O(1) avg)`);
              }}
              className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Del
            </button>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {Object.entries(dictState).map(([k, v]) => (
              <div key={k} className="rounded border border-charcoal-600 bg-charcoal-900 px-3 py-1.5">
                <span className="text-sky-300">&apos;{k}&apos;</span>:{' '}
                <span className="font-bold text-amberlab-400">{v}</span>
              </div>
            ))}
          </div>
          <p className="font-mono text-xs text-emerald-300">{dictLog}</p>
        </div>
      )}

      {tab === 'set' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              aria-label="Set number"
              type="number"
              value={setInput}
              onChange={(e) => setSetInput(e.target.value)}
              className="w-24 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono text-zinc-100"
            />
            <button
              type="button"
              onClick={() => {
                const n = Number(setInput);
                if (setState.includes(n)) {
                  setSetLog(`${n} already in set -> ignored (unique items only)`);
                } else {
                  setSetState((p) => [...p, n]);
                  setSetLog(`s.add(${n}) -> O(1) average`);
                }
              }}
              className="rounded bg-amberlab-400 px-2.5 py-1 font-semibold text-charcoal-950"
            >
              s.add(x)
            </button>
            <button
              type="button"
              onClick={() => {
                const n = Number(setInput);
                setSetState((p) => p.filter((x) => x !== n));
                setSetLog(`s.discard(${n}) -> silent even if missing`);
              }}
              className="rounded border border-charcoal-600 bg-charcoal-800 px-2.5 py-1 text-zinc-200"
            >
              s.discard(x)
            </button>
            <button
              type="button"
              onClick={() => {
                const n = Number(setInput);
                setSetLog(`${n} in s -> ${setState.includes(n) ? 'True' : 'False'} (O(1) avg)`);
              }}
              className="rounded border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-sky-300"
            >
              x in s
            </button>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {setState.map((x) => (
              <span key={x} className="rounded-full border border-charcoal-600 bg-charcoal-900 px-3 py-1 text-amberlab-400">
                {x}
              </span>
            ))}
          </div>
          <p className="font-mono text-xs text-emerald-300">{setLog}</p>
        </div>
      )}

      {tab === 'counter' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
          <label className="block text-xs text-zinc-300">
            Counter input string:
            <input
              value={counterText}
              onChange={(e) => setCounterText(e.target.value)}
              className="mt-1 w-full rounded border border-charcoal-600 bg-charcoal-900 px-2.5 py-1.5 font-mono text-xs text-zinc-100"
            />
          </label>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {counterCounts.map(([ch, cnt]) => (
              <div key={ch} className="rounded border border-charcoal-600 bg-charcoal-900 px-3 py-1.5">
                <span className="text-sky-300">&apos;{ch}&apos;</span>: <span className="font-bold text-amberlab-400">{cnt}</span>
              </div>
            ))}
          </div>
          <div className="font-mono text-xs text-emerald-300">
            most_common(3): {JSON.stringify(counterCounts.slice(0, 3))}
          </div>
        </div>
      )}

      {(tab === 'deque' || tab === 'list' || tab === 'stack' || tab === 'queue' || tab === 'tuple') && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {tab !== 'tuple' && (
              <>
                <input
                  aria-label="Sequence element"
                  type="number"
                  value={dqInput}
                  onChange={(e) => setDqInput(e.target.value)}
                  className="w-20 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono text-zinc-100"
                />
                {(tab === 'deque' || tab === 'queue') && (
                  <button
                    type="button"
                    onClick={() => {
                      const n = Number(dqInput);
                      setDqState((p) => [n, ...p]);
                      setDqLog(`appendleft(${n}) -> O(1)`);
                    }}
                    className="rounded border border-charcoal-600 bg-charcoal-800 px-2.5 py-1 text-zinc-200"
                  >
                    appendleft
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const n = Number(dqInput);
                    setDqState((p) => [...p, n]);
                    setDqLog(`append(${n}) -> O(1)`);
                  }}
                  className="rounded bg-amberlab-400 px-2.5 py-1 font-semibold text-charcoal-950"
                >
                  append (push)
                </button>
                {(tab === 'deque' || tab === 'queue' || tab === 'list') && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!dqState.length) return;
                      const [first, ...rest] = dqState;
                      setDqState(rest);
                      setDqLog(
                        tab === 'list'
                          ? `list.pop(0) -> ${first} (O(n) shift! Use deque instead)`
                          : `popleft() -> ${first} (O(1))`,
                      );
                    }}
                    className="rounded border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-sky-300"
                  >
                    {tab === 'list' ? 'pop(0) [O(n)]' : 'popleft'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (!dqState.length) return;
                    const last = dqState[dqState.length - 1];
                    setDqState((p) => p.slice(0, -1));
                    setDqLog(`pop() -> ${last} (O(1))`);
                  }}
                  className="rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-rose-300"
                >
                  pop (right)
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => { setDqState([10, 20, 30]); setDqLog('Reset to [10, 20, 30]'); }}
              className="rounded border border-charcoal-600 bg-charcoal-800 p-1 text-zinc-300"
              aria-label="Reset sequence"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            <span className="text-zinc-500">{tab === 'tuple' ? '(' : '['}</span>
            {dqState.map((v, i) => (
              <div key={`${v}-${i}`} className="rounded border border-charcoal-600 bg-charcoal-900 px-3 py-1.5">
                <span className="text-[10px] text-zinc-500 mr-1">{i}:</span>
                <span className="font-bold text-amberlab-400">{v}</span>
              </div>
            ))}
            <span className="text-zinc-500">{tab === 'tuple' ? ')' : ']'}</span>
          </div>
          <p className="font-mono text-xs text-emerald-300">
            {tab === 'tuple' ? 'Tuples are immutable & hashable — no append or pop!' : dqLog}
          </p>
        </div>
      )}

      {tab === 'heap' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              aria-label="Heap push value"
              type="number"
              value={heapInput}
              onChange={(e) => setHeapInput(e.target.value)}
              className="w-20 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono text-zinc-100"
            />
            <button
              type="button"
              onClick={() => heapPush(Number(heapInput) || 0)}
              className="rounded bg-amberlab-400 px-2.5 py-1 font-semibold text-charcoal-950"
            >
              heappush
            </button>
            <button
              type="button"
              onClick={heapPop}
              className="rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-rose-300"
            >
              heappop
            </button>
            <button
              type="button"
              onClick={() => {
                const nextMode = !maxHeapMode;
                setMaxHeapMode(nextMode);
                setHeapState(nextMode ? [-8, -5, -3, -1] : [1, 3, 5, 8]);
                setHeapLog(nextMode ? 'Switched to Max-Heap simulation (negated values!)' : 'Switched to standard Min-Heap');
              }}
              className="rounded border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-sky-300"
            >
              Mode: {maxHeapMode ? 'Max-Heap (negated)' : 'Min-Heap'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {heapState.map((v, i) => (
              <div
                key={`${v}-${i}`}
                className={`rounded border px-3 py-1.5 ${
                  i === 0
                    ? 'border-amberlab-400 bg-amberlab-400/15 text-amberlab-300'
                    : 'border-charcoal-600 bg-charcoal-900 text-zinc-200'
                }`}
              >
                <span className="text-[10px] text-zinc-500 mr-1">h[{i}]</span>
                <span className="font-bold">{v}</span>
                {maxHeapMode && <span className="text-[10px] text-sky-300 ml-1">(val={-v})</span>}
              </div>
            ))}
          </div>
          <p className="font-mono text-xs text-emerald-300">{heapLog}</p>
        </div>
      )}

      {tab === 'bisect' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-zinc-300">Search target x =</span>
            <input
              aria-label="bisect target"
              type="number"
              value={bisectTarget}
              onChange={(e) => setBisectTarget(Number(e.target.value) || 0)}
              className="w-20 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono text-amberlab-400"
            />
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            {bisectArr.map((v, i) => (
              <div
                key={i}
                className={`rounded border px-3 py-2 text-center ${
                  i >= bLeft && i < bRight
                    ? 'border-amberlab-400 bg-amberlab-400/15 text-amberlab-300'
                    : 'border-charcoal-700 bg-charcoal-900 text-zinc-300'
                }`}
              >
                <div className="text-[10px] text-zinc-500">i={i}</div>
                <div className="font-bold">{v}</div>
              </div>
            ))}
          </div>
          <div className="font-mono text-xs space-y-1 text-emerald-300">
            <div>bisect_left(a, {bisectTarget}) = {bLeft} (first index with a[i] &gt;= {bisectTarget})</div>
            <div>bisect_right(a, {bisectTarget}) = {bRight} (first index with a[i] &gt; {bisectTarget})</div>
            <div>count of {bisectTarget} = {bRight - bLeft}</div>
          </div>
        </div>
      )}
    </div>
  );
};
