import React, { useMemo, useState } from 'react';
import { MessageSquareCode, Sparkles } from 'lucide-react';
import {
  createTutorProvider,
  type TutorContext,
  type TutorMode,
  type TutorResponse,
} from '../../features/tutoring/tutorService';

const MODES: { id: TutorMode; label: string }[] = [
  { id: 'explain', label: 'Explain' },
  { id: 'ask_questions', label: 'Ask me questions' },
  { id: 'give_hint', label: 'Give me a hint' },
  { id: 'simple_example', label: 'Simple example' },
  { id: 'another_challenge', label: 'Another challenge' },
  { id: 'explain_mistake', label: 'Explain my mistake' },
];

export const TutorPanel: React.FC<{
  context: TutorContext;
  title?: string;
}> = ({ context, title = 'Guided Study Tutor' }) => {
  const provider = useMemo(() => createTutorProvider(), []);
  const [response, setResponse] = useState<TutorResponse | null>(null);
  const [hintIdx, setHintIdx] = useState(0);
  const [mistakeInput, setMistakeInput] = useState('');

  const trigger = async (mode: TutorMode) => {
    const nextHint = mode === 'give_hint' ? hintIdx : 0;
    const res = await provider.respond(mode, {
      ...context,
      hintLevel: nextHint,
      userErrorOrWrongAnswer: mistakeInput || context.userErrorOrWrongAnswer,
    });
    if (mode === 'give_hint') {
      setHintIdx((h) => h + 1);
    }
    setResponse(res);
  };

  return (
    <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquareCode className="h-4 w-4 text-amberlab-400" />
          <h4 className="text-sm font-semibold text-zinc-100">{title}</h4>
        </div>
        <span className="inline-flex items-center gap-1 rounded bg-charcoal-800 border border-charcoal-600 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
          <Sparkles className="h-3 w-3 text-amberlab-400" />
          Offline Curated Tutor (No API Key Required)
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => void trigger(m.id)}
            className="rounded-md border border-charcoal-600 bg-charcoal-850 px-2.5 py-1 text-xs text-zinc-200 hover:border-amberlab-400/60 hover:text-amberlab-300"
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={mistakeInput}
          onChange={(e) => setMistakeInput(e.target.value)}
          placeholder="Optional: paste an error message (e.g. UnboundLocalError, TypeError) for diagnosis..."
          aria-label="Paste Python error for tutor diagnosis"
          className="flex-1 rounded-lg border border-charcoal-600 bg-charcoal-950 px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:border-amberlab-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => void trigger('explain_mistake')}
          className="rounded-lg bg-charcoal-800 border border-charcoal-600 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-charcoal-700"
        >
          Diagnose
        </button>
      </div>

      {response && (
        <div className="rounded-lg border border-amberlab-400/30 bg-charcoal-950 p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amberlab-400">{response.heading}</span>
            <span className="text-[10px] text-zinc-500">{response.sourceLabel}</span>
          </div>
          <p className="whitespace-pre-line leading-relaxed text-zinc-200">{response.body}</p>
          {response.codeSnippet && (
            <pre className="overflow-x-auto rounded border border-charcoal-700 bg-charcoal-900 p-2.5 font-mono text-[11px] text-zinc-200">
              {response.codeSnippet}
            </pre>
          )}
          {response.followUpQuestion && (
            <p className="italic text-sky-300">{response.followUpQuestion}</p>
          )}
        </div>
      )}
    </div>
  );
};
