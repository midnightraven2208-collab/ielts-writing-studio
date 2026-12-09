import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { StudioLayout } from "./components/layout/StudioLayout";
import { Skeleton } from "./components/ui";
import { StudioProvider } from "./hooks/useStudio";

const HomePage = lazy(() => import("./pages/HomePage"));
const ArenaPage = lazy(() => import("./pages/ArenaPage"));
const AnatomyLabPage = lazy(() => import("./pages/AnatomyLabPage"));
const LexicalAlchemistPage = lazy(() => import("./pages/LexicalAlchemistPage"));
const ExaminersMindPage = lazy(() => import("./pages/ExaminersMindPage"));
const WallOfWinsPage = lazy(() => import("./pages/WallOfWinsPage"));
const ConstellationPage = lazy(() => import("./pages/ConstellationPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));

function PageLoadingFallback() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16 space-y-6">
      <Skeleton className="h-10 w-64" />
      <Skeleton lines={4} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StudioProvider>
        <StudioLayout>
          <Suspense fallback={<PageLoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/arena" element={<ArenaPage />} />
              <Route path="/anatomy-lab" element={<AnatomyLabPage />} />
              <Route
                path="/lexical-alchemist"
                element={<LexicalAlchemistPage />}
              />
              <Route
                path="/examiners-mind"
                element={<ExaminersMindPage />}
              />
              <Route path="/wall-of-wins" element={<WallOfWinsPage />} />
              <Route path="/constellation" element={<ConstellationPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </StudioLayout>
      </StudioProvider>
    </BrowserRouter>
  );
}
