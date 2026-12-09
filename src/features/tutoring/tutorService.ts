import type { Lesson, PredictionQuestion, CodingExercise } from '../../types/curriculum';
import { conceptsById, quizzes } from '../../data/curriculum';

export type TutorMode =
  | 'explain'
  | 'ask_questions'
  | 'give_hint'
  | 'simple_example'
  | 'another_challenge'
  | 'explain_mistake';

export interface TutorResponse {
  mode: TutorMode;
  sourceLabel: 'Built-in Curated Tutor' | 'Optional External AI Tutor';
  heading: string;
  body: string;
  followUpQuestion?: string;
  codeSnippet?: string;
}

export interface TutorContext {
  lesson?: Lesson;
  exercise?: CodingExercise;
  question?: PredictionQuestion;
  userErrorOrWrongAnswer?: string;
  hintLevel?: number;
}

export interface TutorProvider {
  name: string;
  isExternal: boolean;
  respond(mode: TutorMode, ctx: TutorContext): Promise<TutorResponse>;
}

/**
 * Deterministic, offline-ready tutor backed strictly by authored curriculum
 * explanations, hints, and question banks. Never pretends to be live AI.
 */
export class CuratedLocalTutor implements TutorProvider {
  name = 'Built-in Curated Tutor';
  isExternal = false;

  async respond(mode: TutorMode, ctx: TutorContext): Promise<TutorResponse> {
    const { lesson, exercise, question, userErrorOrWrongAnswer, hintLevel = 0 } = ctx;

    if (mode === 'explain') {
      if (lesson) {
        const primaryConcept = lesson.conceptIds[0] ? conceptsById.get(lesson.conceptIds[0]) : undefined;
        return {
          mode,
          sourceLabel: 'Built-in Curated Tutor',
          heading: `Why "${lesson.title}" Works This Way`,
          body: [
            lesson.learningObjective,
            '',
            ...lesson.conceptExplanation.slice(0, 2),
            primaryConcept ? `\nKey takeaway: ${primaryConcept.keyTakeaway}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
        };
      }
      if (exercise) {
        return {
          mode,
          sourceLabel: 'Built-in Curated Tutor',
          heading: `Core Idea for ${exercise.title}`,
          body: `Foundation: ${exercise.foundationTopic}.\n\nThink about the data-structure property first before writing code: ${exercise.hints[0]}`,
        };
      }
    }

    if (mode === 'ask_questions') {
      const q =
        question ??
        (lesson
          ? quizzes.find((item) => item.lessonId === lesson.id || item.chapterId === lesson.chapterId)
          : undefined);
      if (q) {
        return {
          mode,
          sourceLabel: 'Built-in Curated Tutor',
          heading: 'Guided Socratic Check',
          body: `Try answering this before checking the explanation:\n\n${q.prompt}`,
          codeSnippet: q.code,
          followUpQuestion: 'What happens in memory or complexity here, and why?',
        };
      }
      return {
        mode,
        sourceLabel: 'Built-in Curated Tutor',
        heading: 'Guided Self-Check Questions',
        body: '1. What is the time and extra space complexity of each built-in you used?\n2. What happens on an empty input, a 1-element input, or duplicates?\n3. Are any mutable objects shared unintentionally?',
      };
    }

    if (mode === 'give_hint') {
      if (exercise) {
        const idx = Math.min(hintLevel, exercise.hints.length - 1);
        return {
          mode,
          sourceLabel: 'Built-in Curated Tutor',
          heading: `Hint ${idx + 1} of ${exercise.hints.length}`,
          body: exercise.hints[idx],
        };
      }
      if (lesson) {
        return {
          mode,
          sourceLabel: 'Built-in Curated Tutor',
          heading: 'Task Hint (Without Full Solution)',
          body: lesson.practicalTask.hint,
        };
      }
    }

    if (mode === 'simple_example') {
      if (lesson) {
        return {
          mode,
          sourceLabel: 'Built-in Curated Tutor',
          heading: `Minimal Editable Example (${lesson.sectionNumber})`,
          body: lesson.experimentPrompt,
          codeSnippet: lesson.experimentStarterCode,
        };
      }
    }

    if (mode === 'another_challenge') {
      if (lesson) {
        return {
          mode,
          sourceLabel: 'Built-in Curated Tutor',
          heading: 'Next Challenge to Cement Recall',
          body: `Try solving one of these related DSA problems using the exact idiom from ${lesson.sectionNumber}:\n• ${lesson.dsaApplication.problemNames.join('\n• ')}`,
        };
      }
    }

    if (mode === 'explain_mistake') {
      if (question) {
        return {
          mode,
          sourceLabel: 'Built-in Curated Tutor',
          heading: 'Why That Trap Is Tempting',
          body: `Common misconception: ${question.commonMisconception}\n\nExplanation: ${question.explanation}`,
        };
      }
      const errText = userErrorOrWrongAnswer?.trim();
      if (errText) {
        const diagnosis = diagnoseCommonPythonError(errText);
        return {
          mode,
          sourceLabel: 'Built-in Curated Tutor',
          heading: 'Diagnostic Checklist for Your Output/Error',
          body: diagnosis,
        };
      }
    }

    return {
      mode,
      sourceLabel: 'Built-in Curated Tutor',
      heading: 'Guided Study Prompt',
      body: 'Read the objective, predict the output before running, and test edge cases (empty, 1 element, negatives, duplicates).',
    };
  }
}

function diagnoseCommonPythonError(err: string): string {
  if (err.includes('unhashable type')) {
    return 'A mutable container (list, dict, or set) was used as a dict key or set member. Convert it to `tuple(...)` or `frozenset(...)` first.';
  }
  if (err.includes('UnboundLocalError')) {
    return 'You assigned to an outer variable inside a nested function (`count += 1`). Add `nonlocal count` inside the inner helper.';
  }
  if (err.includes('RecursionError')) {
    return 'Your recursion exceeded Python’s ~1000-frame limit or is missing/skipping its base case. Check base cases or convert to an explicit stack.';
  }
  if (err.includes("'NoneType' object")) {
    return 'Either a node/pointer was `None` (add `if node is None:`), or you assigned an in-place method like `a = a.sort()` which returns `None`!';
  }
  if (err.includes('dictionary changed size during iteration')) {
    return 'You inserted or deleted keys while looping over `d`. Iterate over `list(d)` instead.';
  }
  if (err.includes("'<' not supported between instances")) {
    return 'Two items in `heapq` tied on priority and Python tried comparing custom objects. Add a unique tie-breaker counter (`next(itertools.count())`).';
  }
  return `Observed issue:\n${err}\n\nCheck: (1) bounds ` + '`0 <= r < rows` before indexing, (2) `is None` vs `not x`, and (3) `path[:]` snapshots in backtracking.';
}

/**
 * Modular interface for optional external AI proxy (disabled by default; never embeds API keys in client bundle).
 */
export function createTutorProvider(): TutorProvider {
  return new CuratedLocalTutor();
}
