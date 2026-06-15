import { motion } from "framer-motion";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  LockKeyhole,
  RefreshCcw,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { TopicStageNav } from "../components/TopicStageNav";
import { gameCatalog, learningModules } from "../data/content";
import { useProgress } from "../context/ProgressContext";
import { calculateCompoundGrowth } from "../lib/finance";
import { isGameUnlocked } from "../lib/progress";

type Direction = "up" | "down" | "left" | "right";
type GameStatus = "running" | "won" | "crashed";
type BudgetBlitzStatus = "ready" | GameStatus;
type SavingsSprintStatus = "ready" | GameStatus;
type GridPos = { row: number; col: number };

type BudgetDropKind = "need" | "save" | "debt" | "impulse";
type BudgetDrop = {
  id: number;
  lane: number;
  y: number;
  kind: BudgetDropKind;
  label: string;
  impact: number;
};

type MoneyPath = "regular" | "hysa";
type MoneyRushRow = {
  id: number;
  kind: "safe" | "traffic" | "decision";
  obstacles?: number[];
  regularLabel?: string;
  hysaLabel?: string;
};

type SavingsSprintItem = {
  id: number;
  lane: number;
  y: number;
  kind: "coin" | "expense";
  speed: number;
  value?: number;
};

type CreditToken = {
  id: string;
  row: number;
  col: number;
  label: string;
  impact: number;
};

type CreditEnemy = {
  id: number;
  row: number;
  col: number;
  direction: Direction;
};

type TaxAssetId = "stock" | "etf";
type TaxHolding = {
  shares: number;
  basis: number;
  purchaseMonth: number;
};
type TaxTrapState = {
  cash: number;
  holdings: Record<TaxAssetId, TaxHolding | null>;
  taxesPaid: number;
  taxLossCarry: number;
  taxSavingsUsed: number;
  taxSavingsCreated: number;
  shortTermTaxes: number;
  harvestedLosses: number;
  messages: string[];
  badges: string[];
};
type TaxActionId =
  | "buy-stock"
  | "buy-etf"
  | "split"
  | "sell-stock"
  | "sell-etf"
  | "hold"
  | "switch-to-etf"
  | "sell-all";
type TaxAction = {
  id: TaxActionId;
  label: string;
  detail: string;
};

type TaxBucketId =
  | "hsa"
  | "retirement"
  | "education"
  | "checking"
  | "hysa"
  | "brokerage"
  | "cd";
type TaxBucketGoal = {
  id: string;
  title: string;
  detail: string;
  bucketId: TaxBucketId;
  correctAccount: string;
  wrongHint: string;
};

const BUDGET_LANES = ["Needs", "Wants", "Savings", "Debt"];
const BUDGET_LANE_BY_KIND: Record<BudgetDropKind, number> = {
  need: 0,
  impulse: 1,
  save: 2,
  debt: 3,
};
const budgetDropPool: Record<BudgetDropKind, Array<{ label: string; impact: number }>> = {
  need: [
    { label: "Groceries", impact: 10 },
    { label: "Transit", impact: 8 },
    { label: "Rent", impact: 12 },
  ],
  save: [
    { label: "Emergency fund", impact: 11 },
    { label: "Savings transfer", impact: 9 },
    { label: "HYSA deposit", impact: 10 },
  ],
  debt: [
    { label: "Card payoff", impact: 10 },
    { label: "Loan payment", impact: 9 },
  ],
  impulse: [
    { label: "2 a.m. order", impact: -11 },
    { label: "Trend haul", impact: -13 },
    { label: "Random upgrade", impact: -10 },
  ],
};

const MONEY_RUSH_LANES = 5;
const MONEY_RUSH_VIEW_ROWS = 7;
const MONEY_RUSH_PLAYER_ROW = 5;
const MONEY_RUSH_START_LANE = 2;
const MONEY_RUSH_START_BALANCE = 1200;
const MONEY_RUSH_MONTHLY_ADD = 180;
const MONEY_RUSH_LIVES = 3;
const MONEY_RUSH_MILESTONES = [
  { label: "6 mo", years: 0.5 },
  { label: "2 yr", years: 2 },
  { label: "4 yr", years: 4 },
  { label: "7 yr", years: 7 },
  { label: "10 yr", years: 10 },
];
const MONEY_RUSH_TRAFFIC_PATTERNS = [
  [0, 4],
  [1, 3],
  [0, 3],
  [1, 4],
  [0],
  [4],
  [1],
  [3],
];
const MONEY_RUSH_STAGE_ART: Record<
  MoneyPath,
  Array<{ label: string; skyline: number[]; coins: number }>
> = {
  regular: [
    { label: "Start", skyline: [24, 34, 20, 18], coins: 1 },
    { label: "Starter jar", skyline: [28, 38, 24, 22], coins: 2 },
    { label: "Tiny room", skyline: [30, 44, 28, 26], coins: 3 },
    { label: "Small block", skyline: [34, 50, 30, 28], coins: 4 },
    { label: "Slow street", skyline: [38, 58, 34, 30], coins: 5 },
    { label: "Basic city", skyline: [42, 64, 38, 34], coins: 6 },
  ],
  hysa: [
    { label: "Start", skyline: [24, 34, 20, 18], coins: 1 },
    { label: "Fresh boost", skyline: [34, 52, 36, 24], coins: 3 },
    { label: "Town rise", skyline: [46, 72, 50, 30], coins: 5 },
    { label: "Mid-rise", skyline: [58, 96, 66, 40], coins: 7 },
    { label: "City glow", skyline: [72, 118, 86, 54], coins: 9 },
    { label: "Skyline", skyline: [88, 142, 112, 66], coins: 12 },
  ],
};

const CREDIT_MAZE = [
  "#########",
  "#.......#",
  "#.###.#.#",
  "#...#...#",
  "#.#.#.#.#",
  "#...#...#",
  "#.###.#.#",
  "#.......#",
  "#########",
];

const CREDIT_START: GridPos = { row: 1, col: 1 };
const CREDIT_TOKENS: CreditToken[] = [
  { id: "autopay", row: 1, col: 4, label: "A", impact: 35 },
  { id: "ontime", row: 1, col: 7, label: "P", impact: 35 },
  { id: "lowuse", row: 3, col: 2, label: "U", impact: 30 },
  { id: "history", row: 5, col: 6, label: "H", impact: 25 },
  { id: "mix", row: 7, col: 4, label: "M", impact: 25 },
];

const CREDIT_ENEMIES: CreditEnemy[] = [
  { id: 1, row: 3, col: 7, direction: "left" },
  { id: 2, row: 5, col: 1, direction: "right" },
];
const CREDIT_LEGEND = [
  { key: "A", label: "Autopay" },
  { key: "P", label: "On-time payment" },
  { key: "U", label: "Low utilization" },
  { key: "H", label: "Long history" },
  { key: "M", label: "Credit mix" },
  { key: "!", label: "Late-fee ghost" },
];

const TAX_TRAP_MONTHS = [0, 5, 10, 15, 20];
const TAX_TRAP_PRICES: Record<TaxAssetId, number[]> = {
  stock: [100, 80, 92, 115, 118],
  etf: [100, 95, 105, 125, 142],
};
const TAX_TRAP_LABELS: Record<TaxAssetId, string> = {
  stock: "Tech Stock",
  etf: "Market ETF",
};
const TAX_TRAP_SHORT_TAX = 0.25;
const TAX_TRAP_LONG_TAX = 0.15;
const TAX_TRAP_LOSS_RATE = 0.25;
const TAX_TRAP_BEST_AFTER_TAX =
  1000 * (TAX_TRAP_PRICES.etf[TAX_TRAP_PRICES.etf.length - 1] / TAX_TRAP_PRICES.etf[0]) -
  (1000 * (TAX_TRAP_PRICES.etf[TAX_TRAP_PRICES.etf.length - 1] / TAX_TRAP_PRICES.etf[0]) -
    1000) *
    TAX_TRAP_LONG_TAX;
const TAX_TRAP_WORST_AFTER_TAX =
  1000 * (TAX_TRAP_PRICES.stock[1] / TAX_TRAP_PRICES.stock[0]);
const TAX_TRAP_STARTING_STATE: TaxTrapState = {
  cash: 1000,
  holdings: {
    stock: null,
    etf: null,
  },
  taxesPaid: 0,
  taxLossCarry: 0,
  taxSavingsUsed: 0,
  taxSavingsCreated: 0,
  shortTermTaxes: 0,
  harvestedLosses: 0,
  messages: ["You start with $1,000 in cash. Make five investing decisions and watch the after-tax result."],
  badges: [],
};

const TAX_BUCKETS: Array<{ id: TaxBucketId; title: string; helper: string }> = [
  {
    id: "hsa",
    title: "HSA",
    helper: "Health costs",
  },
  {
    id: "retirement",
    title: "401(k) or Roth IRA",
    helper: "Retirement investing",
  },
  {
    id: "education",
    title: "529 College Savings Plan",
    helper: "Education costs",
  },
  {
    id: "checking",
    title: "Checking Account",
    helper: "Everyday spending",
  },
  {
    id: "hysa",
    title: "HYSA",
    helper: "Safe, accessible savings",
  },
  {
    id: "brokerage",
    title: "Brokerage Account",
    helper: "Regular investing",
  },
  {
    id: "cd",
    title: "CD",
    helper: "Clear savings timeline",
  },
];
const TAX_BUCKET_DISPLAY_ORDER: TaxBucketId[] = [
  "hysa",
  "education",
  "brokerage",
  "hsa",
  "cd",
  "checking",
  "retirement",
];
const TAX_BUCKET_DISPLAY_BUCKETS = TAX_BUCKET_DISPLAY_ORDER.map((bucketId) =>
  TAX_BUCKETS.find((bucket) => bucket.id === bucketId),
).filter((bucket): bucket is (typeof TAX_BUCKETS)[number] => Boolean(bucket));

const TAX_BUCKET_GOALS: TaxBucketGoal[] = [
  {
    id: "medical",
    title: "Emergency medical expense",
    detail: "A health bill that may need tax-advantaged medical money.",
    bucketId: "hsa",
    correctAccount: "HSA",
    wrongHint: "This is a health expense, so an HSA is the purpose-built account when someone is eligible.",
  },
  {
    id: "retirement",
    title: "Retirement investing",
    detail: "Money meant for life decades from now.",
    bucketId: "retirement",
    correctAccount: "401(k) or Roth IRA",
    wrongHint: "Retirement accounts are designed for long-term retirement money, not short-term spending.",
  },
  {
    id: "college",
    title: "Future child's college tuition",
    detail: "Education savings that may be used years from now.",
    bucketId: "education",
    correctAccount: "529 College Savings Plan",
    wrongHint: "A 529 plan is designed for qualified education costs, not retirement or everyday spending.",
  },
  {
    id: "spending",
    title: "Regular spending",
    detail: "Rent, groceries, bills, and debit card purchases.",
    bucketId: "checking",
    correctAccount: "Checking Account",
    wrongHint: "Everyday bills need quick access, so checking is usually the cleanest fit.",
  },
  {
    id: "short-savings",
    title: "Short-term savings",
    detail: "Money you want safe but not mixed with daily spending.",
    bucketId: "hysa",
    correctAccount: "HYSA",
    wrongHint: "Short-term savings usually needs safety and access, which is why a HYSA often fits well.",
  },
  {
    id: "investing",
    title: "Investing",
    detail: "Non-retirement money you can leave invested for years.",
    bucketId: "brokerage",
    correctAccount: "Brokerage Account",
    wrongHint: "A brokerage account is for regular investing outside retirement account rules.",
  },
  {
    id: "wedding",
    title: "Wedding fund in 18 months",
    detail: "A known savings goal with a clear timeline.",
    bucketId: "cd",
    correctAccount: "CD",
    wrongHint: "A CD can fit a clear timeline because the rate is usually fixed, but the money is less flexible.",
  },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

const OPPOSITE_DIRECTION: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function moveGridPos(position: GridPos, direction: Direction): GridPos {
  if (direction === "up") {
    return { row: position.row - 1, col: position.col };
  }
  if (direction === "down") {
    return { row: position.row + 1, col: position.col };
  }
  if (direction === "left") {
    return { row: position.row, col: position.col - 1 };
  }
  return { row: position.row, col: position.col + 1 };
}

function getMoneyRushBalance(path: MoneyPath, completed: number) {
  if (completed <= 0) {
    return MONEY_RUSH_START_BALANCE;
  }

  const milestone = MONEY_RUSH_MILESTONES[Math.min(completed, MONEY_RUSH_MILESTONES.length) - 1];
  const apy = path === "regular" ? 0.4 : 4;

  return calculateCompoundGrowth(
    MONEY_RUSH_START_BALANCE,
    MONEY_RUSH_MONTHLY_ADD,
    apy,
    milestone.years,
  );
}

function getMoneyRushPathForLane(lane: number): MoneyPath | null {
  if (lane <= 1) {
    return "regular";
  }

  if (lane >= 3) {
    return "hysa";
  }

  return null;
}

function getMoneyRushFocusPath(
  regularCompleted: number,
  hysaCompleted: number,
): MoneyPath | "both" {
  if (regularCompleted >= MONEY_RUSH_MILESTONES.length && hysaCompleted < MONEY_RUSH_MILESTONES.length) {
    return "hysa";
  }

  if (hysaCompleted >= MONEY_RUSH_MILESTONES.length && regularCompleted < MONEY_RUSH_MILESTONES.length) {
    return "regular";
  }

  if (regularCompleted === hysaCompleted) {
    return "both";
  }

  return regularCompleted < hysaCompleted ? "regular" : "hysa";
}

function createMoneyRushRow(
  step: number,
  rowId: number,
  regularCompleted: number,
  hysaCompleted: number,
): MoneyRushRow {
  if (step % 4 === 0) {
    return {
      id: rowId,
      kind: "decision",
      regularLabel:
        regularCompleted < MONEY_RUSH_MILESTONES.length
          ? MONEY_RUSH_MILESTONES[regularCompleted].label
          : "Done",
      hysaLabel:
        hysaCompleted < MONEY_RUSH_MILESTONES.length
          ? MONEY_RUSH_MILESTONES[hysaCompleted].label
          : "Done",
    };
  }

  if (step % 2 === 0) {
    return {
      id: rowId,
      kind: "traffic",
      obstacles:
        MONEY_RUSH_TRAFFIC_PATTERNS[
          Math.floor(Math.random() * MONEY_RUSH_TRAFFIC_PATTERNS.length)
        ],
    };
  }

  return { id: rowId, kind: "safe" };
}

function getCreditValidDirections(row: number, col: number) {
  return (["up", "down", "left", "right"] as Direction[]).filter((direction) => {
    const next = moveGridPos({ row, col }, direction);
    return CREDIT_MAZE[next.row]?.[next.col] === ".";
  });
}

function getNextCreditEnemyStep(enemy: CreditEnemy, player: GridPos): CreditEnemy {
  const options = getCreditValidDirections(enemy.row, enemy.col);
  const filtered =
    options.length > 1
      ? options.filter((direction) => direction !== OPPOSITE_DIRECTION[enemy.direction])
      : options;
  const choices = (filtered.length ? filtered : options).map((direction) => {
    const next = moveGridPos({ row: enemy.row, col: enemy.col }, direction);
    const distance = Math.abs(next.row - player.row) + Math.abs(next.col - player.col);

    return {
      direction,
      row: next.row,
      col: next.col,
      distance,
    };
  });

  choices.sort((left, right) => {
    if (left.distance !== right.distance) {
      return left.distance - right.distance;
    }

    if (left.direction === enemy.direction) {
      return -1;
    }

    if (right.direction === enemy.direction) {
      return 1;
    }

    return 0;
  });

  const nextStep = choices[0];

  return {
    ...enemy,
    row: nextStep.row,
    col: nextStep.col,
    direction: nextStep.direction,
  };
}

function getNextCreditEnemySteps(enemies: CreditEnemy[], player: GridPos) {
  const occupied = new Set<string>();

  return enemies.map((enemy) => {
    const next = getNextCreditEnemyStep(enemy, player);
    const nextKey = `${next.row}-${next.col}`;
    const currentKey = `${enemy.row}-${enemy.col}`;

    if (occupied.has(nextKey)) {
      occupied.add(currentKey);
      return enemy;
    }

    occupied.add(nextKey);
    return next;
  });
}

function DirectionPad({
  disabled = false,
  onMove,
}: {
  disabled?: boolean;
  onMove: (direction: Direction) => void;
}) {
  return (
    <div className="control-pad" aria-label="Touch controls">
      <div className="control-row">
        <button
          type="button"
          className="control-button"
          disabled={disabled}
          onClick={() => onMove("up")}
          aria-label="Move up"
        >
          <ChevronUp size={18} />
        </button>
      </div>
      <div className="control-row">
        <button
          type="button"
          className="control-button"
          disabled={disabled}
          onClick={() => onMove("left")}
          aria-label="Move left"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          className="control-button"
          disabled={disabled}
          onClick={() => onMove("down")}
          aria-label="Move down"
        >
          <ChevronDown size={18} />
        </button>
        <button
          type="button"
          className="control-button"
          disabled={disabled}
          onClick={() => onMove("right")}
          aria-label="Move right"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}

function LanePad({
  onLeft,
  onRight,
  disabled = false,
}: {
  onLeft: () => void;
  onRight: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="control-row">
      <button
        type="button"
        className="control-button lane-button"
        disabled={disabled}
        onClick={onLeft}
        aria-label="Move left"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        type="button"
        className="control-button lane-button"
        disabled={disabled}
        onClick={onRight}
        aria-label="Move right"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}

function GameResult({
  status,
  title,
  score,
  insight,
  nextTo,
  nextLabel,
  onReset,
}: {
  status: GameStatus;
  title: string;
  score: number;
  insight: string;
  nextTo: string;
  nextLabel: string;
  onReset: () => void;
}) {
  return (
    <section className="game-result-card">
      <div className="card-head">
        <span className="eyebrow">{status === "won" ? "Run cleared" : "Run ended"}</span>
        <span className={`status-pill ${status === "won" ? "status-complete" : ""}`}>
          Score {score}
        </span>
      </div>
      <h2>{status === "won" ? `${title} complete` : `Reset and run it again`}</h2>
      <p>{insight}</p>
      <div className="lesson-actions">
        <button type="button" className="secondary-button" onClick={onReset}>
          <RefreshCcw size={18} />
          Replay game
        </button>
        <Link to={nextTo} className="primary-button">
          {nextLabel}
          <ChevronRight size={18} />
        </Link>
      </div>
    </section>
  );
}

function GameHeroSplit({
  theme,
  eyebrow,
  title,
  copy,
  goal,
  howToPlay,
  winTip,
}: {
  theme: "budget" | "crossing" | "credit" | "drift" | "rally";
  eyebrow: string;
  title: string;
  copy: string;
  goal: string;
  howToPlay: string;
  winTip?: string;
}) {
  return (
    <div className={`game-hero-grid game-hero-grid-${theme}`}>
      <div className="game-intro">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{copy}</p>
      </div>

      <div className={`game-tip-card game-tip-card-${theme}`}>
        <div className="game-tip-row">
          <span className="eyebrow">Goal</span>
          <strong>{goal}</strong>
        </div>
        <div className="game-tip-row">
          <span className="eyebrow">How to play</span>
          <p>{howToPlay}</p>
        </div>
        {winTip ? (
          <div className="game-tip-row">
            <span className="eyebrow">Winning move</span>
            <p>{winTip}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function GameBoardShell({
  theme,
  label,
  title,
  helper,
  children,
}: {
  theme: "budget" | "crossing" | "credit" | "drift" | "rally";
  label: string;
  title: string;
  helper?: string;
  children: ReactNode;
}) {
  return (
    <div className={`game-board-shell game-board-shell-${theme}`}>
      <div className="game-board-head">
        <div className="game-board-copy">
          <span className="eyebrow">{label}</span>
          <strong>{title}</strong>
          {helper ? <p>{helper}</p> : null}
        </div>
      </div>
      {children}
    </div>
  );
}

function MoneyRushPanel({
  path,
  completed,
  balance,
  active,
}: {
  path: MoneyPath;
  completed: number;
  balance: number;
  active: boolean;
}) {
  const stage = MONEY_RUSH_STAGE_ART[path][completed];

  return (
    <article
      className={`money-rush-panel money-rush-panel-${path} ${
        active ? "money-rush-panel-active" : ""
      }`}
    >
      <div className="money-rush-panel-head">
        <span>{path === "regular" ? "Regular savings" : "High-yield savings"}</span>
        <strong>{path === "regular" ? "0.4% sample APY" : "4.0% sample APY"}</strong>
      </div>

      <div className="money-rush-balance">${balance.toLocaleString()}</div>
      <div className="money-rush-stage-badge">{stage.label}</div>

      <div className="money-rush-skyline" aria-hidden="true">
        {stage.skyline.map((height, index) => (
          <span
            key={`${path}-${index}`}
            className="money-rush-building"
            style={{ height: `${height}px` }}
          />
        ))}
      </div>

      <div className="money-rush-coins" aria-hidden="true">
        {Array.from({ length: Math.min(stage.coins, 10) }).map((_, index) => (
          <span key={`${path}-coin-${index}`} className="money-rush-coin" />
        ))}
      </div>
    </article>
  );
}

function CreditLegend() {
  return (
    <div className="credit-legend">
      {CREDIT_LEGEND.map((entry) => (
        <div key={entry.key} className="credit-legend-item">
          <span className={`credit-legend-key ${entry.key === "!" ? "credit-legend-key-bad" : ""}`}>
            {entry.key}
          </span>
          <span>{entry.label}</span>
        </div>
      ))}
    </div>
  );
}

function useNextAfterGame(gameId: string, completedApplications: string[]) {
  const linkedModuleIndex = learningModules.findIndex((module) => module.gameId === gameId);
  const linkedModule =
    linkedModuleIndex >= 0 ? learningModules[linkedModuleIndex] : undefined;
  const nextModule =
    linkedModuleIndex >= 0 && linkedModuleIndex < learningModules.length - 1
      ? learningModules[linkedModuleIndex + 1]
      : undefined;

  if (linkedModule && !completedApplications.includes(linkedModule.id)) {
    return {
      nextTo: `/apply/${linkedModule.id}`,
      nextLabel: "Do it in real life",
    };
  }

  return nextModule
    ? { nextTo: `/learn/${nextModule.id}`, nextLabel: `Next topic: ${nextModule.title}` }
    : { nextTo: "/community", nextLabel: "Go to community finale" };
}

export function PlayPage() {
  const { gameId } = useParams();
  const { progress } = useProgress();
  const game = useMemo(
    () => gameCatalog.find((entry) => entry.id === gameId),
    [gameId],
  );
  const module = useMemo(
    () => learningModules.find((entry) => entry.gameId === game?.id),
    [game],
  );

  if (!game) {
    return (
      <section className="empty-state">
        <h1>Game not found</h1>
        <Link to="/" className="primary-button">
          Back home
        </Link>
      </section>
    );
  }

  if (!isGameUnlocked(game, progress)) {
    return (
      <div className="page-stack">
        {module ? (
          <TopicStageNav
            activeStage="play"
            game={game}
            module={module}
            progress={progress}
          />
        ) : null}
        <section className="empty-state">
          <LockKeyhole size={28} />
          <h1>This game is still locked</h1>
          <p>Finish the paired topic first so the game still connects to the lesson.</p>
          <Link to="/" className="primary-button">
            Go to homepage
          </Link>
        </section>
      </div>
    );
  }

  return (
    <motion.div
      className="page-stack"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {module ? (
        <TopicStageNav
          activeStage="play"
          game={game}
          module={module}
          progress={progress}
        />
      ) : null}
      {game.id === "budget-blitz" ? <BudgetBlitzGame /> : null}
      {game.id === "cash-crossing" ? <CashCrossingGame /> : null}
      {game.id === "credit-maze" ? <CreditMazeGame /> : null}
      {game.id === "etf-drift" ? <EtfDriftGame /> : null}
      {game.id === "retirement-rally" ? <TaxBucketSortGame /> : null}
    </motion.div>
  );
}

function BudgetBlitzGame() {
  const { progress, saveGameScore } = useProgress();
  const { nextTo, nextLabel } = useNextAfterGame(
    "budget-blitz",
    progress.completedApplications,
  );
  const [status, setStatus] = useState<BudgetBlitzStatus>("ready");
  const [playerLane, setPlayerLane] = useState(1);
  const [drops, setDrops] = useState<BudgetDrop[]>([]);
  const [stability, setStability] = useState(58);
  const [secondsLeft, setSecondsLeft] = useState(28);

  const laneRef = useRef(playerLane);
  const statusRef = useRef(status);
  const stabilityRef = useRef(stability);
  const secondsRef = useRef(secondsLeft);
  const nextId = useRef(0);
  const tickRef = useRef(0);

  useEffect(() => {
    laneRef.current = playerLane;
  }, [playerLane]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    stabilityRef.current = stability;
  }, [stability]);

  useEffect(() => {
    secondsRef.current = secondsLeft;
  }, [secondsLeft]);

  function createDrop(): BudgetDrop {
    const kindRoll = Math.random();
    const kind: BudgetDropKind =
      kindRoll < 0.28
        ? "need"
        : kindRoll < 0.5
          ? "save"
          : kindRoll < 0.7
            ? "debt"
            : "impulse";
    const option =
      budgetDropPool[kind][Math.floor(Math.random() * budgetDropPool[kind].length)];

    nextId.current += 1;

    return {
      id: nextId.current,
      lane: BUDGET_LANE_BY_KIND[kind],
      y: -14,
      kind,
      label: option.label,
      impact: option.impact,
    };
  }

  function finishRun(nextStatus: GameStatus, endingStability = stabilityRef.current) {
    if (statusRef.current !== "running") {
      return;
    }

    const score = clamp(
      Math.round(endingStability + secondsRef.current * 1.5 + (nextStatus === "won" ? 8 : 0)),
      0,
      100,
    );

    saveGameScore("budget-blitz", score);
    setStatus(nextStatus);
  }

  function resetGame() {
    setStatus("running");
    setPlayerLane(1);
    setDrops([]);
    setStability(58);
    setSecondsLeft(28);
    nextId.current = 0;
    tickRef.current = 0;
  }

  function startGame() {
    resetGame();
  }

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const moveHandler = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setPlayerLane((current) => clamp(current - 1, 0, BUDGET_LANES.length - 1));
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        setPlayerLane((current) => clamp(current + 1, 0, BUDGET_LANES.length - 1));
      }
    };

    window.addEventListener("keydown", moveHandler);
    return () => window.removeEventListener("keydown", moveHandler);
  }, [status]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          finishRun(stabilityRef.current >= 62 ? "won" : "crashed");
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const loop = window.setInterval(() => {
      tickRef.current += 1;

      setDrops((current) => {
        const spawned = tickRef.current % 3 === 0 ? [...current, createDrop()] : current;
        const nextDrops: BudgetDrop[] = [];
        let delta = 0;

        for (const drop of spawned) {
          const nextY = drop.y + 8;
          const caught = nextY >= 82 && nextY <= 96 && drop.lane === laneRef.current;
          const missed = nextY > 100;

          if (caught) {
            delta += drop.impact;
            continue;
          }

          if (missed) {
            if (drop.kind !== "impulse") {
              delta -= 4;
            }
            continue;
          }

          nextDrops.push({ ...drop, y: nextY });
        }

        if (delta !== 0) {
          setStability((currentStability) => {
            const nextStability = clamp(currentStability + delta, 0, 100);
            if (nextStability <= 0) {
              finishRun("crashed", nextStability);
            }
            return nextStability;
          });
        }

        return nextDrops;
      });
    }, 120);

    return () => window.clearInterval(loop);
  }, [status]);

  const scorePreview = clamp(Math.round(stability), 0, 100);

  return (
    <section className="game-shell game-shell-budget">
      <GameHeroSplit
        theme="budget"
        eyebrow="Budget Blitz"
        title="Catch the money moves that keep your budget in place."
        copy="Grab essentials, savings, and debt-payoff wins. Let the random impulse buys fall past you."
        goal="Keep your budget calm above 62 before the timer ends."
        howToPlay="Move left or right with the arrows or buttons. Catch needs, savings, and debt drops. Let impulse buys miss you."
        winTip="The smart run is boring on purpose. Protect the essentials first and your score climbs fast."
      />

      <div className="game-stats">
        <div className="game-stat-card">
          <span>Budget calm</span>
          <strong>{stability}</strong>
        </div>
        <div className="game-stat-card">
          <span>Time left</span>
          <strong>{secondsLeft}s</strong>
        </div>
      </div>

      <GameBoardShell
        theme="budget"
        label="Arcade board"
        title="Move lane to lane and keep your month from getting hijacked."
        helper="Good catches push your month forward. Random spending knocks it off balance."
      >
        <div className="budget-board">
          {BUDGET_LANES.map((lane, laneIndex) => (
            <div key={lane} className="budget-lane">
              <span>{lane}</span>
              {drops
                .filter((drop) => drop.lane === laneIndex)
                .map((drop) => (
                  <div
                    key={drop.id}
                    className={`budget-drop budget-drop-${drop.kind}`}
                    style={{ top: `${drop.y}%` }}
                  >
                    {drop.label}
                  </div>
                ))}
            </div>
          ))}
          <div
            className="budget-catcher"
            style={{ left: `calc(${(playerLane + 0.5) * 25}% - 54px)` }}
          >
            You
          </div>
          {status === "ready" ? (
            <div className="savings-sprint-start-panel budget-start-panel">
              <strong>Ready to budget?</strong>
              <p>Start the 28-second budgeting run when you are ready.</p>
              <button type="button" className="primary-button" onClick={startGame}>
                Start game
                <ChevronRight size={18} />
              </button>
            </div>
          ) : null}
        </div>

        <LanePad
          disabled={status !== "running"}
          onLeft={() => setPlayerLane((current) => clamp(current - 1, 0, 3))}
          onRight={() => setPlayerLane((current) => clamp(current + 1, 0, 3))}
        />
      </GameBoardShell>

      {status === "won" || status === "crashed" ? (
        <GameResult
          status={status}
          title="Budget Blitz"
          score={scorePreview}
          insight="Budgeting gets a lot easier when the needs, savings, and debt lanes stay protected before the impulse stuff grabs the wheel."
          nextTo={nextTo}
          nextLabel={nextLabel}
          onReset={resetGame}
        />
      ) : null}
    </section>
  );
}

function CashCrossingGame() {
  const sprintSeconds = 45;
  const coinValue = 1000;
  const { progress, saveGameScore } = useProgress();
  const { nextTo, nextLabel } = useNextAfterGame(
    "cash-crossing",
    progress.completedApplications,
  );
  const [status, setStatus] = useState<SavingsSprintStatus>("ready");
  const [playerLane, setPlayerLane] = useState(1);
  const [items, setItems] = useState<SavingsSprintItem[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(sprintSeconds);
  const [year, setYear] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [totalDeposited, setTotalDeposited] = useState(0);
  const [regularBalance, setRegularBalance] = useState(0);
  const [hysaBalance, setHysaBalance] = useState(0);

  const playerLaneRef = useRef(playerLane);
  const statusRef = useRef(status);
  const itemsRef = useRef<SavingsSprintItem[]>([]);
  const secondsRef = useRef(sprintSeconds);
  const yearRef = useRef(0);
  const coinsRef = useRef(0);
  const totalDepositedRef = useRef(0);
  const regularBalanceRef = useRef(0);
  const hysaBalanceRef = useRef(0);
  const nextItemId = useRef(0);

  function finishRun(nextStatus: GameStatus) {
    if (statusRef.current !== "running") {
      return;
    }

    const score = clamp(
      Math.round(totalDepositedRef.current / 750 + Math.min(coinsRef.current, 10) + (nextStatus === "won" ? 20 : yearRef.current / 6)),
      0,
      100,
    );

    saveGameScore("cash-crossing", score);
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  }

  function resetSprintState(nextStatus: SavingsSprintStatus) {
    setPlayerLane(1);
    setItems([]);
    setSecondsLeft(sprintSeconds);
    setYear(0);
    setCoinsCollected(0);
    setTotalDeposited(0);
    setRegularBalance(0);
    setHysaBalance(0);
    playerLaneRef.current = 1;
    statusRef.current = nextStatus;
    itemsRef.current = [];
    secondsRef.current = sprintSeconds;
    yearRef.current = 0;
    coinsRef.current = 0;
    totalDepositedRef.current = 0;
    regularBalanceRef.current = 0;
    hysaBalanceRef.current = 0;
    nextItemId.current = 0;
    setStatus(nextStatus);
  }

  function startGame() {
    resetSprintState("running");
  }

  function resetGame() {
    resetSprintState("ready");
  }

  useEffect(() => {
    playerLaneRef.current = playerLane;
  }, [playerLane]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const moveHandler = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        setPlayerLane((current) => clamp(current - 1, 0, 2));
      }
      if (event.key === "ArrowRight") {
        setPlayerLane((current) => clamp(current + 1, 0, 2));
      }
    };

    window.addEventListener("keydown", moveHandler);
    return () => window.removeEventListener("keydown", moveHandler);
  }, [status]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const spawnLoop = window.setInterval(() => {
      const kindRoll = Math.random();
      const kind: SavingsSprintItem["kind"] =
        kindRoll < 0.58 ? "coin" : "expense";
      const nextItem: SavingsSprintItem = {
        id: nextItemId.current,
        lane: Math.floor(Math.random() * 3),
        y: -8,
        kind,
        speed: kind === "coin" ? 6.5 : 7.4,
        value: kind === "coin" ? coinValue : undefined,
      };

      nextItemId.current += 1;
      itemsRef.current = [...itemsRef.current, nextItem];
      setItems(itemsRef.current);
    }, 520);

    const motionLoop = window.setInterval(() => {
      let collected = 0;
      let crashed = false;
      const nextItems: SavingsSprintItem[] = [];

      itemsRef.current.forEach((item) => {
        const moved = { ...item, y: item.y + item.speed };
        const hitsPlayer = moved.lane === playerLaneRef.current && moved.y >= 78 && moved.y <= 94;

        if (hitsPlayer && moved.kind === "coin") {
          collected += moved.value ?? coinValue;
          return;
        }

        if (hitsPlayer) {
          crashed = true;
          return;
        }

        if (moved.y < 108) {
          nextItems.push(moved);
        }
      });

      if (collected > 0) {
        coinsRef.current += collected / coinValue;
        totalDepositedRef.current += collected;
        regularBalanceRef.current += collected;
        hysaBalanceRef.current += collected;
        setCoinsCollected(coinsRef.current);
        setTotalDeposited(totalDepositedRef.current);
        setRegularBalance(regularBalanceRef.current);
        setHysaBalance(hysaBalanceRef.current);
      }

      itemsRef.current = nextItems;
      setItems(nextItems);

      if (crashed) {
        finishRun("crashed");
      }
    }, 90);

    const yearLoop = window.setInterval(() => {
      const nextSeconds = secondsRef.current - 1;
      const nextYear = yearRef.current + 1;
      const nextRegular = regularBalanceRef.current * 1.0008;
      const nextHysa = hysaBalanceRef.current * 1.04;

      secondsRef.current = nextSeconds;
      yearRef.current = nextYear;
      regularBalanceRef.current = nextRegular;
      hysaBalanceRef.current = nextHysa;

      setSecondsLeft(nextSeconds);
      setYear(nextYear);
      setRegularBalance(nextRegular);
      setHysaBalance(nextHysa);

      if (nextSeconds <= 0) {
        finishRun("won");
      }
    }, 1000);

    return () => {
      window.clearInterval(spawnLoop);
      window.clearInterval(motionLoop);
      window.clearInterval(yearLoop);
    };
  }, [status]);

  const balanceGap = Math.max(0, hysaBalance - regularBalance);
  const scorePreview = clamp(
    Math.round(totalDeposited / 750 + Math.min(coinsCollected, 10) + (status === "won" ? 20 : year / 6)),
    0,
    100,
  );

  return (
    <section className="game-shell game-shell-crossing savings-sprint-shell">
      <GameHeroSplit
        theme="crossing"
        eyebrow="Savings Sprint"
        title="Race to grow your money over 45 years."
        copy="Every second that passes equals one year of saving. Each coin you collect deposits $1,000 into your account. Collect as many coins as you can while dodging expenses."
        goal="Collect as many $1,000 coins as possible in 45 seconds without hitting an expense."
        howToPlay="Move left or right with the arrow keys or buttons. Every coin goes into both simulated accounts, so you can compare regular savings at 0.08% APY with a HYSA at 4.0% APY."
      />

      <GameBoardShell
        theme="crossing"
        label="Savings Sprint"
        title="Grab coins. Dodge expenses. Watch compound interest work."
        helper="Each $1,000 coin is deposited into both accounts. The deposits are the same, but the final balances can be different because each account has a different APY."
      >
        <div className="savings-sprint-scoreboard">
          <article>
            <span>Regular savings</span>
            <strong>${Math.round(regularBalance).toLocaleString()}</strong>
            <p>0.08% APY</p>
          </article>
          <article className="savings-sprint-hysa-card">
            <span>High-yield savings</span>
            <strong>${Math.round(hysaBalance).toLocaleString()}</strong>
            <p>4.0% APY</p>
          </article>
          <article>
            <span>HYSA lead</span>
            <strong>${Math.round(balanceGap).toLocaleString()}</strong>
            <p>Same coins, different rate</p>
          </article>
        </div>

        <div className="savings-sprint-arena" aria-label="Savings Sprint game board">
          <div className="savings-sprint-lane-labels">
            <span>Left lane</span>
            <span>Center lane</span>
            <span>Right lane</span>
          </div>
          {items.map((item) => (
            <span
              key={item.id}
              className={`savings-sprint-item savings-sprint-item-${item.kind}`}
              style={{
                left: `${item.lane * 33.333 + 16.666}%`,
                top: `${item.y}%`,
              }}
            >
              {item.kind === "coin" ? "$1K" : "X"}
            </span>
          ))}
          {status === "ready" ? (
            <div className="savings-sprint-start-panel">
              <strong>Ready to sprint?</strong>
              <p>Start the 45-second savings race when you are ready.</p>
              <button type="button" className="primary-button" onClick={startGame}>
                Start game
                <ChevronRight size={18} />
              </button>
            </div>
          ) : null}
          <span
            className="savings-sprint-player"
            style={{ left: `${playerLane * 33.333 + 16.666}%` }}
          >
            Saver
          </span>
        </div>

        <div className="savings-sprint-controls">
          <button
            type="button"
            className="money-rush-control"
            disabled={status !== "running"}
            onClick={() => setPlayerLane((current) => clamp(current - 1, 0, 2))}
          >
            <ChevronLeft size={18} />
            Move left
          </button>
          <button
            type="button"
            className="money-rush-control money-rush-control-strong"
            disabled={status !== "running"}
            onClick={() => setPlayerLane((current) => clamp(current + 1, 0, 2))}
          >
            Move right
            <ChevronRight size={18} />
          </button>
        </div>

      </GameBoardShell>

      <div className="money-rush-stat-row">
        <div className="money-rush-stat">
          <span>Timer</span>
          <strong>{secondsLeft}s</strong>
        </div>
        <div className="money-rush-stat">
          <span>Years passed</span>
          <strong>{year}</strong>
        </div>
        <div className="money-rush-stat">
          <span>Coins saved</span>
          <strong>{coinsCollected}</strong>
        </div>
      </div>

      {status !== "running" && status !== "ready" ? (
        <section className="game-result-card savings-sprint-result">
          <div className="card-head">
            <span className="eyebrow">
              {status === "won" ? "45 years complete" : "Sprint ended"}
            </span>
            <span className={`status-pill ${status === "won" ? "status-complete" : ""}`}>
              Score {scorePreview}
            </span>
          </div>
          <h2>Savings Sprint results</h2>
          <p>
            You played for {year} years ({year} seconds) and collected {coinsCollected} coins for ${totalDeposited.toLocaleString()} in deposits.
            With the same deposits, the HYSA finished ${Math.round(balanceGap).toLocaleString()} ahead.
          </p>
          <div className="savings-sprint-result-grid">
            <article>
              <span>Regular savings</span>
              <strong>${Math.round(regularBalance).toLocaleString()}</strong>
              <p>0.08% APY grows slowly.</p>
            </article>
            <article className="savings-sprint-result-winner">
              <span>HYSA</span>
              <strong>${Math.round(hysaBalance).toLocaleString()}</strong>
              <p>4.0% APY compounds faster over time.</p>
            </article>
          </div>
          <div className="application-note">
            Key takeaway: even when deposits are identical, a higher interest rate can create a bigger gap
            the longer money has time to grow.
          </div>
          <div className="lesson-actions">
            <button type="button" className="secondary-button" onClick={resetGame}>
              <RefreshCcw size={18} />
              Replay game
            </button>
            <Link to={nextTo} className="primary-button">
              {nextLabel}
              <ChevronRight size={18} />
            </Link>
          </div>
        </section>
      ) : null}
    </section>
  );
}

function CreditMazeGame() {
  const { progress, saveGameScore } = useProgress();
  const { nextTo, nextLabel } = useNextAfterGame(
    "credit-maze",
    progress.completedApplications,
  );
  const [status, setStatus] = useState<SavingsSprintStatus>("ready");
  const [player, setPlayer] = useState<GridPos>(CREDIT_START);
  const [tokens, setTokens] = useState(CREDIT_TOKENS);
  const [enemies, setEnemies] = useState(CREDIT_ENEMIES);
  const [creditScore, setCreditScore] = useState(660);

  const statusRef = useRef(status);
  const scoreRef = useRef(creditScore);
  const playerRef = useRef(player);
  const enemiesRef = useRef(enemies);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    scoreRef.current = creditScore;
  }, [creditScore]);

  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  useEffect(() => {
    enemiesRef.current = enemies;
  }, [enemies]);

  function isWall(row: number, col: number) {
    return CREDIT_MAZE[row]?.[col] === "#";
  }

  function finishRun(nextStatus: GameStatus, finalScore = scoreRef.current) {
    if (statusRef.current !== "running") {
      return;
    }

    const score = clamp(Math.round((finalScore - 520) / 2.1), 0, 100);
    saveGameScore("credit-maze", score);
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  }

  function hitFeeGhost() {
    const nextScore = clamp(scoreRef.current - 55, 300, 850);

    setCreditScore(nextScore);
    finishRun("crashed", nextScore);
  }

  function resetMaze(nextStatus: SavingsSprintStatus) {
    setPlayer(CREDIT_START);
    setTokens(CREDIT_TOKENS);
    setEnemies(CREDIT_ENEMIES);
    setCreditScore(660);
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  }

  function startGame() {
    resetMaze("running");
  }

  function resetGame() {
    resetMaze("ready");
  }

  function move(direction: Direction) {
    if (statusRef.current !== "running") {
      return;
    }

    setPlayer((current) => {
      const next = { ...current };

      if (direction === "up") {
        next.row -= 1;
      }
      if (direction === "down") {
        next.row += 1;
      }
      if (direction === "left") {
        next.col -= 1;
      }
      if (direction === "right") {
        next.col += 1;
      }

      if (isWall(next.row, next.col)) {
        return current;
      }

      if (
        enemiesRef.current.some(
          (enemy) => enemy.row === next.row && enemy.col === next.col,
        )
      ) {
        hitFeeGhost();
        return next;
      }

      return next;
    });
  }

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const moveHandler = (event: KeyboardEvent) => {
      if (event.key === "ArrowUp") {
        event.preventDefault();
        move("up");
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        move("down");
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        move("left");
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        move("right");
      }
    };

    window.addEventListener("keydown", moveHandler);
    return () => window.removeEventListener("keydown", moveHandler);
  }, [status]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const token = tokens.find(
      (entry) => entry.row === player.row && entry.col === player.col,
    );

    if (token) {
      setTokens((current) => current.filter((entry) => entry.id !== token.id));
      setCreditScore((current) => clamp(current + token.impact, 300, 850));
    }
  }, [player, tokens, status]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    if (tokens.length === 0) {
      finishRun("won");
    }
  }, [tokens, status]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const loop = window.setInterval(() => {
      setEnemies((current) => getNextCreditEnemySteps(current, playerRef.current));
    }, 520);

    return () => window.clearInterval(loop);
  }, [status]);

  useEffect(() => {
    if (status !== "running") {
      return;
    }

    const hit = enemies.some(
      (enemy) => enemy.row === player.row && enemy.col === player.col,
    );

    if (hit) {
      hitFeeGhost();
    }
  }, [enemies, player, status]);

  const scorePreview = clamp(Math.round((creditScore - 520) / 2.1), 0, 100);

  return (
    <section className="game-shell game-shell-credit">
      <GameHeroSplit
        theme="credit"
        eyebrow="Credit Maze"
        title="Collect the habits that make credit useful instead of expensive."
        copy="Autopay, low utilization, and on-time payments are the power-ups. If those habits are hard to maintain right now, debit is often the safer default."
        goal="Collect every good-habit token before the fee ghosts drag your score into the danger zone."
        howToPlay="Move through the maze with the arrow keys or pad. Grab the letter tokens, use the legend, and stay out of the ghosts' path."
        winTip="A, P, U, H, and M are the habits that help. ! is the fee ghost. If credit is not something you can manage in full, debit is usually the better choice."
      />

      <div className="game-stats">
        <div className="game-stat-card">
          <span>Credit score</span>
          <strong>{creditScore}</strong>
        </div>
        <div className="game-stat-card">
          <span>Boosts left</span>
          <strong>{tokens.length}</strong>
        </div>
        <div className="game-stat-card">
          <span>Fee ghosts</span>
          <strong>{enemies.length}</strong>
        </div>
      </div>

      <GameBoardShell
        theme="credit"
        label="Maze board"
        title="Move carefully. The ghosts roam the whole maze now."
        helper="A, P, U, H, and M can raise your score. Every ! hit ends the round and drops 55 points."
      >
        <CreditLegend />

        <div className="maze-board">
          {CREDIT_MAZE.flatMap((rowValue, row) =>
            rowValue.split("").map((cell, col) => {
              const token = tokens.find((entry) => entry.row === row && entry.col === col);
              const enemy = enemies.find((entry) => entry.row === row && entry.col === col);
              const playerHere = player.row === row && player.col === col;

              return (
                <div
                  key={`${row}-${col}`}
                  className={
                    cell === "#" ? "maze-cell maze-wall" : "maze-cell maze-path"
                  }
                >
                  {token ? <span className="maze-token">{token.label}</span> : null}
                  {enemy ? <span className="maze-enemy">!</span> : null}
                  {playerHere ? <span className="maze-player">You</span> : null}
                </div>
              );
            }),
          )}
          {status === "ready" ? (
            <div className="maze-start-panel">
              <strong>Ready to build credit?</strong>
              <p>Press start when you are ready. Collect the habit tokens and avoid the fee ghosts.</p>
              <button type="button" className="primary-button" onClick={startGame}>
                Start game
                <ChevronRight size={18} />
              </button>
            </div>
          ) : null}
        </div>

        <DirectionPad disabled={status !== "running"} onMove={move} />
      </GameBoardShell>

      {status !== "running" && status !== "ready" ? (
        <GameResult
          status={status}
          title="Credit Maze"
          score={scorePreview}
          insight="Credit works best when payments are on time and balances stay low. If that is difficult to manage, debit is often the safer choice."
          nextTo={nextTo}
          nextLabel={nextLabel}
          onReset={resetGame}
        />
      ) : null}
    </section>
  );
}

function EtfDriftGame() {
  const { progress, saveGameScore } = useProgress();
  const { nextTo, nextLabel } = useNextAfterGame(
    "etf-drift",
    progress.completedApplications,
  );
  const [status, setStatus] = useState<SavingsSprintStatus>("ready");
  const [roundIndex, setRoundIndex] = useState(0);
  const [state, setState] = useState<TaxTrapState>(TAX_TRAP_STARTING_STATE);

  const month = TAX_TRAP_MONTHS[roundIndex];
  const stockValue = getTaxHoldingValue(state.holdings.stock, "stock", roundIndex);
  const etfValue = getTaxHoldingValue(state.holdings.etf, "etf", roundIndex);
  const portfolioValue = stockValue + etfValue;
  const totalValue = state.cash + portfolioValue;
  const taxEstimate = estimateTaxTrapLiquidation(state, roundIndex);
  const afterTaxValue = totalValue - taxEstimate.taxDue;
  const totalBeforeTaxes = afterTaxValue + state.taxesPaid + taxEstimate.taxDue;
  const finalScore = clamp(Math.round((afterTaxValue - 850) / 5), 0, 100);

  function resetGame() {
    setStatus("ready");
    setRoundIndex(0);
    setState({
      ...TAX_TRAP_STARTING_STATE,
      holdings: { stock: null, etf: null },
      messages: [...TAX_TRAP_STARTING_STATE.messages],
      badges: [],
    });
  }

  function startGame() {
    resetGame();
    setStatus("running");
  }

  function finishGame(nextState: TaxTrapState) {
    const endingPortfolioValue =
      nextState.cash +
      getTaxHoldingValue(nextState.holdings.stock, "stock", roundIndex) +
      getTaxHoldingValue(nextState.holdings.etf, "etf", roundIndex);
    const endingTaxEstimate = estimateTaxTrapLiquidation(nextState, roundIndex);
    const endingValue = endingPortfolioValue - endingTaxEstimate.taxDue;
    const score = clamp(Math.round((endingValue - 850) / 5), 0, 100);

    saveGameScore("etf-drift", score);
    setStatus(endingValue >= 1000 ? "won" : "crashed");
  }

  function moveToNextRound(nextState: TaxTrapState) {
    if (roundIndex >= TAX_TRAP_MONTHS.length - 1) {
      finishGame(nextState);
      return;
    }

    setRoundIndex((current) => current + 1);
  }

  function applyAction(action: TaxAction) {
    if (status !== "running") {
      return;
    }

    const nextState = executeTaxTrapAction(state, action.id, roundIndex);
    setState(nextState);
    moveToNextRound(nextState);
  }

  const actions = getTaxTrapActions(state, roundIndex);
  const latestMessage = state.messages[state.messages.length - 1];
  const resultLesson =
    state.harvestedLosses > 0
      ? "Selling gains created taxes, harvested losses helped reduce taxable gains, and holding more than 12 months could qualify gains for the lower long-term rate."
      : "Selling gains created taxes, and holding more than 12 months could qualify gains for the lower long-term rate. You did not use tax-loss harvesting this run.";

  return (
    <section className="game-shell game-shell-drift game-shell-tax">
      <GameHeroSplit
        theme="drift"
        eyebrow="Tax Trap"
        title="Make five investing decisions and try to finish with the highest after-tax value."
        copy="You start with $1,000 in cash. Choose where to invest, when to sell, and how to use losses carefully."
        goal="Finish with the most money after any taxes from sales are paid."
        howToPlay="Each round moves 5 months forward. Pick one button, then read what happened to your cash, investments, and taxes."
        winTip="Taxes only show up when you sell. A loss can lower taxes on future gains, but it does not give you cash right away."
      />

      <div className="game-stats tax-stats">
        <div className="game-stat-card">
          <span>Cash</span>
          <strong>{formatMoney(state.cash)}</strong>
        </div>
        <div className="game-stat-card">
          <span>Portfolio</span>
          <strong>{formatMoney(portfolioValue)}</strong>
        </div>
        <div className="game-stat-card">
          <span>After-tax estimate</span>
          <strong>{formatMoney(afterTaxValue)}</strong>
        </div>
        <div className="game-stat-card">
          <span>Taxes paid</span>
          <strong>{formatMoney(state.taxesPaid)}</strong>
        </div>
      </div>

      <GameBoardShell
        theme="drift"
        label={`Round ${roundIndex + 1} of ${TAX_TRAP_MONTHS.length}`}
        title={`Month ${month}: ${getTaxTrapEvent(roundIndex)}`}
        helper="Simple game rules: gains sold before 12 months use a 25% tax rate. Gains sold after 12+ months use 15%. Losses can reduce future taxable gains."
      >
        <div className="tax-trap-board">
          <div className="tax-timebar">
            {TAX_TRAP_MONTHS.map((time, index) => (
              <div
                key={time}
                className={index === roundIndex ? "tax-time tax-time-active" : "tax-time"}
              >
                <span>Round {index + 1}</span>
                <strong>M{time}</strong>
              </div>
            ))}
          </div>

          <div className="tax-market-grid">
            <TaxInvestmentCard
              label="Tech Stock"
              risk="High risk"
              price={TAX_TRAP_PRICES.stock[roundIndex]}
              holding={state.holdings.stock}
              value={stockValue}
              roundIndex={roundIndex}
              asset="stock"
            />
            <TaxInvestmentCard
              label="Market ETF"
              risk="Lower risk"
              price={TAX_TRAP_PRICES.etf[roundIndex]}
              holding={state.holdings.etf}
              value={etfValue}
              roundIndex={roundIndex}
              asset="etf"
            />
            <div className="tax-ledger-card">
              <span className="eyebrow">Tax ledger</span>
              <div>
                <span>Cash available</span>
                <strong>{formatMoney(state.cash)}</strong>
              </div>
              <div>
                <span>Loss shield</span>
                <strong>{formatMoney(state.taxLossCarry)}</strong>
              </div>
              <div>
                <span>Tax savings used</span>
                <strong>{formatMoney(state.taxSavingsUsed)}</strong>
              </div>
            </div>
          </div>

          <div className="tax-message-card">
            <span className="eyebrow">What happened</span>
            <p>{latestMessage}</p>
          </div>

          {status === "ready" ? (
            <div className="tax-start-panel">
              <strong>Ready to avoid the tax traps?</strong>
              <p>Make five decisions. The final number equals cash plus investment value after any taxes already paid from selling.</p>
              <button type="button" className="primary-button" onClick={startGame}>
                Start game
                <ChevronRight size={18} />
              </button>
            </div>
          ) : null}

          {status === "running" ? (
            <div className="tax-action-grid">
              {actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  className="choice-button tax-action-button"
                  onClick={() => applyAction(action)}
                >
                  <strong>{action.label}</strong>
                  <span>{action.detail}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </GameBoardShell>

      {status !== "running" && status !== "ready" ? (
        <section className="game-result-card tax-result-card">
          <div className="card-head">
            <span className="eyebrow">Tax Trap complete</span>
            <span className="status-pill">Score {finalScore}</span>
          </div>
          <h2>Final after-tax results</h2>
          <div className="tax-result-grid">
            <div>
              <span>Final cash</span>
              <strong>{formatMoney(state.cash)}</strong>
            </div>
            <div>
              <span>Investment value</span>
              <strong>{formatMoney(portfolioValue)}</strong>
            </div>
            <div>
              <span>Total before taxes</span>
              <strong>{formatMoney(totalBeforeTaxes)}</strong>
            </div>
            <div>
              <span>Estimated tax if sold now</span>
              <strong>{formatMoney(taxEstimate.taxDue)}</strong>
            </div>
            <div>
              <span>Taxes paid</span>
              <strong>{formatMoney(state.taxesPaid)}</strong>
            </div>
            <div>
              <span>Tax savings used</span>
              <strong>{formatMoney(state.taxSavingsUsed + taxEstimate.taxSavingsUsed)}</strong>
            </div>
            <div>
              <span>Final after-tax money</span>
              <strong>{formatMoney(afterTaxValue)}</strong>
            </div>
          </div>
          <p>
            You ended with an estimated {formatMoney(afterTaxValue)} after taxes.
            {` ${resultLesson}`}
          </p>
          <div className="tax-best-card">
            <span className="eyebrow">Best possible scenario</span>
            <strong>{formatMoney(TAX_TRAP_BEST_AFTER_TAX)} after taxes</strong>
            <p>
              In this version, the highest after-tax result comes from investing the full
              $1,000 in Market ETF at Month 0 and holding through Month 20, so the gain uses
              the lower long-term tax rate.
            </p>
            <p>
              Note: This is a simplified teaching scenario, not a prediction of what the
              current market or any real ETF will actually do.
            </p>
          </div>
          <div className="tax-best-card tax-worst-card">
            <span className="eyebrow">Worst possible scenario</span>
            <strong>{formatMoney(TAX_TRAP_WORST_AFTER_TAX)} after taxes</strong>
            <p>
              In this version, the lowest after-tax result comes from investing the full
              $1,000 in Tech Stock at Month 0, then selling after the Month 5 drop. The loss
              creates a tax shield, but you still end with less money because the investment
              fell first.
            </p>
          </div>
          <div className="tax-badge-row">
            {getTaxTrapBadges(state, roundIndex).map((badge) => (
              <span key={badge}>{badge}</span>
            ))}
          </div>
          <div className="lesson-actions">
            <button type="button" className="secondary-button" onClick={resetGame}>
              <RefreshCcw size={18} />
              Replay game
            </button>
            <Link to={nextTo} className="primary-button">
              {nextLabel}
              <ChevronRight size={18} />
            </Link>
          </div>
        </section>
      ) : null}
    </section>
  );
}

function formatMoney(value: number) {
  return `$${Math.round(value).toLocaleString()}`;
}

function getTaxHoldingValue(
  holding: TaxHolding | null,
  asset: TaxAssetId,
  roundIndex: number,
) {
  if (!holding) {
    return 0;
  }

  return holding.shares * TAX_TRAP_PRICES[asset][roundIndex];
}

function estimateTaxTrapLiquidation(state: TaxTrapState, roundIndex: number) {
  let shortGain = 0;
  let longGain = 0;
  let availableLosses = state.taxLossCarry;

  (Object.entries(state.holdings) as Array<[TaxAssetId, TaxHolding | null]>).forEach(
    ([asset, holding]) => {
      if (!holding) {
        return;
      }

      const value = getTaxHoldingValue(holding, asset, roundIndex);
      const gain = value - holding.basis;
      const heldMonths = TAX_TRAP_MONTHS[roundIndex] - holding.purchaseMonth;

      if (gain > 0) {
        if (heldMonths > 12) {
          longGain += gain;
        } else {
          shortGain += gain;
        }
      } else {
        availableLosses += Math.abs(gain);
      }
    },
  );

  const shortLossUsed = Math.min(shortGain, availableLosses);
  availableLosses -= shortLossUsed;
  const longLossUsed = Math.min(longGain, availableLosses);
  const taxableShortGain = shortGain - shortLossUsed;
  const taxableLongGain = longGain - longLossUsed;
  const taxDue = taxableShortGain * TAX_TRAP_SHORT_TAX + taxableLongGain * TAX_TRAP_LONG_TAX;
  const taxSavingsUsed =
    shortLossUsed * TAX_TRAP_SHORT_TAX + longLossUsed * TAX_TRAP_LONG_TAX;

  return {
    taxDue,
    taxSavingsUsed,
  };
}

function cloneTaxTrapState(state: TaxTrapState): TaxTrapState {
  return {
    ...state,
    holdings: {
      stock: state.holdings.stock ? { ...state.holdings.stock } : null,
      etf: state.holdings.etf ? { ...state.holdings.etf } : null,
    },
    messages: [...state.messages],
    badges: [...state.badges],
  };
}

function getTaxTrapEvent(roundIndex: number) {
  return [
    "Start with cash and choose your first investment.",
    "Tech Stock drops 20%, while the ETF dips 5%.",
    "The stock starts to recover, and tax-loss choices matter.",
    "Month 15 means early purchases may now qualify for long-term capital gains treatment.",
    "Month 20 is the final comparison after five months per round.",
  ][roundIndex];
}

function getTaxTrapActions(state: TaxTrapState, roundIndex: number): TaxAction[] {
  if (roundIndex === 0) {
    return [
      {
        id: "buy-stock",
        label: "Buy Tech Stock",
        detail: "Invest the full $1,000 into the higher-risk stock.",
      },
      {
        id: "buy-etf",
        label: "Buy Market ETF",
        detail: "Invest the full $1,000 into the diversified ETF.",
      },
      {
        id: "split",
        label: "Split between both",
        detail: "Put $500 into each investment.",
      },
      {
        id: "hold",
        label: "Hold cash",
        detail: "Skip the first market move.",
      },
    ];
  }

  if (roundIndex === TAX_TRAP_MONTHS.length - 1) {
    const finalActions: TaxAction[] = [
      {
        id: "sell-all",
        label: "Sell investments",
        detail: "Realize gains or losses and calculate taxes.",
      },
      {
        id: "sell-stock",
        label: "Sell Tech Stock",
        detail: "Sell only the stock position.",
      },
      {
        id: "sell-etf",
        label: "Sell Market ETF",
        detail: "Sell only the ETF position.",
      },
      {
        id: "hold",
        label: "Hold and compare",
        detail: "Keep investments and calculate current value.",
      },
    ];

    return finalActions.filter((action) => {
      if (action.id === "sell-stock") {
        return Boolean(state.holdings.stock);
      }
      if (action.id === "sell-etf") {
        return Boolean(state.holdings.etf);
      }
      return true;
    });
  }

  const actions: TaxAction[] = [
    {
      id: "hold",
      label: "Hold",
      detail: "Make no trade this round.",
    },
  ];

  if (state.cash >= 100) {
    actions.unshift({
      id: "buy-etf",
      label: "Buy Market ETF",
      detail: "Add $250 to the diversified ETF.",
    });
    actions.unshift({
      id: "buy-stock",
      label: roundIndex === 3 ? "Rebuy Tech Stock" : "Buy Tech Stock",
      detail: "Add $250 to the stock.",
    });
  }

  if (state.holdings.stock) {
    actions.splice(1, 0, {
      id: "sell-stock",
      label:
        getTaxHoldingValue(state.holdings.stock, "stock", roundIndex) < state.holdings.stock.basis
          ? "Harvest stock loss"
          : "Sell Tech Stock",
      detail: "Realize the stock gain or loss.",
    });
  }

  if (state.holdings.stock && roundIndex === 3) {
    actions.push({
      id: "switch-to-etf",
      label: "Switch to ETF",
      detail: "Sell stock, then move available cash to the ETF.",
    });
  } else if (state.holdings.etf) {
    actions.push({
      id: "sell-etf",
      label: "Sell Market ETF",
      detail: "Realize the ETF gain or loss.",
    });
  }

  return actions.slice(0, 4);
}

function buyTaxAsset(
  state: TaxTrapState,
  asset: TaxAssetId,
  amount: number,
  roundIndex: number,
) {
  const price = TAX_TRAP_PRICES[asset][roundIndex];
  const spend = Math.min(amount, state.cash);

  if (spend <= 0) {
    state.messages.push("You did not have enough cash to buy more this round.");
    return;
  }

  const shares = spend / price;
  const existing = state.holdings[asset];

  state.cash -= spend;
  state.holdings[asset] = existing
    ? {
        shares: existing.shares + shares,
        basis: existing.basis + spend,
        purchaseMonth: existing.purchaseMonth,
      }
    : {
        shares,
        basis: spend,
        purchaseMonth: TAX_TRAP_MONTHS[roundIndex],
      };
  state.messages.push(`You bought ${TAX_TRAP_LABELS[asset]} with ${formatMoney(spend)}.`);
}

function sellTaxAsset(state: TaxTrapState, asset: TaxAssetId, roundIndex: number) {
  const holding = state.holdings[asset];

  if (!holding) {
    state.messages.push(`You do not own ${TAX_TRAP_LABELS[asset]} right now.`);
    return;
  }

  const currentValue = getTaxHoldingValue(holding, asset, roundIndex);
  const gain = currentValue - holding.basis;
  const heldMonths = TAX_TRAP_MONTHS[roundIndex] - holding.purchaseMonth;

  state.holdings[asset] = null;

  if (gain > 0) {
    const lossUsed = Math.min(state.taxLossCarry, gain);
    const taxableGain = gain - lossUsed;
    const longTerm = heldMonths > 12;
    const taxRate = longTerm ? TAX_TRAP_LONG_TAX : TAX_TRAP_SHORT_TAX;
    const tax = taxableGain * taxRate;

    state.taxLossCarry -= lossUsed;
    state.taxSavingsUsed += lossUsed * taxRate;
    state.taxesPaid += tax;
    state.cash += currentValue - tax;

    if (!longTerm) {
      state.shortTermTaxes += tax;
    }

    state.messages.push(
      longTerm
        ? `You sold ${TAX_TRAP_LABELS[asset]} for a ${formatMoney(gain)} gain after holding over 12 months, so the gain used the lower long-term 15% rate.`
        : `You sold ${TAX_TRAP_LABELS[asset]} for a ${formatMoney(gain)} gain before 12 months, so the gain used the higher short-term 25% rate.`,
    );
    return;
  }

  if (gain < 0) {
    const loss = Math.abs(gain);
    state.cash += currentValue;
    state.taxLossCarry += loss;
    state.taxSavingsCreated += loss * TAX_TRAP_LOSS_RATE;
    state.harvestedLosses += 1;

    state.messages.push(
      `You harvested a ${formatMoney(loss)} loss. It does not give you cash today, but it can reduce taxes on future gains.`,
    );
    return;
  }

  state.cash += currentValue;
  state.messages.push(`You sold ${TAX_TRAP_LABELS[asset]} at about breakeven, so there was no gain or loss to tax.`);
}

function sellAllTaxAssets(state: TaxTrapState, roundIndex: number) {
  const holdings = (Object.entries(state.holdings) as Array<
    [TaxAssetId, TaxHolding | null]
  >).filter((entry): entry is [TaxAssetId, TaxHolding] => Boolean(entry[1]));

  if (!holdings.length) {
    state.messages.push("You had no investments to sell, so the game compared your cash.");
    return;
  }

  let proceeds = 0;
  let shortGain = 0;
  let longGain = 0;
  let currentLosses = 0;
  let soldLongTerm = false;

  holdings.forEach(([asset, holding]) => {
    const value = getTaxHoldingValue(holding, asset, roundIndex);
    const gain = value - holding.basis;
    const heldMonths = TAX_TRAP_MONTHS[roundIndex] - holding.purchaseMonth;

    proceeds += value;

    if (gain > 0) {
      if (heldMonths > 12) {
        longGain += gain;
        soldLongTerm = true;
      } else {
        shortGain += gain;
      }
    } else {
      currentLosses += Math.abs(gain);
    }
  });

  let availableLosses = state.taxLossCarry + currentLosses;
  const shortLossUsed = Math.min(shortGain, availableLosses);
  availableLosses -= shortLossUsed;
  const longLossUsed = Math.min(longGain, availableLosses);
  const taxableShortGain = shortGain - shortLossUsed;
  const taxableLongGain = longGain - longLossUsed;
  const tax = taxableShortGain * TAX_TRAP_SHORT_TAX + taxableLongGain * TAX_TRAP_LONG_TAX;
  const savingsUsed = shortLossUsed * TAX_TRAP_SHORT_TAX + longLossUsed * TAX_TRAP_LONG_TAX;

  state.holdings = { stock: null, etf: null };
  state.taxLossCarry = Math.max(0, availableLosses - longLossUsed);
  state.taxSavingsUsed += savingsUsed;
  state.taxesPaid += tax;
  state.cash += proceeds - tax;

  if (currentLosses > 0) {
    state.harvestedLosses += 1;
    state.taxSavingsCreated += currentLosses * TAX_TRAP_LOSS_RATE;
  }
  if (taxableShortGain > 0) {
    state.shortTermTaxes += taxableShortGain * TAX_TRAP_SHORT_TAX;
  }

  state.messages.push(
    soldLongTerm
      ? `You sold all investments. Gains held over 12 months used the lower 15% long-term rate, and eligible losses reduced taxable gains.`
      : `You sold all investments. Eligible losses reduced taxable gains before the game calculated taxes.`,
  );
}

function executeTaxTrapAction(
  currentState: TaxTrapState,
  actionId: TaxActionId,
  roundIndex: number,
) {
  const state = cloneTaxTrapState(currentState);

  if (actionId === "buy-stock") {
    buyTaxAsset(state, "stock", roundIndex === 0 ? state.cash : 250, roundIndex);
  }
  if (actionId === "buy-etf") {
    buyTaxAsset(state, "etf", roundIndex === 0 ? state.cash : 250, roundIndex);
  }
  if (actionId === "split") {
    buyTaxAsset(state, "stock", 500, roundIndex);
    buyTaxAsset(state, "etf", 500, roundIndex);
  }
  if (actionId === "sell-stock") {
    sellTaxAsset(state, "stock", roundIndex);
  }
  if (actionId === "sell-etf") {
    sellTaxAsset(state, "etf", roundIndex);
  }
  if (actionId === "switch-to-etf") {
    sellTaxAsset(state, "stock", roundIndex);
    buyTaxAsset(state, "etf", Math.min(500, state.cash), roundIndex);
  }
  if (actionId === "sell-all") {
    sellAllTaxAssets(state, roundIndex);
  }
  if (actionId === "hold") {
    state.messages.push(
      roundIndex === TAX_TRAP_MONTHS.length - 1
        ? "You held your investments and compared current after-tax value without selling."
        : "You held this round. No taxes are triggered until you sell.",
    );
  }

  return state;
}

function getTaxTrapBadges(state: TaxTrapState, roundIndex: number) {
  const badges = [];

  if (state.harvestedLosses > 0 && state.taxSavingsUsed > 0) {
    badges.push("Smart Harvester");
  }
  if (
    Object.values(state.holdings).some(
      (holding) => holding && TAX_TRAP_MONTHS[roundIndex] - holding.purchaseMonth > 12,
    )
  ) {
    badges.push("Long-Term Investor");
  }
  if (state.shortTermTaxes > 0) {
    badges.push("Day Trader Trouble");
  }
  if (state.cash + getTaxHoldingValue(state.holdings.stock, "stock", roundIndex) + getTaxHoldingValue(state.holdings.etf, "etf", roundIndex) >= 1100) {
    badges.push("Tax-Savvy Winner");
  }

  return badges.length ? badges : ["Investor in training"];
}

function TaxInvestmentCard({
  label,
  risk,
  price,
  holding,
  value,
  roundIndex,
  asset,
}: {
  label: string;
  risk: string;
  price: number;
  holding: TaxHolding | null;
  value: number;
  roundIndex: number;
  asset: TaxAssetId;
}) {
  const gain = holding ? value - holding.basis : 0;
  const heldMonths = holding ? TAX_TRAP_MONTHS[roundIndex] - holding.purchaseMonth : 0;

  return (
    <article className={`tax-investment-card tax-investment-card-${asset}`}>
      <span className="eyebrow">{risk}</span>
      <h3>{label}</h3>
      <div className="tax-price-row">
        <span>Price</span>
        <strong>{formatMoney(price)}</strong>
      </div>
      <div className="tax-price-row">
        <span>Your value</span>
        <strong>{formatMoney(value)}</strong>
      </div>
      <div className="tax-price-row">
        <span>Unrealized gain/loss</span>
        <strong className={gain >= 0 ? "tax-positive" : "tax-negative"}>
          {holding ? formatMoney(gain) : "$0"}
        </strong>
      </div>
      <p>
        {holding
          ? `Held for ${heldMonths} months. Basis: ${formatMoney(holding.basis)}.`
          : "No position yet."}
      </p>
    </article>
  );
}

function TaxBucketSortGame() {
  const { progress, saveGameScore } = useProgress();
  const { nextTo, nextLabel } = useNextAfterGame(
    "retirement-rally",
    progress.completedApplications,
  );
  const [status, setStatus] = useState<SavingsSprintStatus>("ready");
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [matches, setMatches] = useState<Record<string, TaxBucketId>>({});
  const [correctMatches, setCorrectMatches] = useState(0);
  const [misses, setMisses] = useState(0);
  const [feedback, setFeedback] = useState(
    "Start the game, pick a goal card, then choose the account bucket that fits it best.",
  );

  const matchedGoalIds = Object.keys(matches);
  const remainingGoals = TAX_BUCKET_GOALS.filter((goal) => !matches[goal.id]);
  const selectedGoal = TAX_BUCKET_GOALS.find((goal) => goal.id === selectedGoalId);
  const currentScore = clamp(correctMatches * 14 + (matchedGoalIds.length === TAX_BUCKET_GOALS.length ? 2 : 0) - misses * 4, 0, 100);

  function resetGame() {
    setStatus("ready");
    setSelectedGoalId(null);
    setMatches({});
    setCorrectMatches(0);
    setMisses(0);
    setFeedback("Start the game, pick a goal card, then choose the account bucket that fits it best.");
  }

  function startGame() {
    resetGame();
    setStatus("running");
    setFeedback("Pick the first goal card, then choose the bucket that matches its purpose.");
  }

  function finishGame(nextCorrect: number, nextMisses: number) {
    const finalScore = clamp(nextCorrect * 14 + 2 - nextMisses * 4, 0, 100);
    saveGameScore("retirement-rally", finalScore);
    setStatus(finalScore >= 70 ? "won" : "crashed");
  }

  function chooseGoal(goalId: string) {
    if (status !== "running") {
      return;
    }
    setSelectedGoalId(goalId);
    const goal = TAX_BUCKET_GOALS.find((entry) => entry.id === goalId);
    setFeedback(goal ? `Selected: ${goal.title}. Now choose the best account bucket.` : "");
  }

  function matchGoalToBucket(goal: TaxBucketGoal, bucketId: TaxBucketId) {
    const bucket = TAX_BUCKETS.find((entry) => entry.id === bucketId);
    if (goal.bucketId !== bucketId) {
      setMisses((current) => current + 1);
      setFeedback(
        `${bucket?.title ?? "That account"} is not the best fit for ${goal.title}. ${goal.wrongHint}`,
      );
      return;
    }

    const nextMatches = { ...matches, [goal.id]: bucketId };
    const nextCorrect = correctMatches + 1;
    setMatches(nextMatches);
    setCorrectMatches(nextCorrect);
    setSelectedGoalId(null);
    setFeedback(`Correct. ${goal.title} fits best with ${goal.correctAccount}.`);

    if (Object.keys(nextMatches).length === TAX_BUCKET_GOALS.length) {
      finishGame(nextCorrect, misses);
    }
  }

  function chooseBucket(bucketId: TaxBucketId) {
    if (status !== "running") {
      return;
    }

    if (!selectedGoal) {
      setFeedback("Pick a goal card first, then choose an account bucket.");
      return;
    }

    matchGoalToBucket(selectedGoal, bucketId);
  }

  function handleGoalDragStart(event: DragEvent<HTMLButtonElement>, goalId: string) {
    if (status !== "running") {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", goalId);
    chooseGoal(goalId);
  }

  function handleBucketDragOver(event: DragEvent<HTMLButtonElement>) {
    if (status === "running") {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
    }
  }

  function handleBucketDrop(event: DragEvent<HTMLButtonElement>, bucketId: TaxBucketId) {
    event.preventDefault();
    if (status !== "running") {
      return;
    }

    const goalId = event.dataTransfer.getData("text/plain");
    const droppedGoal = TAX_BUCKET_GOALS.find(
      (goal) => goal.id === goalId && !matches[goal.id],
    );
    if (!droppedGoal) {
      setFeedback("Drag an unmatched goal card into the account bucket that fits it best.");
      return;
    }

    matchGoalToBucket(droppedGoal, bucketId);
  }

  return (
    <section className="game-shell game-shell-rally">
      <GameHeroSplit
        theme="rally"
        eyebrow="Tax Bucket Sort"
        title="Match each money goal to the account built for that job."
        copy="Different accounts have different purposes. Sort goals into the right bucket to see why account choice matters."
        goal="Correctly match every money goal to the best account type."
        howToPlay="Drag a goal card into the account bucket that fits it best, or click a goal and then click a bucket. Correct matches earn points. Incorrect matches explain the tradeoff."
        winTip="A 529 is for education, a 401(k) or Roth IRA is for retirement, and checking is for money you need right away."
      />

      <div className="game-stats">
        <div className="game-stat-card">
          <span>Correct matches</span>
          <strong>{correctMatches}/{TAX_BUCKET_GOALS.length}</strong>
        </div>
        <div className="game-stat-card">
          <span>Misses</span>
          <strong>{misses}</strong>
        </div>
        <div className="game-stat-card">
          <span>Score</span>
          <strong>{currentScore}</strong>
        </div>
      </div>

      <GameBoardShell
        theme="rally"
        label="Sorting board"
        title="Pick a money goal and place it in the account bucket that fits."
        helper="Drag a goal into a bucket, or click one goal and then click one bucket. Both ways work."
      >
        <div className="bucket-sort-feedback">
          <strong>{status === "ready" ? "Ready to sort?" : status === "running" ? "Current clue" : "Round complete"}</strong>
          <span>{feedback}</span>
        </div>

        <div className="bucket-sort-board">
          <div className="bucket-sort-column bucket-sort-panel">
            <div className="bucket-sort-heading">
              <div>
                <span className="eyebrow">Money goals</span>
                <h3>Pick a goal</h3>
                <p>Select one goal, then match it to the account that fits.</p>
              </div>
              <strong>{remainingGoals.length} left</strong>
            </div>
            <div className="bucket-goal-grid">
              {TAX_BUCKET_GOALS.map((goal) => {
                const matchedBucket = matches[goal.id]
                  ? TAX_BUCKETS.find((bucket) => bucket.id === matches[goal.id])
                  : undefined;
                const selected = goal.id === selectedGoalId;
                return (
                  <button
                    key={goal.id}
                    type="button"
                    className={[
                      "bucket-goal-card",
                      selected ? "bucket-goal-card-selected" : "",
                      matchedBucket ? "bucket-goal-card-matched" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    disabled={status !== "running" || Boolean(matchedBucket)}
                    draggable={status === "running" && !matchedBucket}
                    onDragStart={(event) => handleGoalDragStart(event, goal.id)}
                    onClick={() => chooseGoal(goal.id)}
                  >
                    <strong>{goal.title}</strong>
                    <span>{matchedBucket ? `Matched to ${matchedBucket.title}` : goal.detail}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bucket-sort-column bucket-sort-panel bucket-sort-panel-buckets">
            <div className="bucket-sort-heading">
              <div>
                <span className="eyebrow">Account buckets</span>
                <h3>Choose the best fit</h3>
                <p>Each bucket is designed for a different money purpose.</p>
              </div>
              <strong>Choose one</strong>
            </div>
            <div className="bucket-account-grid">
              {TAX_BUCKET_DISPLAY_BUCKETS.map((bucket) => (
                <button
                  key={bucket.id}
                  type="button"
                  className="bucket-account-card"
                  disabled={status !== "running"}
                  onDragOver={handleBucketDragOver}
                  onDrop={(event) => handleBucketDrop(event, bucket.id)}
                  onClick={() => chooseBucket(bucket.id)}
                >
                  <strong>{bucket.title}</strong>
                </button>
              ))}
            </div>
          </div>
        </div>

        {status === "ready" ? (
          <div className="bucket-start-panel">
            <strong>Ready to sort the accounts?</strong>
            <p>Match each goal to the account designed for that purpose.</p>
            <button type="button" className="primary-button" onClick={startGame}>
              Start game
              <ChevronRight size={18} />
            </button>
          </div>
        ) : null}
      </GameBoardShell>

      {status !== "running" && status !== "ready" ? (
        <GameResult
          status={status}
          title="Tax Bucket Sort"
          score={currentScore}
          insight="Different accounts are built for different jobs. A 529 plan is designed for education savings, a retirement account is designed for long-term retirement investing, and checking is for money you need right away."
          nextTo={nextTo}
          nextLabel={nextLabel}
          onReset={resetGame}
        />
      ) : null}
    </section>
  );
}
