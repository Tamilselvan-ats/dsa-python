export type CalloutType = 'KEY IDEA' | 'INTERVIEW ANGLE' | 'WATCH OUT' | 'TIP' | 'PRACTICE' | 'OUTPUT';

export interface SourceRef {
  chapterNumber: number;
  chapterTitle: string;
  sectionId: string;
  sectionTitle: string;
  pageNumber: number | null;
  pageNote: string;
}

export interface SourceCallout {
  id: string;
  type: CalloutType;
  title?: string;
  content: string;
  sourceRef: SourceRef;
}

export interface SourceTable {
  id: string;
  caption?: string;
  headers: string[];
  rows: string[][];
  sourceRef: SourceRef;
}

export interface SourceExample {
  id: string;
  lessonId: string;
  chapterId: string;
  title: string;
  code: string;
  output: string;
  isOriginal: boolean;
  sourceRef: SourceRef;
  notes?: string;
}

export interface PredictionQuestion {
  id: string;
  lessonId: string;
  chapterId: string;
  conceptId: string;
  type:
    | 'predict-output'
    | 'identify-error'
    | 'select-explanation'
    | 'find-bug'
    | 'fill-code'
    | 'order-statements'
    | 'time-complexity'
    | 'multiple-choice'
    | 'true-false';
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Interview';
  prompt: string;
  code?: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanation: string;
  commonMisconception: string;
  isOriginalSource: boolean;
  sourceRef: SourceRef;
}

export interface LessonCheckQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type VisualizerKind =
  | 'object-references'
  | 'mutability-hash'
  | 'grid-aliasing'
  | 'copy-depth'
  | 'slicing-cost'
  | 'number-bits'
  | 'string-builder'
  | 'two-pointers'
  | 'sorting-keys'
  | 'recursion-stack'
  | 'memoization-cache'
  | 'backtracking-tree'
  | 'collections-lab'
  | 'bfs-queue'
  | 'heap-tree'
  | 'bisect-search'
  | 'oop-design'
  | 'complexity-bench'
  | 'none';

export interface Lesson {
  id: string;
  chapterId: string;
  chapterNumber: number;
  sectionNumber: string;
  title: string;
  slug: string;
  estimatedMinutes: number;
  learningObjective: string;
  conceptExplanation: string[];
  originalExcerpts: string[];
  sourceTables: SourceTable[];
  callouts: SourceCallout[];
  visualizerKind: VisualizerKind;
  visualizerSummary: string;
  sourceExampleIds: string[];
  experimentStarterCode: string;
  experimentPrompt: string;
  predictionIds: string[];
  checkQuestions: LessonCheckQuestion[];
  practicalTask: {
    title: string;
    prompt: string;
    starterCode: string;
    functionName?: string;
    testCases: { inputDesc: string; codeCheck: string; expectedOutput: string }[];
    hint: string;
  };
  dsaApplication: {
    summary: string;
    patterns: string[];
    problemNames: string[];
  };
  conceptIds: string[];
  sourceRef: SourceRef;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  summary: string;
  lessonIds: string[];
  practiceTasks: string[];
  sourceRef: SourceRef;
}

export interface Concept {
  id: string;
  chapterId: string;
  lessonId: string;
  title: string;
  summary: string;
  whyItMatters: string;
  keyTakeaway: string;
  tags: string[];
  sourceRef: SourceRef;
}

export type PitfallCategory =
  | 'Mutability bugs'
  | 'Dictionary and set bugs'
  | 'Recursion bugs'
  | 'Sorting bugs'
  | 'Collection mistakes'
  | 'Complexity traps'
  | 'OOP mistakes';

export interface Pitfall {
  id: string;
  number: number;
  title: string;
  category: PitfallCategory;
  symptom: string;
  originalWhatGoesWrong: string;
  originalFix: string;
  incorrectCode: string;
  expectedBehavior: string;
  actualBehavior: string;
  whyItHappens: string;
  correctedCode: string;
  interviewAvoidanceTip: string;
  smallTestCode: string;
  relatedChapterId: string;
  sourceRef: SourceRef;
}

export interface ComplexityEntry {
  id: string;
  category:
    | 'Lists'
    | 'Dictionaries'
    | 'Sets'
    | 'Strings'
    | 'Deques'
    | 'Heaps'
    | 'Binary search'
    | 'Sorting'
    | 'Standard library';
  operation: string;
  timeComplexity: string;
  spaceImplication: string;
  note: string;
  explanation: string;
  exampleCode: string;
  dsaScenario: string;
  hiddenCostWarning?: string;
  relatedPitfallIds: string[];
  sourceRef: SourceRef;
}

export interface CodingExercise {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  chapterId: string;
  conceptIds: string[];
  foundationTopic: string;
  isFromSourceMap: boolean;
  statementSourceNote: string;
  problemStatement: string;
  inputOutputSpec: string;
  functionName: string;
  starterCode: string;
  visibleTests: {
    id: string;
    description: string;
    callExpression: string;
    expectedDisplay: string;
    assertionCode: string;
  }[];
  hiddenTests: {
    id: string;
    description: string;
    assertionCode: string;
  }[];
  hints: [string, string, string, string];
  solutionCode: string;
  solutionExplanation: string;
  timeComplexity: string;
  spaceComplexity: string;
  relatedProblemIds: string[];
}

export interface DsaMapItem {
  id: string;
  foundation: string;
  chapterId: string;
  problems: string[];
  linkedExerciseIds: string[];
  recommendedIdiom: string;
  sourceRef: SourceRef;
}

export interface MasteryChecklistItem {
  id: string;
  group: 'Core language' | 'Collections and standard library' | 'Object-oriented Python' | 'Habits';
  text: string;
  relatedChapterId: string;
  sourceRef: SourceRef;
}
