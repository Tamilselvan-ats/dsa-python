import React, { useEffect, useMemo, useState } from 'react';
import { Award, Clock, Play, RotateCcw, CheckCircle2, XCircle, Briefcase } from 'lucide-react';
import { chapters, exercises, quizzes } from '../../data/curriculum';
import type { PredictionQuestion } from '../../types/curriculum';
import { useApp } from '../../app/providers/AppProvider';
import { PredictionCard } from '../../components/quiz/PredictionCard';
import { PythonCodeEditor } from '../../components/editor/PythonCodeEditor';
import { pythonRunner, type PythonExecutionResult } from '../../features/execution/pythonRunner';

type QuizMode =
  | 'official'
  | 'chapter'
  | 'mixed'
  | 'timed'
  | 'prediction'
  | 'debugging'
  | 'complexity'
  | 'coding'
  | 'mock';

export const QuizzesPage: React.FC = () => {
  const { progress, recordQuizAttempt, recordExerciseAttempt } = useApp();
  const [mode, setMode] = useState<QuizMode>('official');
  const [chapterFilter, setChapterFilter] = useState('ch1');

  // Session state
  const [activeSession, setActiveSession] = useState(false);
  const [questions, setQuestions] = useState<PredictionQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [sessionDone, setSessionDone] = useState(false);
  const [startedAt, setStartedAt] = useState(0);

  // Mock Interview state
  const mockExercises = useMemo(
    () => exercises.filter((e) => e.difficulty !== 'Beginner').slice(0, 8),
    [],
  );
  const [mockIdx, setMockIdx] = useState(0);
  const [mockApproach, setMockApproach] = useState('');
  const [mockCode, setMockCode] = useState(mockExercises[0]?.starterCode ?? '');
  const [mockEdgeCases, setMockEdgeCases] = useState('');
  const [mockComplexity, setMockComplexity] = useState('');
  const [mockTestRes, setMockTestRes] = useState<PythonExecutionResult | null>(null);
  const [mockRunning, setMockRunning] = useState(false);
  const [mockSubmitted, setMockSubmitted] = useState(false);

  useEffect(() => {
    if (!activeSession || mode !== 'timed' || sessionDone) return;
    if (secondsLeft <= 0) {
      finishSession();
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSession, mode, secondsLeft, sessionDone]);

  const buildQuestions = (selectedMode: QuizMode): PredictionQuestion[] => {
    if (selectedMode === 'official') return quizzes.filter((q) => q.isOriginalSource);
    if (selectedMode === 'chapter') return quizzes.filter((q) => q.chapterId === chapterFilter);
    if (selectedMode === 'prediction') return quizzes.filter((q) => q.type === 'predict-output');
    if (selectedMode === 'debugging')
      return quizzes.filter((q) => q.type === 'find-bug' || q.type === 'identify-error');
    if (selectedMode === 'complexity') return quizzes.filter((q) => q.type === 'time-complexity');
    // mixed / timed
    return [...quizzes].sort(() => Math.random() - 0.5).slice(0, 10);
  };

  const startSession = (selectedMode: QuizMode = mode) => {
    const qs = buildQuestions(selectedMode);
    setQuestions(qs.length ? qs : quizzes.slice(0, 5));
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(180);
    setSessionDone(false);
    setStartedAt(Date.now());
    setActiveSession(true);
  };

  const finishSession = () => {
    if (sessionDone) return;
    setSessionDone(true);
    const total = questions.length;
    const score = questions.filter((q) => answers[q.id]).length;
    const wrongIds = questions.filter((q) => !answers[q.id]).map((q) => q.id);
    const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    recordQuizAttempt(
      {
        mode,
        chapterId: mode === 'chapter' ? chapterFilter : 'mixed',
        score,
        total,
        durationSeconds,
        questionIds: questions.map((q) => q.id),
        wrongQuestionIds: wrongIds,
      },
      questions.map((q) => ({ conceptId: q.conceptId, correct: Boolean(answers[q.id]) })),
    );
  };

  const activeMock = mockExercises[mockIdx] ?? exercises[0];

  const handleRunMock = async () => {
    setMockRunning(true);
    const tests = [
      ...activeMock.visibleTests.map((t) => ({
        id: t.id,
        description: t.description,
        assertionCode: t.assertionCode,
      })),
      ...activeMock.hiddenTests.map((t) => ({
        id: t.id,
        description: `Hidden: ${t.description}`,
        assertionCode: t.assertionCode,
      })),
    ];
    const res = await pythonRunner.runPython({ code: mockCode, tests, timeoutMs: 5000 });
    setMockTestRes(res);
    setMockRunning(false);
    setMockSubmitted(true);

    const passed = res.testResults.filter((t) => t.passed).length;
    recordExerciseAttempt(
      activeMock.id,
      activeMock.title,
      activeMock.conceptIds,
      !res.error && passed === tests.length,
      mockCode,
      passed,
      tests.length,
      res.durationMs,
    );
  };

  const mockBreakdown = useMemo(() => {
    if (!mockSubmitted || !mockTestRes) return null;
    const totalT = Math.max(1, mockTestRes.testResults.length);
    const passedT = mockTestRes.testResults.filter((t) => t.passed).length;
    const testsPass = !mockTestRes.error && passedT === totalT;
    return {
      conceptual: mockApproach.trim().length > 25 ? 'Clear approach written' : 'Brief / needs clearer steps',
      correctness: `${passedT}/${totalT} test cases passed${testsPass ? ' (All green)' : ''}`,
      edgeCases: mockEdgeCases.trim().length > 15 ? 'Edge cases explicitly checked' : 'Missing edge-case checklist',
      complexity: mockComplexity.trim().length > 10 ? `Stated (${activeMock.timeComplexity} / ${activeMock.spaceComplexity} ref)` : 'Complexity not stated',
      syntaxFluency: mockTestRes.error?.includes('SyntaxError') ? 'Syntax error caught during run' : 'Valid Python syntax',
    };
  }, [mockSubmitted, mockTestRes, mockApproach, mockEdgeCases, mockComplexity, activeMock]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Quizzes, Output Prediction &amp; Mock Interviews</h1>
        <p className="text-sm text-zinc-400">
          23 official source questions, supplementary prediction/debugging drills, and structured mock interview mode
        </p>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['official', 'Official Source Quiz (23)'],
            ['chapter', 'Chapter Quiz'],
            ['mixed', 'Mixed-Topic Quiz'],
            ['timed', 'Timed Assessment'],
            ['prediction', 'Output Prediction'],
            ['debugging', 'Debugging & Errors'],
            ['complexity', 'Complexity Test'],
            ['mock', 'Mock Interview Mode'],
          ] as [QuizMode, string][]
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setActiveSession(false);
              setSessionDone(false);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              mode === m
                ? 'bg-amberlab-400 text-charcoal-950 font-bold'
                : 'border border-charcoal-700 bg-charcoal-900 text-zinc-300 hover:bg-charcoal-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Mock Interview Mode */}
      {mode === 'mock' ? (
        <div className="space-y-5">
          <div className="rounded-xl border border-amberlab-400/30 bg-amberlab-400/5 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-zinc-200">
              <Briefcase className="h-4 w-4 text-amberlab-400 shrink-0" />
              <span>
                Structured self-assessment flow (Explain → Implement → Edge Cases → Complexity). Does not simulate an actual Google interview or provide an official hiring score.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label="Choose mock interview question"
                value={mockIdx}
                onChange={(e) => {
                  const nextI = Number(e.target.value);
                  setMockIdx(nextI);
                  setMockCode(mockExercises[nextI].starterCode);
                  setMockApproach('');
                  setMockEdgeCases('');
                  setMockComplexity('');
                  setMockTestRes(null);
                  setMockSubmitted(false);
                }}
                className="rounded-lg border border-charcoal-600 bg-charcoal-900 px-2.5 py-1 text-xs text-zinc-100"
              >
                {mockExercises.map((ex, i) => (
                  <option key={ex.id} value={i}>
                    {ex.title} ({ex.difficulty})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
                <span className="rounded bg-amberlab-400/15 px-2 py-0.5 text-xs font-bold text-amberlab-400">
                  {activeMock.difficulty} · {activeMock.foundationTopic}
                </span>
                <h2 className="text-lg font-bold text-zinc-100">{activeMock.title}</h2>
                <p className="text-sm text-zinc-200">{activeMock.problemStatement}</p>
                <div className="rounded border border-charcoal-700 bg-charcoal-950 p-2.5 font-mono text-xs text-zinc-300">
                  {activeMock.inputOutputSpec}
                </div>
              </div>

              <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-amberlab-400 mb-1">
                    1. Explain Your Approach Before Coding
                  </label>
                  <textarea
                    rows={3}
                    value={mockApproach}
                    onChange={(e) => setMockApproach(e.target.value)}
                    placeholder="Describe the data structure, invariant, and algorithm..."
                    className="w-full rounded-lg border border-charcoal-600 bg-charcoal-950 p-2.5 text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-amberlab-400 mb-1">
                    3. Edge Cases You Verified
                  </label>
                  <textarea
                    rows={2}
                    value={mockEdgeCases}
                    onChange={(e) => setMockEdgeCases(e.target.value)}
                    placeholder="Empty input, single element, duplicates, negative values..."
                    className="w-full rounded-lg border border-charcoal-600 bg-charcoal-950 p-2.5 text-zinc-100"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-amberlab-400 mb-1">
                    4. Time &amp; Space Complexity
                  </label>
                  <input
                    type="text"
                    value={mockComplexity}
                    onChange={(e) => setMockComplexity(e.target.value)}
                    placeholder="e.g., Time O(n) for single pass dict lookup, Space O(n)..."
                    className="w-full rounded-lg border border-charcoal-600 bg-charcoal-950 p-2 text-zinc-100"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-200">2. Implementation</span>
                  <button
                    type="button"
                    disabled={mockRunning}
                    onClick={() => void handleRunMock()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amberlab-400 px-3 py-1.5 text-xs font-bold text-charcoal-950 hover:bg-amberlab-300 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5" /> Evaluate Mock Submission
                  </button>
                </div>
                <PythonCodeEditor
                  value={mockCode}
                  onChange={setMockCode}
                  minHeight="260px"
                />
              </div>

              {mockBreakdown && (
                <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-2 text-xs">
                  <div className="font-bold text-amberlab-400 uppercase tracking-wider">
                    Performance Breakdown
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 text-zinc-200">
                    <div><span className="font-semibold text-zinc-400">Conceptual understanding:</span> {mockBreakdown.conceptual}</div>
                    <div><span className="font-semibold text-zinc-400">Code correctness:</span> {mockBreakdown.correctness}</div>
                    <div><span className="font-semibold text-zinc-400">Edge-case handling:</span> {mockBreakdown.edgeCases}</div>
                    <div><span className="font-semibold text-zinc-400">Complexity analysis:</span> {mockBreakdown.complexity}</div>
                    <div><span className="font-semibold text-zinc-400">Python syntax fluency:</span> {mockBreakdown.syntaxFluency}</div>
                  </div>
                  {mockTestRes?.error && (
                    <pre className="rounded bg-rose-950/30 border border-rose-500/40 p-2 font-mono text-rose-300">
                      {mockTestRes.error}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : !activeSession ? (
        <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-zinc-100 capitalize">{mode} Assessment</h2>
              <p className="text-xs text-zinc-400">
                {mode === 'official'
                  ? 'All 23 quick-fire questions from Chapter 11.2 of Python_Foundations_for_DSA.docx.'
                  : mode === 'timed'
                    ? '10 mixed questions with a 3-minute countdown.'
                    : 'Interactive Python foundations check with detailed misconception breakdowns.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {mode === 'chapter' && (
                <select
                  aria-label="Select chapter for quiz"
                  value={chapterFilter}
                  onChange={(e) => setChapterFilter(e.target.value)}
                  className="rounded-lg border border-charcoal-600 bg-charcoal-950 px-3 py-1.5 text-xs text-zinc-100"
                >
                  {chapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      Ch {c.number}: {c.title}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={() => startSession(mode)}
                className="inline-flex items-center gap-2 rounded-lg bg-amberlab-400 px-4 py-2 text-xs font-bold text-charcoal-950 hover:bg-amberlab-300"
              >
                <Play className="h-4 w-4 fill-current" /> Start Quiz
              </button>
            </div>
          </div>

          {progress.quizAttempts.length > 0 && (
            <div className="border-t border-charcoal-800 pt-4 space-y-2">
              <div className="text-xs font-semibold text-zinc-400">Recent Quiz History</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {progress.quizAttempts.slice(0, 6).map((qa) => (
                  <div
                    key={qa.id}
                    className="rounded-lg border border-charcoal-700 bg-charcoal-950 px-3 py-2 text-xs flex items-center justify-between"
                  >
                    <span className="capitalize text-zinc-200">{qa.mode}</span>
                    <span className="font-mono font-bold text-amberlab-400">
                      {qa.score}/{qa.total} ({Math.round((qa.score / Math.max(1, qa.total)) * 100)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : sessionDone ? (
        <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <Award className="h-7 w-7 text-amberlab-400" />
            <div>
              <h2 className="text-xl font-bold text-zinc-100">Quiz Completed!</h2>
              <p className="text-sm text-zinc-300">
                Score:{' '}
                <span className="font-bold text-amberlab-400">
                  {questions.filter((q) => answers[q.id]).length} / {questions.length}
                </span>{' '}
                — spaced-repetition schedules have been updated for every concept tested.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {questions.map((q, i) => {
              const ok = Boolean(answers[q.id]);
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-charcoal-700 bg-charcoal-950 px-3 py-2 text-xs"
                >
                  <span className="truncate text-zinc-200">
                    {i + 1}. {q.prompt}
                  </span>
                  {ok ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => startSession(mode)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amberlab-400 px-4 py-2 text-xs font-bold text-charcoal-950"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Retake Quiz
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-charcoal-700 bg-charcoal-900 px-4 py-3 text-xs">
            <span className="font-semibold text-zinc-200">
              Question {currentIdx + 1} of {questions.length}
            </span>
            <div className="flex items-center gap-4">
              {mode === 'timed' && (
                <span className="inline-flex items-center gap-1 font-mono font-bold text-amberlab-400">
                  <Clock className="h-3.5 w-3.5" /> {Math.floor(secondsLeft / 60)}:
                  {String(secondsLeft % 60).padStart(2, '0')}
                </span>
              )}
              <button
                type="button"
                onClick={finishSession}
                className="rounded border border-charcoal-600 bg-charcoal-800 px-2.5 py-1 text-zinc-300 hover:bg-charcoal-700"
              >
                Finish Early
              </button>
            </div>
          </div>

          {questions[currentIdx] && (
            <PredictionCard
              key={questions[currentIdx].id}
              question={questions[currentIdx]}
              onAnswered={(ok) =>
                setAnswers((prev) => ({ ...prev, [questions[currentIdx].id]: ok }))
              }
            />
          )}

          <div className="flex justify-between">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="rounded-lg border border-charcoal-700 bg-charcoal-900 px-4 py-2 text-xs text-zinc-200 disabled:opacity-40"
            >
              Previous
            </button>
            {currentIdx + 1 < questions.length ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="rounded-lg bg-amberlab-400 px-4 py-2 text-xs font-bold text-charcoal-950"
              >
                Next Question →
              </button>
            ) : (
              <button
                type="button"
                onClick={finishSession}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-charcoal-950"
              >
                Complete &amp; Save Results
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
