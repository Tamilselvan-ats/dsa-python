import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Clock, Trash2, Bookmark, StickyNote } from 'lucide-react';
import {
  chapters,
  concepts,
  conceptsById,
  exercises,
  getLessonsForChapter,
  lessons,
} from '../../data/curriculum';
import { useApp } from '../../app/providers/AppProvider';
import { computeAccuracy } from '../../features/revision/spacedRepetition';

export const AnalyticsPage: React.FC = () => {
  const { progress, deleteNote, toggleBookmark } = useApp();
  const [noteQuery, setNoteQuery] = useState('');

  const analytics = useMemo(() => {
    const masteredLessons = Object.values(progress.lessonProgress).filter((l) => l.mastered).length;
    const totalTimeSec = Object.values(progress.lessonProgress).reduce(
      (sum, l) => sum + l.timeSpentSeconds,
      0,
    );
    const totalAttemptsEx = Object.values(progress.exerciseAttempts).length;
    const solvedEx = Object.values(progress.exerciseAttempts).filter((e) => e.solved).length;
    const codingSuccessRate = totalAttemptsEx > 0 ? Math.round((solvedEx / totalAttemptsEx) * 100) : null;

    const quizSum = progress.quizAttempts.reduce(
      (acc, q) => ({ s: acc.s + q.score, t: acc.t + q.total }),
      { s: 0, t: 0 },
    );
    const quizAcc = quizSum.t > 0 ? Math.round((quizSum.s / quizSum.t) * 100) : null;

    const chapterStats = chapters.map((ch) => {
      const chLessons = getLessonsForChapter(ch.id);
      const done = chLessons.filter((l) => progress.lessonProgress[l.id]?.mastered).length;
      const visited = chLessons.filter((l) => Boolean(progress.lessonProgress[l.id])).length;
      const pct = chLessons.length ? Math.round((done / chLessons.length) * 100) : 0;
      return { ch, done, visited, total: chLessons.length, pct };
    });

    const masteryCounts = {
      MASTERED: Object.values(progress.conceptMastery).filter((m) => m.status === 'MASTERED').length,
      PRACTISING: Object.values(progress.conceptMastery).filter((m) => m.status === 'PRACTISING').length,
      NEEDS_REVISION: Object.values(progress.conceptMastery).filter((m) => m.status === 'NEEDS_REVISION').length,
      NOT_STARTED:
        concepts.length -
        Object.values(progress.conceptMastery).filter((m) => m.status !== 'NOT_STARTED').length,
    };

    const weakest = Object.values(progress.conceptMastery)
      .map((m) => ({
        concept: conceptsById.get(m.conceptId),
        record: m,
        acc: computeAccuracy(m),
      }))
      .filter((x) => x.acc !== null)
      .sort((a, b) => (a.acc ?? 100) - (b.acc ?? 100))
      .slice(0, 6);

    return {
      masteredLessons,
      totalTimeMin: Math.round(totalTimeSec / 60),
      solvedEx,
      totalAttemptsEx,
      codingSuccessRate,
      quizAcc,
      chapterStats,
      masteryCounts,
      weakest,
    };
  }, [progress]);

  const filteredNotes = progress.notes.filter(
    (n) =>
      !noteQuery.trim() ||
      n.title.toLowerCase().includes(noteQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(noteQuery.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Progress Analytics, Notes &amp; Bookmarks</h1>
        <p className="text-sm text-zinc-400">
          Every metric below is computed strictly from your recorded local learning events
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4">
          <div className="text-xs text-zinc-400">Overall Lesson Mastery</div>
          <div className="mt-1 text-2xl font-bold font-mono text-amberlab-400">
            {lessons.length ? Math.round((analytics.masteredLessons / lessons.length) * 100) : 0}%
          </div>
          <div className="text-[11px] text-zinc-500">
            {analytics.masteredLessons} / {lessons.length} lessons
          </div>
        </div>

        <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4">
          <div className="text-xs text-zinc-400">Quiz Accuracy</div>
          <div className="mt-1 text-2xl font-bold font-mono text-sky-300">
            {analytics.quizAcc !== null ? `${analytics.quizAcc}%` : '—'}
          </div>
          <div className="text-[11px] text-zinc-500">
            {progress.quizAttempts.length} quizzes completed
          </div>
        </div>

        <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4">
          <div className="text-xs text-zinc-400">Coding Success Rate</div>
          <div className="mt-1 text-2xl font-bold font-mono text-emerald-300">
            {analytics.codingSuccessRate !== null ? `${analytics.codingSuccessRate}%` : '—'}
          </div>
          <div className="text-[11px] text-zinc-500">
            {analytics.solvedEx} solved / {exercises.length} total
          </div>
        </div>

        <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4">
          <div className="text-xs text-zinc-400 flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> Time Spent Learning
          </div>
          <div className="mt-1 text-2xl font-bold font-mono text-zinc-100">
            {analytics.totalTimeMin}m
          </div>
          <div className="text-[11px] text-zinc-500">
            {progress.activeDates.length} active study days
          </div>
        </div>
      </div>

      {/* Chapter-by-Chapter Heatmap & Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-zinc-100">
            <BarChart3 className="h-4 w-4 text-amberlab-400" />
            <span>Chapter-by-Chapter Progress Heatmap</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {analytics.chapterStats.map(({ ch, done, visited, total, pct }) => {
              const bg =
                pct === 100
                  ? 'border-emerald-500/60 bg-emerald-500/20'
                  : pct > 0
                    ? 'border-amberlab-400/50 bg-amberlab-400/15'
                    : visited > 0
                      ? 'border-sky-500/40 bg-sky-500/10'
                      : 'border-charcoal-700 bg-charcoal-950';
              return (
                <Link
                  key={ch.id}
                  to={`/learn/${ch.id}`}
                  className={`rounded-lg border p-3 transition hover:border-amberlab-400 ${bg}`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="font-bold text-amberlab-400">Ch {ch.number}</span>
                    <span className="text-zinc-200">{pct}%</span>
                  </div>
                  <div className="mt-1 truncate text-xs font-medium text-zinc-100">{ch.title}</div>
                  <div className="mt-1 text-[10px] text-zinc-400">
                    {done}/{total} mastered · {visited} visited
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Topic Mastery SVG Distribution + Weakest Concepts */}
        <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
          <h2 className="text-sm font-bold text-zinc-100">Topic Mastery Distribution</h2>
          <svg viewBox="0 0 400 110" className="w-full h-28" role="img" aria-label="Concept mastery chart">
            {(
              [
                ['Mastered', analytics.masteryCounts.MASTERED, '#34d399', 10],
                ['Practising', analytics.masteryCounts.PRACTISING, '#38bdf8', 35],
                ['Needs Revision', analytics.masteryCounts.NEEDS_REVISION, '#fb7185', 60],
                ['Not Started', analytics.masteryCounts.NOT_STARTED, '#52525b', 85],
              ] as [string, number, string, number][]
            ).map(([label, count, color, y]) => {
              const barW = concepts.length ? Math.round((count / concepts.length) * 230) : 0;
              return (
                <g key={label}>
                  <text x="0" y={y + 12} fill="#d4d4d8" fontSize="11" fontFamily="sans-serif">
                    {label}
                  </text>
                  <rect x="115" y={y} width="230" height="16" rx="4" fill="#1c212b" />
                  <rect x="115" y={y} width={barW} height="16" rx="4" fill={color} />
                  <text x="355" y={y + 12} fill="#f4f4f5" fontSize="11" fontFamily="monospace">
                    {count}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="border-t border-charcoal-800 pt-3 space-y-2">
            <h3 className="text-xs font-semibold text-zinc-400">Weakest Concepts (by Accuracy)</h3>
            {analytics.weakest.length === 0 ? (
              <p className="text-xs text-zinc-500">No assessment attempts yet.</p>
            ) : (
              analytics.weakest.map((w) => (
                <div
                  key={w.record.conceptId}
                  className="flex items-center justify-between text-xs rounded bg-charcoal-950 px-3 py-1.5 border border-charcoal-800"
                >
                  <span className="text-zinc-200">{w.concept?.title ?? w.record.conceptId}</span>
                  <span className="font-mono text-amberlab-400">{w.acc}%</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Bookmarks & Personal Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
          <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-amberlab-400" /> Saved Bookmarks ({progress.bookmarks.length})
          </h2>
          {progress.bookmarks.length === 0 ? (
            <p className="text-xs text-zinc-500">Bookmark lessons, pitfalls, or exercises to revisit them quickly here.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {progress.bookmarks.map((bm) => {
                const route =
                  bm.targetType === 'lesson'
                    ? `/learn/${bm.targetId.split('-')[0]}/${bm.targetId}`
                    : bm.targetType === 'pitfall'
                      ? `/pitfalls?id=${bm.targetId}`
                      : bm.targetType === 'exercise'
                        ? `/practice/${bm.targetId}`
                        : '/learn';
                return (
                  <li
                    key={bm.id}
                    className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 px-3 py-2"
                  >
                    <Link to={route} className="font-medium text-zinc-100 hover:text-amberlab-400">
                      <span className="mr-2 uppercase text-[10px] text-amberlab-400">
                        {bm.targetType}
                      </span>
                      {bm.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        toggleBookmark({
                          targetType: bm.targetType,
                          targetId: bm.targetId,
                          title: bm.title,
                        })
                      }
                      aria-label="Remove bookmark"
                      className="text-zinc-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <StickyNote className="h-4 w-4 text-amberlab-400" /> Personal Notes &amp; Snippets ({progress.notes.length})
            </h2>
            <input
              type="text"
              value={noteQuery}
              onChange={(e) => setNoteQuery(e.target.value)}
              placeholder="Filter notes..."
              aria-label="Filter personal notes"
              className="rounded border border-charcoal-600 bg-charcoal-950 px-2 py-1 text-xs text-zinc-100"
            />
          </div>
          {filteredNotes.length === 0 ? (
            <p className="text-xs text-zinc-500">No personal notes or snippets saved yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {filteredNotes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amberlab-400">{n.title}</span>
                    <button
                      type="button"
                      onClick={() => deleteNote(n.id)}
                      aria-label={`Delete note ${n.title}`}
                      className="text-zinc-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-zinc-300 whitespace-pre-line">{n.content}</p>
                  {n.codeSnippet && (
                    <pre className="overflow-x-auto rounded bg-charcoal-900 p-2 font-mono text-[11px] text-zinc-200">
                      {n.codeSnippet}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
