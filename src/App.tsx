import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './app/providers/AppProvider';
import { AppLayout } from './app/layouts/AppLayout';
import { DashboardPage } from './pages/Dashboard/DashboardPage';

const LearnPage = lazy(() =>
  import('./pages/Learn/LearnPage').then((m) => ({ default: m.LearnPage })),
);
const PlaygroundPage = lazy(() =>
  import('./pages/Playground/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage })),
);
const PracticePage = lazy(() =>
  import('./pages/Practice/PracticePage').then((m) => ({ default: m.PracticePage })),
);
const QuizzesPage = lazy(() =>
  import('./pages/Quizzes/QuizzesPage').then((m) => ({ default: m.QuizzesPage })),
);
const RevisionPage = lazy(() =>
  import('./pages/Revision/RevisionPage').then((m) => ({ default: m.RevisionPage })),
);
const ReferencePage = lazy(() =>
  import('./pages/Reference/ReferencePage').then((m) => ({ default: m.ReferencePage })),
);
const PitfallsPage = lazy(() =>
  import('./pages/Pitfalls/PitfallsPage').then((m) => ({ default: m.PitfallsPage })),
);
const AnalyticsPage = lazy(() =>
  import('./pages/Analytics/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/Settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

const RouteFallback: React.FC = () => (
  <div className="rounded-xl border border-charcoal-700 bg-charcoal-900 p-8 text-center text-xs text-zinc-400">
    Loading workspace...
  </div>
);

export const AppRoutes: React.FC = () => (
  <Suspense fallback={<RouteFallback />}>
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/learn" element={<LearnPage />} />
        <Route path="/learn/:chapterId" element={<LearnPage />} />
        <Route path="/learn/:chapterId/:lessonId" element={<LearnPage />} />
        <Route path="/playground" element={<PlaygroundPage />} />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="/practice/:exerciseId" element={<PracticePage />} />
        <Route path="/quizzes" element={<QuizzesPage />} />
        <Route path="/revision" element={<RevisionPage />} />
        <Route path="/reference" element={<ReferencePage />} />
        <Route path="/pitfalls" element={<PitfallsPage />} />
        <Route path="/progress" element={<AnalyticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  </Suspense>
);

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}
