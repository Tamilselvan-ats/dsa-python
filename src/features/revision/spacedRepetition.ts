import type { ConceptMasteryRecord, ConceptStatus } from '../../types/user';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function createInitialMasteryRecord(conceptId: string): ConceptMasteryRecord {
  return {
    conceptId,
    status: 'NOT_STARTED',
    firstAttemptAt: null,
    lastAttemptAt: null,
    lastSuccessAt: null,
    attempts: 0,
    correctCount: 0,
    streak: 0,
    intervalDays: 0,
    nextRevisionAt: null,
  };
}

/**
 * Updates spaced-repetition state for a concept after an assessment or review attempt.
 * Configurable intervals default to [1, 3, 7, 14] days.
 * Wrong answers reset streak and schedule an early review (within 12 hours).
 */
export function recordConceptReview(
  existing: ConceptMasteryRecord | undefined,
  conceptId: string,
  correct: boolean,
  intervals: [number, number, number, number] = [1, 3, 7, 14],
  now: number = Date.now(),
): ConceptMasteryRecord {
  const prev = existing ?? createInitialMasteryRecord(conceptId);
  const attempts = prev.attempts + 1;
  const correctCount = prev.correctCount + (correct ? 1 : 0);
  const firstAttemptAt = prev.firstAttemptAt ?? now;

  if (!correct) {
    return {
      ...prev,
      status: prev.manualOverride ?? 'NEEDS_REVISION',
      firstAttemptAt,
      lastAttemptAt: now,
      attempts,
      correctCount,
      streak: 0,
      intervalDays: 0,
      nextRevisionAt: now + 12 * 60 * 60 * 1000, // Bring back earlier (12h)
    };
  }

  const nextStreak = prev.streak + 1;
  const idx = Math.min(nextStreak - 1, intervals.length - 1);
  const intervalDays = intervals[idx];
  const nextRevisionAt = now + intervalDays * MS_PER_DAY;
  const computedStatus: ConceptStatus = nextStreak >= 2 ? 'MASTERED' : 'PRACTISING';

  return {
    ...prev,
    status: prev.manualOverride ?? computedStatus,
    firstAttemptAt,
    lastAttemptAt: now,
    lastSuccessAt: now,
    attempts,
    correctCount,
    streak: nextStreak,
    intervalDays,
    nextRevisionAt,
  };
}

export function isDueForRevision(record: ConceptMasteryRecord, now: number = Date.now()): boolean {
  if (record.status === 'NOT_STARTED') return false;
  if (record.status === 'NEEDS_REVISION') return true;
  if (record.nextRevisionAt === null) return false;
  return record.nextRevisionAt <= now;
}

export function isOverdueForRevision(record: ConceptMasteryRecord, now: number = Date.now()): boolean {
  if (record.nextRevisionAt === null) return false;
  return now - record.nextRevisionAt > MS_PER_DAY;
}

export function computeAccuracy(record: ConceptMasteryRecord): number | null {
  if (record.attempts === 0) return null;
  return Math.round((record.correctCount / record.attempts) * 100);
}

export function computeStreakDays(activeDates: string[], todayStr?: string): number {
  if (activeDates.length === 0) return 0;
  const dateSet = new Set(activeDates);
  const today = todayStr ? new Date(todayStr + 'T00:00:00') : new Date();
  today.setHours(0, 0, 0, 0);

  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const cursor = new Date(today);
  if (!dateSet.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dateSet.has(fmt(cursor))) return 0;
  }

  let streak = 0;
  while (dateSet.has(fmt(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
