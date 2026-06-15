import { useEffect, useState } from "react";
import type { QuizItem } from "../types";

interface QuizPanelProps {
  moduleId: string;
  items: QuizItem[];
  savedScore?: number;
  onComplete: (score: number) => void;
}

export function QuizPanel({
  moduleId,
  items,
  savedScore,
  onComplete,
}: QuizPanelProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [reportedScore, setReportedScore] = useState<number | null>(null);

  useEffect(() => {
    setAnswers({});
    setReportedScore(null);
  }, [moduleId]);

  const totalAnswered = Object.keys(answers).length;
  const correctCount = items.filter(
    (item) => answers[item.id] === item.correctAnswer,
  ).length;
  const score = Math.round((correctCount / items.length) * 100);

  useEffect(() => {
    if (totalAnswered === items.length && reportedScore === null) {
      onComplete(score);
      setReportedScore(score);
    }
  }, [items.length, onComplete, reportedScore, score, totalAnswered]);

  return (
    <section className="content-card quiz-panel">
      <div className="card-head">
        <span className="eyebrow">Checkpoint quiz</span>
        <span className="status-pill">
          {totalAnswered}/{items.length} answered
        </span>
      </div>

      <h2>Quick check before you bounce</h2>
      <p>
        Instant feedback now, stronger money instincts later. Tiny wins still count.
      </p>

      <div className="quiz-list">
        {items.map((item, index) => {
          const selected = answers[item.id];
          const isCorrect = selected === item.correctAnswer;

          return (
            <div key={item.id} className="quiz-card">
              <strong>
                {index + 1}. {item.prompt}
              </strong>
              <div className="interaction-grid">
                {item.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={
                      selected === option
                        ? "choice-button choice-button-active"
                        : "choice-button"
                    }
                    onClick={() =>
                      setAnswers((current) => ({
                        ...current,
                        [item.id]: option,
                      }))
                    }
                  >
                    {option}
                  </button>
                ))}
              </div>

              {selected ? (
                <div className={`response-card response-${isCorrect ? "best" : "caution"}`}>
                  {isCorrect ? "Correct. " : "Not quite. "}
                  {item.feedback}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="quiz-summary">
        <div>
          <span className="eyebrow">Current score</span>
          <strong>{totalAnswered === items.length ? `${score}%` : "In progress"}</strong>
        </div>
        <div>
          <span className="eyebrow">Best saved score</span>
          <strong>{typeof savedScore === "number" ? `${savedScore}%` : "No score yet"}</strong>
        </div>
      </div>
    </section>
  );
}
