import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Flame,
  HelpCircle,
  RotateCcw,
  Target,
  AlertTriangle,
} from 'lucide-react';
import {
  chapters,
  concepts,
  conceptsById,
  exercises,
  getLessonsForChapter,
  lessons,
  lessonsById,
  quizzes,
} from '../../data/curriculum';
import { useApp } from '../../app/providers/AppProvider';
import {
  computeAccuracy,
  computeStreakDays,
  isDueForRevision,
} from '../../features/revision/spacedRepetition';

export const DashboardPage: React.FC = () => {
  const { progress } = useApp();

  const stats = useMemo(() => {
    const masteredLessons = Object.values(progress.lessonProgress).filter((l) => l.mastered).length;
    const completionPct = lessons.length ? Math.round((masteredLessons / lessons.length) * 100) : 0;

    const completedChapters = chapters.filter((ch) => {
      const chLessons = getLessonsForChapter(ch.id);
      return chLessons.length > 0 && chLessons.every((l) => progress.lessonProgress[l.id]?.mastered);
    }).length;

    const masteryList = Object.values(progress.conceptMastery);
    const masteredConcepts = masteryList.filter((m) => m.status === 'MASTERED').length;
    const practisingConcepts = masteryList.filter((m) => m.status === 'PRACTISING').length;
    const dueRevisions = masteryList.filter((m) => isDueForRevision(m)).length;

    const solvedExercises = Object.values(progress.exerciseAttempts).filter((e) => e.solved).length;

    const quizTotals = progress.quizAttempts.reduce(
      (acc, q) => ({ score: acc.score + q.score, total: acc.total + q.total }),
      { score: 0, total: 0 },
    );
    const quizAccuracy =
      quizTotals.total > 0 ? Math.round((quizTotals.score / quizTotals.total) * 100) : null;

    const streak = computeStreakDays(progress.activeDates);

    const weakTopics = masteryList
      .filter((m) => {
        const acc = computeAccuracy(m);
        return m.status === 'NEEDS_REVISION' || (acc !== null && acc < 70);
      })
      .slice(0, 4)
      .map((m) => ({
        record: m,
        concept: conceptsById.get(m.conceptId),
        accuracy: computeAccuracy(m),
      }));

    return {
      masteredLessons,
      completionPct,
      completedChapters,
      masteredConcepts,
      practisingConcepts,
      dueRevisions,
      solvedExercises,
      quizAccuracy,
      streak,
      weakTopics,
    };
  }, [progress]);

  // Continue Learning exact last visited lesson
  const lastLesson = progress.lastVisitedLesson
    ? lessonsById.get(progress.lastVisitedLesson.lessonId)
    : undefined;

  // Daily mission deterministically picked from real curriculum items based on date
  const daySeed = Math.floor(Date.now() / 86400000);
  const dailyConcept =
    stats.weakTopics[0]?.concept ?? concepts[daySeed % concepts.length];
  const predictionPool = quizzes.filter((q) => q.type === 'predict-output');
  const dailyPrediction = predictionPool[daySeed % predictionPool.length] ?? quizzes[0];
  const dailyExercise = exercises[daySeed % exercises.length];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            Python Foundations Lab
          </h1>
          <p className="text-sm text-zinc-400">
            Interactive DSA &amp; Google-Style Interview Mastery Platform
          </p>
        </div>

        <Link
          to="/playground"
          className="inline-flex items-center gap-2 rounded-lg border border-amberlab-400/50 bg-amberlab-400/10 px-3.5 py-2 text-xs font-semibold text-amberlab-400 hover:bg-amberlab-400/20"
        >
          Open Python Playground <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Prominent CONTINUE LEARNING banner */}
      <section className="rounded-xl border border-amberlab-400/40 bg-gradient-to-r from-charcoal-900 via-charcoal-900 to-amberlab-400/10 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-widest text-amberlab-400">
            Continue Learning
          </div>
          {lastLesson ? (
            <>
              <h2 className="text-lg font-bold text-zinc-100">
                {lastLesson.sectionNumber} {lastLesson.title}
              </h2>
              <p className="text-xs text-zinc-400 max-w-2xl">{lastLesson.learningObjective}</p>
            </>
          ) : (
            <>
              <h2 className="text-lg font-bold text-zinc-100">
                Start Chapter 1: The Python Data Model
              </h2>
              <p className="text-xs text-zinc-400 max-w-2xl">
                Begin with Section 1.1 (Names point at objects) to eliminate aliasing and mutability bugs.
              </p>
            </>
          )}
        </div>

        <Link
          to={
            lastLesson
              ? `/learn/${lastLesson.chapterId}/${lastLesson.id}`
              : '/learn/ch1/ch1-1'
          }
          className="inline-flex items-center gap-2 rounded-lg bg-amberlab-400 px-4 py-2.5 text-xs font-bold text-charcoal-950 hover:bg-amberlab-300"
        >
          <BookOpen className="h-4 w-4" />
          <span>{lastLesson ? 'Resume Exact Lesson' : 'Start Lesson 1.1'}</span>
        </Link>
      </section>

      {/* Genuine Zero-to-Live KPI Cards */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="Curriculum Completion"
          value={`${stats.completionPct}%`}
          sub={`${stats.masteredLessons}/${lessons.length} lessons · ${stats.completedChapters}/11 chapters`}
          icon={<BookOpen className="h-4 w-4 text-amberlab-400" />}
        />
        <StatCard
          label="Concept Mastery"
          value={`${stats.masteredConcepts}/${concepts.length}`}
          sub={`${stats.practisingConcepts} currently practising`}
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-400" />}
        />
        <StatCard
          label="Exercises Solved"
          value={`${stats.solvedExercises}/${exercises.length}`}
          sub={
            stats.quizAccuracy !== null
              ? `Quiz accuracy: ${stats.quizAccuracy}%`
              : 'No quizzes taken yet'
          }
          icon={<Code2 className="h-4 w-4 text-sky-400" />}
        />
        <StatCard
          label="Streak & Revision"
          value={`${stats.streak}d`}
          sub={`${stats.dueRevisions} revision tasks due`}
          icon={<Flame className="h-4 w-4 text-amberlab-400" />}
        />
      </section>

      {/* Daily Mission */}
      <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-amberlab-400" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-100">
            Daily Mission
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link
            to={`/learn/${dailyConcept.chapterId}/${dailyConcept.lessonId}`}
            className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3.5 hover:border-amberlab-400/50 transition space-y-1.5"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-amberlab-400">
              1. Concept to Revise
            </div>
            <div className="text-sm font-semibold text-zinc-100">{dailyConcept.title}</div>
            <p className="text-xs text-zinc-400 line-clamp-2">{dailyConcept.summary}</p>
          </Link>

          <Link
            to="/quizzes"
            className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3.5 hover:border-amberlab-400/50 transition space-y-1.5"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
              2. Output Prediction
            </div>
            <div className="text-sm font-semibold text-zinc-100 line-clamp-1">
              {dailyPrediction.prompt}
            </div>
            <p className="text-xs text-zinc-400">
              {dailyPrediction.difficulty} · Predict before running
            </p>
          </Link>

          <Link
            to={`/practice/${dailyExercise.id}`}
            className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3.5 hover:border-amberlab-400/50 transition space-y-1.5"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              3. Coding Task
            </div>
            <div className="text-sm font-semibold text-zinc-100">{dailyExercise.title}</div>
            <p className="text-xs text-zinc-400">
              {dailyExercise.difficulty} · {dailyExercise.foundationTopic}
            </p>
          </Link>

          <Link
            to="/quizzes"
            className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3.5 hover:border-amberlab-400/50 transition space-y-1.5"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-violet-400">
              4. Short Quiz
            </div>
            <div className="text-sm font-semibold text-zinc-100">Quick-Fire Recall Check</div>
            <p className="text-xs text-zinc-400">
              Test your Chapter 11 reflex accuracy
            </p>
          </Link>
        </div>
      </section>

      {/* Weak Topics & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amberlab-400" /> Weak Topics &amp; Revision Queue
            </h2>
            <Link to="/revision" className="text-xs text-amberlab-400 hover:underline">
              Open Revision Centre →
            </Link>
          </div>
          {stats.weakTopics.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4">
              No weak topics recorded yet. Complete quizzes, predictions, or exercises to identify areas needing review.
            </p>
          ) : (
            <div className="space-y-2">
              {stats.weakTopics.map((w) => (
                <Link
                  key={w.record.conceptId}
                  to={
                    w.concept
                      ? `/learn/${w.concept.chapterId}/${w.concept.lessonId}`
                      : '/revision'
                  }
                  className="flex items-center justify-between rounded-lg border border-charcoal-700 bg-charcoal-950 px-3 py-2 text-xs hover:border-amberlab-400/50"
                >
                  <span className="font-medium text-zinc-200">
                    {w.concept?.title ?? w.record.conceptId}
                  </span>
                  <span className="font-mono text-rose-400">
                    {w.accuracy !== null ? `${w.accuracy}% acc` : 'Needs revision'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-sky-400" /> Recent Activity
            </h2>
            <Link to="/progress" className="text-xs text-amberlab-400 hover:underline">
              Analytics →
            </Link>
          </div>
          {progress.activityLog.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4">
              No activity recorded yet. Open a lesson, run code, or answer a prediction question to start tracking.
            </p>
          ) : (
            <ul className="divide-y divide-charcoal-800 text-xs">
              {progress.activityLog.slice(0, 6).map((act) => (
                <li key={act.id} className="flex items-center justify-between gap-2 py-2">
                  <span className="truncate text-zinc-200">{act.label}</span>
                  <span className="text-[11px] text-zinc-500 shrink-0">
                    {new Date(act.timestamp).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Quick Chapter Strip */}
      <section className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-amberlab-400" /> All 11 Syllabus Chapters
          </h2>
          <Link to="/learn" className="text-xs text-amberlab-400 hover:underline">
            Browse Classroom →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {chapters.map((ch) => {
            const chLessons = getLessonsForChapter(ch.id);
            const done = chLessons.filter((l) => progress.lessonProgress[l.id]?.mastered).length;
            return (
              <Link
                key={ch.id}
                to={`/learn/${ch.id}`}
                className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 hover:border-amberlab-400/50 transition"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold text-amberlab-400">Ch {ch.number}</span>
                  <span className="text-zinc-500">
                    {done}/{chLessons.length}
                  </span>
                </div>
                <div className="mt-1 truncate text-xs font-semibold text-zinc-100">
                  {ch.title}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

const StatCard: React.FC<{
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
}> = ({ label, value, sub, icon }) => (
  <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-1.5">
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-medium text-zinc-400">{label}</span>
      {icon}
    </div>
    <div className="text-2xl font-bold font-mono text-zinc-100">{value}</div>
    <div className="text-[11px] text-zinc-500 truncate">{sub}</div>
  </div>
);
