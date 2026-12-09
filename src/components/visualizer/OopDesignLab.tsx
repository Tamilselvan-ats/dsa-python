import React, { useState } from 'react';

type DesignId =
  | 'minstack'
  | 'trie'
  | 'unionfind'
  | 'lru'
  | 'timemap'
  | 'randset'
  | 'median';

const DESIGN_META: Record<DesignId, { title: string; complexity: string; backing: string }> = {
  minstack: { title: 'MinStack', complexity: 'O(1) push, pop, top, get_min', backing: 'List of (value, min_so_far) tuples' },
  trie: { title: 'Trie (Prefix Tree)', complexity: 'O(L) insert, search, starts_with', backing: 'Tree of {char: TrieNode} dicts + end flag' },
  unionfind: { title: 'Union-Find (DSU)', complexity: 'O(α(n)) find, union, connected', backing: 'parent[] + size[] with path halving' },
  lru: { title: 'LRU Cache', complexity: 'O(1) avg get & put', backing: 'Hash map + doubly linked list (dummy head/tail)' },
  timemap: { title: 'TimeMap', complexity: 'O(1) set, O(log n) get', backing: 'defaultdict(list) times/vals + bisect_right' },
  randset: { title: 'RandomizedSet', complexity: 'O(1) avg insert, remove, get_random', backing: 'List items[] + dict pos{val: idx}' },
  median: { title: 'MedianFinder', complexity: 'O(log n) add, O(1) median', backing: 'Max-heap small (-x) + Min-heap large' },
};

export const OopDesignLab: React.FC<{ initialDesign?: DesignId }> = ({
  initialDesign = 'lru',
}) => {
  const [design, setDesign] = useState<DesignId>(initialDesign);

  // MinStack state
  const [msStack, setMsStack] = useState<[number, number][]>([
    [2, 2],
    [5, 2],
    [1, 1],
  ]);
  const [msVal, setMsVal] = useState('4');

  // Trie state
  const [trieWords, setTrieWords] = useState<string[]>(['apple', 'app', 'bat']);
  const [trieWord, setTrieWord] = useState('ape');
  const [trieResult, setTrieResult] = useState('');

  // UnionFind state
  const [ufParent, setUfParent] = useState<number[]>([0, 1, 2, 3, 4, 5]);
  const [ufA, setUfA] = useState('0');
  const [ufB, setUfB] = useState('1');
  const [ufMsg, setUfMsg] = useState('6 isolated components');

  // LRU state (most recent at index 0)
  const [lruCap] = useState(2);
  const [lruList, setLruList] = useState<{ k: number; v: number }[]>([
    { k: 2, v: 20 },
    { k: 1, v: 10 },
  ]);
  const [lruKey, setLruKey] = useState('3');
  const [lruVal, setLruVal] = useState('30');
  const [lruLog, setLruLog] = useState('Capacity 2: head <-> (2:20) <-> (1:10) <-> tail');

  // TimeMap state
  const [tmEntries, setTmEntries] = useState<{ ts: number; val: string }[]>([
    { ts: 10, val: 'high' },
    { ts: 20, val: 'low' },
  ]);
  const [tmTs, setTmTs] = useState('15');
  const [tmVal, setTmVal] = useState('mid');
  const [tmQueryOut, setTmQueryOut] = useState("get('love', 15) -> 'high'");

  // RandomizedSet state
  const [rsItems, setRsItems] = useState<number[]>([10, 20, 30]);
  const [rsInput, setRsInput] = useState('20');
  const [rsMsg, setRsMsg] = useState('Swap-with-last keeps remove() O(1)');

  // MedianFinder state
  const [mfStream, setMfStream] = useState<number[]>([1, 2, 5, 8]);
  const [mfInput, setMfInput] = useState('3');

  const meta = DESIGN_META[design];

  const ufFind = (p: number[], x: number): number => {
    let cur = x;
    while (p[cur] !== cur) cur = p[cur];
    return cur;
  };

  const mfSorted = [...mfStream].sort((a, b) => a - b);
  const mid = Math.ceil(mfSorted.length / 2);
  const smallHalf = mfSorted.slice(0, mid).reverse(); // max-heap root at 0
  const largeHalf = mfSorted.slice(mid);
  const curMedian =
    mfSorted.length === 0
      ? 0
      : mfSorted.length % 2 === 1
        ? smallHalf[0]
        : (smallHalf[0] + largeHalf[0]) / 2;

  return (
    <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-4">
      <div>
        <h4 className="text-sm font-semibold text-zinc-100">
          OOP &amp; 7 Core Interview Design Classes Lab
        </h4>
        <p className="text-xs text-zinc-400">
          Perform live operations on each Chapter 7 design class and inspect internal state
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(DESIGN_META) as DesignId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setDesign(id)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              design === id
                ? 'bg-amberlab-400 text-charcoal-950 font-bold'
                : 'bg-charcoal-800 text-zinc-300 hover:bg-charcoal-700'
            }`}
          >
            {DESIGN_META[id].title}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-4 rounded-lg border border-charcoal-700 bg-charcoal-850 px-3 py-2 text-xs">
        <div>
          <span className="font-semibold text-amberlab-400">Complexity:</span>{' '}
          <span className="font-mono text-zinc-200">{meta.complexity}</span>
        </div>
        <div>
          <span className="font-semibold text-sky-300">Internal State:</span>{' '}
          <span className="text-zinc-200">{meta.backing}</span>
        </div>
      </div>

      {design === 'minstack' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <input
              type="number"
              value={msVal}
              onChange={(e) => setMsVal(e.target.value)}
              className="w-20 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono"
            />
            <button
              type="button"
              onClick={() => {
                const v = Number(msVal) || 0;
                const m = msStack.length ? Math.min(v, msStack[msStack.length - 1][1]) : v;
                setMsStack((p) => [...p, [v, m]]);
              }}
              className="rounded bg-amberlab-400 px-2.5 py-1 font-bold text-charcoal-950"
            >
              push(val)
            </button>
            <button
              type="button"
              onClick={() => setMsStack((p) => p.slice(0, -1))}
              className="rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-rose-300"
            >
              pop()
            </button>
          </div>
          <div className="flex flex-wrap gap-2 font-mono">
            {msStack.map(([v, m], i) => (
              <div key={i} className="rounded border border-charcoal-600 bg-charcoal-900 px-3 py-1.5">
                val=<span className="text-zinc-100 font-bold">{v}</span>, min=
                <span className="text-amberlab-400 font-bold">{m}</span>
              </div>
            ))}
          </div>
          <div className="font-mono text-emerald-300">
            get_min() -&gt; {msStack.length ? msStack[msStack.length - 1][1] : 'empty'}
          </div>
        </div>
      )}

      {design === 'trie' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <input
              value={trieWord}
              onChange={(e) => setTrieWord(e.target.value)}
              className="w-32 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono"
            />
            <button
              type="button"
              onClick={() => {
                if (trieWord && !trieWords.includes(trieWord)) {
                  setTrieWords((p) => [...p, trieWord]);
                }
                setTrieResult(`insert('${trieWord}') complete`);
              }}
              className="rounded bg-amberlab-400 px-2.5 py-1 font-bold text-charcoal-950"
            >
              insert
            </button>
            <button
              type="button"
              onClick={() => setTrieResult(`search('${trieWord}') -> ${trieWords.includes(trieWord)}`)}
              className="rounded border border-charcoal-600 bg-charcoal-800 px-2.5 py-1 text-zinc-200"
            >
              search
            </button>
            <button
              type="button"
              onClick={() =>
                setTrieResult(
                  `starts_with('${trieWord}') -> ${trieWords.some((w) => w.startsWith(trieWord))}`,
                )
              }
              className="rounded border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-sky-300"
            >
              starts_with
            </button>
          </div>
          <div className="font-mono text-zinc-300">
            Stored words: {trieWords.map((w) => `'${w}'`).join(', ')}
          </div>
          {trieResult && <div className="font-mono text-emerald-300">{trieResult}</div>}
        </div>
      )}

      {design === 'unionfind' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            a=<input type="number" min={0} max={5} value={ufA} onChange={(e) => setUfA(e.target.value)} className="w-14 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono" />
            b=<input type="number" min={0} max={5} value={ufB} onChange={(e) => setUfB(e.target.value)} className="w-14 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono" />
            <button
              type="button"
              onClick={() => {
                const a = Math.max(0, Math.min(5, Number(ufA) || 0));
                const b = Math.max(0, Math.min(5, Number(ufB) || 0));
                const next = [...ufParent];
                const ra = ufFind(next, a);
                const rb = ufFind(next, b);
                if (ra === rb) {
                  setUfMsg(`union(${a}, ${b}) -> False (already connected / cycle!)`);
                } else {
                  next[rb] = ra;
                  setUfParent(next);
                  const comps = new Set(next.map((_, i) => ufFind(next, i))).size;
                  setUfMsg(`union(${a}, ${b}) -> True | components = ${comps}`);
                }
              }}
              className="rounded bg-amberlab-400 px-2.5 py-1 font-bold text-charcoal-950"
            >
              union(a, b)
            </button>
            <button
              type="button"
              onClick={() => {
                setUfParent([0, 1, 2, 3, 4, 5]);
                setUfMsg('Reset 6 isolated nodes.');
              }}
              className="rounded border border-charcoal-600 bg-charcoal-800 px-2.5 py-1 text-zinc-300"
            >
              Reset
            </button>
          </div>
          <div className="flex flex-wrap gap-2 font-mono">
            {ufParent.map((p, i) => (
              <div key={i} className="rounded border border-charcoal-600 bg-charcoal-900 px-2.5 py-1">
                node {i} -&gt; parent <span className="text-amberlab-400 font-bold">{p}</span>
              </div>
            ))}
          </div>
          <div className="font-mono text-emerald-300">{ufMsg}</div>
        </div>
      )}

      {design === 'lru' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            key=<input type="number" value={lruKey} onChange={(e) => setLruKey(e.target.value)} className="w-16 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono" />
            val=<input type="number" value={lruVal} onChange={(e) => setLruVal(e.target.value)} className="w-16 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono" />
            <button
              type="button"
              onClick={() => {
                const k = Number(lruKey) || 0;
                const v = Number(lruVal) || 0;
                const filtered = lruList.filter((item) => item.k !== k);
                const next = [{ k, v }, ...filtered];
                let evicted: number | null = null;
                if (next.length > lruCap) {
                  evicted = next.pop()!.k;
                }
                setLruList(next);
                setLruLog(
                  evicted !== null
                    ? `put(${k}, ${v}) promoted to MRU & evicted LRU key ${evicted}`
                    : `put(${k}, ${v}) inserted at MRU front`,
                );
              }}
              className="rounded bg-amberlab-400 px-2.5 py-1 font-bold text-charcoal-950"
            >
              put(k, v)
            </button>
            <button
              type="button"
              onClick={() => {
                const k = Number(lruKey) || 0;
                const hit = lruList.find((item) => item.k === k);
                if (!hit) {
                  setLruLog(`get(${k}) -> -1 (cache miss)`);
                  return;
                }
                setLruList([hit, ...lruList.filter((item) => item.k !== k)]);
                setLruLog(`get(${k}) -> ${hit.v} (moved to MRU front!)`);
              }}
              className="rounded border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-sky-300"
            >
              get(k)
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono">
            <span className="text-zinc-500">MRU (head) ⇄</span>
            {lruList.map((item) => (
              <div key={item.k} className="rounded border border-amberlab-400/50 bg-charcoal-900 px-3 py-1.5">
                {item.k}: <span className="text-amberlab-400 font-bold">{item.v}</span>
              </div>
            ))}
            <span className="text-zinc-500">⇄ LRU (tail)</span>
          </div>
          <div className="font-mono text-emerald-300">{lruLog}</div>
        </div>
      )}

      {design === 'timemap' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            ts=<input type="number" value={tmTs} onChange={(e) => setTmTs(e.target.value)} className="w-16 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono" />
            val=<input value={tmVal} onChange={(e) => setTmVal(e.target.value)} className="w-24 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono" />
            <button
              type="button"
              onClick={() => {
                const ts = Number(tmTs) || 0;
                const next = [...tmEntries, { ts, val: tmVal }].sort((a, b) => a.ts - b.ts);
                setTmEntries(next);
                setTmQueryOut(`set('love', '${tmVal}', ${ts})`);
              }}
              className="rounded bg-amberlab-400 px-2.5 py-1 font-bold text-charcoal-950"
            >
              set
            </button>
            <button
              type="button"
              onClick={() => {
                const q = Number(tmTs) || 0;
                let lo = 0, hi = tmEntries.length;
                while (lo < hi) {
                  const mid = (lo + hi) >> 1;
                  if (tmEntries[mid].ts <= q) lo = mid + 1;
                  else hi = mid;
                }
                const ans = lo > 0 ? tmEntries[lo - 1].val : '';
                setTmQueryOut(`get('love', ${q}) -> bisect_right=${lo} -> '${ans}'`);
              }}
              className="rounded border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-sky-300"
            >
              get(ts)
            </button>
          </div>
          <div className="font-mono text-zinc-300">
            times: [{tmEntries.map((e) => e.ts).join(', ')}] | vals: [{tmEntries.map((e) => `'${e.val}'`).join(', ')}]
          </div>
          <div className="font-mono text-emerald-300">{tmQueryOut}</div>
        </div>
      )}

      {design === 'randset' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            val=<input type="number" value={rsInput} onChange={(e) => setRsInput(e.target.value)} className="w-20 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono" />
            <button
              type="button"
              onClick={() => {
                const v = Number(rsInput) || 0;
                if (rsItems.includes(v)) {
                  setRsMsg(`insert(${v}) -> False (already present)`);
                } else {
                  setRsItems((p) => [...p, v]);
                  setRsMsg(`insert(${v}) -> True at index ${rsItems.length}`);
                }
              }}
              className="rounded bg-amberlab-400 px-2.5 py-1 font-bold text-charcoal-950"
            >
              insert
            </button>
            <button
              type="button"
              onClick={() => {
                const v = Number(rsInput) || 0;
                const idx = rsItems.indexOf(v);
                if (idx === -1) {
                  setRsMsg(`remove(${v}) -> False (missing)`);
                  return;
                }
                const next = [...rsItems];
                const last = next[next.length - 1];
                next[idx] = last;
                next.pop();
                setRsItems(next);
                setRsMsg(`remove(${v}) swapped last (${last}) into slot ${idx} & popped! O(1)`);
              }}
              className="rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 text-rose-300"
            >
              remove
            </button>
            <button
              type="button"
              onClick={() => {
                if (!rsItems.length) return;
                const pick = rsItems[Math.floor(Math.random() * rsItems.length)];
                setRsMsg(`get_random() -> ${pick}`);
              }}
              className="rounded border border-sky-500/40 bg-sky-500/10 px-2.5 py-1 text-sky-300"
            >
              get_random
            </button>
          </div>
          <div className="font-mono text-zinc-300">
            items: {JSON.stringify(rsItems)} | pos: {JSON.stringify(Object.fromEntries(rsItems.map((v, i) => [v, i])))}
          </div>
          <div className="font-mono text-emerald-300">{rsMsg}</div>
        </div>
      )}

      {design === 'median' && (
        <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            x=<input type="number" value={mfInput} onChange={(e) => setMfInput(e.target.value)} className="w-20 rounded border border-charcoal-600 bg-charcoal-900 px-2 py-1 font-mono" />
            <button
              type="button"
              onClick={() => setMfStream((p) => [...p, Number(mfInput) || 0])}
              className="rounded bg-amberlab-400 px-2.5 py-1 font-bold text-charcoal-950"
            >
              add(x)
            </button>
            <button
              type="button"
              onClick={() => setMfStream([1, 2, 5, 8])}
              className="rounded border border-charcoal-600 bg-charcoal-800 px-2.5 py-1 text-zinc-300"
            >
              Reset
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
            <div className="rounded border border-charcoal-700 bg-charcoal-900 p-2.5">
              <div className="text-zinc-400 mb-1">small (max-heap negated)</div>
              <div className="text-sky-300">[{smallHalf.map((v) => -v).join(', ')}] (max={smallHalf[0]})</div>
            </div>
            <div className="rounded border border-charcoal-700 bg-charcoal-900 p-2.5">
              <div className="text-zinc-400 mb-1">large (min-heap)</div>
              <div className="text-amberlab-400">[{largeHalf.join(', ')}] (min={largeHalf[0] ?? 'none'})</div>
            </div>
          </div>
          <div className="font-mono text-emerald-300">median() -&gt; {curMedian}</div>
        </div>
      )}
    </div>
  );
};
