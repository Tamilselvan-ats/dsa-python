import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { searchCurriculum } from '../../data/curriculum';

export const GlobalSearchModal: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  const results = useMemo(() => searchCurriculum(query, 24), [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 p-4 pt-16 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global curriculum search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-charcoal-600 bg-charcoal-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-charcoal-700 px-4 py-3">
          <Search className="h-5 w-5 text-amberlab-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapters, lessons, defaultdict, heapq, pitfalls, Big-O..."
            aria-label="Search curriculum"
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-zinc-400 hover:bg-charcoal-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!query.trim() ? (
            <div className="p-6 text-center text-sm text-zinc-400">
              Try searching for <code className="text-amberlab-400">defaultdict</code>,{' '}
              <code className="text-amberlab-400">[[0]*m]*n</code>,{' '}
              <code className="text-amberlab-400">popleft</code>, or{' '}
              <code className="text-amberlab-400">LRU Cache</code>.
            </div>
          ) : results.length === 0 ? (
            <div className="p-6 text-center text-sm text-zinc-400">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="divide-y divide-charcoal-800">
              {results.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(item.route);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-charcoal-800"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-charcoal-800 border border-charcoal-600 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amberlab-400">
                          {item.badge}
                        </span>
                        <span className="truncate text-sm font-medium text-zinc-100">{item.title}</span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-zinc-400">{item.subtitle}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-zinc-500 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
