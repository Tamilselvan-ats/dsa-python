import React from 'react';
import { BookOpen } from 'lucide-react';
import type { SourceRef } from '../../types/curriculum';

export const SourceRefBadge: React.FC<{ sourceRef: SourceRef; compact?: boolean }> = ({
  sourceRef,
  compact = false,
}) => {
  const pageLabel =
    sourceRef.pageNumber !== null ? `p. ${sourceRef.pageNumber}` : 'Page # not in plain-text extract';

  return (
    <span
      title={`${sourceRef.sectionTitle} — ${sourceRef.pageNote}`}
      className="inline-flex items-center gap-1.5 rounded border border-charcoal-600/80 bg-charcoal-800/80 px-2 py-0.5 text-[11px] font-mono text-zinc-300"
    >
      <BookOpen className="h-3 w-3 text-amberlab-400 shrink-0" />
      <span>
        Ch {sourceRef.chapterNumber} · {compact ? sourceRef.sectionId.toUpperCase() : sourceRef.sectionTitle}
      </span>
      <span className="text-zinc-500">({pageLabel})</span>
    </span>
  );
};
