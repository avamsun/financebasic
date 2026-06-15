export function FinanceHeroScene() {
  return (
    <div className="finance-hero-scene" aria-hidden="true">
      <div className="finance-scene-pill finance-scene-pill-left">
        <span>Emergency money first</span>
      </div>

      <div className="finance-scene-pill finance-scene-pill-right">
        <span>Credit with guardrails</span>
      </div>

      <div className="finance-scene-core">
        <div className="finance-scene-badge">
          <span>Finance basics</span>
        </div>

        <div className="finance-scene-bank" />

        <div className="finance-scene-bars">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>

      <div className="finance-scene-card finance-scene-card-left">
        <div className="finance-scene-card-icon" />
        <span className="eyebrow">Budgeting</span>
        <strong>Give every dollar a lane</strong>
        <p>Needs, savings, debt, then the fun stuff.</p>
      </div>

      <div className="finance-scene-card finance-scene-card-right">
        <div className="finance-scene-card-icon" />
        <span className="eyebrow">Investing</span>
        <strong>Start broad, stay chill</strong>
        <p>ETFs make the beginner path way less chaotic.</p>
      </div>
    </div>
  );
}
