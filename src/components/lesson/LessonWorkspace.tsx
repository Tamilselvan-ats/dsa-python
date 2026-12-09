import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCode2,
  RotateCcw,
  Save,
  Award,
} from 'lucide-react';
import type { Lesson } from '../../types/curriculum';
import { examplesById, getAdjacentLessons, quizzesById } from '../../data/curriculum';
import { useApp } from '../../app/providers/AppProvider';
import { SourceRefBadge } from '../ui/SourceRefBadge';
import { CalloutBox } from '../ui/CalloutBox';
import { LessonVisualizerRouter } from '../visualizer/LessonVisualizerRouter';
import { PythonRunnerPanel } from '../editor/PythonRunnerPanel';
import { PredictionCard } from '../quiz/PredictionCard';
import { TutorPanel } from './TutorPanel';

export const LessonWorkspace: React.FC<{ lesson: Lesson }> = ({ lesson }) => {
  const {
    progress,
    visitLesson,
    updateLessonStep,
    toggleBookmark,
    isBookmarked,
    saveNote,
    markConceptForRevision,
    addLessonTime,
  } = useApp();

  const lessonState = progress.lessonProgress[lesson.id];
  const { prev, next } = getAdjacentLessons(lesson.id);
  const bookmarked = isBookmarked('lesson', lesson.id);

  const existingNote = progress.notes.find(
    (n) => n.targetType === 'lesson' && n.targetId === lesson.id,
  );
  const [noteText, setNoteText] = useState(existingNote?.content ?? '');
  const [noteSavedMsg, setNoteSavedMsg] = useState(false);

  // Check-your-understanding local state
  const [checkSelections, setCheckSelections] = useState<Record<string, number>>({});
  const [checksSubmitted, setChecksSubmitted] = useState(false);

  // Practical implementation code
  const [taskCode, setTaskCode] = useState(lesson.practicalTask.starterCode);

  useEffect(() => {
    visitLesson(lesson.chapterId, lesson.id);
    setNoteText(existingNote?.content ?? '');
    setCheckSelections({});
    setChecksSubmitted(false);
    setTaskCode(lesson.practicalTask.starterCode);
    // Track study time in 15s intervals while viewing lesson
    const timer = setInterval(() => {
      addLessonTime(lesson.id, lesson.chapterId, 15);
    }, 15000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  const sourceExamples = lesson.sourceExampleIds
    .map((id) => examplesById.get(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const predictionQuestions = lesson.predictionIds
    .map((id) => quizzesById.get(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const handleSaveNote = () => {
    saveNote({
      targetType: 'lesson',
      targetId: lesson.id,
      title: `${lesson.sectionNumber} ${lesson.title}`,
      content: noteText,
    });
    setNoteSavedMsg(true);
    setTimeout(() => setNoteSavedMsg(false), 1800);
  };

  const handleSubmitChecks = () => {
    setChecksSubmitted(true);
    const allRight = lesson.checkQuestions.every(
      (q) => checkSelections[q.id] === q.correctIndex,
    );
    if (allRight) {
      updateLessonStep(lesson.id, lesson.chapterId, { checksPassed: true });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-amberlab-400/15 px-2.5 py-0.5 font-mono text-xs font-bold text-amberlab-400">
              Section {lesson.sectionNumber}
            </span>
            <SourceRefBadge sourceRef={lesson.sourceRef} />
            <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
              <Clock className="h-3.5 w-3.5" /> ~{lesson.estimatedMinutes} min
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                toggleBookmark({
                  targetType: 'lesson',
                  targetId: lesson.id,
                  title: `${lesson.sectionNumber} ${lesson.title}`,
                })
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                bookmarked
                  ? 'border-amberlab-400 bg-amberlab-400/15 text-amberlab-400'
                  : 'border-charcoal-600 bg-charcoal-850 text-zinc-300 hover:bg-charcoal-800'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                lesson.conceptIds.forEach((cid) => markConceptForRevision(cid));
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal-600 bg-charcoal-850 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-charcoal-800"
            >
              <RotateCcw className="h-3.5 w-3.5 text-amberlab-400" />
              <span>Mark for revision</span>
            </button>
          </div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-zinc-100">{lesson.title}</h1>

        {/* Mastery Status Strip (never auto-mastered on visit) */}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold ${
              lessonState?.mastered
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                : 'bg-charcoal-800 text-zinc-300 border border-charcoal-600'
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            {lessonState?.mastered ? 'Mastered' : 'In Progress'}
          </span>
          <span className="text-zinc-400">
            Experiment runs: {lessonState?.experimentRunCount ?? 0} · Checks:{' '}
            {lessonState?.checksPassed ? 'Passed' : 'Pending'} · Practical:{' '}
            {lessonState?.practicalPassed ? 'Passed' : 'Pending'}
          </span>
        </div>
      </header>

      {/* A. LEARNING OBJECTIVE */}
      <section className="rounded-xl border border-amberlab-400/30 bg-amberlab-400/5 p-5">
        <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400 mb-1.5">
          A. Learning Objective
        </div>
        <p className="text-sm leading-relaxed text-zinc-100">{lesson.learningObjective}</p>
      </section>

      {/* B. CONCEPT EXPLANATION */}
      <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
        <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
          B. Concept Explanation
        </div>
        <div className="space-y-3">
          {lesson.conceptExplanation.map((para, i) => (
            <p key={i} className="text-sm leading-relaxed text-zinc-200">
              {para}
            </p>
          ))}
        </div>

        {lesson.originalExcerpts.length > 0 && (
          <div className="rounded-lg border border-charcoal-600 bg-charcoal-950 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Original Source Guide Excerpt
              </span>
              <SourceRefBadge sourceRef={lesson.sourceRef} compact />
            </div>
            {lesson.originalExcerpts.map((ex, i) => (
              <blockquote
                key={i}
                className="border-l-2 border-amberlab-400/60 pl-3 text-xs italic leading-relaxed text-zinc-300"
              >
                {ex}
              </blockquote>
            ))}
          </div>
        )}

        {lesson.sourceTables.map((tbl) => (
          <div key={tbl.id} className="overflow-x-auto rounded-lg border border-charcoal-700">
            {tbl.caption && (
              <div className="bg-charcoal-850 px-3 py-2 text-xs font-semibold text-zinc-200 border-b border-charcoal-700">
                {tbl.caption}
              </div>
            )}
            <table className="w-full text-left text-xs">
              <thead className="bg-charcoal-850 text-zinc-300">
                <tr>
                  {tbl.headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-semibold border-b border-charcoal-700">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-800 bg-charcoal-950">
                {tbl.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-charcoal-900">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3 py-2 font-mono text-zinc-200 align-top">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        {lesson.callouts.map((c) => (
          <CalloutBox key={c.id} type={c.type} content={c.content} sourceRef={c.sourceRef} />
        ))}
      </section>

      {/* C. VISUAL EXPLANATION */}
      {lesson.visualizerKind !== 'none' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
              C. Visual Explanation
            </div>
            <span className="text-xs text-zinc-400">{lesson.visualizerSummary}</span>
          </div>
          <LessonVisualizerRouter kind={lesson.visualizerKind} lessonId={lesson.id} />
        </section>
      )}

      {/* D. SOURCE EXAMPLE */}
      {sourceExamples.length > 0 && (
        <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
            D. Original Source Examples &amp; Real Outputs
          </div>
          {sourceExamples.map((ex) => (
            <div
              key={ex.id}
              className="rounded-lg border border-charcoal-700 bg-charcoal-950 overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal-800 bg-charcoal-850 px-3 py-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                  <FileCode2 className="h-4 w-4 text-amberlab-400" />
                  <span>{ex.title}</span>
                </div>
                <SourceRefBadge sourceRef={ex.sourceRef} compact />
              </div>
              <pre className="overflow-x-auto p-3 font-mono text-xs text-zinc-100">{ex.code}</pre>
              <div className="border-t border-charcoal-800 bg-charcoal-900/60 px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-1">
                  OUTPUT (real, from source document)
                </div>
                <pre className="overflow-x-auto font-mono text-xs text-emerald-300">
                  {ex.output}
                </pre>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* E. EXPERIMENT */}
      <section className="space-y-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
            E. Experiment Live in Python
          </div>
          <p className="mt-1 text-xs text-zinc-300">{lesson.experimentPrompt}</p>
        </div>
        <PythonRunnerPanel
          initialCode={lesson.experimentStarterCode}
          starterCode={lesson.experimentStarterCode}
          minHeight="170px"
          title={`Experiment Sandbox — ${lesson.sectionNumber}`}
          onResult={() =>
            updateLessonStep(lesson.id, lesson.chapterId, {
              experimentRunCount: (lessonState?.experimentRunCount ?? 0) + 1,
            })
          }
        />
      </section>

      {/* F. OUTPUT PREDICTION */}
      {predictionQuestions.length > 0 && (
        <section className="space-y-3">
          <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
            F. Output Prediction
          </div>
          {predictionQuestions.map((q) => (
            <PredictionCard
              key={q.id}
              question={q}
              onAnswered={(ok) => {
                if (ok) updateLessonStep(lesson.id, lesson.chapterId, { predictionPassed: true });
              }}
            />
          ))}
        </section>
      )}

      {/* G. CHECK YOUR UNDERSTANDING */}
      {lesson.checkQuestions.length > 0 && (
        <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
            G. Check Your Understanding
          </div>
          {lesson.checkQuestions.map((cq, qIdx) => (
            <div key={cq.id} className="space-y-2 border-b border-charcoal-800 pb-4 last:border-b-0 last:pb-0">
              <p className="text-sm font-medium text-zinc-100">
                {qIdx + 1}. {cq.question}
              </p>
              <div className="space-y-1.5">
                {cq.options.map((opt, optIdx) => {
                  const selected = checkSelections[cq.id] === optIdx;
                  const isAns = optIdx === cq.correctIndex;
                  let cls = 'border-charcoal-700 bg-charcoal-850';
                  if (checksSubmitted) {
                    if (isAns) cls = 'border-emerald-500/60 bg-emerald-500/10';
                    else if (selected) cls = 'border-rose-500/60 bg-rose-500/10';
                  } else if (selected) {
                    cls = 'border-amberlab-400 bg-amberlab-400/10';
                  }
                  return (
                    <label
                      key={optIdx}
                      className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-xs ${cls}`}
                    >
                      <input
                        type="radio"
                        name={cq.id}
                        checked={selected}
                        onChange={() =>
                          setCheckSelections((p) => ({ ...p, [cq.id]: optIdx }))
                        }
                        className="mt-0.5 accent-amberlab-400"
                      />
                      <span className="text-zinc-200">{opt}</span>
                    </label>
                  );
                })}
              </div>
              {checksSubmitted && (
                <p className="text-xs text-emerald-300">Explanation: {cq.explanation}</p>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={handleSubmitChecks}
            className="rounded-lg bg-amberlab-400 px-4 py-1.5 text-xs font-bold text-charcoal-950 hover:bg-amberlab-300"
          >
            Check Answers
          </button>
        </section>
      )}

      {/* H. PRACTICAL IMPLEMENTATION */}
      <section className="space-y-3">
        <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
            H. Practical Implementation — {lesson.practicalTask.title}
          </div>
          <p className="text-sm text-zinc-200">{lesson.practicalTask.prompt}</p>
          <p className="text-xs text-zinc-400">
            Hint: <span className="font-mono text-zinc-300">{lesson.practicalTask.hint}</span>
          </p>
        </div>

        <PythonRunnerPanel
          initialCode={taskCode}
          starterCode={lesson.practicalTask.starterCode}
          onCodeChange={setTaskCode}
          tests={lesson.practicalTask.testCases.map((tc, i) => ({
            id: `lesson-tc-${i}`,
            description: tc.inputDesc,
            assertionCode: tc.codeCheck,
          }))}
          minHeight="170px"
          title={`Practical Task Verification — ${lesson.practicalTask.title}`}
          onResult={(res) => {
            if (
              !res.error &&
              res.testResults.length > 0 &&
              res.testResults.every((t) => t.passed)
            ) {
              updateLessonStep(lesson.id, lesson.chapterId, { practicalPassed: true });
            }
          }}
        />
      </section>

      {/* I. DSA APPLICATION */}
      <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
          I. DSA Application
        </div>
        <p className="text-sm text-zinc-200">{lesson.dsaApplication.summary}</p>
        <div className="flex flex-wrap gap-2">
          {lesson.dsaApplication.patterns.map((pat) => (
            <span
              key={pat}
              className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-xs text-sky-300"
            >
              {pat}
            </span>
          ))}
          {lesson.dsaApplication.problemNames.map((prob) => (
            <Link
              key={prob}
              to={`/practice?q=${encodeURIComponent(prob)}`}
              className="rounded-md border border-charcoal-600 bg-charcoal-850 px-2.5 py-1 text-xs text-amberlab-400 hover:border-amberlab-400"
            >
              {prob} →
            </Link>
          ))}
        </div>
      </section>

      {/* Guided Tutor */}
      <TutorPanel context={{ lesson }} />

      {/* J. MASTERY CHECK & PERSONAL NOTES */}
      <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
              J. Mastery Check &amp; Personal Notes
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Lessons are not auto-mastered merely by reading—pass the checks &amp; task above, or mark mastered once you can write the idiom from memory.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateLessonStep(lesson.id, lesson.chapterId, {
                mastered: !lessonState?.mastered,
              })
            }
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition ${
              lessonState?.mastered
                ? 'bg-emerald-500 text-charcoal-950'
                : 'border border-amberlab-400 bg-amberlab-400/15 text-amberlab-400 hover:bg-amberlab-400/25'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{lessonState?.mastered ? 'Mastered (Click to Unmark)' : 'Confirm Concept Mastered'}</span>
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-zinc-300">
            Personal Study Notes (saved automatically to IndexedDB)
          </label>
          <textarea
            rows={3}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Write your own takeaways, edge cases, or mental model..."
            className="w-full rounded-lg border border-charcoal-600 bg-charcoal-950 p-3 text-xs text-zinc-100 focus:border-amberlab-400 focus:outline-none"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSaveNote}
              className="inline-flex items-center gap-1.5 rounded-lg bg-charcoal-800 border border-charcoal-600 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-charcoal-700"
            >
              <Save className="h-3.5 w-3.5 text-amberlab-400" />
              <span>Save Note</span>
            </button>
            {noteSavedMsg && <span className="text-xs text-emerald-400">Saved locally!</span>}
          </div>
        </div>
      </section>

      {/* Prev / Next Navigation */}
      <nav className="flex items-center justify-between gap-4 pt-2">
        {prev ? (
          <Link
            to={`/learn/${prev.chapterId}/${prev.id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-charcoal-700 bg-charcoal-900 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:border-amberlab-400"
          >
            <ChevronLeft className="h-4 w-4 text-amberlab-400" />
            <span>
              Prev: {prev.sectionNumber} {prev.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
        {next && (
          <Link
            to={`/learn/${next.chapterId}/${next.id}`}
            className="inline-flex items-center gap-2 rounded-lg border border-charcoal-700 bg-charcoal-900 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:border-amberlab-400"
          >
            <span>
              Next: {next.sectionNumber} {next.title}
            </span>
            <ChevronRight className="h-4 w-4 text-amberlab-400" />
          </Link>
        )}
      </nav>
    </div>
  );
};
