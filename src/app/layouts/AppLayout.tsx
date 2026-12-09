import React, { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Terminal,
  Code2,
  HelpCircle,
  RotateCcw,
  Gauge,
  AlertOctagon,
  BarChart3,
  Settings,
  Search,
  Menu,
  X,
} from 'lucide-react';
import { GlobalSearchModal } from '../../components/navigation/GlobalSearchModal';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/learn', label: 'Learn', icon: BookOpen },
  { to: '/playground', label: 'Python Playground', icon: Terminal },
  { to: '/practice', label: 'Practice Arena', icon: Code2 },
  { to: '/quizzes', label: 'Quizzes', icon: HelpCircle },
  { to: '/revision', label: 'Revision Centre', icon: RotateCcw },
  { to: '/reference', label: 'Complexity Reference', icon: Gauge },
  { to: '/pitfalls', label: 'Pitfall Library', icon: AlertOctagon },
  { to: '/progress', label: 'Progress Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const renderLinks = (onSelect?: () => void) => (
    <nav aria-label="Main navigation" className="space-y-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onSelect}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-amberlab-400/15 text-amberlab-400 border border-amberlab-400/30'
                : 'text-zinc-400 hover:bg-charcoal-800 hover:text-zinc-100 border border-transparent'
            }`
          }
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span className="truncate">{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-charcoal-950 text-zinc-100">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-charcoal-700 bg-charcoal-900">
        <div className="flex items-center gap-2.5 border-b border-charcoal-700 px-4 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amberlab-400 text-charcoal-950 font-mono font-bold text-sm">
            Py
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-tight text-zinc-100">
              Python Foundations Lab
            </div>
            <div className="truncate text-[11px] text-zinc-400">DSA & Interview Mastery</div>
          </div>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex w-full items-center justify-between rounded-lg border border-charcoal-600 bg-charcoal-850 px-3 py-2 text-xs text-zinc-400 hover:border-amberlab-400/50 hover:text-zinc-200"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-amberlab-400" />
              Search curriculum...
            </span>
            <kbd className="rounded bg-charcoal-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              Ctrl+K
            </kbd>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4">{renderLinks()}</div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-charcoal-700 bg-charcoal-900 px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amberlab-400 text-charcoal-950 font-mono font-bold text-xs">
            Py
          </div>
          <span className="text-sm font-bold text-zinc-100">Python Foundations Lab</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open search"
            className="rounded-lg border border-charcoal-600 bg-charcoal-850 p-2 text-zinc-300"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rounded-lg border border-charcoal-600 bg-charcoal-850 p-2 text-zinc-300"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 border-r border-charcoal-700 bg-charcoal-900 p-4 overflow-y-auto">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold text-amberlab-400">Navigation</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="rounded p-1 text-zinc-400 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderLinks(() => setMobileMenuOpen(false))}
          </div>
        </div>
      )}

      {/* Main Content Workspace */}
      <main className="flex-1 lg:pl-64 min-w-0">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
};
