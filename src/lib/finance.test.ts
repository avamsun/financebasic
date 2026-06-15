import {
  calculateCompoundGrowth,
  evaluateInvestmentChoice,
  getRetirementAccountRecommendation,
  getSpendingMethodRecommendation,
  scoreBudgetPlan,
} from "./finance";
import { budgetScenarios, investmentScenarios } from "../data/content";

describe("finance helpers", () => {
  it("calculates compound growth for monthly contributions", () => {
    expect(calculateCompoundGrowth(0, 100, 5, 2)).toBeCloseTo(2518.59, 2);
  });

  it("scores balanced budgets higher than chaotic ones", () => {
    const goodPlan = scoreBudgetPlan(
      { needs: 52, wants: 18, savings: 20, debt: 10 },
      budgetScenarios[1],
    );
    const roughPlan = scoreBudgetPlan(
      { needs: 68, wants: 22, savings: 4, debt: 6 },
      budgetScenarios[1],
    );

    expect(goodPlan.score).toBeGreaterThan(roughPlan.score);
    expect(goodPlan.status).toBe("Thriving");
  });

  it("matches investing choices to scenario fit", () => {
    const result = evaluateInvestmentChoice(investmentScenarios[0], "ETF");
    expect(result.score).toBe(100);
    expect(result.verdict).toBe("Clean pick");
  });

  it("recommends retirement accounts from lifestyle cues", () => {
    const withMatch = getRetirementAccountRecommendation({
      incomeStability: "steady",
      employerMatch: true,
      currentTaxBracket: "moderate",
      wantsTaxFreeLater: false,
    });

    expect(withMatch.winner).toContain("401(k)");
  });

  it("recommends debit when debt concern is high", () => {
    const recommendation = getSpendingMethodRecommendation({
      needsCreditBuilding: false,
      wantsFraudProtection: false,
      debtConcern: true,
      spendingDiscipline: "low",
    });

    expect(recommendation.winner).toBe("Debit");
  });
});
