import { describe, expect, it, vi } from 'vitest';
import type { Employment, Expense, FinancialState, Scenario } from '../types/finance';
import {
  annualEmployerSuper,
  annualGrossIncome,
  annualIncomeTax,
  annualMedicareLevy,
  annualNetIncome,
  calculateMonthlyInterest,
  projectScenario,
  toMonthlyExpense,
} from '../utils/calculations';

const baseScenario: Scenario = {
  id: 'baseline',
  name: 'Baseline',
  annualRateChange: 0,
  salaryGrowthChange: 0,
  monthlyExpenseChange: 0,
  monthlyOffsetContribution: 500,
};

function makeState(overrides?: Partial<FinancialState>): FinancialState {
  return {
    employment: [
      {
        id: 'emp-1',
        name: 'Analyst',
        frequency: 'annual',
        rate: 100000,
        hoursPerWeek: 38,
        daysPerWeek: 5,
        weeksPerYear: 52,
        salaryGrowth: 3,
        employerSuperRate: 12,
      },
    ],
    mortgages: [
      {
        id: 'loan-ppor',
        propertyName: 'Campsie',
        principal: 600000,
        offset: 100000,
        annualRate: 6.12,
        monthlyRepayment: 3600,
        extraMonthlyRepayment: 0,
      },
      {
        id: 'loan-inv',
        propertyName: 'Auburn',
        principal: 450000,
        offset: 10000,
        annualRate: 6.45,
        monthlyRepayment: 2800,
        extraMonthlyRepayment: 0,
      },
    ],
    expenses: [
      { id: 'exp-1', name: 'Groceries', amount: 300, frequency: 'weekly' },
    ],
    scenario: { ...baseScenario },
    ...overrides,
  };
}

describe('toMonthlyExpense', () => {
  it('normalises weekly, fortnightly, monthly, and annual expenses', () => {
    const weekly: Expense = { id: '1', name: 'Groceries', amount: 300, frequency: 'weekly' };
    const fortnightly: Expense = { id: '2', name: 'Utilities', amount: 240, frequency: 'fortnightly' };
    const monthly: Expense = { id: '3', name: 'Internet', amount: 90, frequency: 'monthly' };
    const annually: Expense = { id: '4', name: 'Council', amount: 2400, frequency: 'annually' };

    expect(toMonthlyExpense(weekly)).toBeCloseTo(300 * 52 / 12, 6);
    expect(toMonthlyExpense(fortnightly)).toBeCloseTo(240 * 26 / 12, 6);
    expect(toMonthlyExpense(monthly)).toBe(90);
    expect(toMonthlyExpense(annually)).toBe(200);
  });

  it('warns and returns 0 for an unexpected frequency', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const invalid = { id: 'bad', name: 'Odd', amount: 100, frequency: 'quarterly' } as unknown as Expense;

    expect(toMonthlyExpense(invalid)).toBe(0);
    expect(warnSpy).toHaveBeenCalledOnce();
    warnSpy.mockRestore();
  });
});

describe('income and super helpers', () => {
  it('calculates annual gross income across frequencies', () => {
    const annualJob: Employment = {
      id: '1', name: 'Analyst', frequency: 'annual', rate: 100000,
      hoursPerWeek: 38, daysPerWeek: 5, weeksPerYear: 52, salaryGrowth: 3, employerSuperRate: 12,
    };
    const hourlyJob: Employment = {
      id: '2', name: 'Tutor', frequency: 'hourly', rate: 50,
      hoursPerWeek: 10, daysPerWeek: 2, weeksPerYear: 48, salaryGrowth: 0, employerSuperRate: 12,
    };
    const dailyJob: Employment = {
      id: '3', name: 'Contractor', frequency: 'daily', rate: 800,
      hoursPerWeek: 40, daysPerWeek: 5, weeksPerYear: 46, salaryGrowth: 0, employerSuperRate: 12,
    };

    expect(annualGrossIncome(annualJob)).toBe(100000);
    expect(annualGrossIncome(hourlyJob)).toBe(24000);
    expect(annualGrossIncome(dailyJob)).toBe(184000);
  });

  it('calculates employer super using percentage-point convention', () => {
    const job: Employment = {
      id: '1', name: 'Analyst', frequency: 'annual', rate: 100000,
      hoursPerWeek: 38, daysPerWeek: 5, weeksPerYear: 52, salaryGrowth: 3, employerSuperRate: 12,
    };

    expect(annualEmployerSuper(job)).toBeCloseTo(12000, 6);
  });
});

describe('Australian tax and net income helpers', () => {
  it('handles 2026-27 bracket boundaries', () => {
    expect(annualIncomeTax(0)).toBe(0);
    expect(annualIncomeTax(18200)).toBe(0);
    expect(annualIncomeTax(45000)).toBeCloseTo(4020, 6);
    expect(annualIncomeTax(100000)).toBeCloseTo(4020 + (100000 - 45000) * 0.3, 6);
    expect(annualIncomeTax(135000)).toBeCloseTo(31020, 6);
    expect(annualIncomeTax(190000)).toBeCloseTo(51370, 6);
    expect(annualIncomeTax(220000)).toBeCloseTo(51370 + 30000 * 0.45, 6);
  });

  it('calculates Medicare levy and net income', () => {
    expect(annualMedicareLevy(-5000)).toBe(0);
    expect(annualMedicareLevy(100000)).toBeCloseTo(2000, 6);
    expect(annualNetIncome(100000)).toBeCloseTo(100000 - 20520 - 2000, 6);
  });
});

describe('calculateMonthlyInterest', () => {
  it('uses effective balance and clamps negative rates to zero', () => {
    expect(calculateMonthlyInterest(600000, 100000, 6.12, baseScenario)).toBeCloseTo(500000 * 0.0612 / 12, 6);
    expect(calculateMonthlyInterest(100000, 150000, 6.12, baseScenario)).toBe(0);

    const rateCut: Scenario = { ...baseScenario, annualRateChange: -10 };
    expect(calculateMonthlyInterest(600000, 0, 6.12, rateCut)).toBe(0);
  });
});

describe('projectScenario', () => {
  it('returns N monthly snapshots without mutating input state', () => {
    const state = makeState();
    const originalFirstPrincipal = state.mortgages[0].principal;
    const originalFirstOffset = state.mortgages[0].offset;

    const points = projectScenario(state, 3);

    expect(points).toHaveLength(3);
    expect(points.map((p) => p.month)).toEqual([1, 2, 3]);
    expect(points[0].label).toBe('Month 1');
    expect(points[0].offsetBalance).toBe(110500); // $100k + $10k + $500 PPOR top-up
    expect(points[2].interestPaid).toBeGreaterThanOrEqual(points[0].interestPaid);

    expect(state.mortgages[0].principal).toBe(originalFirstPrincipal);
    expect(state.mortgages[0].offset).toBe(originalFirstOffset);
  });

  it('caps offset contributions at remaining principal and floors loan balance at zero', () => {
    const state = makeState({
      mortgages: [
        {
          id: 'loan-small',
          propertyName: 'Small',
          principal: 2000,
          offset: 1800,
          annualRate: 6,
          monthlyRepayment: 5000,
          extraMonthlyRepayment: 0,
        },
      ],
      scenario: { ...baseScenario, monthlyOffsetContribution: 1000 },
    });

    const [month1] = projectScenario(state, 1);

    expect(month1.loanBalance).toBe(0);
    expect(month1.offsetBalance).toBe(1800); // principal hit 0, so no extra offset added
    expect(month1.netDebt).toBe(0);
  });
});