import React from 'react';
import type { VisualizerKind } from '../../types/curriculum';
import { ObjectModelVisualizer } from './ObjectModelVisualizer';
import { CollectionsLab } from './CollectionsLab';
import { RecursionBacktrackingLab } from './RecursionBacktrackingLab';
import { OopDesignLab } from './OopDesignLab';
import { SortingPointersVisualizer } from './SortingPointersVisualizer';

export const LessonVisualizerRouter: React.FC<{
  kind: VisualizerKind;
  lessonId: string;
}> = ({ kind, lessonId }) => {
  if (kind === 'none') return null;

  if (
    kind === 'object-references' ||
    kind === 'mutability-hash' ||
    kind === 'grid-aliasing' ||
    kind === 'copy-depth' ||
    kind === 'slicing-cost'
  ) {
    return <ObjectModelVisualizer kind={kind} />;
  }

  if (kind === 'recursion-stack' || kind === 'memoization-cache' || kind === 'backtracking-tree') {
    const initial =
      kind === 'memoization-cache'
        ? 'fibonacci_memo'
        : kind === 'backtracking-tree'
          ? 'subsets'
          : 'factorial';
    return <RecursionBacktrackingLab initialExample={initial} />;
  }

  if (kind === 'collections-lab' || kind === 'bfs-queue' || kind === 'heap-tree' || kind === 'bisect-search') {
    const tabMap: Record<string, 'list' | 'dict' | 'set' | 'defaultdict' | 'counter' | 'deque' | 'heap' | 'bisect'> = {
      'ch6-1': 'list',
      'ch6-3': 'dict',
      'ch6-4': 'set',
      'ch6-5': 'defaultdict',
      'ch6-6': 'counter',
      'ch6-7': 'deque',
      'ch6-8': 'heap',
      'ch6-9': 'bisect',
      'ch6-12': 'dict',
      'ch6-14': 'dict',
    };
    const fallback =
      kind === 'heap-tree' ? 'heap' : kind === 'bisect-search' ? 'bisect' : kind === 'bfs-queue' ? 'deque' : 'dict';
    return <CollectionsLab initialTab={tabMap[lessonId] ?? fallback} />;
  }

  if (kind === 'oop-design') {
    return <OopDesignLab />;
  }

  if (
    kind === 'number-bits' ||
    kind === 'string-builder' ||
    kind === 'two-pointers' ||
    kind === 'sorting-keys'
  ) {
    return <SortingPointersVisualizer kind={kind} />;
  }

  return null;
};
