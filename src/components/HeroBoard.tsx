export function HeroBoard() {
  return (
    <div className="hero-board" aria-hidden="true">
      <div className="hero-board-card hero-board-main">
        <span className="eyebrow">Start here</span>
        <strong>Learn. Play. Apply.</strong>
        <div className="hero-bars">
          <div style={{ width: "68%" }} />
          <div style={{ width: "82%" }} />
          <div style={{ width: "54%" }} />
        </div>
      </div>

      <div className="hero-board-card hero-board-chart">
        <span className="eyebrow">Quick topics</span>
        <div className="chart-wave">
          <span />
          <span />
          <span />
        </div>
      </div>

      <div className="hero-board-card hero-board-badge">
        <span className="eyebrow">Smart move</span>
        <strong>HYSA usually clears regular savings for emergency cash</strong>
      </div>
    </div>
  );
}
