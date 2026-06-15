import type {
  BudgetScenario,
  BudgetScoreResult,
  InvestmentChoiceResult,
  InvestmentScenario,
  RecommendationResult,
  RetirementProfile,
  SpendingProfile,
} from "../types";

export function calculateCompoundGrowth(
  principal: number,
  monthlyContribution: number,
  annualRate: number,
  years: number,
  compoundingsPerYear = 12,
): number {
  const periodicRate = annualRate / 100 / compoundingsPerYear;
  const totalPeriods = years * compoundingsPerYear;
  let balance = principal;

  for (let period = 0; period < totalPeriods; period += 1) {
    balance = balance * (1 + periodicRate) + monthlyContribution;
  }

  return Number(balance.toFixed(2));
}

export function buildGrowthSeries(
  principal: number,
  monthlyContribution: number,
  years: number,
): Array<{
  year: string;
  regularSavings: number;
  hysa: number;
  sp500: number;
}> {
  return Array.from({ length: years + 1 }, (_, year) => ({
    year: `${year}y`,
    regularSavings: calculateCompoundGrowth(
      principal,
      monthlyContribution,
      0.4,
      year,
    ),
    hysa: calculateCompoundGrowth(principal, monthlyContribution, 4.25, year),
    sp500: calculateCompoundGrowth(principal, monthlyContribution, 8, year),
  }));
}

export function buildSavingsComparisonSeries(
  principal: number,
  years: number,
  regularApy: number,
  hysaApy: number,
  checkingApy = 0.07,
  monthlyContribution = 0,
  compoundingsPerYear = 12,
): Array<{
  year: number;
  checking: number;
  regularSavings: number;
  hysa: number;
  hysaVsChecking: number;
  difference: number;
}> {
  return Array.from({ length: years + 1 }, (_, year) => {
    const checking = calculateCompoundGrowth(
      principal,
      monthlyContribution,
      checkingApy,
      year,
      compoundingsPerYear,
    );
    const regularSavings = calculateCompoundGrowth(
      principal,
      monthlyContribution,
      regularApy,
      year,
      compoundingsPerYear,
    );
    const hysa = calculateCompoundGrowth(
      principal,
      monthlyContribution,
      hysaApy,
      year,
      compoundingsPerYear,
    );

    return {
      year,
      checking,
      regularSavings,
      hysa,
      hysaVsChecking: Number((hysa - checking).toFixed(2)),
      difference: Number((hysa - regularSavings).toFixed(2)),
    };
  });
}

function pickBudgetStatus(score: number): BudgetScoreResult["status"] {
  if (score >= 85) {
    return "Thriving";
  }

  if (score >= 65) {
    return "Steady";
  }

  return "Tight";
}

export function scoreBudgetPlan(
  plan: {
    needs: number;
    wants: number;
    savings: number;
    debt: number;
  },
  scenario: BudgetScenario,
): BudgetScoreResult {
  const total = plan.needs + plan.wants + plan.savings + plan.debt;
  const needsOverage = Math.max(0, plan.needs - scenario.profile.maxNeeds);
  const savingsFloor =
    scenario.profile.savingsFocus === "high"
      ? 20
      : scenario.profile.savingsFocus === "medium"
        ? 12
        : 8;
  const debtFloor =
    scenario.profile.debtPriority === "high"
      ? 15
      : scenario.profile.debtPriority === "medium"
        ? 10
        : 5;

  let score = 100;
  score -= Math.abs(total - 100) * 4;
  score -= needsOverage * 2.5;
  score -= Math.max(0, savingsFloor - plan.savings) * 2;
  score -= Math.max(0, debtFloor - plan.debt) * 1.5;
  score -= Math.max(0, plan.wants - 30) * 1.8;

  if (plan.savings >= savingsFloor) {
    score += 4;
  }

  if (scenario.profile.debtPriority === "high" && plan.debt >= debtFloor) {
    score += 4;
  }

  if (plan.needs <= scenario.profile.maxNeeds && plan.wants <= 25) {
    score += 4;
  }

  const finalScore = Math.max(20, Math.min(100, Math.round(score)));
  const status = pickBudgetStatus(finalScore);

  const tips: string[] = [];

  if (total !== 100) {
    tips.push("Make every dollar land somewhere so your plan has zero mystery money.");
  }

  if (plan.savings < savingsFloor) {
    tips.push("Push a little more toward savings so future-you is not funding emergencies on vibes.");
  }

  if (plan.debt < debtFloor && scenario.profile.debtPriority !== "low") {
    tips.push("This scenario has debt pressure, so a stronger payoff lane would help.");
  }

  if (plan.wants > 30) {
    tips.push("Your fun money is crowding out the calm-money categories.");
  }

  if (tips.length === 0) {
    tips.push("This mix covers real life first and still leaves breathing room.");
  }

  return {
    score: finalScore,
    status,
    feedback:
      status === "Thriving"
        ? "This budget can handle life without instantly wobbling."
        : status === "Steady"
          ? "This is a workable start, but a couple shifts would make it sturdier."
          : "This budget is stretched thin right now, so the essentials need a stronger base.",
    tips,
  };
}

export function evaluateInvestmentChoice(
  scenario: InvestmentScenario,
  choice: "ETF" | "Stock",
): InvestmentChoiceResult {
  const matched = scenario.recommendedChoice === choice;
  const score = matched ? 100 : scenario.riskTolerance === "high" ? 58 : 42;

  return {
    score,
    verdict: matched ? "Clean pick" : "Risky mismatch",
    feedback: matched
      ? `${choice}s fit this situation because ${scenario.rationale}`
      : `${choice === "Stock" ? "A single stock" : "An ETF"} can work, but for this setup ${scenario.recommendedChoice.toLowerCase()} makes more sense because ${scenario.rationale}`,
  };
}

export function getRetirementAccountRecommendation(
  profile: RetirementProfile,
): RecommendationResult {
  if (profile.employerMatch) {
    return {
      winner: "401(k) first",
      reason:
        "Free employer match is an instant win, which is hard for a Roth IRA to beat on day one.",
      backup:
        "After the match, a Roth IRA can still be a smart second move if you want more investment choice.",
    };
  }

  if (
    profile.currentTaxBracket === "low" ||
    profile.incomeStability !== "steady" ||
    profile.wantsTaxFreeLater
  ) {
    return {
      winner: "Roth IRA",
      reason:
        "Paying taxes now can be a solid trade when your current income is still early-career low.",
      backup:
        "A 401(k) becomes more attractive later if your income rises or a match shows up.",
    };
  }

  return {
    winner: "401(k)",
    reason:
      "Pretax contributions lower taxable income today, which helps more once your paycheck gets heavier.",
    backup:
      "A Roth IRA is still useful if you want tax-free withdrawals later and more flexibility on investments.",
    };
}

export function getSpendingMethodRecommendation(
  profile: SpendingProfile,
): RecommendationResult {
  if (
    profile.needsCreditBuilding &&
    profile.spendingDiscipline !== "low" &&
    !profile.debtConcern
  ) {
    return {
      winner: "Credit",
      reason:
        "Used carefully and paid in full, credit can help build history and usually offers stronger fraud protection.",
      backup:
        "Debit is still the better move if a credit limit feels too tempting right now.",
    };
  }

  if (profile.debtConcern || profile.spendingDiscipline === "low") {
    return {
      winner: "Debit",
      reason:
        "Debit keeps spending anchored to cash you already have, which lowers the chance of interest and carryover debt.",
      backup:
        "Credit can be layered in later for subscriptions or one recurring bill when you want to build score slowly.",
    };
  }

  return {
    winner: "Credit",
    reason:
      "For everyday spending, credit usually gives better dispute support and rewards when you pay the balance off monthly.",
    backup:
      "Debit is still great for categories where you want a hard spending boundary.",
    };
}
