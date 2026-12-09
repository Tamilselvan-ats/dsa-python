import React, { useState } from 'react';
import { BookmarkPlus, Layers, GitBranch, Boxes, Cpu } from 'lucide-react';
import { PythonRunnerPanel } from '../../components/editor/PythonRunnerPanel';
import { ObjectModelVisualizer } from '../../components/visualizer/ObjectModelVisualizer';
import { CollectionsLab } from '../../components/visualizer/CollectionsLab';
import { RecursionBacktrackingLab } from '../../components/visualizer/RecursionBacktrackingLab';
import { OopDesignLab } from '../../components/visualizer/OopDesignLab';
import { useApp } from '../../app/providers/AppProvider';

const PRESETS = [
  {
    id: 'aliasing',
    label: 'Aliasing Check (Ch 1.1)',
    code: 'a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)\n',
  },
  {
    id: 'bfs',
    label: 'Grid BFS (Ch 6.7)',
    code: `from collections import deque

def shortest_path(grid, start, goal):
    rows, cols = len(grid), len(grid[0])
    q = deque([(start[0], start[1], 0)])
    seen = {start}
    while q:
        r, c, d = q.popleft()
        if (r, c) == goal:
            return d
        for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != '#' and (nr, nc) not in seen:
                seen.add((nr, nc))
                q.append((nr, nc, d + 1))
    return -1

maze = ["..#.", "..#.", "....", "#.#."]
print("Shortest steps:", shortest_path(maze, (0, 0), (0, 3)))
`,
  },
  {
    id: 'heap-tie',
    label: 'Heap Tie-Breaker (Ch 6.8)',
    code: `import heapq, itertools

class Node:
    def __init__(self, val):
        self.val = val

counter = itertools.count()
h = []
heapq.heappush(h, (5, next(counter), Node(1)))
heapq.heappush(h, (5, next(counter), Node(2)))
print("Popped node val:", heapq.heappop(h)[2].val)
`,
  },
  {
    id: 'stdin-demo',
    label: 'Fast stdin Demo (Ch 8.3)',
    code: `import sys
data = sys.stdin.read().split()
if data:
    nums = list(map(int, data))
    print("Read ints:", nums, "Sum:", sum(nums))
else:
    print("Open stdin above and enter e.g. '10 20 30'")
`,
  },
  {
    id: 'infinite-loop',
    label: 'Infinite Loop Timeout Test',
    code: `# Test worker termination on infinite loops:
while True:
    pass
`,
  },
];

export const PlaygroundPage: React.FC = () => {
  const { saveNote } = useApp();
  const [code, setCode] = useState(PRESETS[0].code);
  const [snippetTitle, setSnippetTitle] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [activeLab, setActiveLab] = useState<'none' | 'refs' | 'collections' | 'recursion' | 'oop'>('refs');

  const handleSaveSnippet = () => {
    const title = snippetTitle.trim() || `Snippet (${new Date().toLocaleTimeString()})`;
    saveNote({
      targetType: 'snippet',
      targetId: `snip-${Date.now()}`,
      title,
      content: 'Saved from Python Playground',
      codeSnippet: code,
    });
    setSnippetTitle('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Python Playground &amp; Visualizer</h1>
          <p className="text-sm text-zinc-400">
            Execute Python 3.12 safely in a dedicated Pyodide Web Worker and step through visualizers
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={snippetTitle}
            onChange={(e) => setSnippetTitle(e.target.value)}
            placeholder="Snippet title..."
            aria-label="Snippet title"
            className="rounded-lg border border-charcoal-600 bg-charcoal-900 px-3 py-1.5 text-xs text-zinc-100 focus:border-amberlab-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSaveSnippet}
            className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal-600 bg-charcoal-850 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-amberlab-400"
          >
            <BookmarkPlus className="h-3.5 w-3.5 text-amberlab-400" />
            <span>{savedNotice ? 'Saved!' : 'Save Snippet'}</span>
          </button>
        </div>
      </div>

      {/* Preset Loaders */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-zinc-400">Presets:</span>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setCode(p.code)}
            className="rounded-md border border-charcoal-700 bg-charcoal-900 px-2.5 py-1 text-xs text-zinc-300 hover:border-amberlab-400/60 hover:text-amberlab-300"
          >
            {p.label}
          </button>
        ))}
      </div>

      <PythonRunnerPanel
        initialCode={code}
        starterCode={PRESETS[0].code}
        onCodeChange={setCode}
        minHeight="260px"
        showStdinByDefault={false}
      />

      {/* Purpose-specific Visualizers */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-zinc-100">Interactive State Visualizers</h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'refs', label: 'References & Copying', icon: Cpu },
              { id: 'collections', label: 'Collections Lab', icon: Layers },
              { id: 'recursion', label: 'Recursion & Backtracking', icon: GitBranch },
              { id: 'oop', label: 'OOP Design Lab', icon: Boxes },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveLab(id as typeof activeLab)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  activeLab === id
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

        {activeLab === 'refs' && <ObjectModelVisualizer kind="object-references" />}
        {activeLab === 'collections' && <CollectionsLab />}
        {activeLab === 'recursion' && <RecursionBacktrackingLab />}
        {activeLab === 'oop' && <OopDesignLab />}
      </div>
    </div>
  );
};
