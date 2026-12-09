import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Layers,
  GitBranch,
  Boxes,
  ListChecks,
} from 'lucide-react';
import {
  chapters,
  chaptersById,
  checklistItems,
  dsaMap,
  getLessonsForChapter,
  lessonsById,
} from '../../data/curriculum';
import { useApp } from '../../app/providers/AppProvider';
import { LessonWorkspace } from '../../components/lesson/LessonWorkspace';
import { CollectionsLab } from '../../components/visualizer/CollectionsLab';
import { RecursionBacktrackingLab } from '../../components/visualizer/RecursionBacktrackingLab';
import { OopDesignLab } from '../../components/visualizer/OopDesignLab';
import { SourceRefBadge } from '../../components/ui/SourceRefBadge';

export const LearnPage: React.FC = () => {
  const { chapterId, lessonId } = useParams<{ chapterId?: string; lessonId?: string }>();
  const { progress, toggleChecklistItem } = useApp();
  const [labView, setLabView] = useState<'curriculum' | 'collections' | 'recursion' | 'oop' | 'checklist'>('curriculum');

  const activeLesson = lessonId ? lessonsById.get(lessonId) : undefined;
  const activeChapter = chapterId ? chaptersById.get(chapterId) : undefined;

  if (activeLesson) {
    const chLessons = getLessonsForChapter(activeLesson.chapterId);
    const parentChapter = chaptersById.get(activeLesson.chapterId);

    return (
      <div className="grid grid-cols-1 xl:grid-cols-[260px_1fr] gap-6">
        {/* Contextual Lesson Sidebar */}
        <aside className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 h-fit xl:sticky xl:top-6 space-y-3">
          <Link
            to={`/learn/${activeLesson.chapterId}`}
            className="block text-xs font-semibold text-amberlab-400 hover:underline"
          >
            ← Ch {parentChapter?.number}: {parentChapter?.title}
          </Link>
          <div className="space-y-1">
            {chLessons.map((l) => {
              const isCurrent = l.id === activeLesson.id;
              const isDone = progress.lessonProgress[l.id]?.mastered;
              return (
                <Link
                  key={l.id}
                  to={`/learn/${l.chapterId}/${l.id}`}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition ${
                    isCurrent
                      ? 'bg-amberlab-400/15 text-amberlab-400 font-semibold border border-amberlab-400/30'
                      : 'text-zinc-300 hover:bg-charcoal-800'
                  }`}
                >
                  <span className="truncate">
                    {l.sectionNumber} {l.title}
                  </span>
                  {isDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                </Link>
              );
            })}
          </div>
        </aside>

        <LessonWorkspace lesson={activeLesson} />
      </div>
    );
  }

  if (activeChapter) {
    const chLessons = getLessonsForChapter(activeChapter.id);
    const masteredCount = chLessons.filter((l) => progress.lessonProgress[l.id]?.mastered).length;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/learn" className="text-xs font-semibold text-amberlab-400 hover:underline">
            ← All 11 Chapters
          </Link>
          <SourceRefBadge sourceRef={activeChapter.sourceRef} />
        </div>

        <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-6 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-amberlab-400">
            Chapter {activeChapter.number} of 11
          </div>
          <h1 className="text-2xl font-bold text-zinc-100">{activeChapter.title}</h1>
          <p className="text-sm text-zinc-300">{activeChapter.summary}</p>
          <div className="text-xs text-zinc-400">
            Mastered lessons: {masteredCount} / {chLessons.length}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {chLessons.map((l) => {
            const st = progress.lessonProgress[l.id];
            return (
              <Link
                key={l.id}
                to={`/learn/${activeChapter.id}/${l.id}`}
                className="group rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 transition hover:border-amberlab-400/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-amberlab-400">
                      {l.sectionNumber}
                    </span>
                    <h2 className="mt-1 text-base font-semibold text-zinc-100 group-hover:text-amberlab-300">
                      {l.title}
                    </h2>
                  </div>
                  {st?.mastered ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-zinc-500 group-hover:text-amberlab-400 shrink-0" />
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400 line-clamp-2">
                  {l.learningObjective}
                </p>
              </Link>
            );
          })}
        </div>

        {activeChapter.practiceTasks.length > 0 && (
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-2">
            <h3 className="text-sm font-bold text-amberlab-400">
              Original Chapter {activeChapter.number} Practice Tasks
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-zinc-300">
              {activeChapter.practiceTasks.map((task, idx) => (
                <li key={idx}>{task}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  // Root /learn: Curriculum Overview + Dedicated Interactive Labs
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Interactive Classroom &amp; Labs</h1>
          <p className="text-sm text-zinc-400">
            11 authoritative chapters transformed into micro-lessons, live visualizers, and Pyodide experiments
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'curriculum', label: '11 Chapters', icon: BookOpen },
            { id: 'collections', label: 'Collections Lab', icon: Layers },
            { id: 'recursion', label: 'Recursion & Backtracking Lab', icon: GitBranch },
            { id: 'oop', label: 'OOP & 7 Design Classes Lab', icon: Boxes },
            { id: 'checklist', label: 'Ch 11 Checklist & Map', icon: ListChecks },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setLabView(id as typeof labView)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                labView === id
                  ? 'bg-amberlab-400 text-charcoal-950 font-bold'
                  : 'border border-charcoal-700 bg-charcoal-900 text-zinc-300 hover:bg-charcoal-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {labView === 'collections' && <CollectionsLab />}
      {labView === 'recursion' && <RecursionBacktrackingLab />}
      {labView === 'oop' && <OopDesignLab />}
      {labView === 'checklist' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-4">
            <h2 className="text-base font-bold text-zinc-100">
              Chapter 11.1 Write-From-Memory Checklist ({progress.checklistCompletedIds.length}/{checklistItems.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Close the guide and implement each item from scratch in a plain editor without autocomplete. Tick only when it runs cleanly on your first or second try.
            </p>
            <div className="space-y-2">
              {checklistItems.map((item) => {
                const checked = progress.checklistCompletedIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-start gap-3 rounded-lg border border-charcoal-700 bg-charcoal-950 px-3 py-2.5 text-xs hover:border-amberlab-400/40"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleChecklistItem(item.id)}
                      className="mt-0.5 accent-amberlab-400"
                    />
                    <div className="flex-1">
                      <span className="mr-2 rounded bg-charcoal-800 px-1.5 py-0.5 text-[10px] font-semibold text-amberlab-400">
                        {item.group}
                      </span>
                      <span className={checked ? 'line-through text-zinc-500' : 'text-zinc-200'}>
                        {item.text}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 space-y-3">
            <h2 className="text-base font-bold text-zinc-100">
              Chapter 11.3 Foundation-to-Problem Map
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {dsaMap.map((m) => (
                <div key={m.id} className="rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amberlab-400">{m.foundation}</span>
                    <Link to={`/learn/${m.chapterId}`} className="text-sky-300 hover:underline">
                      Review Chapter →
                    </Link>
                  </div>
                  <p className="text-zinc-400">{m.recommendedIdiom}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {m.problems.map((p) => (
                      <Link
                        key={p}
                        to={`/practice?q=${encodeURIComponent(p)}`}
                        className="rounded border border-charcoal-600 bg-charcoal-900 px-2 py-0.5 text-[11px] text-zinc-200 hover:border-amberlab-400"
                      >
                        {p}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {labView === 'curriculum' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {chapters.map((ch) => {
            const chLessons = getLessonsForChapter(ch.id);
            const doneCount = chLessons.filter((l) => progress.lessonProgress[l.id]?.mastered).length;
            const pct = chLessons.length ? Math.round((doneCount / chLessons.length) * 100) : 0;

            return (
              <Link
                key={ch.id}
                to={`/learn/${ch.id}`}
                className="group flex flex-col justify-between rounded-xl border border-charcoal-700 bg-charcoal-900 p-5 transition hover:border-amberlab-400/60"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-amberlab-400">
                      CHAPTER {ch.number}
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      {doneCount}/{chLessons.length} mastered
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-zinc-100 group-hover:text-amberlab-300">
                    {ch.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-zinc-400">{ch.subtitle}</p>
                </div>

                <div className="mt-4 space-y-1.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-charcoal-800">
                    <div
                      className="h-full bg-amberlab-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span>{chLessons.length} micro-lessons</span>
                    <span className="text-amberlab-400 group-hover:underline">Open →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
