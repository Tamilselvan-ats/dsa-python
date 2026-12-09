import { z } from 'zod';
import type { UserProgressSnapshot, UserSettings } from '../types/user';

export const CURRENT_SCHEMA_VERSION = 1;

export const UserSettingsSchema = z.object({
  theme: z.enum(['dark', 'light']).default('dark'),
  fontSize: z.enum(['sm', 'base', 'lg']).default('base'),
  editorFontSize: z.number().min(11).max(24).default(14),
  tabSize: z.union([z.literal(2), z.literal(4)]).default(4),
  reducedMotion: z.boolean().default(false),
  soundEnabled: z.boolean().default(false),
  dailyTargetMinutes: z.number().min(5).max(240).default(30),
  revisionIntervals: z
    .tuple([z.number(), z.number(), z.number(), z.number()])
    .default([1, 3, 7, 14]),
});

export const ConceptMasterySchema = z.object({
  conceptId: z.string(),
  status: z.enum(['NOT_STARTED', 'PRACTISING', 'MASTERED', 'NEEDS_REVISION']),
  manualOverride: z.enum(['NOT_STARTED', 'PRACTISING', 'MASTERED', 'NEEDS_REVISION']).optional(),
  firstAttemptAt: z.number().nullable(),
  lastAttemptAt: z.number().nullable(),
  lastSuccessAt: z.number().nullable(),
  attempts: z.number(),
  correctCount: z.number(),
  streak: z.number(),
  intervalDays: z.number(),
  nextRevisionAt: z.number().nullable(),
});

export const LessonProgressSchema = z.object({
  lessonId: z.string(),
  chapterId: z.string(),
  visitedAt: z.number(),
  lastActiveAt: z.number(),
  timeSpentSeconds: z.number(),
  experimentRunCount: z.number(),
  predictionPassed: z.boolean(),
  checksPassed: z.boolean(),
  practicalPassed: z.boolean(),
  mastered: z.boolean(),
  masteredAt: z.number().nullable(),
});

export const ExerciseAttemptSchema = z.object({
  exerciseId: z.string(),
  solved: z.boolean(),
  attempts: z.number(),
  lastSubmittedAt: z.number(),
  lastCode: z.string(),
  passedTests: z.number(),
  totalTests: z.number(),
  runtimeMs: z.number().nullable(),
});

export const QuizAttemptSchema = z.object({
  id: z.string(),
  mode: z.string(),
  chapterId: z.string(),
  completedAt: z.number(),
  score: z.number(),
  total: z.number(),
  durationSeconds: z.number(),
  questionIds: z.array(z.string()),
  wrongQuestionIds: z.array(z.string()),
});

export const NoteRecordSchema = z.object({
  id: z.string(),
  targetType: z.enum(['lesson', 'concept', 'pitfall', 'exercise', 'snippet']),
  targetId: z.string(),
  title: z.string(),
  content: z.string(),
  codeSnippet: z.string().optional(),
  updatedAt: z.number(),
});

export const BookmarkRecordSchema = z.object({
  id: z.string(),
  targetType: z.enum(['lesson', 'concept', 'pitfall', 'exercise', 'reference']),
  targetId: z.string(),
  title: z.string(),
  createdAt: z.number(),
});

export const ActivityEventSchema = z.object({
  id: z.string(),
  timestamp: z.number(),
  type: z.enum([
    'lesson_visit',
    'lesson_mastered',
    'prediction',
    'exercise',
    'quiz',
    'pitfall_understood',
    'revision',
  ]),
  targetId: z.string(),
  label: z.string(),
  success: z.boolean().optional(),
});

export const UserProgressSnapshotSchema = z.object({
  schemaVersion: z.number(),
  exportedAt: z.number().default(() => Date.now()),
  lastVisitedLesson: z
    .object({
      chapterId: z.string(),
      lessonId: z.string(),
    })
    .nullable()
    .default(null),
  checklistCompletedIds: z.array(z.string()).default([]),
  understoodPitfallIds: z.array(z.string()).default([]),
  conceptMastery: z.record(ConceptMasterySchema).default({}),
  lessonProgress: z.record(LessonProgressSchema).default({}),
  exerciseAttempts: z.record(ExerciseAttemptSchema).default({}),
  quizAttempts: z.array(QuizAttemptSchema).default([]),
  notes: z.array(NoteRecordSchema).default([]),
  bookmarks: z.array(BookmarkRecordSchema).default([]),
  activityLog: z.array(ActivityEventSchema).default([]),
  activeDates: z.array(z.string()).default([]),
  settings: UserSettingsSchema.optional(),
});

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  fontSize: 'base',
  editorFontSize: 14,
  tabSize: 4,
  reducedMotion: false,
  soundEnabled: false,
  dailyTargetMinutes: 30,
  revisionIntervals: [1, 3, 7, 14],
};

export function createEmptySnapshot(): UserProgressSnapshot {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: Date.now(),
    lastVisitedLesson: null,
    checklistCompletedIds: [],
    understoodPitfallIds: [],
    conceptMastery: {},
    lessonProgress: {},
    exerciseAttempts: {},
    quizAttempts: [],
    notes: [],
    bookmarks: [],
    activityLog: [],
    activeDates: [],
  };
}

/**
 * Safely migrates any older or partially valid progress snapshot to CURRENT_SCHEMA_VERSION
 * without destroying existing user records.
 */
export function migrateSnapshot(raw: unknown): UserProgressSnapshot {
  if (!raw || typeof raw !== 'object') {
    return createEmptySnapshot();
  }
  const obj = raw as Record<string, unknown>;
  const normalized = {
    ...createEmptySnapshot(),
    ...obj,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: typeof obj.exportedAt === 'number' ? obj.exportedAt : Date.now(),
  };
  return UserProgressSnapshotSchema.parse(normalized);
}
