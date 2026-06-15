export type LessonStepType = "concept" | "compare" | "scenario" | "action";
export type Tone = "mint" | "gold" | "ink";
export type GameId =
  | "budget-blitz"
  | "cash-crossing"
  | "credit-maze"
  | "etf-drift"
  | "retirement-rally";

export interface MetricCard {
  label: string;
  value: string;
  helper: string;
  tone?: Tone;
}

export interface ComparisonCard {
  title: string;
  bestFor: string;
  pros: string[];
  watchFor: string[];
  roi?: string;
}

export interface StepInteractionOption {
  id: string;
  label: string;
  response: string;
  emphasis?: "best" | "good" | "caution";
}

export interface StepInteraction {
  prompt: string;
  options: StepInteractionOption[];
}

export interface LessonStep {
  id: string;
  type: LessonStepType;
  heading: string;
  body: string;
  takeaway: string;
  bullets?: string[];
  metric?: MetricCard;
  comparison?: {
    prompt: string;
    left: ComparisonCard;
    right: ComparisonCard;
    third?: ComparisonCard;
    decisionTitle?: string;
    decisionHint: string;
  };
  growthComparison?: {
    initialDeposit: number;
    hysaApy: number;
    regularApy: number;
    checkingApy?: number;
    timeHorizonYears: number;
    monthlyContribution?: number;
    compoundingsPerYear?: number;
  };
  table?: {
    caption?: string;
    headers: string[];
    rows: string[][];
  };
  interaction?: StepInteraction;
}

export interface QuizItem {
  id: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  feedback: string;
}

export interface QuickFact {
  label: string;
  value: string;
}

export interface ApplicationStep {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
  note?: string;
}

export interface RecapItem {
  title: string;
  text: string;
}

export interface OptionalLessonSection {
  eyebrow: string;
  title: string;
  body: string;
  items: RecapItem[];
  takeaway?: string;
  links?: Array<{
    label: string;
    href: string;
  }>;
}

export interface ResourceItem {
  title: string;
  description: string;
  links?: Array<{
    label: string;
    href: string;
  }>;
  href?: string;
  label?: string;
}

export interface LearningModule {
  id: string;
  title: string;
  topic: string;
  summary: string;
  estimatedMinutes: number;
  level: number;
  hideJourneyRail?: boolean;
  hideQuickFacts?: boolean;
  hiddenStepIds?: string[];
  supportCardPosition?: "before-stages" | "after-stages";
  uniformStagePills?: boolean;
  heroLabel: string;
  heroHeadline: string;
  heroSupport: string;
  heroSupportLabel?: string;
  pdfHighlight: string;
  highlightLabel?: string;
  tipLabel?: string;
  tipText?: string;
  tipPlacement?: "hero" | "before-recap";
  recapItems?: RecapItem[];
  hiddenRecapStepIds?: string[];
  optionalLessonSection?: OptionalLessonSection;
  optionalLessonSections?: OptionalLessonSection[];
  hideApplicationSideCard?: boolean;
  applicationResourcesTitle?: string;
  applicationResourcesIntro?: string;
  applicationResources?: ResourceItem[];
  quickFacts: QuickFact[];
  applicationHeadline: string;
  applicationSupport: string;
  applicationSteps: ApplicationStep[];
  steps: LessonStep[];
  quiz: QuizItem[];
  gameId: GameId;
  prerequisiteId?: string;
}

export interface GameDefinition {
  id: GameId;
  title: string;
  summary: string;
  route: string;
  unlockAfterModuleId: string;
  estimatedMinutes: number;
  tagline: string;
  accent: Tone;
  goal: string;
  controls: string;
  resultHint: string;
}

export interface BudgetScenarioProfile {
  savingsFocus: "low" | "medium" | "high";
  debtPriority: "low" | "medium" | "high";
  maxNeeds: number;
}

export interface BudgetScenario {
  id: string;
  title: string;
  monthlyIncome: number;
  storyline: string;
  challenge: string;
  fixedCosts: number;
  profile: BudgetScenarioProfile;
}

export interface BudgetScoreResult {
  score: number;
  status: "Thriving" | "Steady" | "Tight";
  feedback: string;
  tips: string[];
}

export interface InvestmentScenario {
  id: string;
  name: string;
  goal: string;
  timeHorizonYears: number;
  researchInterest: "low" | "medium" | "high";
  riskTolerance: "low" | "medium" | "high";
  recommendedChoice: "ETF" | "Stock";
  rationale: string;
}

export interface InvestmentChoiceResult {
  score: number;
  verdict: string;
  feedback: string;
}

export interface RetirementProfile {
  incomeStability: "part-time" | "steady" | "flexible";
  employerMatch: boolean;
  currentTaxBracket: "low" | "moderate";
  wantsTaxFreeLater: boolean;
}

export interface SpendingProfile {
  needsCreditBuilding: boolean;
  wantsFraudProtection: boolean;
  debtConcern: boolean;
  spendingDiscipline: "low" | "medium" | "high";
}

export interface RecommendationResult {
  winner: string;
  reason: string;
  backup: string;
}

export interface UserProgress {
  version: number;
  completedModules: string[];
  completedApplications: string[];
  quizScores: Record<string, number>;
  gameScores: Partial<Record<GameId, number>>;
  badges: string[];
  currentLevel: number;
  totalPoints: number;
  lastPlayedAt?: string;
}
