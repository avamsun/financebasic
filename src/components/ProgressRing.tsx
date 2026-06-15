interface ProgressRingProps {
  value: number;
  label: string;
  hint: string;
}

export function ProgressRing({ value, label, hint }: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="progress-ring-card">
      <svg viewBox="0 0 120 120" className="progress-ring" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} className="progress-ring-track" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          className="progress-ring-value"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="progress-ring-copy">
        <strong>{label}</strong>
        <span>{clamped}%</span>
        <p>{hint}</p>
      </div>
    </div>
  );
}
