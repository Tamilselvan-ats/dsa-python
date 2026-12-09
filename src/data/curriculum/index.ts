import chaptersRaw from './chapters.json';
import lessonsRaw from './lessons.json';
import conceptsRaw from './concepts.json';
import examplesRaw from './examples.json';
import exercisesRaw from './exercises.json';
import quizzesRaw from './quizzes.json';
import pitfallsRaw from './pitfalls.json';
import dsaMapRaw from './dsa-map.json';
import complexityRaw from './complexity.json';
import checklistRaw from './checklist.json';

import type {
  Chapter,
  Lesson,
  Concept,
  SourceExample,
  CodingExercise,
  PredictionQuestion,
  Pitfall,
  DsaMapItem,
  ComplexityEntry,
  MasteryChecklistItem,
} from '../../types/curriculum';

export const chapters = chaptersRaw as Chapter[];
export const lessons = lessonsRaw as Lesson[];
export const concepts = conceptsRaw as Concept[];
export const examples = examplesRaw as SourceExample[];
export const exercises = exercisesRaw as CodingExercise[];
export const quizzes = quizzesRaw as PredictionQuestion[];
export const pitfalls = pitfallsRaw as Pitfall[];
export const dsaMap = dsaMapRaw as DsaMapItem[];
export const complexityEntries = complexityRaw as ComplexityEntry[];
export const checklistItems = checklistRaw as MasteryChecklistItem[];

export const chaptersById = new Map<string, Chapter>(chapters.map((c) => [c.id, c]));
export const lessonsById = new Map<string, Lesson>(lessons.map((l) => [l.id, l]));
export const conceptsById = new Map<string, Concept>(concepts.map((c) => [c.id, c]));
export const examplesById = new Map<string, SourceExample>(examples.map((e) => [e.id, e]));
export const exercisesById = new Map<string, CodingExercise>(exercises.map((e) => [e.id, e]));
export const quizzesById = new Map<string, PredictionQuestion>(quizzes.map((q) => [q.id, q]));
export const pitfallsById = new Map<string, Pitfall>(pitfalls.map((p) => [p.id, p]));

export function getLessonsForChapter(chapterId: string): Lesson[] {
  return lessons.filter((l) => l.chapterId === chapterId);
}

export function getAdjacentLessons(lessonId: string): { prev: Lesson | null; next: Lesson | null } {
  const idx = lessons.findIndex((l) => l.id === lessonId);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? lessons[idx - 1] : null,
    next: idx < lessons.length - 1 ? lessons[idx + 1] : null,
  };
}

export interface GlobalSearchResult {
  id: string;
  kind: 'chapter' | 'lesson' | 'concept' | 'example' | 'pitfall' | 'reference' | 'exercise';
  title: string;
  subtitle: string;
  route: string;
  badge: string;
}

export function searchCurriculum(rawQuery: string, limit = 24): GlobalSearchResult[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const results: GlobalSearchResult[] = [];

  for (const ch of chapters) {
    if (
      ch.title.toLowerCase().includes(q) ||
      ch.subtitle.toLowerCase().includes(q) ||
      ch.summary.toLowerCase().includes(q)
    ) {
      results.push({
        id: ch.id,
        kind: 'chapter',
        title: `Ch ${ch.number}: ${ch.title}`,
        subtitle: ch.subtitle,
        route: `/learn/${ch.id}`,
        badge: 'Chapter',
      });
    }
  }

  for (const l of lessons) {
    const inText =
      l.title.toLowerCase().includes(q) ||
      l.learningObjective.toLowerCase().includes(q) ||
      l.conceptExplanation.some((p) => p.toLowerCase().includes(q)) ||
      l.originalExcerpts.some((p) => p.toLowerCase().includes(q));
    if (inText) {
      results.push({
        id: l.id,
        kind: 'lesson',
        title: `${l.sectionNumber} ${l.title}`,
        subtitle: l.learningObjective,
        route: `/learn/${l.chapterId}/${l.id}`,
        badge: 'Lesson',
      });
    }
  }

  for (const c of concepts) {
    if (
      c.title.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q) ||
      c.tags.some((t) => t.toLowerCase().includes(q))
    ) {
      results.push({
        id: c.id,
        kind: 'concept',
        title: c.title,
        subtitle: c.summary,
        route: `/learn/${c.chapterId}/${c.lessonId}`,
        badge: 'Concept',
      });
    }
  }

  for (const p of pitfalls) {
    if (
      p.title.toLowerCase().includes(q) ||
      p.symptom.toLowerCase().includes(q) ||
      p.whyItHappens.toLowerCase().includes(q) ||
      p.originalWhatGoesWrong.toLowerCase().includes(q)
    ) {
      results.push({
        id: p.id,
        kind: 'pitfall',
        title: `#${p.number} ${p.title}`,
        subtitle: p.originalWhatGoesWrong,
        route: `/pitfalls?id=${p.id}`,
        badge: 'Pitfall',
      });
    }
  }

  for (const r of complexityEntries) {
    if (
      r.operation.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.explanation.toLowerCase().includes(q) ||
      r.note.toLowerCase().includes(q)
    ) {
      results.push({
        id: r.id,
        kind: 'reference',
        title: `${r.operation} (${r.timeComplexity})`,
        subtitle: `${r.category} — ${r.note || r.explanation}`,
        route: `/reference?q=${encodeURIComponent(r.operation)}`,
        badge: 'Complexity',
      });
    }
  }

  for (const ex of exercises) {
    if (
      ex.title.toLowerCase().includes(q) ||
      ex.foundationTopic.toLowerCase().includes(q) ||
      ex.problemStatement.toLowerCase().includes(q)
    ) {
      results.push({
        id: ex.id,
        kind: 'exercise',
        title: ex.title,
        subtitle: `${ex.difficulty} · ${ex.foundationTopic}`,
        route: `/practice/${ex.id}`,
        badge: 'Exercise',
      });
    }
  }

  for (const ex of examples) {
    if (ex.title.toLowerCase().includes(q) || ex.code.toLowerCase().includes(q)) {
      results.push({
        id: ex.id,
        kind: 'example',
        title: ex.title,
        subtitle: ex.sourceRef.sectionTitle,
        route: `/learn/${ex.chapterId}/${ex.lessonId}`,
        badge: 'Example',
      });
    }
  }

  return results.slice(0, limit);
}
