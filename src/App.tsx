import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { HomePage } from "./pages/HomePage";
import { LearnPage } from "./pages/LearnPage";
import { ApplyPage } from "./pages/ApplyPage";
import { PlayPage } from "./pages/PlayPage";
import { ProgressPage } from "./pages/ProgressPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/learn/:moduleId" element={<LearnPage />} />
        <Route path="/apply/:moduleId" element={<ApplyPage />} />
        <Route path="/play/:gameId" element={<PlayPage />} />
        <Route path="/community" element={<ProgressPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
