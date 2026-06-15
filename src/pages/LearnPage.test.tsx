import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ProgressProvider } from "../context/ProgressContext";
import { STORAGE_KEY } from "../lib/progress";
import { LearnPage } from "./LearnPage";

function renderLearnPage(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ProgressProvider>
        <Routes>
          <Route path="/learn/:moduleId" element={<LearnPage />} />
        </Routes>
      </ProgressProvider>
    </MemoryRouter>,
  );
}

describe("LearnPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders a topic overview with a finish button", async () => {
    renderLearnPage("/learn/budget-basics");

    expect(
      screen.getByRole("heading", { level: 1, name: /budget basics/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Key idea/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /finish topic/i }),
    ).toBeInTheDocument();
  });

  it("keeps locked modules gated until prerequisites are completed", () => {
    renderLearnPage("/learn/save-smarter");

    expect(screen.getByText(/This topic is still locked/i)).toBeInTheDocument();
  });

  it("unlocks the second module when the first module is completed", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 2,
        completedModules: ["budget-basics"],
        quizScores: { "budget-basics": 100 },
        gameScores: {},
      }),
    );

    renderLearnPage("/learn/save-smarter");

    expect(
      screen.getByRole("heading", { level: 1, name: /saving/i }),
    ).toBeInTheDocument();
  });
});
