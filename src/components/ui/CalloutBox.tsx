import React from 'react';
import { Lightbulb, Briefcase, AlertTriangle, Sparkles, Terminal, CheckSquare } from 'lucide-react';
import type { CalloutType, SourceRef } from '../../types/curriculum';
import { SourceRefBadge } from './SourceRefBadge';

const CALLOUT_STYLES: Record<
  CalloutType,
  { border: string; bg: string; titleColor: string; icon: React.ReactNode }
> = {
  'KEY IDEA': {
    border: 'border-amberlab-400/50',
    bg: 'bg-amberlab-400/10',
    titleColor: 'text-amberlab-400',
    icon: <Lightbulb className="h-4 w-4 text-amberlab-400 shrink-0" />,
  },
  'INTERVIEW ANGLE': {
    border: 'border-sky-400/40',
    bg: 'bg-sky-500/10',
    titleColor: 'text-sky-300',
    icon: <Briefcase className="h-4 w-4 text-sky-400 shrink-0" />,
  },
  'WATCH OUT': {
    border: 'border-rose-500/40',
    bg: 'bg-rose-500/10',
    titleColor: 'text-rose-300',
    icon: <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />,
  },
  TIP: {
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-500/10',
    titleColor: 'text-emerald-300',
    icon: <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />,
  },
  PRACTICE: {
    border: 'border-violet-400/40',
    bg: 'bg-violet-500/10',
    titleColor: 'text-violet-300',
    icon: <CheckSquare className="h-4 w-4 text-violet-400 shrink-0" />,
  },
  OUTPUT: {
    border: 'border-charcoal-600',
    bg: 'bg-charcoal-900',
    titleColor: 'text-zinc-300',
    icon: <Terminal className="h-4 w-4 text-zinc-400 shrink-0" />,
  },
};

export const CalloutBox: React.FC<{
  type: CalloutType;
  content: string;
  sourceRef?: SourceRef;
}> = ({ type, content, sourceRef }) => {
  const style = CALLOUT_STYLES[type];
  return (
    <div className={`rounded-lg border p-4 ${style.border} ${style.bg}`}>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2">
          {style.icon}
          <span className={`text-xs font-bold tracking-wider uppercase ${style.titleColor}`}>
            {type}
          </span>
        </div>
        {sourceRef && <SourceRefBadge sourceRef={sourceRef} compact />}
      </div>
      <p className="text-sm leading-relaxed text-zinc-200 dark:text-zinc-200 [.light_&]:text-zinc-800 whitespace-pre-line">
        {content}
      </p>
    </div>
  );
};
