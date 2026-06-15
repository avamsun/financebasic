import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type PropsWithChildren,
} from "react";
import type { GameId, UserProgress } from "../types";
import {
  loadProgress,
  recalculateProgress,
  saveProgress,
  getDefaultProgress,
} from "../lib/progress";

type Action =
  | { type: "complete-module"; moduleId: string; score: number }
  | { type: "complete-application"; moduleId: string }
  | { type: "save-game-score"; gameId: GameId; score: number }
  | { type: "reset" };

interface ProgressContextValue {
  progress: UserProgress;
  completeModule: (moduleId: string, score: number) => void;
  completeApplication: (moduleId: string) => void;
  saveGameScore: (gameId: GameId, score: number) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

function progressReducer(state: UserProgress, action: Action): UserProgress {
  switch (action.type) {
    case "complete-module": {
      const completedModules = state.completedModules.includes(action.moduleId)
        ? state.completedModules
        : [...state.completedModules, action.moduleId];

      return recalculateProgress({
        ...state,
        completedModules,
        quizScores: {
          ...state.quizScores,
          [action.moduleId]: Math.max(
            state.quizScores[action.moduleId] ?? 0,
            action.score,
          ),
        },
        lastPlayedAt: new Date().toISOString(),
      });
    }
    case "complete-application": {
      const completedApplications = state.completedApplications.includes(action.moduleId)
        ? state.completedApplications
        : [...state.completedApplications, action.moduleId];

      return recalculateProgress({
        ...state,
        completedApplications,
        lastPlayedAt: new Date().toISOString(),
      });
    }
    case "save-game-score":
      return recalculateProgress({
        ...state,
        gameScores: {
          ...state.gameScores,
          [action.gameId]: Math.max(state.gameScores[action.gameId] ?? 0, action.score),
        },
        lastPlayedAt: new Date().toISOString(),
      });
    case "reset":
      return getDefaultProgress();
    default:
      return state;
  }
}

export function ProgressProvider({ children }: PropsWithChildren) {
  const [progress, dispatch] = useReducer(progressReducer, undefined, loadProgress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        completeModule: (moduleId, score) =>
          dispatch({ type: "complete-module", moduleId, score }),
        completeApplication: (moduleId) =>
          dispatch({ type: "complete-application", moduleId }),
        saveGameScore: (gameId, score) =>
          dispatch({ type: "save-game-score", gameId, score }),
        resetProgress: () => dispatch({ type: "reset" }),
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);

  if (!context) {
    throw new Error("useProgress must be used within ProgressProvider");
  }

  return context;
}
