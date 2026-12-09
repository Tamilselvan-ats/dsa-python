# Python Foundations Lab

**Interactive Python Learning Platform for DSA and Google-Style Coding Interviews**

Transform the 11-chapter *Python Foundations for DSA* curriculum into an active, hands-on learning workspace: **Understand → Visualize → Predict → Experiment → Implement → Test → Explain → Master**.

## Features

- **Structured Interactive Classroom (`/learn`)**: All 11 chapters and 71 subsections broken into A–J micro-lessons (Learning Objective, Concept Explanation, Original Excerpts/Tables/Callouts, Interactive Visualizers, Verbatim Source Examples + Real Outputs, Live Experiment Sandbox, Output Prediction, Check Your Understanding, Pyodide-verified Practical Task, DSA Application, and Mastery Check).
- **Python Playground & Visualizers (`/playground`)**: CodeMirror 6 editor running Python 3.12 inside an isolated Pyodide Web Worker with `stdin` support, output capping, and timeout termination for infinite loops. Purpose-built visualizers cover object references, mutability/aliasing, shallow vs deep copy, recursion call stacks, `@cache` hits, backtracking, collections (`dict`, `set`, `Counter`, `deque`, `heapq`, `bisect`), and all 7 OOP design classes (`MinStack`, `Trie`, `UnionFind`, `LRUCache`, `TimeMap`, `RandomizedSet`, `MedianFinder`).
- **Coding Practice Arena (`/practice`)**: Beginner, Intermediate, and Advanced interview challenges linked to the Chapter 11.3 problem map, featuring visible + hidden Pyodide test suites, 4-tier progressive hints, and Big-O complexity breakdowns.
- **Output Prediction & Quiz Engine (`/quizzes`)**: Official 23-question source quick-fire quiz plus supplementary prediction, debugging, complexity, chapter, mixed, timed assessments, and Mock Interview Mode.
- **Complexity Reference Centre (`/reference`)**: Searchable Chapter 9 Big-O tables with hidden `O(n²)` trap warnings and runnable examples.
- **Pitfall Library (`/pitfalls`)**: All 26 original Chapter 10 bugs with category filters, incorrect vs corrected code, explanations, and runnable verification tests.
- **Revision Centre & Analytics (`/revision`, `/progress`)**: Spaced-repetition scheduling (`1 → 3 → 7 → 14` days), manual mastery overrides, chapter heatmap, bookmarks, and personal notes.
- **Local-First Persistence & Settings (`/settings`)**: IndexedDB + LocalStorage persistence with Zod-validated JSON Export/Import and Reset confirmation.

## Technology Stack

- **Frontend**: React 18, TypeScript (strict mode), Vite 6, React Router v6
- **Styling**: Tailwind CSS, Lucide Icons
- **Editor & Execution**: CodeMirror 6, Pyodide (`v0.27.5` via CDN in a dedicated Web Worker)
- **Storage & Validation**: IndexedDB (`idb`), LocalStorage, Zod
- **Testing**: Vitest, React Testing Library, jsdom

## Prerequisites

- Node.js 18+ (tested on Node v24.16.0)
- npm 9+
- Internet access on first code-execution run to fetch Pyodide WebAssembly runtime from jsDelivr CDN (or configure `VITE_PYODIDE_INDEX_URL` in `.env`).

## Installation & Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run TypeScript check and production build
npm run build

# Run ESLint
npm run lint

# Run unit and UI integration tests
npm test
```

## Pyodide Execution Architecture

1. Pyodide is **lazy-loaded** only when the learner runs Python code in the Playground, Lesson Experiment/Task, Practice Arena, Pitfall verifier, or Complexity Reference.
2. Execution runs inside `src/workers/python.worker.ts` (never on the main UI thread or a backend server).
3. An isolated namespace dictionary (`ns`) runs each submission, captures `stdout`/`stderr` (capped at 40,000 characters), feeds `sys.stdin` via `io.StringIO`, and executes test assertions.
4. If code hangs or enters an infinite loop, `PythonRunnerService` terminates the Web Worker after the configured timeout (`2s`/`4s`/`8s`) and spawns a fresh worker on the next run.

## Data Persistence Approach

- **IndexedDB** (`python-foundations-lab-db`) stores structured learning progress, concept spaced-repetition records, exercise attempts, quiz history, notes, and bookmarks, with a LocalStorage fallback and schema version migration (`src/storage/schemas.ts`).
- **LocalStorage** stores lightweight UI and editor preferences (`theme`, `fontSize`, `editorFontSize`, `tabSize`, `reducedMotion`, `dailyTargetMinutes`, `revisionIntervals`).
- **Export / Import / Clear** in `/settings` allows full JSON backup and restoration.

## Deployment Instructions

This is a static frontend application requiring no backend server or paid database:

```bash
npm run build
# Deploy the generated `dist/` folder to GitHub Pages, Netlify, Vercel, or Cloudflare Pages.
# Ensure SPA fallback routing redirects unknown paths to `index.html`.
```

## Curriculum Extraction Documentation

- [docs/source-extraction-report.md](docs/source-extraction-report.md)
- [docs/curriculum-audit.md](docs/curriculum-audit.md)

## Known Limitations

- **Pyodide Runtime Download**: First Python execution requires network access to download Pyodide WASM assets (~10–20 MB) unless self-hosted via `VITE_PYODIDE_INDEX_URL`.
- **Printed Page Numbers**: The plain-text extract of `Python_Foundations_for_DSA.docx` did not contain page-break markers; source references cite exact chapter and subsection numbers without fabricated page numbers.
- **No `pdb` / Blocking Stdin**: Browser Web Workers cannot block synchronously for interactive `input()` prompts; provide stdin upfront in the `stdin` panel.
- **Mock Interview Self-Assessment**: Evaluates Python test correctness and checks whether approach/edge-cases/complexity fields were filled; it does not use an LLM grader by default and does not represent an official hiring score.
