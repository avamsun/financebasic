import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { buildSavingsComparisonSeries } from "../lib/finance";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatApy(value: number) {
  return `${value.toFixed(2)}%`;
}

function clampNumber(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum);
}

interface SavingsComparisonChartProps {
  initialDeposit: number;
  hysaApy: number;
  regularApy: number;
  checkingApy?: number;
  timeHorizonYears: number;
  monthlyContribution?: number;
  compoundingsPerYear?: number;
}

interface SavingsTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: SavingsChartPoint;
  }>;
}

interface SavingsChartPoint {
  year: number;
  checking: number;
  regularSavings: number;
  hysa: number;
  difference: number;
  hysaVsChecking: number;
}

function SavingsTooltip({ active, payload }: SavingsTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="savings-chart-tooltip">
      <strong>Year {point.year}</strong>
      <span>Checking: {formatCurrency(point.checking)}</span>
      <span>Regular savings: {formatCurrency(point.regularSavings)}</span>
      <span>HYSA: {formatCurrency(point.hysa)}</span>
      <span>HYSA vs regular: {formatCurrency(point.difference)}</span>
      <span>HYSA vs checking: {formatCurrency(point.hysaVsChecking)}</span>
    </div>
  );
}

const milestoneYears = [1, 5, 10, 25, 50];

export function SavingsComparisonChart({
  initialDeposit,
  hysaApy,
  regularApy,
  checkingApy = 0.07,
  timeHorizonYears,
  monthlyContribution = 0,
  compoundingsPerYear = 12,
}: SavingsComparisonChartProps) {
  const [deposit, setDeposit] = useState(initialDeposit);
  const [hysaRate, setHysaRate] = useState(hysaApy);
  const [regularRate, setRegularRate] = useState(regularApy);
  const [checkingRate, setCheckingRate] = useState(checkingApy);
  const [years, setYears] = useState(timeHorizonYears);
  const [showControls, setShowControls] = useState(false);

  const chartData = useMemo(
    () =>
      buildSavingsComparisonSeries(
        deposit,
        years,
        regularRate,
        hysaRate,
        checkingRate,
        monthlyContribution,
        compoundingsPerYear,
      ),
    [
      checkingRate,
      compoundingsPerYear,
      deposit,
      hysaRate,
      monthlyContribution,
      regularRate,
      years,
    ],
  );

  const finalPoint = chartData[chartData.length - 1];
  const visibleMilestones = useMemo(
    () =>
      milestoneYears
        .filter((milestone) => milestone <= years)
        .map((milestone) => chartData.find((point) => point.year === milestone))
        .filter((point): point is SavingsChartPoint => point !== undefined),
    [chartData, years],
  );

  return (
    <section className="savings-chart-card">
      <div className="card-head">
        <span className="eyebrow">Interactive comparison</span>
      </div>

      <div className="savings-chart-toggle-row">
        <button
          type="button"
          className="secondary-button savings-chart-toggle"
          aria-expanded={showControls}
          onClick={() => setShowControls((current) => !current)}
        >
          {showControls ? "Hide custom inputs" : "Show custom inputs"}
        </button>
      </div>

      {showControls ? (
        <div className="savings-chart-controls">
          <label className="savings-chart-field">
            <span>Initial deposit</span>
            <input
              type="number"
              className="text-input"
              min={0}
              step={500}
              value={deposit}
              onChange={(event) =>
                setDeposit(clampNumber(Number(event.target.value || 0), 0, 1000000))
              }
            />
          </label>

          <label className="savings-chart-field">
            <span>HYSA APY</span>
            <input
              type="number"
              className="text-input"
              min={0}
              max={15}
              step={0.01}
              value={hysaRate}
              onChange={(event) =>
                setHysaRate(clampNumber(Number(event.target.value || 0), 0, 15))
              }
            />
          </label>

          <label className="savings-chart-field">
            <span>Regular savings APY</span>
            <input
              type="number"
              className="text-input"
              min={0}
              max={15}
              step={0.01}
              value={regularRate}
              onChange={(event) =>
                setRegularRate(clampNumber(Number(event.target.value || 0), 0, 15))
              }
            />
          </label>

          <label className="savings-chart-field">
            <span>Checking APY</span>
            <input
              type="number"
              className="text-input"
              min={0}
              max={15}
              step={0.01}
              value={checkingRate}
              onChange={(event) =>
                setCheckingRate(clampNumber(Number(event.target.value || 0), 0, 15))
              }
            />
          </label>

          <label className="savings-chart-field">
            <span>Time horizon</span>
            <input
              type="number"
              className="text-input"
              min={1}
              max={50}
              step={1}
              value={years}
              onChange={(event) =>
                setYears(clampNumber(Number(event.target.value || 1), 1, 50))
              }
            />
          </label>
        </div>
      ) : null}

      <div className="savings-chart-frame">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 4 }}>
            <CartesianGrid stroke="rgba(15, 92, 77, 0.08)" vertical={false} />
            <XAxis
              dataKey="year"
              ticks={visibleMilestones.map((point) => point.year)}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5d7d71", fontSize: 12 }}
              tickFormatter={(value) => `${value}y`}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5d7d71", fontSize: 12 }}
              tickFormatter={(value) => formatCurrency(Number(value))}
              width={72}
            />
            <Tooltip content={<SavingsTooltip />} />
            <Line
              type="monotone"
              dataKey="checking"
              stroke="#b5c8c0"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5, fill: "#b5c8c0" }}
            />
            <Line
              type="monotone"
              dataKey="regularSavings"
              stroke="#7ba498"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5, fill: "#7ba498" }}
            />
            <Line
              type="monotone"
              dataKey="hysa"
              stroke="#158d5d"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5, fill: "#158d5d" }}
            />
            {visibleMilestones.map((point) => (
              <ReferenceDot
                key={`checking-${point.year}`}
                x={point.year}
                y={point.checking}
                r={4}
                fill="#b5c8c0"
                stroke="#ffffff"
                strokeWidth={2}
              />
            ))}
            {visibleMilestones.map((point) => (
              <ReferenceDot
                key={`regular-${point.year}`}
                x={point.year}
                y={point.regularSavings}
                r={4}
                fill="#7ba498"
                stroke="#ffffff"
                strokeWidth={2}
              />
            ))}
            {visibleMilestones.map((point) => (
              <ReferenceDot
                key={`hysa-${point.year}`}
                x={point.year}
                y={point.hysa}
                r={4}
                fill="#158d5d"
                stroke="#ffffff"
                strokeWidth={2}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="savings-chart-summary">
        <div className="savings-chart-summary-card">
          <span>Checking</span>
          <strong>{formatCurrency(finalPoint.checking)}</strong>
          <p>
            {formatApy(checkingRate)} after {years} years
          </p>
        </div>
        <div className="savings-chart-summary-card">
          <span>Regular savings</span>
          <strong>{formatCurrency(finalPoint.regularSavings)}</strong>
          <p>
            {formatApy(regularRate)} after {years} years
          </p>
        </div>
        <div className="savings-chart-summary-card savings-chart-summary-card-accent">
          <span>HYSA</span>
          <strong>{formatCurrency(finalPoint.hysa)}</strong>
          <p>
            {formatApy(hysaRate)} after {years} years
          </p>
        </div>
      </div>

      <div className="savings-chart-difference">
        With an initial deposit of <strong>{formatCurrency(deposit)}</strong> and no additional
        deposits, the HYSA ends about{" "}
        <strong>{formatCurrency(finalPoint.difference)}</strong> ahead of regular savings and{" "}
        <strong>{formatCurrency(finalPoint.hysaVsChecking)}</strong> ahead of checking after{" "}
        {years} years.
      </div>
    </section>
  );
}
