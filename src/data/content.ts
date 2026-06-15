import {
  getRetirementAccountRecommendation,
  getSpendingMethodRecommendation,
} from "../lib/finance";
import type {
  BudgetScenario,
  GameDefinition,
  InvestmentScenario,
  LearningModule,
} from "../types";

const rothStarter = getRetirementAccountRecommendation({
  incomeStability: "part-time",
  employerMatch: false,
  currentTaxBracket: "low",
  wantsTaxFreeLater: true,
});

const employerMatchStarter = getRetirementAccountRecommendation({
  incomeStability: "steady",
  employerMatch: true,
  currentTaxBracket: "moderate",
  wantsTaxFreeLater: false,
});

const creditBuilder = getSpendingMethodRecommendation({
  needsCreditBuilding: true,
  wantsFraudProtection: true,
  debtConcern: false,
  spendingDiscipline: "medium",
});

const debitCalm = getSpendingMethodRecommendation({
  needsCreditBuilding: false,
  wantsFraudProtection: false,
  debtConcern: true,
  spendingDiscipline: "low",
});

export const learningModules: LearningModule[] = [
  {
    id: "budget-basics",
    title: "Budget Basics",
    topic: "Budgeting",
    summary: "Build a simple plan for spending, saving, and debt repayment.",
    estimatedMinutes: 4,
    level: 1,
    hideJourneyRail: true,
    hideQuickFacts: true,
    hiddenStepIds: ["budget-priority"],
    supportCardPosition: "after-stages",
    heroLabel: "Topic 01",
    heroHeadline: "A budget helps you decide where each dollar should go.",
    heroSupport:
      "The 50/30/20 budget rule is a practical starting point: cover 50% of your after-tax income on needs first, allow 30% of your after-tax income on wants, and direct 20% of your after-tax income to savings.",
    heroSupportLabel: "Key budgeting rule",
    pdfHighlight:
      "Budgeting works best when you plan for fixed costs, estimate variable costs carefully, and review the plan each week.",
    tipLabel: "Key tip",
    tipText:
      "Once the 50/30/20 split feels manageable, try increasing the share that goes to savings and send any extra money there as well. You can gradually reduce spending on wants over time, but keep enough flexibility to support a balanced and enjoyable life.",
    tipPlacement: "before-recap",
    recapItems: [
      {
        title: "Use the 50/30/20 budget rule as a starting point",
        text: "A practical starting split is 50% of after-tax income for needs, 30% for wants, and 20% for savings.",
      },
    ],
    quickFacts: [
      { label: "Starter framework", value: "50 / 30 / 20" },
      { label: "First priority", value: "Essential expenses" },
      { label: "Main goal", value: "Give each dollar a purpose" },
    ],
    applicationHeadline: "Apply it: set up a simple budget you can maintain.",
    applicationSupport:
      "Choose one tool, list your main expenses, and review the plan each week.",
    hideApplicationSideCard: true,
    applicationResourcesTitle: "Practical resources",
    applicationResourcesIntro:
      "Here are a few additional resources to support you along your budgeting journey. Keep researching as you go so your system becomes clearer and stronger over time.",
    applicationResources: [
      {
        title: "Free templates",
        description: "Start with a simple template you can copy, edit, and review consistently each week or month.",
        label: "Templates",
        links: [
          {
            label: "Microsoft: Budget Templates",
            href: "https://excel.cloud.microsoft/create/en/budget-templates/",
          },
          {
            label: "Google Sheets: Template Gallery",
            href: "https://docs.google.com/spreadsheets/u/0/",
          },
        ],
      },
      {
        title: "Budgeting apps",
        description: "Your bank may already offer built-in budgeting tools. You can also use a dedicated app to track spending and monitor subscriptions.",
        label: "Apps",
        links: [
          {
            label: "Rocket Money: Budgeting App",
            href: "https://www.rocketmoney.com/",
          },
        ],
      },
      {
        title: "Trusted resources",
        description: "Use reliable guides and worksheets when you want extra help understanding budgeting basics.",
        label: "Resources",
        links: [
          {
            label: "CFPB: Budgeting Guide",
            href: "https://www.consumerfinance.gov/about-us/blog/budgeting-how-to-create-a-budget-and-stick-with-it/",
          },
          {
            label: "NerdWallet: Budget Worksheet",
            href: "https://www.nerdwallet.com/finance/learn/budget-worksheet?msockid=1d5cdf9c6c50633f2cc7c9336d3f626b",
          },
        ],
      },
    ],
    applicationSteps: [
      {
        id: "budget-home",
        title: "Choose one place to track your budget",
        summary: "Use one spreadsheet, app, or note so your plan stays in one place.",
        bullets: [
          "Pick one tool and use it consistently",
          "Keep the system simple enough to update quickly",
          "Review the same tool each week",
        ],
      },
      {
        id: "budget-fixed",
        title: "List fixed and essential costs",
        summary: "Start with housing, groceries, transportation, phone, insurance, and debt payments.",
        bullets: [
          "Estimate high if a cost changes month to month",
          "Turn irregular bills into monthly averages",
          "Record essentials before optional spending",
        ],
      },
      {
        id: "budget-split",
        title: "Use the 50/30/20 rule as a starting point",
        summary: "Treat it as a guide, not a strict rule.",
        bullets: [
          "Around 50% for needs",
          "Around 30% for wants",
          "Around 20% for saving, investing, or debt payoff",
        ],
      },
      {
        id: "budget-reset",
        title: "Schedule a weekly or monthly review",
        summary: "A short weekly or monthly review helps you catch problems early and adjust your plan.",
        bullets: [
          "Compare spending to your categories",
          "Move money toward savings early",
          "Adjust the next week or month if a category is off track",
        ],
      },
    ],
    gameId: "budget-blitz",
    steps: [
      {
        id: "budget-map",
        type: "concept",
        heading: "A budget is a plan for your money",
        body:
          "A budget gives each dollar a purpose before you spend it.",
        bullets: [
          "Cover essential expenses first",
          "Set aside money for savings or debt",
          "Decide how much is available for discretionary spending",
        ],
        metric: {
          label: "Why it works",
          value: "Fewer surprises",
          helper: "A simple plan makes spending easier to control.",
        },
        takeaway: "A budget creates clarity and control.",
      },
      {
        id: "budget-priority",
        type: "scenario",
        heading: "Cover essential expenses first",
        body:
          "After payday, start with housing, food, transportation, and other required costs.",
        interaction: {
          prompt: "Which first step is strongest after payday?",
          options: [
            {
              id: "essentials",
              label: "Bills, groceries, and transport",
              response: "Correct. Covering essential expenses first makes the rest of the budget easier to manage.",
              emphasis: "best",
            },
            {
              id: "shopping",
              label: "Optional spending before essentials",
              response: "That can create pressure later when required bills still need to be paid.",
              emphasis: "caution",
            },
            {
              id: "later",
              label: "Wait and sort it out later",
              response: "Delaying the decision often leads to missed savings goals and uneven spending.",
              emphasis: "caution",
            },
          ],
        },
        takeaway: "Budgeting is easier when essential costs and savings are handled early.",
      },
      {
        id: "budget-reset",
        type: "action",
        heading: "Start with four basic categories",
        body:
          "If detailed tracking feels overwhelming, begin with needs, wants, savings, and debt.",
        bullets: ["Needs", "Wants", "Savings", "Debt"],
        metric: {
          label: "Simple structure",
          value: "Four categories",
          helper: "A basic system is enough to get started.",
          tone: "gold",
        },
        takeaway: "Start simple and adjust the system as you learn.",
      },
    ],
    quiz: [],
  },
  {
    id: "save-smarter",
    title: "Saving",
    topic: "Saving",
    summary: "Use the right account for everyday cash, emergency savings, and near-term goals.",
    estimatedMinutes: 4,
    level: 2,
    hideJourneyRail: true,
    hideQuickFacts: true,
    hiddenStepIds: ["save-invest"],
    supportCardPosition: "after-stages",
    uniformStagePills: true,
    heroLabel: "Topic 02",
    heroHeadline: "Savings is more than protection, it is preparation for opportunity.",
    heroSupport: "",
    pdfHighlight:
      "Keep spending money and short-term savings in checking or a regular savings account, keep emergency savings in a high-yield savings account, and invest money only when you will not need it for years.",
    optionalLessonSections: [
      {
        eyebrow: "Optional note",
        title: "Other Safe Savings Options to Know",
        body:
          "A HYSA is useful when you want easy access, but it is not the only low-risk savings option. Government bonds and CDs can work for money you do not need right away.",
        items: [
          {
            title: "Government bonds",
            text: "A government bond is like lending money to the government for a set period. In return, the government pays interest and promises to repay the money at maturity. U.S. government bonds are generally considered lower-risk than stocks, so they can fit longer-term savings goals.",
          },
          {
            title: "CDs",
            text: "A certificate of deposit is a bank account that locks your money for a set term, such as 6 months, 1 year, or 5 years. CDs usually pay a fixed interest rate, which can make them helpful when you know when you will need the money.",
          },
          {
            title: "The tradeoff",
            text: "Government bonds and CDs can be safer than stocks, but they may earn less over time and can be less flexible than a HYSA. If you need money quickly, selling a bond early or withdrawing from a CD early can create a cost or penalty.",
          },
        ],
        takeaway:
          "Use a HYSA for easy access, and consider bonds or CDs only when the savings goal has a longer or clearer timeline.",
      },
    ],
    quickFacts: [
      { label: "Best emergency account", value: "HYSA" },
      { label: "Regular savings strength", value: "Convenience" },
      { label: "Key rule", value: "Match the account to the goal" },
    ],
    applicationHeadline: "Apply it: create your own best-fit high-yield savings account (HYSA).",
    applicationSupport:
      "Choose a HYSA, open the account, fund it, and maintain it as a safe place for emergency savings.",
    applicationResourcesTitle: "Practical resources",
    applicationResourcesIntro:
      "These resources can help you compare HYSA options, review current expert picks, and estimate how savings can grow over time.",
    applicationResources: [
      {
        title: "Opening a bank account 101",
        description: "Learn what information you may need, what account features to compare, and what steps to expect when opening a bank account.",
        label: "Banking",
        links: [
          {
            label: "U.S. News: Bank Account Guide",
            href: "https://www.usnews.com/banking/articles/how-to-open-a-bank-account",
          },
        ],
      },
      {
        title: "HYSA accounts",
        description: "Compare numerous HYSA options at these banks chosen by NerdWallet. Rates and availability can change, so check each provider before opening an account.",
        label: "Accounts",
        links: [
          {
            label: "NerdWallet: HYSA List",
            href: "https://www.nerdwallet.com/banking/best/high-yield-online-savings-accounts",
          },
          {
            label: "CNBC Select: HYSA List",
            href: "https://www.cnbc.com/select/best-high-yield-savings-accounts/?msockid=1d5cdf9c6c50633f2cc7c9336d3f626b",
          },
        ],
      },
      {
        title: "Marcus HYSA referral",
        description: "Use this referral link if Marcus is the HYSA that best fits your savings goals. The current referral offer lets you earn an extra 0.25% on your average daily balance for 3 months.",
        label: "Referral",
        links: [
          {
            label: "Marcus: HYSA Referral",
            href: "https://www.marcus.com/share/AVA-BWZ-S11F",
          },
        ],
      },
    ],
    applicationSteps: [
      {
        id: "save-compare-apy",
        title: "Pick your best-fit HYSA by comparing APY, fees, and account rules",
        summary: "Review each HYSA's interest rate, fees, transfer timing, minimum balance rules, and FDIC insurance before you choose one.",
        bullets: [
          "Use APY to compare how much each HYSA could pay in a year",
          "Check how long transfers take, whether transfer fees apply, and whether the HYSA requires a minimum balance",
          "Make sure the HYSA is at an FDIC-insured bank, which means your cash is protected by federal deposit insurance up to the standard limits if the bank fails",
        ],
        note: "Even a small APY difference can matter when cash stays in the account for months or years.",
      },
      {
        id: "save-open",
        title: "Open your chosen HYSA and link your checking account",
        summary: "Most banks let you open a HYSA online, then connect the checking account you will use for transfers.",
        bullets: [
          "Have your ID, SSN, and checking account info ready",
          "Link the checking account you already use for paychecks or bills",
        ],
      },
      {
        id: "save-transfer",
        title: "Fund your HYSA with your first transfer",
        summary: "Start with an amount you can move now, then decide whether automatic transfers make sense for your savings goal.",
        bullets: [
          "Move the first portion of your emergency fund into the HYSA",
          "Aim to build 3 to 6 months of living expenses so your HYSA can act as an emergency fund and buffer during unexpected situations",
        ],
      },
      {
        id: "save-fdic",
        title: "Use your HYSA for safe, accessible emergency savings",
        summary: "After opening the HYSA, keep emergency money stable and easy to reach instead of mixing it with long-term investments.",
        bullets: [
          "Set up automatic deposits into your HYSA if regular transfers fit your budget",
          "Check the APY once in a while because banks can change HYSA rates over time",
          "Unlike investments, a HYSA balance generally grows with interest instead of losing value, unless you transfer money out or pay fees or penalties",
        ],
      },
    ],
    gameId: "cash-crossing",
    prerequisiteId: "budget-basics",
    steps: [
      {
        id: "save-job",
        type: "concept",
        heading: "Different accounts have different jobs",
        body:
          "Emergency money should stay safe and easy to reach. Long-term money can take more risk because it has time to recover from market changes.",
        bullets: [
          "Checking covers your near-term bills",
          "HYSA works for emergency funds and short-term goals",
          "Investing makes more sense when the timeline is years, not weeks",
        ],
        takeaway: "Choose the account based on the job the money needs to do.",
      },
      {
        id: "save-apy",
        type: "concept",
        heading: "What APY means",
        body:
          "APY stands for annual percentage yield. It shows how much an account can earn in one year, including the effect of compounding.",
        bullets: [
          "A higher APY means you earn more money in interest while your money stays in a safe account.",
          "APY matters most when money may sit for months or years",
          "If two accounts offer similar access and safety, APY is one of the clearest ways to compare them",
        ],
        takeaway: "APY is the yearly interest rate that shows how much your savings can grow.",
      },
      {
        id: "save-compare",
        type: "compare",
        heading: "HYSA vs Regular Savings vs Checking Account",
        body:
          "All three can hold cash, but they are built for different jobs: checking for daily spending, regular savings for short term needs, and HYSA for cash that should stay safe and earn more.",
        comparison: {
          prompt: "Compare access, convenience, and return.",
          left: {
            title: "HYSA",
            bestFor: "Emergency funds and short-term goals",
            pros: [
              "Usually pays a higher APY",
              "Keeps cash accessible",
              "Works well for money that may sit for a while",
            ],
            watchFor: ["Transfers can take longer than checking", "Rates can change over time"],
            roi: "HIGHER APY (Average APY: 4.0%)",
          },
          right: {
            title: "Regular savings",
            bestFor: "Convenience within your everyday bank",
            pros: ["Usually connected with checking", "Simple for basic transfers"],
            watchFor: ["Usually lower APY", "Less effective for idle cash"],
            roi: "LOWER APY (Average APY: 0.61%)",
          },
          third: {
            title: "Checking",
            bestFor: "Daily spending, bill pay, and debit card use",
            pros: [
              "Fast access for purchases and withdrawals",
              "Best place for money you use often",
            ],
            watchFor: ["Usually pays little or no interest", "Not ideal for idle cash"],
            roi: "HIGHEST ACCESS (Average APY: 0.07%)",
          },
          decisionHint: "",
        },
        growthComparison: {
          initialDeposit: 10000,
          hysaApy: 4.0,
          regularApy: 0.61,
          checkingApy: 0.07,
          timeHorizonYears: 50,
          compoundingsPerYear: 12,
        },
        takeaway:
          "If the money needs to stay safe and may sit for a while, a HYSA is usually the better option than a checking or regular savings account.",
      },
      {
        id: "save-invest",
        type: "scenario",
        heading: "Saving and investing are different decisions",
        body:
          "Savings protects short-term money. Investing is for longer goals and comes with market risk.",
        interaction: {
          prompt: "Where should emergency money live?",
          options: [
            {
              id: "hysa",
              label: "High-yield savings account",
              response: "Correct. It keeps emergency money stable, available, and earning interest.",
              emphasis: "best",
            },
            {
              id: "regular",
              label: "Regular savings account",
              response: "It can work, but it usually pays much less interest than a HYSA.",
              emphasis: "good",
            },
            {
              id: "market",
              label: "Stock market",
              response: "That adds market risk to money you may need on short notice.",
              emphasis: "caution",
            },
          ],
        },
        takeaway: "Emergency savings belong in a savings account, not in the stock market.",
      },
    ],
    quiz: [],
  },
  {
    id: "credit-debt",
    title: "Credit vs Debit",
    topic: "Credit vs Debit",
    summary: "Know when to use credit, when to use debit, and how debt can start.",
    estimatedMinutes: 4,
    level: 3,
    hideJourneyRail: true,
    hideQuickFacts: true,
    hiddenStepIds: ["credit-choice"],
    supportCardPosition: "after-stages",
    uniformStagePills: true,
    heroLabel: "Topic 03",
    heroHeadline: "Credit and debit both work, but they are not best for the same situations.",
    heroSupport:
      "Credit can help build history and may offer stronger protections. Debit can be better when you want spending to stay tied to money already in your account.",
    pdfHighlight:
      "If you use a credit card, pay the statement balance on time and keep balances low. Carrying a balance or missing payments can lead to debt and hurt your credit score.",
    optionalLessonSection: {
      eyebrow: "Optional note",
      title: "What about Afterpay and Buy Now, Pay Later?",
      body:
        "Buy Now, Pay Later, or BNPL, lets you split one purchase into smaller payments over time through services like Afterpay, Klarna, Affirm, or PayPal Pay Later.",
      items: [
        {
          title: "Still debt",
          text: "Use BNPL only when the full purchase already fits your budget, because splitting the cost into smaller payments does not make it free.",
        },
        {
          title: "Know the cost",
          text: "Pay-in-4 plans are often interest-free when paid on time, but missed payments can trigger late fees, and longer monthly BNPL financing can charge interest rates up to about 36% APR.",
        },
        {
          title: "Track payments",
          text: "Track every due date and avoid stacking multiple BNPL plans at once because small payments can add up quickly and missed payments may be sent to collections or hurt your credit score.",
        },
      ],
      takeaway:
        "Best move: steer away from BNPL when possible. One missed payment can add fees, create collection problems, or make a longer financing plan much more expensive if a high APR applies.",
    },
    quickFacts: [
      { label: "Best for credit-building", value: "Credit" },
      { label: "Best for spending control", value: "Debit" },
      { label: "Key warning", value: "Interest starts when you carry a balance" },
    ],
    applicationHeadline: "Apply it: set up a credit or debit card you can manage safely.",
    applicationSupport:
      "Pick the card you will use most, set up the payment plan, and review your credit regularly.",
    applicationResourcesTitle: "Practical resources",
    applicationResourcesIntro:
      "These resources can help you understand how cards work, monitor your credit, and avoid common mistakes.",
    applicationResources: [
      {
        title: "Credit card basics",
        description: "Use this to understand interest, fees, and how credit cards work before you rely on one.",
        label: "Credit",
        links: [
          {
            label: "CFPB: Credit Cards Guide",
            href: "https://www.consumerfinance.gov/consumer-tools/credit-cards/",
          },
          {
            label: "NerdWallet: Best Credit Cards",
            href: "https://www.nerdwallet.com/credit-cards/best?msockid=1d5cdf9c6c50633f2cc7c9336d3f626b",
          },
          {
            label: "Forbes: Best Credit Cards",
            href: "https://www.forbes.com/advisor/credit-cards/best-credit-cards/",
          },
        ],
      },
      {
        title: "Credit reports and scores",
        description: "Review how credit reports work and where to check them safely.",
        label: "Monitoring",
        links: [
          {
            label: "CFPB: Credit Reports and Scores",
            href: "https://www.consumerfinance.gov/consumer-tools/credit-reports-and-scores/",
          },
          {
            label: "AnnualCreditReport.com: Free Credit Reports",
            href: "https://www.annualcreditreport.com/index.action",
          },
        ],
      },
      {
        title: "Debit and bank account basics",
        description: "Use this when you want more information on bank account features, transactions, and account protections.",
        label: "Debit",
        links: [
          {
            label: "Discover: Debit Card Guide",
            href: "https://www.discover.com/online-banking/banking-topics/what-is-a-debit-card/?msockid=1d5cdf9c6c50633f2cc7c9336d3f626b",
          },
          {
            label: "Forbes: Best Prepaid Debit Cards",
            href: "https://www.forbes.com/advisor/banking/best-prepaid-debit-cards/",
          },
          {
            label: "CNBC Select: Best Rewards Debit Cards",
            href: "https://www.cnbc.com/select/best-debit-cards-that-offer-rewards/",
          },
        ],
      },
      {
        title: "Buy Now, Pay Later resources",
        description: "Use these resources to understand how BNPL works, compare common apps, and see a quick real-world example.",
        label: "BNPL",
        links: [
          {
            label: "Investopedia: BNPL Guide",
            href: "https://www.investopedia.com/buy-now-pay-later-5182291",
          },
          {
            label: "Instagram: BNPL Reel",
            href: "https://www.instagram.com/reel/DY2AiePOBx3/?igsh=MXN0dzdpbGF2MnZjdw==",
          },
          {
            label: "CNBC Select: Best BNPL Apps",
            href: "https://www.cnbc.com/select/best-buy-now-pay-later-apps/?msockid=1d5cdf9c6c50633f2cc7c9336d3f626b",
          },
        ],
      },
    ],
    applicationSteps: [
      {
        id: "credit-card-plan",
        title: "Choose your main payment tool",
        summary: "Use credit if you can pay in full. Use debit if spending limits matter more right now.",
        bullets: [],
      },
      {
        id: "credit-autopay",
        title: "Turn on autopay immediately",
        summary: "Late payments cost money and can hurt your credit score.",
        bullets: [
          "Best case, automate the full statement balance",
          "Paying only the minimum can avoid late fees, but the remaining balance can still build interest until you pay it off",
          "Set a reminder before the due date even if autopay is on",
        ],
        note: "A single late payment can cost money and can stay on your credit report.",
      },
      {
        id: "credit-utilization",
        title: "Keep utilization low",
        summary: "How much of your credit limit you use affects your credit score.",
        bullets: [
          "Try to keep usage under 30%",
          "Paying part of the balance before the statement closes can help keep it low",
          "A credit score in good standing can make it easier to qualify for apartments, loans, lower interest rates, and some financial products",
        ],
      },
      {
        id: "credit-monitor",
        title: "Check balances and credit reports regularly",
        summary: "Review accounts often enough to catch fraud, missed payments, or rising balances.",
        bullets: [
          "Use your bank or card dashboard to monitor your accounts",
          "Look for fraud, missed payments, or balance growth",
          "Review your credit reports periodically",
        ],
      },
    ],
    gameId: "credit-maze",
    prerequisiteId: "save-smarter",
    steps: [
      {
        id: "credit-core",
        type: "concept",
        heading: "Credit vs Debit",
        body:
          "Credit can help build history and may offer stronger protections, but debit can be simpler when spending control matters most.",
        bullets: [
          "Use credit when you can pay in full and want to build credit",
          "Use debit when you want spending tied directly to your bank balance",
          "Carrying a credit card balance can create expensive debt if the card is not used carefully",
        ],
        metric: {
          label: "Most important habit",
          value: "Pay in full",
          helper: "Interest can erase the value of rewards quickly.",
          tone: "gold",
        },
        takeaway: "Use credit for convenience and credit-building, not long-term borrowing.",
      },
      {
        id: "credit-compare",
        type: "compare",
        heading: "Which to choose?",
        body: "The better choice depends on your habits, your goals, and how much spending control you need.",
        comparison: {
          prompt: "Think about protection, credit-building, and spending control.",
          left: {
            title: "Credit",
            bestFor: "People who can pay in full and want to build credit",
            pros: ["Builds credit history", "Usually stronger fraud protection", "Possible rewards"],
            watchFor: ["Easy to overspend", "Interest can be charged if you do not pay your balance by the due date"],
            roi: "More upside",
          },
          right: {
            title: "Debit",
            bestFor: "People who want spending tied to money already in the bank",
            pros: ["Simple", "Harder to spend money you do not have"],
            watchFor: ["Does not build credit", "Protections can be thinner"],
            roi: "More control",
          },
          decisionTitle: "Autopay",
          decisionHint:
            "If you have a credit card, turn on autopay so your card automatically pays the amount you choose by the due date. Autopay can help prevent missed payments, but you should still double-check your balance and pay the full statement balance when you can.",
        },
        takeaway:
          "Choose credit when you can manage it well. Choose debit when you want stronger spending control.",
      },
      {
        id: "credit-choice",
        type: "scenario",
        heading: "The right choice depends on the person",
        body:
          "The same payment method is not automatically right for everyone.",
        interaction: {
          prompt: "Who should usually begin with debit?",
          options: [
            {
              id: "credit-builder",
              label: "Pays in full and wants to build credit",
              response: `${creditBuilder.winner}: ${creditBuilder.reason}`,
              emphasis: "good",
            },
            {
              id: "debit-first",
              label: "Worries about debt and impulse spending",
              response: `${debitCalm.winner}: ${debitCalm.reason}`,
              emphasis: "best",
            },
          ],
        },
        takeaway: "Choose the tool you can use consistently without creating debt problems.",
      },
    ],
    quiz: [],
  },
  {
    id: "investing-101",
    title: "Investing Basics",
    topic: "Investing",
    summary: "Long-term investing is built on diversification, consistency, and time.",
    estimatedMinutes: 4,
    level: 4,
    hideJourneyRail: true,
    hideQuickFacts: true,
    hiddenRecapStepIds: ["invest-rule"],
    supportCardPosition: "after-stages",
    uniformStagePills: true,
    heroLabel: "Topic 04",
    heroHeadline: "For beginners, a diversified plan usually beats trying to pick winners.",
    heroSupport:
      "A broad ETF gives you many companies at once, lowers single-company risk, and is usually easier to manage than picking individual stocks.",
    pdfHighlight:
      "A strong beginner approach is to invest regularly, stay diversified, and leave long-term money invested through normal market ups and downs.",
    optionalLessonSections: [
      {
        eyebrow: "Optional note",
        title: "Wash sale rule and tax-loss harvesting",
        body:
          "Tax-loss harvesting means selling an investment at a loss to help offset taxable gains. The wash sale rule is one of the main rules that can interrupt that strategy.",
        items: [
          {
            title: "Tax-loss harvesting",
            text: "A loss may help reduce taxable gains if the tax rules allow it; this is the idea behind tax-loss harvesting, where investment losses can help lower the taxes owed on capital gains.",
          },
          {
            title: "Wash sale timing",
            text: "The wash sale rule can apply if you sell at a loss and buy the same or a substantially identical investment within 30 days before or after the sale.",
          },
          {
            title: "Plan carefully",
            text: "If the wash sale rule applies, you may not be able to use that loss right away, so tax-loss harvesting should be planned carefully instead of done randomly.",
          },
        ],
        takeaway:
          "Tax-loss harvesting is about using eligible investment losses to reduce taxes on gains, but the wash sale rule can delay that benefit if you buy back the same or a very similar investment too soon.",
      },
      {
        eyebrow: "Optional note",
        title: "What about day trading?",
        body:
          "Day trading means buying and selling investments within the same day to try to profit from short-term price changes. It can look exciting, but it is very risky and is not a strong beginner strategy.",
        items: [
          {
            title: "Most lose money",
            text: "One study of Brazilian equity futures day traders found that 97% of people who kept day trading for more than 300 days lost money.",
          },
          {
            title: "Success is rare",
            text: "In that same study, only 1.1% earned more than the Brazilian minimum wage, and only 0.5% earned more than the starting salary of a bank teller.",
          },
          {
            title: "High-risk habit",
            text: "FINRA (The Financial Industry Regulatory Authority) says day trading is extremely risky, and day traders should be prepared to lose all the money they use for day trading.",
          },
        ],
        takeaway:
          "Day trading can be successful for a small number of highly skilled traders, but the evidence shows most beginners are better served by diversified, long-term investing.",
        links: [
          {
            label: "Day trading study",
            href: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3423101",
          },
          {
            label: "FINRA day trading risks",
            href: "https://www.finra.org/investors/investing/investment-products/stocks/day-trading",
          },
          {
            label: "SEC day trading warning",
            href: "https://www.sec.gov/about/reports-publications/investor-publications/day-trading-your-dollars-at-risk",
          },
        ],
      },
    ],
    quickFacts: [
      { label: "Strong beginner default", value: "Broad ETF" },
      { label: "Main advantage", value: "Diversification" },
      { label: "Growth driver", value: "Compounding" },
    ],
    applicationHeadline: "Apply it: open your first brokerage account and make your first investment.",
    applicationSupport:
      "Use a trusted brokerage, fund the account with money you can leave invested, and practice placing a simple ETF or index fund order.",
    applicationResourcesTitle: "Practical resources",
    applicationResourcesIntro:
      "These resources can help you understand brokerage accounts, ETFs, and diversification before you invest.",
    applicationResources: [
      {
        title: "Opening a brokerage account",
        description: "Review what information you may need, what account decisions you may be asked to make, and how a brokerage account works before opening one.",
        label: "Account",
        links: [
          {
            label: "NerdWallet: Best Brokers",
            href: "https://www.nerdwallet.com/investing/best/online-brokers-for-beginners?msockid=1d5cdf9c6c50633f2cc7c9336d3f626b",
          },
          {
            label: "Investor.gov: How to Open a Brokerage Account",
            href: "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-43",
          },
          {
            label: "Fidelity: How to Open a Brokerage Account",
            href: "https://www.fidelity.com/learning-center/smart-money/how-to-open-a-brokerage-account",
          },
        ],
      },
      {
        title: "ETF and stock ideas",
        description: "Use these resources to compare ETFs, understand dividend stocks, and learn about long-term blue-chip stock examples.",
        label: "Investing",
        links: [
          {
            label: "Investor.gov: ETFs Guide",
            href: "https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-2",
          },
          {
            label: "Forbes: Best ETFs",
            href: "https://www.forbes.com/advisor/investing/best-etfs/",
          },
          {
            label: "Investopedia: ETF Strategies",
            href: "https://www.investopedia.com/articles/investing/090115/7-best-etf-trading-strategies-beginners.asp",
          },
          {
            label: "NerdWallet: Best ETFs",
            href: "https://www.nerdwallet.com/investing/learn/how-to-invest-in-etf-exchange-traded-fund?msockid=1d5cdf9c6c50633f2cc7c9336d3f626b",
          },
          {
            label: "U.S. News: Dividend Stocks",
            href: "https://money.usnews.com/investing/articles/best-dividend-stocks-to-buy-this-year",
          },
          {
            label: "Morningstar: Blue-Chip Stocks",
            href: "https://www.morningstar.com/stocks/10-best-blue-chip-stocks-buy-long-term",
          },
        ],
      },
      {
        title: "Start investing",
        description: "Use these resources for beginner-friendly ideas on how to start investing without overcomplicating the first step.",
        label: "Starter",
        links: [
          {
            label: "Investopedia: How to Start Investing",
            href: "https://www.investopedia.com/articles/basics/06/invest1000.asp",
          },
          {
            label: "YouTube: How to Invest for Beginners (Video)",
            href: "https://youtu.be/iCzBVWdNOeE?t=1080",
          },
        ],
      },
    ],
    applicationSteps: [
      {
        id: "invest-account-type",
        title: "Choose a taxable brokerage account for flexible investing",
        summary: "A brokerage account lets you buy investments such as ETFs, stocks, mutual funds, and other securities.",
        bullets: [
          "Use a taxable brokerage account when you want general investing flexibility",
          "Have basic personal information ready, such as identification, contact information, employment details, and bank information",
          "Read the account type carefully before submitting, because retirement accounts and taxable brokerage accounts have different rules",
        ],
      },
      {
        id: "invest-platform",
        title: "Open the account at a trusted brokerage",
        summary: "Fidelity, Vanguard, Schwab, and similar major brokerages guide you through the online account-opening steps.",
        bullets: [
          "Use the brokerage's official website or app, not a random advertisement or lookalike link",
          "Review fees, account minimums, available investments, and customer support before choosing",
          "Link your checking account only after you are sure you are on the real brokerage website",
        ],
      },
      {
        id: "invest-transfer",
        title: "Fund the account with money you can leave invested",
        summary: "Move money into the brokerage account only after you have emergency savings and do not need that cash soon.",
        bullets: [
          "Start with an amount that fits your budget, even if it is small",
          "Keep short-term bill money and emergency savings outside of the brokerage account",
          "Wait for the transfer to settle if the brokerage requires it before investing",
        ],
        note: "Do not invest money you may need soon for bills, emergencies, or near-term goals.",
      },
      {
        id: "invest-automation",
        title: "Place your first simple investment order",
        summary: "Inside a brokerage account, placing an order usually means searching for the investment, choosing an amount, reviewing the details, and submitting the order.",
        bullets: [
          "Search for the ETF or index fund ticker inside the brokerage account",
          "Choose the amount, review whether you are buying dollars or shares, and check the order type before submitting",
          "Review the confirmation screen carefully before placing the order",
          "Consider dollar-cost averaging, which means investing a set amount on a regular schedule instead of trying to perfectly time the market",
        ],
      },
    ],
    gameId: "etf-drift",
    prerequisiteId: "credit-debt",
    steps: [
      {
        id: "invest-core",
        type: "concept",
        heading: "For beginners, time is a major advantage",
        body:
          "Starting early and contributing regularly usually matter more than finding the perfect moment to invest.",
        bullets: [
          "Time matters more than short-term market timing",
          "Consistency matters more than predictions",
          "Long-term money can handle more market movement than emergency savings",
        ],
        metric: {
          label: "Best beginner move",
          value: "Start early",
          helper: "Even a small start can grow over time.",
        },
        takeaway: "A consistent long-term plan is usually more effective than trying to predict the market.",
      },
      {
        id: "invest-compare",
        type: "compare",
        heading: "ETFs vs individual stocks",
        body:
          "ETFs spread risk across many companies. Individual stocks depend much more on one company doing well.",
        comparison: {
          prompt: "Compare risk, effort, and diversification.",
          left: {
            title: "ETF",
            bestFor: "Beginners who want broad exposure",
            pros: [
              "Diversified",
              "Lower single-company risk",
              "A strong long-term starting point",
            ],
            watchFor: ["Still moves with the market", "Returns are not tied to one standout company"],
            roi: "Diversified",
          },
          right: {
            title: "Individual stock",
            bestFor: "People who want to research and accept sharper swings",
            pros: ["Higher upside if you are right", "More hands-on control"],
            watchFor: ["More risk", "More attention required"],
            roi: "Concentrated",
          },
          decisionHint:
            "If you are new to investing, a broad ETF is usually the stronger starting point.",
        },
        takeaway: "Diversification is one of the strongest tools a beginner can use.",
      },
      {
        id: "invest-capital-gains",
        type: "concept",
        heading: "Capital gains taxes",
        body:
          "Capital gains tax is the tax you may owe when you sell an investment for more than you paid. The profit is called a capital gain.",
        bullets: [
          "If you sell after holding for one year or less, the gain is usually short-term and taxed like regular income",
          "If you sell after holding for more than one year, the gain is usually long-term and may qualify for lower 0%, 15%, or 20% federal rates",
          "These brackets are based on taxable income and filing status, so your exact tax situation can vary",
        ],
        table: {
          caption: "2026 federal long-term capital gains tax rate chart",
          headers: ["Rate", "Single", "Married filing jointly", "Head of household"],
          rows: [
            ["0%", "Up to $49,450", "Up to $98,900", "Up to $66,200"],
            ["15%", "$49,451 to $545,500", "$98,901 to $613,700", "$66,201 to $579,600"],
            ["20%", "Over $545,500", "Over $613,700", "Over $579,600"],
          ],
        },
        metric: {
          label: "Key idea",
          value: "Selling an investment can create a tax event.",
          helper: "",
          tone: "gold",
        },
        takeaway:
          "Before selling an investment, remember that your real return is what you keep after taxes.",
      },
      {
        id: "invest-dividends",
        type: "concept",
        heading: "Dividends",
        body:
          "A dividend is money a company or fund pays to investors, usually from profits. Not every investment pays dividends.",
        bullets: [
          "You can often take dividends as cash or reinvest them to buy more shares",
          "Qualified dividends may get long-term capital gains tax rates, while ordinary dividends are usually taxed like regular income",
          "A high dividend does not automatically mean an investment is safe or better",
        ],
        takeaway:
          "Dividends can provide extra investment income, but they are not guaranteed in every stock and may still create taxes even when reinvested.",
      },
      {
        id: "invest-options",
        type: "concept",
        heading: "Buying or selling options",
        body:
          "Options are contracts that give someone the right to buy or sell an investment, such as a stock or ETF, at a set price by a certain date.",
        bullets: [
          "A call option is tied to the right to buy; a put option is tied to the right to sell",
          "If you buy an option and it expires worthless, you can lose the money you paid for the contract",
          "If you sell an option, you may take on an obligation, which can create much bigger risk than beginners expect",
          "Brokerages usually require special approval before you can trade options because they are advanced and risky",
        ],
        metric: {
          label: "Beginner default",
          value: "Learn first",
          helper: "Options can move fast and are not necessary for a simple long-term plan.",
          tone: "gold",
        },
        takeaway:
          "Options are advanced contracts to buy or sell an investment at a set price of your choice by a certain date, but they are not necessarily needed for a strong beginner portfolio.",
      },
      {
        id: "invest-rule",
        type: "action",
        heading: "Build the core before taking extra risk",
        body: "Start with diversified investments first. Add individual stocks later only if you understand the added risk.",
        bullets: [
          "Broad fund first",
          "Single stocks second, if at all",
          "Only invest money you can leave invested",
        ],
        metric: {
          label: "Core principle",
          value: "Diversify first",
          helper: "A steady base matters more than excitement.",
          tone: "gold",
        },
        takeaway: "A strong investing plan starts with diversification.",
      },
    ],
    quiz: [],
  },
  {
    id: "retirement-basics",
    title: "Roth IRA vs 401(k)",
    topic: "Retirement",
    summary: "Compare Roth IRA and 401(k) based on taxes, employer match, and your current situation.",
    estimatedMinutes: 4,
    level: 5,
    hideJourneyRail: true,
    hideQuickFacts: true,
    hiddenStepIds: ["retire-life"],
    supportCardPosition: "after-stages",
    uniformStagePills: true,
    heroLabel: "Topic 05",
    heroHeadline: "A Roth IRA and a 401(k) can both be strong choices, but the better first move depends on your setup.",
    heroSupport:
      "If your employer offers a 401(k) match, that is often the first priority. Without a match, a Roth IRA is often worth strong consideration for early-career savers.",
    pdfHighlight:
      "A Roth IRA uses after-tax contributions now, while a traditional 401(k) often lowers taxable income now and may include employer match.",
    optionalLessonSections: [
      {
        eyebrow: "Optional note",
        title: "Other Tax-Advantaged Accounts to Know",
        body:
          "Roth IRAs and 401(k)s are retirement accounts, but they are not the only accounts with tax advantages. HSAs and 529 plans are built for specific goals: health costs and education costs.",
        items: [
          {
            title: "HSA",
            text: "A Health Savings Account is generally for people enrolled in an HSA-eligible high-deductible health plan. Money in the account can be used for qualified medical expenses, and it can have tax advantages because contributions, growth, and qualified withdrawals may receive favorable tax treatment.",
          },
          {
            title: "529 College Savings Plan",
            text: "A 529 plan helps families save and invest for education costs. The money can grow over time, and withdrawals can be tax-advantaged when used for qualified education expenses.",
          },
          {
            title: "Use the right account for the right goal",
            text: "These accounts can be helpful, but they work best when the money is used for the purpose the account was designed for: medical expenses for an HSA and education expenses for a 529 plan.",
          },
        ],
        takeaway:
          "Tax-advantaged accounts can help money stretch further, but each one has rules about who can use it and what expenses qualify.",
      },
    ],
    quickFacts: [
      { label: "If a match exists", value: "Start with the 401(k)" },
      { label: "Early-career option", value: "Roth IRA" },
      { label: "Key difference", value: "Taxes now vs later" },
    ],
    applicationHeadline: "Apply it: choose the retirement account that fits your current job and tax situation.",
    applicationSupport:
      "Start with employer match, then choose the account and investment setup that you can maintain consistently.",
    applicationResourcesTitle: "Practical resources",
    applicationResourcesIntro:
      "These resources can help you compare Roth IRA and 401(k) basics, learn the tax differences, and check current contribution rules.",
    applicationResources: [
      {
        title: "Roth IRA basics",
        description: "Use this to understand how Roth IRAs work and how they differ from other IRA options.",
        label: "IRA",
        links: [
          {
            label: "IRS: Roth IRAs",
            href: "https://www.irs.gov/retirement-plans/roth-iras",
          },
          {
            label: "Investor.gov: IRAs",
            href: "https://www.investor.gov/introduction-investing/investing-basics/investment-accounts/tax-advantaged-accounts/retirement-savings/individual-retirement-accounts-iras",
          },
        ],
      },
      {
        title: "401(k) basics",
        description: "Review how workplace retirement plans work before you decide how to contribute.",
        label: "401(k)",
        links: [
          {
            label: "Investor.gov: 401(k) Plans",
            href: "https://www.investor.gov/additional-resources/retirement-toolkit/employer-sponsored-plans/traditional-and-roth-401k-plans",
          },
        ],
      },
      {
        title: "Contribution limits",
        description: "Check current IRS contribution limits before planning how much to contribute each year.",
        label: "Limits",
        links: [
          {
            label: "IRS: 401(k) Contribution Limits",
            href: "https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-401k-and-profit-sharing-plan-contribution-limits",
          },
        ],
      },
    ],
    applicationSteps: [
      {
        id: "retire-match",
        title: "Check whether your job offers a 401(k) match",
        summary: "This is often the first question because it can change the best starting order immediately.",
        bullets: [
          "Look in your benefits portal or ask HR",
          "Find out how much the company matches",
          "If match exists, learn the minimum contribution needed to get it",
        ],
        note: "An employer match is part of your compensation, so it is often the first retirement dollars to capture.",
      },
      {
        id: "retire-open",
        title: "Open the right account for your current setup",
        summary: "If you are early in your career with no match, a Roth IRA is often worth strong consideration. If you have a match, the 401(k) usually moves to the front.",
        bullets: [
          "Enroll in the workplace plan through your employer portal if using a 401(k)",
          "Open a Roth IRA at Vanguard, Fidelity, or Schwab if that account fits better",
          "Start with the account that matches your current situation best",
        ],
      },
      {
        id: "retire-choose",
        title: "Choose a simple investment inside the account",
        summary: "Opening the account is only the first step. The money also needs to be invested.",
        bullets: [
          "Look for a diversified ETF or index fund",
          "A target-date fund can be a beginner-friendly option in a 401(k)",
          "Avoid leaving retirement money sitting in cash by mistake",
        ],
      },
      {
        id: "retire-repeat",
        title: "Set recurring contributions and revisit once a year",
        summary: "Retirement investing works best when contributions are automatic and reviews are periodic.",
        bullets: [
          "Set a recurring transfer or payroll contribution",
          "Increase contributions when your income rises",
          "Review the account about once a year instead of constantly changing it",
        ],
      },
    ],
    gameId: "retirement-rally",
    prerequisiteId: "investing-101",
    steps: [
      {
        id: "retire-core",
        type: "concept",
        heading: "These accounts hold long-term investments",
        body:
          "The investments inside can be similar. The main differences are taxes, employer benefits, and account rules.",
        bullets: [
          "Roth IRA: taxes now, qualified withdrawals later are tax-free",
          "401(k): often lowers taxes now, taxes usually come later",
          "Employer match changes the math very quickly",
        ],
        metric: {
          label: "Main tradeoff",
          value: "Taxes now or later",
          helper: "Employer match can make the first step much clearer.",
        },
        takeaway: "Choose the account based on taxes, employer match, and your current situation.",
      },
      {
        id: "retire-compare",
        type: "compare",
        heading: "Roth IRA vs 401(k)",
        body: "Both accounts are useful. The best first move depends on income, taxes, and employer benefits.",
        comparison: {
          prompt: "Think match, tax bracket, and flexibility.",
          left: {
            title: "Roth IRA",
            bestFor: "Early-career people in lower tax brackets",
            pros: ["Tax-free qualified withdrawals", "Usually more investment choice", "Strong early-career fit"],
            watchFor: ["No employer match", "Lower contribution limit than a 401(k)"],
            roi: "Pay now",
          },
          right: {
            title: "401(k)",
            bestFor: "Workers with an employer match or higher current income",
            pros: ["Possible free employer match", "Higher contribution limit", "Can lower taxable income now"],
            watchFor: ["Plan menus can be limited", "Traditional withdrawals are usually taxed later"],
            roi: "Save now",
          },
          decisionHint:
            "If your employer offers a match, that is often the first place to contribute.",
        },
        takeaway: "Employer match can change the best starting order quickly.",
      },
      {
        id: "retire-life",
        type: "scenario",
        heading: "Different situations lead to different first choices",
        body: "The best starting account depends on income, taxes, and whether an employer match is available.",
        interaction: {
          prompt: "Which profile should probably start with the 401(k)?",
          options: [
            {
              id: "roth",
              label: "Part-time income, no match, lower taxes right now",
              response: `${rothStarter.winner}: ${rothStarter.reason}`,
              emphasis: "good",
            },
            {
              id: "match",
              label: "Full-time job with an employer match",
              response: `${employerMatchStarter.winner}: ${employerMatchStarter.reason}`,
              emphasis: "best",
            },
          ],
        },
        takeaway: "Retirement account choice should reflect your actual work and tax situation.",
      },
    ],
    quiz: [],
  },
];

export const gameCatalog: GameDefinition[] = [
  {
    id: "budget-blitz",
    title: "Budget Blitz",
    summary: "Catch the essentials, protect the savings lane, and do not let impulse drops hijack the month.",
    route: "/play/budget-blitz",
    unlockAfterModuleId: "budget-basics",
    estimatedMinutes: 3,
    tagline: "Arcade catcher",
    accent: "mint",
    goal: "Keep your monthly plan stable before random wants pile up.",
    controls: "Arrow keys or tap controls",
    resultHint: "Needs first, savings protected, wants kept in bounds.",
  },
  {
    id: "cash-crossing",
    title: "Savings Sprint",
    summary: "Collect coins, dodge obstacles, and compare regular savings with a high-yield savings account.",
    route: "/play/cash-crossing",
    unlockAfterModuleId: "save-smarter",
    estimatedMinutes: 3,
    tagline: "Timed savings dash",
    accent: "gold",
    goal: "Collect as much savings money as possible before the 45-second clock runs out.",
    controls: "Left or right controls",
    resultHint: "The same coin deposits grow differently when the HYSA compounds at a higher APY.",
  },
  {
    id: "credit-maze",
    title: "Credit Maze",
    summary: "Collect the credit habits that help your score while avoiding the mistakes that make credit expensive.",
    route: "/play/credit-maze",
    unlockAfterModuleId: "credit-debt",
    estimatedMinutes: 3,
    tagline: "Maze runner",
    accent: "ink",
    goal: "Finish with a healthier score by collecting strong credit habits and avoiding costly mistakes.",
    controls: "Arrow keys or tap controls",
    resultHint: "Credit works best when you pay on time and keep balances manageable.",
  },
  {
    id: "etf-drift",
    title: "Tax Trap",
    summary: "Make investing decisions while avoiding capital gains, wash sale, and tax-loss harvesting traps.",
    route: "/play/etf-drift",
    unlockAfterModuleId: "investing-101",
    estimatedMinutes: 4,
    tagline: "Investor tax game",
    accent: "mint",
    goal: "Finish with the highest after-tax value after five investing decisions.",
    controls: "Decision buttons",
    resultHint: "After-tax money matters more than growth before taxes.",
  },
  {
    id: "retirement-rally",
    title: "Tax Bucket Sort",
    summary: "Sort money goals into the account buckets built for health costs, education, retirement, spending, saving, and investing.",
    route: "/play/retirement-rally",
    unlockAfterModuleId: "retirement-basics",
    estimatedMinutes: 3,
    tagline: "Account matching",
    accent: "gold",
    goal: "Match each money goal to the account type designed for that purpose.",
    controls: "Click or tap cards",
    resultHint: "The right account depends on what the money is supposed to do.",
  },
];

export const budgetScenarios: BudgetScenario[] = [
  {
    id: "campus-hustle",
    title: "Campus hustle",
    monthlyIncome: 1200,
    storyline: "Part-time income, shared housing, and random late-night snack attacks.",
    challenge: "Leave room for savings without wrecking the basics.",
    fixedCosts: 620,
    profile: {
      savingsFocus: "medium",
      debtPriority: "low",
      maxNeeds: 60,
    },
  },
  {
    id: "commuter-balance",
    title: "Commuter grind",
    monthlyIncome: 2200,
    storyline: "School, transit, and a little credit card cleanup in the background.",
    challenge: "Keep debt moving down while covering life.",
    fixedCosts: 1240,
    profile: {
      savingsFocus: "medium",
      debtPriority: "high",
      maxNeeds: 58,
    },
  },
  {
    id: "first-job",
    title: "First full-time check",
    monthlyIncome: 3200,
    storyline: "New salary and immediate lifestyle-creep temptation.",
    challenge: "Keep future-you in the budget from the start.",
    fixedCosts: 1660,
    profile: {
      savingsFocus: "high",
      debtPriority: "medium",
      maxNeeds: 55,
    },
  },
];

export const investmentScenarios: InvestmentScenario[] = [
  {
    id: "starter",
    name: "Nia, the beginner",
    goal: "Long-term growth without daily stock stress",
    timeHorizonYears: 12,
    researchInterest: "low",
    riskTolerance: "medium",
    recommendedChoice: "ETF",
    rationale: "broad diversification lowers the pressure to guess right on one company.",
  },
  {
    id: "analyst",
    name: "Mason, the deep diver",
    goal: "A side account for concentrated bets and real research",
    timeHorizonYears: 8,
    researchInterest: "high",
    riskTolerance: "high",
    recommendedChoice: "Stock",
    rationale: "this person actually wants the hands-on, higher-volatility lane.",
  },
  {
    id: "busy-grad",
    name: "Priya, the busy grad",
    goal: "Steady growth while life is already busy",
    timeHorizonYears: 15,
    researchInterest: "low",
    riskTolerance: "medium",
    recommendedChoice: "ETF",
    rationale: "low-maintenance diversification fits better than a concentrated pick.",
  },
];

export const savingsMissions = [
  {
    id: "bills-buffer",
    title: "Bill buffer",
    horizon: "Money you may need this month",
    bestChoice: "Checking or regular savings",
    why: "Immediate bills care more about instant access than chasing every point of yield.",
  },
  {
    id: "emergency-fund",
    title: "Emergency fund",
    horizon: "Money that needs safety plus some interest",
    bestChoice: "HYSA",
    why: "HYSA is built for safe cash that should still do a little work.",
  },
  {
    id: "future-wealth",
    title: "Long runway goal",
    horizon: "Money for 10+ years from now",
    bestChoice: "Investing",
    why: "Long timelines can usually handle more ups and downs for better expected growth.",
  },
] as const;

export const quickChoiceCards = [
  {
    title: "Safe cash with better yield",
    answer: "HYSA",
    note: "Usually the default winner for parked emergency money.",
  },
  {
    title: "Best beginner investing lane",
    answer: "ETF",
    note: "Broad exposure with less single-stock stress.",
  },
  {
    title: "Employer match exists",
    answer: "401(k) first",
    note: "Free money changes the order fast.",
  },
  {
    title: "Need stronger spending guardrails",
    answer: "Debit",
    note: "Cash-based limits can be calmer when habits are still forming.",
  },
];
