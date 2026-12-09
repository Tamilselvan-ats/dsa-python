import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../src/app/providers/AppProvider';
import { AppRoutes } from '../src/App';
import {
  chapters,
  lessons,
  pitfalls,
  quizzes,
  exercises,
  complexityEntries,
  searchCurriculum,
} from '../src/data/curriculum';
import { exportProgressJson, parseImportedProgress } from '../src/storage/progressStore';
import { createEmptySnapshot, DEFAULT_SETTINGS } from '../src/storage/schemas';
import { recordConceptReview } from '../src/features/revision/spacedRepetition';
import { pythonRunner } from '../src/features/execution/pythonRunner';

function renderAt(route: string) {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProvider>,
  );
}

describe('Curriculum Integrity & Search', () => {
  it('preserves all 11 chapters and all 26 pitfalls from the DOCX', () => {
    expect(chapters).toHaveLength(11);
    expect(pitfalls).toHaveLength(26);
    expect(lessons.length).toBeGreaterThanOrEqual(65);
    expect(quizzes.filter((q) => q.isOriginalSource)).toHaveLength(23);
    expect(exercises.length).toBeGreaterThanOrEqual(20);
    expect(complexityEntries.length).toBeGreaterThanOrEqual(35);
  });

  it('finds lessons, reference entries, and pitfalls when searching for defaultdict (TEST 11)', () => {
    const results = searchCurriculum('defaultdict', 50);
    const kinds = new Set(results.map((r) => r.kind));
    expect(results.length).toBeGreaterThan(0);
    expect(kinds.has('lesson')).toBe(true);
    expect(kinds.has('reference')).toBe(true);
    expect(kinds.has('pitfall')).toBe(true);
  });
});

describe('Persistence, Spaced Repetition, Export/Import', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('updates spaced-repetition intervals on correct vs incorrect reviews', () => {
    const r1 = recordConceptReview(undefined, 'con-dict', true, [1, 3, 7, 14], 100000);
    expect(r1.status).toBe('PRACTISING');
    expect(r1.intervalDays).toBe(1);

    const r2 = recordConceptReview(r1, 'con-dict', true, [1, 3, 7, 14], 200000);
    expect(r2.status).toBe('MASTERED');
    expect(r2.intervalDays).toBe(3);

    const rFail = recordConceptReview(r2, 'con-dict', false, [1, 3, 7, 14], 300000);
    expect(rFail.status).toBe('NEEDS_REVISION');
    expect(rFail.streak).toBe(0);
  });

  it('exports and imports user progress JSON cleanly (TEST 10)', () => {
    const snap = createEmptySnapshot();
    snap.lastVisitedLesson = { chapterId: 'ch1', lessonId: 'ch1-1' };
    snap.understoodPitfallIds = ['pitfall-01'];
    snap.notes.push({
      id: 'n1',
      targetType: 'lesson',
      targetId: 'ch1-1',
      title: 'Note',
      content: 'Check aliasing',
      updatedAt: 12345,
    });

    const json = exportProgressJson(snap, DEFAULT_SETTINGS);
    const restored = parseImportedProgress(json);
    expect(restored.snapshot.lastVisitedLesson).toEqual({ chapterId: 'ch1', lessonId: 'ch1-1' });
    expect(restored.snapshot.understoodPitfallIds).toEqual(['pitfall-01']);
    expect(restored.snapshot.notes[0].content).toBe('Check aliasing');
  });
});

describe('Worker Execution Safety & Timeout Termination', () => {
  it('terminates hung worker cleanly after timeout (TEST 6 simulation)', async () => {
    const terminateSpy = vi.fn();
    class HangingMockWorker {
      private listeners = new Map<string, Set<(ev: MessageEvent) => void>>();
      addEventListener(type: string, cb: (ev: MessageEvent) => void) {
        if (!this.listeners.has(type)) this.listeners.set(type, new Set());
        this.listeners.get(type)!.add(cb);
      }
      removeEventListener(type: string, cb: (ev: MessageEvent) => void) {
        this.listeners.get(type)?.delete(cb);
      }
      postMessage() {
        // Emit ready status then hang forever to trigger execution timeout
        const cbs = this.listeners.get('message');
        cbs?.forEach((cb) =>
          cb({ data: { type: 'status', status: 'ready' } } as MessageEvent),
        );
      }
      terminate() {
        terminateSpy();
      }
    }

    vi.stubGlobal('Worker', HangingMockWorker);
    const res = await pythonRunner.runPython({ code: 'while True: pass', timeoutMs: 80 });
    expect(res.timedOut).toBe(true);
    expect(res.error).toContain('timed out');
    expect(terminateSpy).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});

describe('Core UI Routes & Acceptance Flows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders Dashboard with zero fake progress for new users (TEST 1)', async () => {
    renderAt('/');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Python Foundations Lab' })).toBeInTheDocument();
    });
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('No quizzes taken yet')).toBeInTheDocument();
    expect(screen.getByText(/Start Lesson 1\.1/i)).toBeInTheDocument();
  });

  it('opens Chapter 1 Lesson 1.1 and shows source reference (TEST 2)', async () => {
    renderAt('/learn/ch1/ch1-1');
    await waitFor(() => {
      expect(screen.getByText('Names point at objects')).toBeInTheDocument();
    });
    expect(screen.getByText(/A\. Learning Objective/i)).toBeInTheDocument();
    expect(screen.getByText(/D\. Original Source Examples/i)).toBeInTheDocument();
    expect(screen.getAllByText(/1\.1 Names point at objects/i).length).toBeGreaterThan(0);
  });

  it('submits an output prediction and reveals feedback (TEST 3)', async () => {
    renderAt('/learn/ch1/ch1-1');
    await waitFor(() => {
      expect(screen.getByText('Submit Prediction')).toBeInTheDocument();
    });
    const option = screen.getAllByLabelText('[1, 2]')[0];
    fireEvent.click(option);
    fireEvent.click(screen.getByText('Submit Prediction'));
    expect(screen.getByText('Correct!')).toBeInTheDocument();
    expect(screen.getByText(/Why the wrong answer was tempting/i)).toBeInTheDocument();
  });

  it('navigates all major routes without errors (TEST 13)', async () => {
    const routes = [
      '/',
      '/learn',
      '/learn/ch1',
      '/playground',
      '/practice',
      '/practice/ex-two-sum',
      '/quizzes',
      '/revision',
      '/reference',
      '/pitfalls',
      '/progress',
      '/settings',
    ];
    for (const r of routes) {
      const { unmount } = renderAt(r);
      await waitFor(() => {
        expect(document.body.textContent?.length).toBeGreaterThan(20);
      });
      unmount();
    }
  });
});
