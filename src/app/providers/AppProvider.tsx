import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  ActivityEvent,
  BookmarkRecord,
  ConceptStatus,
  LessonProgressRecord,
  NoteRecord,
  QuizAttemptRecord,
  UserProgressSnapshot,
  UserSettings,
} from '../../types/user';
import {
  clearAllUserData,
  exportProgressJson,
  loadProgress,
  loadSettings,
  parseImportedProgress,
  saveProgress,
  saveSettings,
} from '../../storage/progressStore';
import { createEmptySnapshot, DEFAULT_SETTINGS } from '../../storage/schemas';
import { recordConceptReview } from '../../features/revision/spacedRepetition';

interface AppContextValue {
  loaded: boolean;
  progress: UserProgressSnapshot;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  visitLesson: (chapterId: string, lessonId: string) => void;
  updateLessonStep: (
    lessonId: string,
    chapterId: string,
    patch: Partial<Pick<LessonProgressRecord, 'experimentRunCount' | 'predictionPassed' | 'checksPassed' | 'practicalPassed' | 'mastered'>>,
  ) => void;
  recordPredictionAttempt: (conceptId: string, label: string, correct: boolean) => void;
  recordExerciseAttempt: (
    exerciseId: string,
    title: string,
    conceptIds: string[],
    solved: boolean,
    code: string,
    passedTests: number,
    totalTests: number,
    runtimeMs: number | null,
  ) => void;
  recordQuizAttempt: (
    attempt: Omit<QuizAttemptRecord, 'id' | 'completedAt'>,
    conceptResults: { conceptId: string; correct: boolean }[],
  ) => void;
  togglePitfallUnderstood: (pitfallId: string, title: string) => void;
  toggleChecklistItem: (itemId: string) => void;
  overrideConceptStatus: (conceptId: string, status: ConceptStatus) => void;
  markConceptForRevision: (conceptId: string) => void;
  saveNote: (note: Omit<NoteRecord, 'id' | 'updatedAt'> & { id?: string }) => void;
  deleteNote: (id: string) => void;
  toggleBookmark: (item: Omit<BookmarkRecord, 'id' | 'createdAt'>) => void;
  isBookmarked: (targetType: BookmarkRecord['targetType'], targetId: string) => boolean;
  exportData: () => string;
  importData: (jsonText: string) => void;
  resetData: () => Promise<void>;
  addLessonTime: (lessonId: string, chapterId: string, seconds: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function withActiveDate(dates: string[]): string[] {
  const t = todayIso();
  return dates.includes(t) ? dates : [...dates, t];
}

function appendActivity(log: ActivityEvent[], event: Omit<ActivityEvent, 'id' | 'timestamp'>): ActivityEvent[] {
  const entry: ActivityEvent = {
    ...event,
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
  };
  return [entry, ...log].slice(0, 100);
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState<UserProgressSnapshot>(() => createEmptySnapshot());
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());

  useEffect(() => {
    let active = true;
    loadProgress().then((snap) => {
      if (active) {
        setProgress(snap);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (settings.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }
    root.style.fontSize = settings.fontSize === 'sm' ? '14px' : settings.fontSize === 'lg' ? '18px' : '16px';
  }, [settings]);

  const commitProgress = useCallback((updater: (prev: UserProgressSnapshot) => UserProgressSnapshot) => {
    setProgress((prev) => {
      const next = updater(prev);
      void saveProgress(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const visitLesson = useCallback(
    (chapterId: string, lessonId: string) => {
      const now = Date.now();
      commitProgress((prev) => {
        const existing = prev.lessonProgress[lessonId];
        const nextLesson: LessonProgressRecord = existing
          ? { ...existing, lastActiveAt: now }
          : {
              lessonId,
              chapterId,
              visitedAt: now,
              lastActiveAt: now,
              timeSpentSeconds: 0,
              experimentRunCount: 0,
              predictionPassed: false,
              checksPassed: false,
              practicalPassed: false,
              mastered: false,
              masteredAt: null,
            };
        return {
          ...prev,
          lastVisitedLesson: { chapterId, lessonId },
          lessonProgress: { ...prev.lessonProgress, [lessonId]: nextLesson },
          activeDates: withActiveDate(prev.activeDates),
          activityLog: existing
            ? prev.activityLog
            : appendActivity(prev.activityLog, {
                type: 'lesson_visit',
                targetId: lessonId,
                label: `Opened lesson ${lessonId}`,
              }),
        };
      });
    },
    [commitProgress],
  );

  const updateLessonStep = useCallback(
    (
      lessonId: string,
      chapterId: string,
      patch: Partial<Pick<LessonProgressRecord, 'experimentRunCount' | 'predictionPassed' | 'checksPassed' | 'practicalPassed' | 'mastered'>>,
    ) => {
      const now = Date.now();
      commitProgress((prev) => {
        const existing: LessonProgressRecord = prev.lessonProgress[lessonId] ?? {
          lessonId,
          chapterId,
          visitedAt: now,
          lastActiveAt: now,
          timeSpentSeconds: 0,
          experimentRunCount: 0,
          predictionPassed: false,
          checksPassed: false,
          practicalPassed: false,
          mastered: false,
          masteredAt: null,
        };
        const updated: LessonProgressRecord = {
          ...existing,
          ...patch,
          lastActiveAt: now,
        };
        const autoMaster = updated.predictionPassed && updated.checksPassed && updated.practicalPassed;
        const becameMastered = !existing.mastered && (updated.mastered || autoMaster);
        if (autoMaster && !updated.mastered) {
          updated.mastered = true;
          updated.masteredAt = now;
        } else if (patch.mastered === true && !existing.mastered) {
          updated.masteredAt = now;
        } else if (patch.mastered === false) {
          updated.masteredAt = null;
        }
        return {
          ...prev,
          lessonProgress: { ...prev.lessonProgress, [lessonId]: updated },
          activeDates: withActiveDate(prev.activeDates),
          activityLog: becameMastered
            ? appendActivity(prev.activityLog, {
                type: 'lesson_mastered',
                targetId: lessonId,
                label: `Mastered lesson ${lessonId}`,
                success: true,
              })
            : prev.activityLog,
        };
      });
    },
    [commitProgress],
  );

  const addLessonTime = useCallback(
    (lessonId: string, chapterId: string, seconds: number) => {
      if (seconds <= 0) return;
      commitProgress((prev) => {
        const existing = prev.lessonProgress[lessonId];
        if (!existing) return prev;
        return {
          ...prev,
          lessonProgress: {
            ...prev.lessonProgress,
            [lessonId]: {
              ...existing,
              chapterId,
              timeSpentSeconds: existing.timeSpentSeconds + seconds,
            },
          },
        };
      });
    },
    [commitProgress],
  );

  const recordPredictionAttempt = useCallback(
    (conceptId: string, label: string, correct: boolean) => {
      commitProgress((prev) => {
        const nextConcept = recordConceptReview(
          prev.conceptMastery[conceptId],
          conceptId,
          correct,
          settings.revisionIntervals,
        );
        return {
          ...prev,
          conceptMastery: { ...prev.conceptMastery, [conceptId]: nextConcept },
          activeDates: withActiveDate(prev.activeDates),
          activityLog: appendActivity(prev.activityLog, {
            type: 'prediction',
            targetId: conceptId,
            label,
            success: correct,
          }),
        };
      });
    },
    [commitProgress, settings.revisionIntervals],
  );

  const recordExerciseAttempt = useCallback(
    (
      exerciseId: string,
      title: string,
      conceptIds: string[],
      solved: boolean,
      code: string,
      passedTests: number,
      totalTests: number,
      runtimeMs: number | null,
    ) => {
      const now = Date.now();
      commitProgress((prev) => {
        const existing = prev.exerciseAttempts[exerciseId];
        const nextEx = {
          exerciseId,
          solved: solved || Boolean(existing?.solved),
          attempts: (existing?.attempts ?? 0) + 1,
          lastSubmittedAt: now,
          lastCode: code,
          passedTests,
          totalTests,
          runtimeMs,
        };
        const nextMastery = { ...prev.conceptMastery };
        for (const cid of conceptIds) {
          nextMastery[cid] = recordConceptReview(nextMastery[cid], cid, solved, settings.revisionIntervals, now);
        }
        return {
          ...prev,
          exerciseAttempts: { ...prev.exerciseAttempts, [exerciseId]: nextEx },
          conceptMastery: nextMastery,
          activeDates: withActiveDate(prev.activeDates),
          activityLog: appendActivity(prev.activityLog, {
            type: 'exercise',
            targetId: exerciseId,
            label: `${solved ? 'Solved' : 'Attempted'} ${title} (${passedTests}/${totalTests})`,
            success: solved,
          }),
        };
      });
    },
    [commitProgress, settings.revisionIntervals],
  );

  const recordQuizAttempt = useCallback(
    (
      attempt: Omit<QuizAttemptRecord, 'id' | 'completedAt'>,
      conceptResults: { conceptId: string; correct: boolean }[],
    ) => {
      const now = Date.now();
      commitProgress((prev) => {
        const record: QuizAttemptRecord = {
          ...attempt,
          id: `quiz-${now}-${Math.random().toString(36).slice(2, 6)}`,
          completedAt: now,
        };
        const nextMastery = { ...prev.conceptMastery };
        for (const cr of conceptResults) {
          nextMastery[cr.conceptId] = recordConceptReview(
            nextMastery[cr.conceptId],
            cr.conceptId,
            cr.correct,
            settings.revisionIntervals,
            now,
          );
        }
        return {
          ...prev,
          quizAttempts: [record, ...prev.quizAttempts],
          conceptMastery: nextMastery,
          activeDates: withActiveDate(prev.activeDates),
          activityLog: appendActivity(prev.activityLog, {
            type: 'quiz',
            targetId: record.id,
            label: `Quiz (${attempt.mode}): ${attempt.score}/${attempt.total}`,
            success: attempt.score / Math.max(1, attempt.total) >= 0.7,
          }),
        };
      });
    },
    [commitProgress, settings.revisionIntervals],
  );

  const togglePitfallUnderstood = useCallback(
    (pitfallId: string, title: string) => {
      commitProgress((prev) => {
        const exists = prev.understoodPitfallIds.includes(pitfallId);
        const nextIds = exists
          ? prev.understoodPitfallIds.filter((id) => id !== pitfallId)
          : [...prev.understoodPitfallIds, pitfallId];
        return {
          ...prev,
          understoodPitfallIds: nextIds,
          activeDates: withActiveDate(prev.activeDates),
          activityLog: exists
            ? prev.activityLog
            : appendActivity(prev.activityLog, {
                type: 'pitfall_understood',
                targetId: pitfallId,
                label: `Understood pitfall: ${title}`,
                success: true,
              }),
        };
      });
    },
    [commitProgress],
  );

  const toggleChecklistItem = useCallback(
    (itemId: string) => {
      commitProgress((prev) => {
        const exists = prev.checklistCompletedIds.includes(itemId);
        return {
          ...prev,
          checklistCompletedIds: exists
            ? prev.checklistCompletedIds.filter((id) => id !== itemId)
            : [...prev.checklistCompletedIds, itemId],
          activeDates: withActiveDate(prev.activeDates),
        };
      });
    },
    [commitProgress],
  );

  const overrideConceptStatus = useCallback(
    (conceptId: string, status: ConceptStatus) => {
      commitProgress((prev) => {
        const existing = prev.conceptMastery[conceptId] ?? {
          conceptId,
          status,
          firstAttemptAt: Date.now(),
          lastAttemptAt: Date.now(),
          lastSuccessAt: status === 'MASTERED' ? Date.now() : null,
          attempts: 0,
          correctCount: 0,
          streak: status === 'MASTERED' ? 2 : 0,
          intervalDays: status === 'MASTERED' ? settings.revisionIntervals[1] : 0,
          nextRevisionAt:
            status === 'NEEDS_REVISION'
              ? Date.now()
              : status === 'MASTERED'
                ? Date.now() + settings.revisionIntervals[1] * 86400000
                : null,
        };
        return {
          ...prev,
          conceptMastery: {
            ...prev.conceptMastery,
            [conceptId]: {
              ...existing,
              status,
              manualOverride: status,
            },
          },
        };
      });
    },
    [commitProgress, settings.revisionIntervals],
  );

  const markConceptForRevision = useCallback(
    (conceptId: string) => {
      overrideConceptStatus(conceptId, 'NEEDS_REVISION');
    },
    [overrideConceptStatus],
  );

  const saveNote = useCallback(
    (note: Omit<NoteRecord, 'id' | 'updatedAt'> & { id?: string }) => {
      const now = Date.now();
      commitProgress((prev) => {
        const existingIdx = prev.notes.findIndex(
          (n) => (note.id && n.id === note.id) || (n.targetType === note.targetType && n.targetId === note.targetId && note.targetType !== 'snippet'),
        );
        const record: NoteRecord = {
          id: existingIdx >= 0 ? prev.notes[existingIdx].id : note.id ?? `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
          targetType: note.targetType,
          targetId: note.targetId,
          title: note.title,
          content: note.content,
          codeSnippet: note.codeSnippet,
          updatedAt: now,
        };
        const nextNotes = [...prev.notes];
        if (existingIdx >= 0) {
          nextNotes[existingIdx] = record;
        } else {
          nextNotes.unshift(record);
        }
        return { ...prev, notes: nextNotes };
      });
    },
    [commitProgress],
  );

  const deleteNote = useCallback(
    (id: string) => {
      commitProgress((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      }));
    },
    [commitProgress],
  );

  const toggleBookmark = useCallback(
    (item: Omit<BookmarkRecord, 'id' | 'createdAt'>) => {
      commitProgress((prev) => {
        const exists = prev.bookmarks.some(
          (b) => b.targetType === item.targetType && b.targetId === item.targetId,
        );
        if (exists) {
          return {
            ...prev,
            bookmarks: prev.bookmarks.filter(
              (b) => !(b.targetType === item.targetType && b.targetId === item.targetId),
            ),
          };
        }
        const record: BookmarkRecord = {
          ...item,
          id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: Date.now(),
        };
        return {
          ...prev,
          bookmarks: [record, ...prev.bookmarks],
        };
      });
    },
    [commitProgress],
  );

  const isBookmarked = useCallback(
    (targetType: BookmarkRecord['targetType'], targetId: string) => {
      return progress.bookmarks.some((b) => b.targetType === targetType && b.targetId === targetId);
    },
    [progress.bookmarks],
  );

  const exportData = useCallback(() => {
    return exportProgressJson(progress, settings);
  }, [progress, settings]);

  const importData = useCallback((jsonText: string) => {
    const { snapshot, settings: importedSettings } = parseImportedProgress(jsonText);
    setProgress(snapshot);
    void saveProgress(snapshot);
    if (importedSettings) {
      setSettings(importedSettings);
      saveSettings(importedSettings);
    }
  }, []);

  const resetData = useCallback(async () => {
    const empty = await clearAllUserData();
    setProgress(empty);
    const defaults = { ...DEFAULT_SETTINGS };
    setSettings(defaults);
    saveSettings(defaults);
  }, []);

  return (
    <AppContext.Provider
      value={{
        loaded,
        progress,
        settings,
        updateSettings,
        visitLesson,
        updateLessonStep,
        recordPredictionAttempt,
        recordExerciseAttempt,
        recordQuizAttempt,
        togglePitfallUnderstood,
        toggleChecklistItem,
        overrideConceptStatus,
        markConceptForRevision,
        saveNote,
        deleteNote,
        toggleBookmark,
        isBookmarked,
        exportData,
        importData,
        resetData,
        addLessonTime,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
