import { render, screen } from "@testing-library/react";
import { ProgressProvider, useProgress } from "./ProgressContext";
import { STORAGE_KEY } from "../lib/progress";

function ProgressProbe() {
  const { progress } = useProgress();

  return (
    <div>
      <span>{progress.completedModules.length} completed</span>
      <span>Level {progress.currentLevel}</span>
    </div>
  );
}

describe("ProgressProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("restores progress from localStorage", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        completedModules: ["budget-basics", "save-smarter"],
        quizScores: {
          "budget-basics": 100,
          "save-smarter": 50,
        },
        gameScores: {
          "budget-blitz": 80,
        },
      }),
    );

    render(
      <ProgressProvider>
        <ProgressProbe />
      </ProgressProvider>,
    );

    expect(screen.getByText("2 completed")).toBeInTheDocument();
    expect(screen.getByText(/Level 2/)).toBeInTheDocument();
  });
});
