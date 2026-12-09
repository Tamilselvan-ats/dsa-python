import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Gauge, Search } from 'lucide-react';
import { complexityEntries, pitfallsById } from '../../data/curriculum';
import { SourceRefBadge } from '../../components/ui/SourceRefBadge';
import { PythonRunnerPanel } from '../../components/editor/PythonRunnerPanel';
import type { ComplexityEntry } from '../../types/curriculum';

const CATEGORIES: Array<'All' | ComplexityEntry['category']> = [
  'All',
  'Lists',
  'Dictionaries',
  'Sets',
  'Strings',
  'Deques',
  'Heaps',
  'Binary search',
  'Sorting',
  'Standard library',
];

export const ReferencePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState<'All' | ComplexityEntry['category']>('All');
  const [selectedId, setSelectedId] = useState<string>(complexityEntries[0]?.id ?? '');

  const filtered = useMemo(() => {
    return complexityEntries.filter((entry) => {
      if (category !== 'All' && entry.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          entry.operation.toLowerCase().includes(q) ||
          entry.timeComplexity.toLowerCase().includes(q) ||
          entry.explanation.toLowerCase().includes(q) ||
          entry.note.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, query]);

  const selected =
    filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? complexityEntries[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Complexity Reference Centre</h1>
          <p className="text-sm text-zinc-400">
            Authoritative Chapter 9 Big-O operation tables, amortized vs worst-case notes, and hidden O(n²) traps
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search append(), pop(0), bisect_left..."
            aria-label="Search complexity operations"
            className="w-full rounded-lg border border-charcoal-600 bg-charcoal-900 pl-9 pr-3 py-1.5 text-xs text-zinc-100 focus:border-amberlab-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium ${
              category === cat
                ? 'bg-amberlab-400 text-charcoal-950 font-bold'
                : 'border border-charcoal-700 bg-charcoal-900 text-zinc-300 hover:bg-charcoal-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6">
        {/* Left: Searchable Operations Table */}
        <div className="overflow-hidden rounded-xl border border-charcoal-700 bg-charcoal-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-charcoal-850 text-zinc-400 border-b border-charcoal-700">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Operation</th>
                  <th className="px-3 py-2.5 font-semibold">Time</th>
                  <th className="px-3 py-2.5 font-semibold">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-800">
                {filtered.map((entry) => {
                  const active = selected?.id === entry.id;
                  return (
                    <tr
                      key={entry.id}
                      onClick={() => setSelectedId(entry.id)}
                      className={`cursor-pointer transition ${
                        active ? 'bg-amberlab-400/15' : 'hover:bg-charcoal-850'
                      }`}
                    >
                      <td className="px-3 py-2.5 font-mono font-medium text-zinc-100">
                        {entry.operation}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-amberlab-400">
                        {entry.timeComplexity}
                      </td>
                      <td className="px-3 py-2.5 text-zinc-400">{entry.category}</td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-zinc-500">
                      No matching operations found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Selected Operation Detail */}
        {selected && (
          <div className="space-y-4">
            <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amberlab-400">
                  <Gauge className="h-4 w-4" /> {selected.category}
                </span>
                <SourceRefBadge sourceRef={selected.sourceRef} compact />
              </div>

              <h2 className="font-mono text-lg font-bold text-zinc-100">{selected.operation}</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-2.5">
                  <div className="text-zinc-500">Time Complexity</div>
                  <div className="font-mono font-bold text-amberlab-400 mt-0.5">
                    {selected.timeComplexity}
                  </div>
                </div>
                <div className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-2.5">
                  <div className="text-zinc-500">Space Implication</div>
                  <div className="font-mono text-sky-300 mt-0.5">{selected.spaceImplication}</div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-zinc-200">{selected.explanation}</p>

              <div className="text-xs text-zinc-300">
                <span className="font-semibold text-emerald-400">DSA Scenario: </span>
                {selected.dsaScenario}
              </div>

              {selected.hiddenCostWarning && (
                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-rose-300">Hidden Complexity Cost: </span>
                    {selected.hiddenCostWarning}
                  </div>
                </div>
              )}

              {selected.relatedPitfallIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-zinc-400">Related Pitfalls:</span>
                  {selected.relatedPitfallIds.map((pid) => {
                    const p = pitfallsById.get(pid);
                    if (!p) return null;
                    return (
                      <Link
                        key={pid}
                        to={`/pitfalls?id=${pid}`}
                        className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-rose-300 hover:underline"
                      >
                        #{p.number} {p.title}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            <PythonRunnerPanel
              initialCode={selected.exampleCode}
              starterCode={selected.exampleCode}
              minHeight="130px"
              title={`Try: ${selected.operation}`}
            />
          </div>
        )}
      </div>
    </div>
  );
};
