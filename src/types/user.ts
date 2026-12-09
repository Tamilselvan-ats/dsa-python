export type ConceptStatus = 'NOT_STARTED' | 'PRACTISING' | 'MASTERED' | 'NEEDS_REVISION';

export interface ConceptMasteryRecord {
  conceptId: string;
  status: ConceptStatus;
  manualOverride?: ConceptStatus;
  firstAttemptAt: number | null;
  lastAttemptAt: number | null;
  lastSuccessAt: number | null;
  attempts: number;
  correctCount: number;
  streak: number;
  intervalDays: number;
  nextRevisionAt: number | null;
}

export interface LessonProgressRecord {
  lessonId: string;
  chapterId: string;
  visitedAt: number;
  lastActiveAt: number;
  timeSpentSeconds: number;
  experimentRunCount: number;
  predictionPassed: boolean;
  checksPassed: boolean;
  practicalPassed: boolean;
  mastered: boolean;
  masteredAt: number | null;
}

export interface ExerciseAttemptRecord {
  exerciseId: string;
  solved: boolean;
  attempts: number;
  lastSubmittedAt: number;
  lastCode: string;
  passedTests: number;
  totalTests: number;
  runtimeMs: number | null;
}

export interface QuizAttemptRecord {
  id: string;
  mode: string;
  chapterId: string | 'mixed';
  completedAt: number;
  score: number;
  total: number;
  durationSeconds: number;
  questionIds: string[];
  wrongQuestionIds: string[];
}

export interface NoteRecord {
  id: string;
  targetType: 'lesson' | 'concept' | 'pitfall' | 'exercise' | 'snippet';
  targetId: string;
  title: string;
  content: string;
  codeSnippet?: string;
  updatedAt: number;
}

export interface BookmarkRecord {
  id: string;
  targetType: 'lesson' | 'concept' | 'pitfall' | 'exercise' | 'reference';
  targetId: string;
  title: string;
  createdAt: number;
}

export interface ActivityEvent {
  id: string;
  timestamp: number;
  type: 'lesson_visit' | 'lesson_mastered' | 'prediction' | 'exercise' | 'quiz' | 'pitfall_understood' | 'revision';
  targetId: string;
  label: string;
  success?: boolean;
}

export interface UserSettings {
  theme: 'dark' | 'light';
  fontSize: 'sm' | 'base' | 'lg';
  editorFontSize: number;
  tabSize: 2 | 4;
  reducedMotion: boolean;
  soundEnabled: boolean;
  dailyTargetMinutes: number;
  revisionIntervals: [number, number, number, number];
}

export interface UserProgressSnapshot {
  schemaVersion: number;
  exportedAt: number;
  lastVisitedLesson: { chapterId: string; lessonId: string } | null;
  checklistCompletedIds: string[];
  understoodPitfallIds: string[];
  conceptMastery: Record<string, ConceptMasteryRecord>;
  lessonProgress: Record<string, LessonProgressRecord>;
  exerciseAttempts: Record<string, ExerciseAttemptRecord>;
  quizAttempts: QuizAttemptRecord[];
  notes: NoteRecord[];
  bookmarks: BookmarkRecord[];
  activityLog: ActivityEvent[];
  activeDates: string[]; // YYYY-MM-DD
  settings?: UserSettings;
}
