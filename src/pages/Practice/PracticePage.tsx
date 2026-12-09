import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Code2,
  Eye,
  Lightbulb,
  Play,
  Send,
  ChevronLeft,
  Bookmark,
} from 'lucide-react';
import { exercises, exercisesById } from '../../data/curriculum';
import { useApp } from '../../app/providers/AppProvider';
import { PythonCodeEditor } from '../../components/editor/PythonCodeEditor';
import { pythonRunner, type PythonExecutionResult } from '../../features/execution/pythonRunner';
import { TutorPanel } from '../../components/lesson/TutorPanel';

export const PracticePage: React.FC = () => {
  const { exerciseId } = useParams<{ exerciseId?: string }>();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('q') ?? '';

  const { progress, recordExerciseAttempt, toggleBookmark, isBookmarked } = useApp();

  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [query, setQuery] = useState(initialSearch);

  const activeExercise = exerciseId ? exercisesById.get(exerciseId) : undefined;

  const filtered = useMemo(() => {
    return exercises.filter((ex) => {
      if (difficultyFilter !== 'All' && ex.difficulty !== difficultyFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          ex.title.toLowerCase().includes(q) ||
          ex.foundationTopic.toLowerCase().includes(q) ||
          ex.problemStatement.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [difficultyFilter, query]);

  if (activeExercise) {
    return (
      <ExerciseWorkspace
        exerciseId={activeExercise.id}
        recordAttempt={recordExerciseAttempt}
        attempt={progress.exerciseAttempts[activeExercise.id]}
        bookmarked={isBookmarked('exercise', activeExercise.id)}
        onToggleBookmark={() =>
          toggleBookmark({
            targetType: 'exercise',
            targetId: activeExercise.id,
            title: activeExercise.title,
          })
        }
      />
    );
  }

  const solvedCount = Object.values(progress.exerciseAttempts).filter((a) => a.solved).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Coding Practice Arena</h1>
          <p className="text-sm text-zinc-400">
            {solvedCount} / {exercises.length} challenges solved · Isolated Pyodide test grading
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter problems or foundations..."
            aria-label="Filter coding exercises"
            className="rounded-lg border border-charcoal-600 bg-charcoal-900 px-3 py-1.5 text-xs text-zinc-100 focus:border-amberlab-400 focus:outline-none"
          />
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficultyFilter(diff)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                difficultyFilter === diff
                  ? 'bg-amberlab-400 text-charcoal-950 font-bold'
                  : 'border border-charcoal-700 bg-charcoal-900 text-zinc-300 hover:bg-charcoal-800'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((ex) => {
          const att = progress.exerciseAttempts[ex.id];
          const diffColor =
            ex.difficulty === 'Beginner'
              ? 'text-emerald-300 bg-emerald-500/15'
              : ex.difficulty === 'Intermediate'
                ? 'text-amberlab-400 bg-amberlab-400/15'
                : 'text-rose-300 bg-rose-500/15';

          return (
            <Link
              key={ex.id}
              to={`/practice/${ex.id}`}
              className="group flex flex-col justify-between rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 transition hover:border-amberlab-400/60"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${diffColor}`}>
                    {ex.difficulty}
                  </span>
                  {att?.solved ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Solved
                    </span>
                  ) : att ? (
                    <span className="text-[11px] text-amberlab-400">
                      Attempted ({att.passedTests}/{att.totalTests})
                    </span>
                  ) : null}
                </div>
                <h2 className="text-base font-bold text-zinc-100 group-hover:text-amberlab-300">
                  {ex.title}
                </h2>
                <p className="text-xs text-zinc-400 line-clamp-2">{ex.problemStatement}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-charcoal-800 pt-2.5 text-[11px] text-zinc-400">
                <span>{ex.foundationTopic}</span>
                <span className="text-amberlab-400 group-hover:underline">Solve →</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

interface WorkspaceProps {
  exerciseId: string;
  attempt: ReturnType<typeof useApp>['progress']['exerciseAttempts'][string] | undefined;
  recordAttempt: ReturnType<typeof useApp>['recordExerciseAttempt'];
  bookmarked: boolean;
  onToggleBookmark: () => void;
}

const ExerciseWorkspace: React.FC<WorkspaceProps> = ({
  exerciseId,
  attempt,
  recordAttempt,
  bookmarked,
  onToggleBookmark,
}) => {
  const exercise = exercisesById.get(exerciseId)!;
  const [code, setCode] = useState(attempt?.lastCode ?? exercise.starterCode);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PythonExecutionResult | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    setCode(attempt?.lastCode ?? exercise.starterCode);
    setResult(null);
    setRevealedHints(0);
    setShowSolution(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseId]);

  const executeTests = async (includeHidden: boolean) => {
    setRunning(true);
    const tests = [
      ...exercise.visibleTests.map((t) => ({
        id: t.id,
        description: t.description,
        assertionCode: t.assertionCode,
      })),
      ...(includeHidden
        ? exercise.hiddenTests.map((t) => ({
            id: t.id,
            description: `Hidden: ${t.description}`,
            assertionCode: t.assertionCode,
          }))
        : []),
    ];

    const res = await pythonRunner.runPython({ code, tests, timeoutMs: 5000 });
    setResult(res);
    setRunning(false);

    if (includeHidden) {
      const passedCount = res.testResults.filter((t) => t.passed).length;
      const allPassed =
        !res.error && res.testResults.length === tests.length && passedCount === tests.length;
      recordAttempt(
        exercise.id,
        exercise.title,
        exercise.conceptIds,
        allPassed,
        code,
        passedCount,
        tests.length,
        res.durationMs,
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/practice"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amberlab-400 hover:underline"
        >
          <ChevronLeft className="h-4 w-4" /> All Coding Exercises
        </Link>

        <button
          type="button"
          onClick={onToggleBookmark}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs ${
            bookmarked
              ? 'border-amberlab-400 bg-amberlab-400/15 text-amberlab-400'
              : 'border-charcoal-600 bg-charcoal-900 text-zinc-300'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Problem Statement, Hints & Solution */}
        <div className="space-y-4">
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-amberlab-400/15 px-2 py-0.5 text-xs font-bold text-amberlab-400">
                {exercise.difficulty}
              </span>
              <span className="rounded bg-charcoal-800 px-2 py-0.5 text-xs text-zinc-300">
                {exercise.foundationTopic}
              </span>
              <Link
                to={`/learn/${exercise.chapterId}`}
                className="text-xs text-sky-300 hover:underline"
              >
                Related chapter →
              </Link>
            </div>

            <h1 className="text-xl font-bold text-zinc-100">{exercise.title}</h1>
            <p className="text-sm leading-relaxed text-zinc-200 whitespace-pre-line">
              {exercise.problemStatement}
            </p>
            <div className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 font-mono text-xs text-zinc-300">
              <div className="text-[10px] font-sans font-bold uppercase tracking-wider text-zinc-500 mb-1">
                Input / Output Example
              </div>
              {exercise.inputOutputSpec}
            </div>
            <p className="text-[11px] text-zinc-500">{exercise.statementSourceNote}</p>
          </div>

          {/* Visible Tests */}
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Visible Test Cases ({exercise.visibleTests.length}) + Hidden ({exercise.hiddenTests.length})
            </h2>
            {exercise.visibleTests.map((vt) => (
              <div
                key={vt.id}
                className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-2.5 font-mono text-xs text-zinc-300"
              >
                <div className="text-zinc-400 font-sans mb-1">{vt.description}</div>
                <div>Call: {vt.callExpression}</div>
                <div className="text-emerald-300">Expected: {vt.expectedDisplay}</div>
              </div>
            ))}
          </div>

          {/* Progressive 4-Tier Hint System */}
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amberlab-400">
                <Lightbulb className="h-4 w-4" /> Progressive Hints ({revealedHints}/4)
              </div>
              {revealedHints < 4 && (
                <button
                  type="button"
                  onClick={() => setRevealedHints((h) => Math.min(4, h + 1))}
                  className="rounded-md border border-amberlab-400/50 bg-amberlab-400/10 px-2.5 py-1 text-xs font-medium text-amberlab-400 hover:bg-amberlab-400/20"
                >
                  Reveal Hint {revealedHints + 1}
                </button>
              )}
            </div>

            {revealedHints === 0 ? (
              <p className="text-xs text-zinc-500">
                Hints unlock one step at a time: conceptual direction → pattern → algorithmic guidance → pseudocode.
              </p>
            ) : (
              <div className="space-y-2">
                {exercise.hints.slice(0, revealedHints).map((h, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-2.5 text-xs text-zinc-200 whitespace-pre-line"
                  >
                    <span className="font-bold text-amberlab-400">Hint {i + 1}: </span>
                    {h}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Solution & Complexity */}
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3">
            <button
              type="button"
              onClick={() => setShowSolution((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-amberlab-400"
            >
              <Eye className="h-4 w-4" />
              <span>{showSolution ? 'Hide Reference Solution' : 'Reveal Reference Solution & Complexity'}</span>
            </button>

            {showSolution && (
              <div className="space-y-3 pt-1 text-xs">
                <div className="flex flex-wrap gap-3 font-mono">
                  <span className="rounded bg-charcoal-850 px-2.5 py-1 text-emerald-300">
                    Time: {exercise.timeComplexity}
                  </span>
                  <span className="rounded bg-charcoal-850 px-2.5 py-1 text-sky-300">
                    Space: {exercise.spaceComplexity}
                  </span>
                </div>
                <p className="text-zinc-300">{exercise.solutionExplanation}</p>
                <pre className="overflow-x-auto rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 font-mono text-zinc-100">
                  {exercise.solutionCode}
                </pre>
              </div>
            )}
          </div>

          <TutorPanel context={{ exercise }} title="Exercise Tutor" />
        </div>

        {/* Right: CodeMirror Editor + Test Runner */}
        <div className="space-y-4">
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal-700 bg-charcoal-850 px-3 py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                <Code2 className="h-4 w-4 text-amberlab-400" />
                <span>Solution Editor ({exercise.functionName})</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCode(exercise.starterCode)}
                  className="rounded border border-charcoal-600 bg-charcoal-800 px-2.5 py-1 text-xs text-zinc-300 hover:bg-charcoal-700"
                >
                  Reset
                </button>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void executeTests(false)}
                  className="inline-flex items-center gap-1 rounded-lg border border-amberlab-400/60 bg-amberlab-400/10 px-3 py-1 text-xs font-semibold text-amberlab-400 hover:bg-amberlab-400/20 disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" /> Run
                </button>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void executeTests(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-amberlab-400 px-3 py-1 text-xs font-bold text-charcoal-950 hover:bg-amberlab-300 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" /> Submit
                </button>
              </div>
            </div>

            <div className="p-3">
              <PythonCodeEditor
                value={code}
                onChange={setCode}
                onRun={() => void executeTests(false)}
                minHeight="320px"
                ariaLabel={`Code editor for ${exercise.title}`}
              />
            </div>

            {result && (
              <div className="border-t border-charcoal-700 bg-charcoal-950 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-200">
                    Execution Results ({result.durationMs}ms)
                  </span>
                  {result.testResults.length > 0 && (
                    <span
                      className={`font-semibold ${
                        !result.error && result.testResults.every((t) => t.passed)
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {result.testResults.filter((t) => t.passed).length}/{result.testResults.length} Passed
                    </span>
                  )}
                </div>

                {result.error && (
                  <pre className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 font-mono text-xs text-rose-300 whitespace-pre-wrap">
                    {result.error}
                  </pre>
                )}

                {result.stdout && (
                  <pre className="rounded-lg border border-charcoal-700 bg-charcoal-900 p-2.5 font-mono text-xs text-zinc-300 whitespace-pre-wrap">
                    stdout: {result.stdout}
                  </pre>
                )}

                <div className="space-y-1.5">
                  {result.testResults.map((t) => (
                    <div
                      key={t.id}
                      className={`rounded-lg border px-3 py-2 text-xs ${
                        t.passed
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                      }`}
                    >
                      <span className="font-bold">{t.passed ? 'PASS' : 'FAIL'}</span>: {t.description}
                      {t.error && <div className="mt-1 font-mono text-[11px]">{t.error}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
