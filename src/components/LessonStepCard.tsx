import type { LessonStep } from "../types";
import { SavingsComparisonChart } from "./SavingsComparisonChart";

interface LessonStepCardProps {
  step: LessonStep;
  selectedOptionId?: string;
  onSelect: (optionId: string) => void;
}

export function LessonStepCard({
  step,
  selectedOptionId,
  onSelect,
}: LessonStepCardProps) {
  const selectedOption = step.interaction?.options.find(
    (option) => option.id === selectedOptionId,
  );
  const comparisonCards = step.comparison
    ? [step.comparison.left, step.comparison.right, step.comparison.third].filter(
        (card): card is NonNullable<typeof card> => Boolean(card),
      )
    : [];

  return (
    <section className="content-card lesson-step-card">
      <div className="card-head">
        <span className="eyebrow">{step.type}</span>
      </div>

      <h2>{step.heading}</h2>
      <p>{step.body}</p>

      {step.metric ? (
        <div className={`metric-card metric-${step.metric.tone ?? "mint"}`}>
          <span>{step.metric.label}</span>
          <strong>{step.metric.value}</strong>
          {step.metric.helper ? <p>{step.metric.helper}</p> : null}
        </div>
      ) : null}

      {step.bullets ? (
        <ul className="clean-list">
          {step.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      ) : null}

      {step.comparison ? (
        <div className="comparison-grid">
          {comparisonCards.map((card, index) => (
            <div key={card.title} className="comparison-card">
              <span className="eyebrow">{card.roi ?? `Option ${index + 1}`}</span>
              <h3>{card.title}</h3>
              <p>{card.bestFor}</p>
              <ul className="clean-list">
                {card.pros.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="watchout">
                Watch for: {card.watchFor.join(" • ")}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {step.comparison?.decisionHint ? (
        <div className="decision-strip">
          {step.comparison.decisionTitle ? (
            <strong>{step.comparison.decisionTitle}</strong>
          ) : null}
          <span>{step.comparison.decisionHint}</span>
        </div>
      ) : null}

      {step.growthComparison ? (
        <SavingsComparisonChart
          initialDeposit={step.growthComparison.initialDeposit}
          hysaApy={step.growthComparison.hysaApy}
          regularApy={step.growthComparison.regularApy}
          checkingApy={step.growthComparison.checkingApy}
          timeHorizonYears={step.growthComparison.timeHorizonYears}
          monthlyContribution={step.growthComparison.monthlyContribution}
          compoundingsPerYear={step.growthComparison.compoundingsPerYear}
        />
      ) : null}

      {step.table ? (
        <div className="lesson-table-wrap">
          {step.table.caption ? <strong>{step.table.caption}</strong> : null}
          <table className="lesson-table">
            <thead>
              <tr>
                {step.table.headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {step.table.rows.map((row) => (
                <tr key={row.join("-")}>
                  {row.map((cell) => (
                    <td key={cell}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {step.interaction ? (
        <div className="interaction-block">
          <strong>{step.interaction.prompt}</strong>
          <div className="interaction-grid">
            {step.interaction.options.map((option) => (
              <button
                key={option.id}
                type="button"
                className={
                  option.id === selectedOptionId
                    ? "choice-button choice-button-active"
                    : "choice-button"
                }
                onClick={() => onSelect(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>

          {selectedOption ? (
            <div className={`response-card response-${selectedOption.emphasis ?? "good"}`}>
              {selectedOption.response}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="takeaway-row">
        <span className="eyebrow">Takeaway</span>
        <p>{step.takeaway}</p>
      </div>
    </section>
  );
}
