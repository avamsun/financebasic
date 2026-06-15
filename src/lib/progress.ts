import type { GameDefinition, GameId, LearningModule, UserProgress } from "../types";

export const STORAGE_KEY = "pocket-bloom-progress";
export const STORAGE_VERSION = 2;

export function getDefaultProgress(): UserProgress {
  return {
    version: STORAGE_VERSION,
    completedModules: [],
    completedApplications: [],
    quizScores: {},
    gameScores: {},
    badges: [],
    currentLevel: 1,
    totalPoints: 0,
  };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

function isNumberRecord(value: unknown): value is Record<string, number> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((entry) => typeof entry === "number")
  );
}

export function recalculateProgress(progress: UserProgress): UserProgress {
  const modulePoints = progress.completedModules.reduce(
    (total, moduleId) => total + (progress.quizScores[moduleId] ?? 0) + 12,
    0,
  );

  const applicationPoints = progress.completedApplications.length * 18;

  const gamePoints = Object.values(progress.gameScores).reduce(
    (total, score) => total + Math.round((score ?? 0) * 0.9),
    0,
  );

  const totalPoints = modulePoints + applicationPoints + gamePoints;
  const currentLevel =
    totalPoints >= 620 ? 5 : totalPoints >= 460 ? 4 : totalPoints >= 300 ? 3 : totalPoints >= 140 ? 2 : 1;

  const highScores = Object.values(progress.gameScores).filter(
    (score) => (score ?? 0) >= 80,
  ).length;

  const badges = [
    progress.completedModules.length >= 1 ? "First money move" : "",
    progress.completedModules.length >= 3 ? "Finance flow unlocked" : "",
    progress.completedModules.length >= 5 ? "Full topic run cleared" : "",
    progress.completedApplications.length >= 1 ? "Real-world first step" : "",
    progress.completedApplications.length >= 5 ? "Action mode" : "",
    highScores >= 2 ? "Arcade strategist" : "",
    highScores >= 5 ? "Perfect playbook" : "",
  ].filter(Boolean);

  return {
    ...progress,
    version: STORAGE_VERSION,
    badges,
    currentLevel,
    totalPoints,
  };
}

export function migrateProgress(raw: unknown): UserProgress {
  const defaults = getDefaultProgress();

  if (typeof raw !== "object" || raw === null) {
    return defaults;
  }

  const candidate = raw as Partial<UserProgress>;

  return recalculateProgress({
    version: STORAGE_VERSION,
    completedModules: isStringArray(candidate.completedModules)
      ? candidate.completedModules
      : defaults.completedModules,
    completedApplications: isStringArray(candidate.completedApplications)
      ? candidate.completedApplications
      : defaults.completedApplications,
    quizScores: isNumberRecord(candidate.quizScores)
      ? candidate.quizScores
      : defaults.quizScores,
    gameScores: isNumberRecord(candidate.gameScores)
      ? (candidate.gameScores as Partial<Record<GameId, number>>)
      : defaults.gameScores,
    badges: defaults.badges,
    currentLevel: defaults.currentLevel,
    totalPoints: defaults.totalPoints,
    lastPlayedAt:
      typeof candidate.lastPlayedAt === "string"
        ? candidate.lastPlayedAt
        : undefined,
  });
}

export function loadProgress(): UserProgress {
  if (typeof window === "undefined") {
    return getDefaultProgress();
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return getDefaultProgress();
    }

    return migrateProgress(JSON.parse(stored));
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function isModuleUnlocked(
  modules: LearningModule[],
  moduleId: string,
  progress: UserProgress,
): boolean {
  const target = modules.find((module) => module.id === moduleId);

  if (!target) {
    return false;
  }

  if (!target.prerequisiteId) {
    return true;
  }

  return progress.completedModules.includes(target.prerequisiteId);
}

export function isGameUnlocked(
  game: GameDefinition,
  progress: UserProgress,
): boolean {
  return progress.completedModules.includes(game.unlockAfterModuleId);
}

export function isApplicationUnlocked(
  moduleId: string,
  progress: UserProgress,
  modules: LearningModule[],
  games: GameDefinition[],
): boolean {
  const module = modules.find((entry) => entry.id === moduleId);

  if (!module || !progress.completedModules.includes(moduleId)) {
    return false;
  }

  const game = games.find((entry) => entry.id === module.gameId);

  if (!game) {
    return false;
  }

  return progress.gameScores[game.id] !== undefined;
}

export function getCompletionRate(
  modules: LearningModule[],
  games: GameDefinition[],
  progress: UserProgress,
): number {
  const totalStages = modules.length + games.length + modules.length;
  const completedStages =
    progress.completedModules.length +
    Object.keys(progress.gameScores).length +
    progress.completedApplications.length;

  return Math.round((completedStages / totalStages) * 100);
}

export function getNextJourneyTarget(
  modules: LearningModule[],
  games: GameDefinition[],
  progress: UserProgress,
): {
  label: string;
  to: string;
  kind: "learn" | "play" | "apply" | "community";
} {
  for (const module of modules) {
    const moduleDone = progress.completedModules.includes(module.id);

    if (!moduleDone && isModuleUnlocked(modules, module.id, progress)) {
      return {
        label: `Start ${module.title}`,
        to: `/learn/${module.id}`,
        kind: "learn",
      };
    }

    if (moduleDone) {
      const game = games.find((entry) => entry.id === module.gameId);
      if (game && progress.gameScores[game.id] === undefined) {
        return {
          label: `Play ${game.title}`,
          to: game.route,
          kind: "play",
        };
      }

      if (
        game &&
        progress.gameScores[game.id] !== undefined &&
        !progress.completedApplications.includes(module.id)
      ) {
        return {
          label: `Apply ${module.title}`,
          to: `/apply/${module.id}`,
          kind: "apply",
        };
      }
    }
  }

  return {
    label: "Join the community",
    to: "/community",
    kind: "community",
  };
}
