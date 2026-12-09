import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, HelpCircle } from 'lucide-react';
import type { PredictionQuestion } from '../../types/curriculum';
import { SourceRefBadge } from '../ui/SourceRefBadge';
import { useApp } from '../../app/providers/AppProvider';

interface PredictionCardProps {
  question: PredictionQuestion;
  onAnswered?: (correct: boolean) => void;
}

export const PredictionCard: React.FC<PredictionCardProps> = ({ question, onAnswered }) => {
  const { recordPredictionAttempt } = useApp();
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);

  const hasOptions = Boolean(question.options && question.options.length > 0);
  const learnerAnswer = hasOptions ? selectedOption : textInput.trim();

  const checkCorrect = (): boolean => {
    const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();
    if (norm(learnerAnswer) === norm(question.correctAnswer)) return true;
    if (question.acceptedAnswers) {
      return question.acceptedAnswers.some((a) => norm(a) === norm(learnerAnswer));
    }
    return false;
  };

  const isCorrect = submitted ? checkCorrect() : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!learnerAnswer) return;
    setSubmitted(true);
    const ok = checkCorrect();
    recordPredictionAttempt(
      question.conceptId,
      `Question (${question.type}): ${question.prompt.slice(0, 50)}`,
      ok,
    );
    onAnswered?.(ok);
  };

  const handleRetry = () => {
    setSubmitted(false);
    setSelectedOption('');
    setTextInput('');
  };

  return (
    <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-amberlab-400 shrink-0" />
          <span className="rounded bg-charcoal-800 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amberlab-400">
            {question.type.replace('-', ' ')}
          </span>
          <span className="rounded bg-charcoal-800 px-2 py-0.5 text-[11px] text-zinc-300">
            {question.difficulty}
          </span>
          <span
            className={`rounded px-2 py-0.5 text-[11px] font-medium ${
              question.isOriginalSource
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-sky-500/15 text-sky-300'
            }`}
          >
            {question.isOriginalSource ? 'Original Source Quiz' : 'Supplementary Exercise'}
          </span>
        </div>
        <SourceRefBadge sourceRef={question.sourceRef} compact />
      </div>

      <p className="text-sm font-medium text-zinc-100">{question.prompt}</p>

      {question.code && (
        <pre className="overflow-x-auto rounded-lg border border-charcoal-700 bg-charcoal-950 p-3 font-mono text-xs text-zinc-200">
          {question.code}
        </pre>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {hasOptions ? (
          <div className="space-y-2">
            {question.options!.map((opt, idx) => {
              const chosen = selectedOption === opt;
              const optIsRight = opt === question.correctAnswer;
              let borderCls = 'border-charcoal-600 bg-charcoal-850 hover:border-amberlab-400/50';
              if (submitted) {
                if (optIsRight) borderCls = 'border-emerald-500/60 bg-emerald-500/10';
                else if (chosen) borderCls = 'border-rose-500/60 bg-rose-500/10';
              } else if (chosen) {
                borderCls = 'border-amberlab-400 bg-amberlab-400/10';
              }
              return (
                <label
                  key={idx}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-xs transition ${borderCls}`}
                >
                  <input
                    type="radio"
                    name={`q-${question.id}`}
                    value={opt}
                    checked={chosen}
                    disabled={submitted}
                    onChange={() => setSelectedOption(opt)}
                    className="mt-0.5 accent-amberlab-400"
                  />
                  <span className="font-mono text-zinc-200">{opt}</span>
                </label>
              );
            })}
          </div>
        ) : (
          <div>
            <input
              type="text"
              value={textInput}
              disabled={submitted}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Type your predicted output..."
              aria-label="Predicted output"
              className="w-full rounded-lg border border-charcoal-600 bg-charcoal-950 px-3 py-2 font-mono text-xs text-zinc-100 focus:border-amberlab-400 focus:outline-none"
            />
          </div>
        )}

        {!submitted ? (
          <button
            type="submit"
            disabled={!learnerAnswer}
            className="rounded-lg bg-amberlab-400 px-4 py-1.5 text-xs font-bold text-charcoal-950 disabled:opacity-40 hover:bg-amberlab-300"
          >
            Submit Prediction
          </button>
        ) : (
          <div className="space-y-3 rounded-lg border border-charcoal-700 bg-charcoal-950 p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-400">Correct!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-rose-400" />
                    <span className="text-rose-400">Incorrect</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1 rounded border border-charcoal-600 bg-charcoal-800 px-2.5 py-1 text-zinc-300 hover:bg-charcoal-700"
              >
                <RotateCcw className="h-3 w-3" /> Retry
              </button>
            </div>

            <div>
              <span className="font-semibold text-zinc-400">Expected Answer:</span>{' '}
              <code className="font-mono text-emerald-300">{question.correctAnswer}</code>
            </div>
            <div>
              <span className="font-semibold text-zinc-400">Explanation:</span>{' '}
              <span className="text-zinc-200">{question.explanation}</span>
            </div>
            <div>
              <span className="font-semibold text-amberlab-400">Why the wrong answer was tempting:</span>{' '}
              <span className="text-zinc-300">{question.commonMisconception}</span>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
