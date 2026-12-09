import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clock, RotateCcw, AlertCircle } from 'lucide-react';
import { concepts, conceptsById, quizzes, quizzesById } from '../../data/curriculum';
import { useApp } from '../../app/providers/AppProvider';
import type { ConceptStatus } from '../../types/user';
import {
  computeAccuracy,
  createInitialMasteryRecord,
  isDueForRevision,
  isOverdueForRevision,
} from '../../features/revision/spacedRepetition';
import { PredictionCard } from '../../components/quiz/PredictionCard';

type FilterTab = 'all' | 'due' | 'overdue' | 'weak' | 'wrong' | 'bookmarked';

export const RevisionPage: React.FC = () => {
  const { progress, settings, overrideConceptStatus } = useApp();
  const [tab, setTab] = useState<FilterTab>('all');
  const [activeReviewConceptId, setActiveReviewConceptId] = useState<string | null>(null);

  const conceptRows = useMemo(() => {
    const now = Date.now();
    return concepts.map((c) => {
      const rec = progress.conceptMastery[c.id] ?? createInitialMasteryRecord(c.id);
      const accuracy = computeAccuracy(rec);
      const due = isDueForRevision(rec, now);
      const overdue = isOverdueForRevision(rec, now);
      const bookmarked = progress.bookmarks.some(
        (b) =>
          (b.targetType === 'concept' && b.targetId === c.id) ||
          (b.targetType === 'lesson' && b.targetId === c.lessonId),
      );
      return { concept: c, record: rec, accuracy, due, overdue, bookmarked };
    });
  }, [progress]);

  const wrongQuestions = useMemo(() => {
    const ids = new Set<string>();
    progress.quizAttempts.forEach((qa) => qa.wrongQuestionIds.forEach((qid) => ids.add(qid)));
    return Array.from(ids)
      .map((id) => quizzesById.get(id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [progress.quizAttempts]);

  const filtered = useMemo(() => {
    return conceptRows.filter((row) => {
      if (tab === 'due') return row.due;
      if (tab === 'overdue') return row.overdue;
      if (tab === 'weak')
        return (
          row.record.status === 'NEEDS_REVISION' ||
          (row.accuracy !== null && row.accuracy < 75)
        );
      if (tab === 'bookmarked') return row.bookmarked;
      return true;
    });
  }, [conceptRows, tab]);

  const activeQuestion = activeReviewConceptId
    ? quizzes.find((q) => q.conceptId === activeReviewConceptId)
    : undefined;

  const statusBadge = (status: ConceptStatus) => {
    const map: Record<ConceptStatus, string> = {
      NOT_STARTED: 'bg-charcoal-800 text-zinc-400',
      PRACTISING: 'bg-sky-500/15 text-sky-300',
      MASTERED: 'bg-emerald-500/15 text-emerald-300',
      NEEDS_REVISION: 'bg-rose-500/15 text-rose-300',
    };
    return (
      <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${map[status]}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Revision Centre &amp; Spaced Repetition</h1>
          <p className="text-sm text-zinc-400">
            Configurable schedule: {settings.revisionIntervals.join(' → ')} days · Wrong answers resurface early
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', `All Concepts (${conceptRows.length})`],
              ['due', `Due Today (${conceptRows.filter((r) => r.due).length})`],
              ['overdue', `Overdue (${conceptRows.filter((r) => r.overdue).length})`],
              ['weak', `Weak (${conceptRows.filter((r) => r.record.status === 'NEEDS_REVISION' || (r.accuracy !== null && r.accuracy < 75)).length})`],
              ['wrong', `Incorrect Questions (${wrongQuestions.length})`],
              ['bookmarked', `Bookmarked (${conceptRows.filter((r) => r.bookmarked).length})`],
            ] as [FilterTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                tab === id
                  ? 'bg-amberlab-400 text-charcoal-950 font-bold'
                  : 'border border-charcoal-700 bg-charcoal-900 text-zinc-300 hover:bg-charcoal-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {activeQuestion && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-amberlab-400">
              Quick Revision Drill: {conceptsById.get(activeReviewConceptId!)?.title}
            </span>
            <button
              type="button"
              onClick={() => setActiveReviewConceptId(null)}
              className="text-zinc-400 hover:text-zinc-200"
            >
              Close drill
            </button>
          </div>
          <PredictionCard question={activeQuestion} />
        </div>
      )}

      {tab === 'wrong' ? (
        wrongQuestions.length === 0 ? (
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-8 text-center text-sm text-zinc-400">
            No previously incorrect quiz questions recorded yet.
          </div>
        ) : (
          <div className="space-y-4">
            {wrongQuestions.map((q) => (
              <PredictionCard key={q.id} question={q} />
            ))}
          </div>
        )
      ) : (
        <div className="overflow-hidden rounded-xl border border-charcoal-700 bg-charcoal-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-charcoal-850 text-zinc-400 border-b border-charcoal-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Concept</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Accuracy / Attempts</th>
                  <th className="px-4 py-3 font-semibold">Last / Next Revision</th>
                  <th className="px-4 py-3 font-semibold">Override / Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-800">
                {filtered.map(({ concept, record, accuracy, due, overdue, bookmarked }) => (
                  <tr key={concept.id} className="hover:bg-charcoal-850/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/learn/${concept.chapterId}/${concept.lessonId}`}
                          className="font-semibold text-zinc-100 hover:text-amberlab-400"
                        >
                          {concept.title}
                        </Link>
                        {bookmarked && <Bookmark className="h-3 w-3 text-amberlab-400" />}
                      </div>
                      <p className="text-[11px] text-zinc-500 mt-0.5">{concept.summary}</p>
                    </td>
                    <td className="px-4 py-3">{statusBadge(record.status)}</td>
                    <td className="px-4 py-3 font-mono text-zinc-300">
                      {accuracy !== null ? `${accuracy}% (${record.correctCount}/${record.attempts})` : '0 attempts'}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-zinc-400">
                      <div>
                        Last:{' '}
                        {record.lastAttemptAt
                          ? new Date(record.lastAttemptAt).toLocaleDateString()
                          : '—'}
                      </div>
                      <div className={overdue ? 'text-rose-400 font-semibold' : due ? 'text-amberlab-400' : ''}>
                        {record.nextRevisionAt ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Next: {new Date(record.nextRevisionAt).toLocaleDateString()}
                          </span>
                        ) : (
                          'Not scheduled'
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Override mastery for ${concept.title}`}
                          value={record.status}
                          onChange={(e) =>
                            overrideConceptStatus(concept.id, e.target.value as ConceptStatus)
                          }
                          className="rounded border border-charcoal-600 bg-charcoal-950 px-2 py-1 text-[11px] text-zinc-200"
                        >
                          <option value="NOT_STARTED">NOT STARTED</option>
                          <option value="PRACTISING">PRACTISING</option>
                          <option value="MASTERED">MASTERED</option>
                          <option value="NEEDS_REVISION">NEEDS REVISION</option>
                        </select>

                        {quizzes.some((q) => q.conceptId === concept.id) && (
                          <button
                            type="button"
                            onClick={() => setActiveReviewConceptId(concept.id)}
                            className="inline-flex items-center gap-1 rounded bg-amberlab-400/15 border border-amberlab-400/40 px-2 py-1 text-[11px] font-semibold text-amberlab-400 hover:bg-amberlab-400/25"
                          >
                            <RotateCcw className="h-3 w-3" /> Drill
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                      <AlertCircle className="mx-auto h-5 w-5 mb-1 text-zinc-500" />
                      No concepts match this filter right now.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
