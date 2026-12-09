import React, { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { AlertOctagon, Bookmark, CheckCircle2, RotateCcw, Search } from 'lucide-react';
import { pitfalls } from '../../data/curriculum';
import type { PitfallCategory } from '../../types/curriculum';
import { useApp } from '../../app/providers/AppProvider';
import { SourceRefBadge } from '../../components/ui/SourceRefBadge';
import { PythonRunnerPanel } from '../../components/editor/PythonRunnerPanel';

const CATEGORIES: Array<'All' | PitfallCategory> = [
  'All',
  'Mutability bugs',
  'Dictionary and set bugs',
  'Recursion bugs',
  'Sorting bugs',
  'Collection mistakes',
  'Complexity traps',
  'OOP mistakes',
];

export const PitfallsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    progress,
    togglePitfallUnderstood,
    toggleBookmark,
    isBookmarked,
    markConceptForRevision,
  } = useApp();

  const [category, setCategory] = useState<'All' | PitfallCategory>('All');
  const [query, setQuery] = useState('');
  const selectedIdParam = searchParams.get('id');

  const filtered = useMemo(() => {
    return pitfalls.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.symptom.toLowerCase().includes(q) ||
          p.whyItHappens.toLowerCase().includes(q) ||
          p.originalWhatGoesWrong.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, query]);

  const active =
    filtered.find((p) => p.id === selectedIdParam) ?? filtered[0] ?? pitfalls[0];

  const understoodCount = progress.understoodPitfallIds.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">
            Pitfall Library — Hall of Fame (All 26 Bugs)
          </h1>
          <p className="text-sm text-zinc-400">
            {understoodCount} / {pitfalls.length} pitfalls marked understood · Extracted directly from Chapter 10
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search [[0]*m]*n, nonlocal, heapq..."
            aria-label="Search pitfalls"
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

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        {/* Left List of 26 Pitfalls */}
        <div className="max-h-[75vh] overflow-y-auto rounded-xl border border-charcoal-700 bg-charcoal-900 divide-y divide-charcoal-800">
          {filtered.map((p) => {
            const isSelected = active?.id === p.id;
            const understood = progress.understoodPitfallIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSearchParams({ id: p.id })}
                className={`w-full text-left px-3.5 py-3 transition ${
                  isSelected ? 'bg-amberlab-400/15' : 'hover:bg-charcoal-850'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-amberlab-400">
                    #{p.number} · {p.category}
                  </span>
                  {understood && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                </div>
                <div className="mt-1 font-mono text-xs font-semibold text-zinc-100">
                  {p.title}
                </div>
                <p className="mt-0.5 text-[11px] text-zinc-400 line-clamp-1">
                  {p.originalWhatGoesWrong}
                </p>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="p-6 text-center text-xs text-zinc-500">
              No pitfalls match your filter.
            </div>
          )}
        </div>

        {/* Right Interactive Pitfall Detail */}
        {active && (
          <div className="space-y-4">
            <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertOctagon className="h-5 w-5 text-rose-400" />
                  <span className="rounded bg-rose-500/15 px-2 py-0.5 text-xs font-semibold text-rose-300">
                    #{active.number} · {active.category}
                  </span>
                  <SourceRefBadge sourceRef={active.sourceRef} compact />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        targetType: 'pitfall',
                        targetId: active.id,
                        title: `#${active.number} ${active.title}`,
                      })
                    }
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs ${
                      isBookmarked('pitfall', active.id)
                        ? 'border-amberlab-400 bg-amberlab-400/15 text-amberlab-400'
                        : 'border-charcoal-600 bg-charcoal-850 text-zinc-300'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>{isBookmarked('pitfall', active.id) ? 'Bookmarked' : 'Bookmark'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => markConceptForRevision('con-aliasing')}
                    className="inline-flex items-center gap-1 rounded-lg border border-charcoal-600 bg-charcoal-850 px-2.5 py-1 text-xs text-zinc-300 hover:bg-charcoal-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-amberlab-400" /> Add to revision
                  </button>

                  <button
                    type="button"
                    onClick={() => togglePitfallUnderstood(active.id, active.title)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold ${
                      progress.understoodPitfallIds.includes(active.id)
                        ? 'bg-emerald-500 text-charcoal-950'
                        : 'bg-amberlab-400 text-charcoal-950 hover:bg-amberlab-300'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {progress.understoodPitfallIds.includes(active.id)
                        ? 'Understood'
                        : 'Mark understood'}
                    </span>
                  </button>
                </div>
              </div>

              <h2 className="font-mono text-xl font-bold text-zinc-100">{active.title}</h2>

              <div className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 text-xs space-y-1">
                <div>
                  <span className="font-semibold text-amberlab-400">Symptom: </span>
                  <span className="text-zinc-200">{active.symptom}</span>
                </div>
                <div>
                  <span className="font-semibold text-zinc-400">Source summary: </span>
                  <span className="text-zinc-300">{active.originalWhatGoesWrong}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-lg border border-rose-500/40 bg-rose-950/20 p-3 space-y-2">
                  <div className="font-bold uppercase tracking-wider text-rose-400">
                    Incorrect Code
                  </div>
                  <pre className="overflow-x-auto font-mono text-zinc-200">{active.incorrectCode}</pre>
                  <div>
                    <span className="font-semibold text-zinc-400">Expected: </span>
                    <span className="font-mono text-emerald-300">{active.expectedBehavior}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-rose-400">Actual: </span>
                    <span className="font-mono text-rose-300">{active.actualBehavior}</span>
                  </div>
                </div>

                <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 p-3 space-y-2">
                  <div className="font-bold uppercase tracking-wider text-emerald-400">
                    Corrected Code ({active.originalFix})
                  </div>
                  <pre className="overflow-x-auto font-mono text-zinc-200">{active.correctedCode}</pre>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="font-bold text-amberlab-400">Why it happens: </span>
                  <span className="text-zinc-200">{active.whyItHappens}</span>
                </div>
                <div>
                  <span className="font-bold text-sky-300">How to avoid in interviews: </span>
                  <span className="text-zinc-200">{active.interviewAvoidanceTip}</span>
                </div>
                <div>
                  <Link
                    to={`/learn/${active.relatedChapterId}`}
                    className="text-amberlab-400 hover:underline font-medium"
                  >
                    Review Chapter {active.relatedChapterId.replace('ch', '')} →
                  </Link>
                </div>
              </div>
            </div>

            <PythonRunnerPanel
              initialCode={active.smallTestCode}
              starterCode={active.smallTestCode}
              minHeight="130px"
              title={`Verify Fix for Pitfall #${active.number}`}
            />
          </div>
        )}
      </div>
    </div>
  );
};
