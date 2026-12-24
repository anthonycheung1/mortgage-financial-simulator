import { useCallback, useEffect, useMemo, useState } from 'react';
import { demoState } from '../data/demoState';
import type { Employment, Expense, FinancialState, Mortgage, Scenario } from '../types/finance';
import { annualGrossIncome, annualNetIncome, projectScenario, toMonthlyExpense } from '../utils/calculations';

const STORAGE_KEY = 'mortgage-simulator:financial-state:v1';
const HORIZON_STORAGE_KEY = 'mortgage-simulator:horizon-months:v1';
const ALLOWED_HORIZONS = new Set([60, 120, 240, 360]);

function sanitiseFiniteNumber(value: unknown, fallback: number, min?: number): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return min !== undefined ? Math.max(min, parsed) : parsed;
}

function cloneDemoState(): FinancialState {
  return structuredClone(demoState);
}

function isValidStoredState(raw: unknown): raw is FinancialState {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<FinancialState>;
  return (
    Array.isArray(candidate.employment) &&
    Array.isArray(candidate.mortgages) &&
    Array.isArray(candidate.expenses) &&
    Boolean(candidate.scenario && typeof candidate.scenario === 'object')
  );
}

function loadInitialState(): FinancialState {
  const fallback = cloneDemoState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidStoredState(parsed)) return fallback;

    return {
      employment: parsed.employment.map((job) => ({
        ...job,
        rate: sanitiseFiniteNumber(job.rate, 0, 0),
        hoursPerWeek: sanitiseFiniteNumber(job.hoursPerWeek, 38, 0),
        daysPerWeek: sanitiseFiniteNumber(job.daysPerWeek, 5, 0),
        weeksPerYear: sanitiseFiniteNumber(job.weeksPerYear, 48, 0),
        salaryGrowth: sanitiseFiniteNumber(job.salaryGrowth, 0),
        employerSuperRate: sanitiseFiniteNumber(job.employerSuperRate, 0, 0),
      })),
      mortgages: parsed.mortgages.map((loan) => ({
        ...loan,
        principal: sanitiseFiniteNumber(loan.principal, 0, 0),
        offset: sanitiseFiniteNumber(loan.offset, 0, 0),
        annualRate: sanitiseFiniteNumber(loan.annualRate, 0, 0),
        monthlyRepayment: sanitiseFiniteNumber(loan.monthlyRepayment, 0, 0),
        extraMonthlyRepayment: sanitiseFiniteNumber(loan.extraMonthlyRepayment, 0, 0),
      })),
      expenses: parsed.expenses.map((expense) => ({
        ...expense,
        amount: sanitiseFiniteNumber(expense.amount, 0, 0),
      })),
      scenario: {
        ...fallback.scenario,
        ...parsed.scenario,
        annualRateChange: sanitiseFiniteNumber(parsed.scenario.annualRateChange, 0),
        salaryGrowthChange: sanitiseFiniteNumber(parsed.scenario.salaryGrowthChange, 0),
        monthlyExpenseChange: sanitiseFiniteNumber(parsed.scenario.monthlyExpenseChange, 0),
        monthlyOffsetContribution: sanitiseFiniteNumber(
          parsed.scenario.monthlyOffsetContribution,
          0,
          0
        ),
      },
    };
  } catch {
    return fallback;
  }
}

function loadInitialHorizon(): number {
  try {
    const raw = window.localStorage.getItem(HORIZON_STORAGE_KEY);
    const parsed = Number(raw);
    return ALLOWED_HORIZONS.has(parsed) ? parsed : 360;
  } catch {
    return 360;
  }
}

function computeTotals(state: FinancialState) {
  const grossAnnual = state.employment.reduce((sum, job) => sum + annualGrossIncome(job), 0);
  const netAnnual = state.employment.reduce((sum, job) => sum + annualNetIncome(annualGrossIncome(job)), 0);
  const baselineMonthlyExpenses = state.expenses.reduce((sum, expense) => sum + toMonthlyExpense(expense), 0);
  const monthlyExpenses = Math.max(0, baselineMonthlyExpenses + state.scenario.monthlyExpenseChange);
  const totalPrincipal = state.mortgages.reduce((sum, loan) => sum + loan.principal, 0);
  const totalOffset = state.mortgages.reduce((sum, loan) => sum + loan.offset, 0);
  const netDebt = Math.max(0, totalPrincipal - totalOffset);

  return {
    grossAnnual,
    netAnnual,
    baselineMonthlyExpenses,
    monthlyExpenses,
    totalPrincipal,
    totalOffset,
    netDebt,
  };
}

export function useFinancialState() {
  const [state, setState] = useState<FinancialState>(loadInitialState);
  const [horizonMonths, setHorizonMonthsState] = useState<number>(loadInitialHorizon);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota or private-browsing storage errors.
    }
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HORIZON_STORAGE_KEY, String(horizonMonths));
    } catch {
      // Ignore quota or private-browsing storage errors.
    }
  }, [horizonMonths]);

  const setHorizonMonths = useCallback((months: number) => {
    const safe = sanitiseFiniteNumber(months, 360);
    setHorizonMonthsState(ALLOWED_HORIZONS.has(safe) ? safe : 360);
  }, []);

  const updateScenario = useCallback(
    <K extends keyof Scenario>(field: K, value: Scenario[K]) => {
      setState((prev) => {
        let nextValue: Scenario[K] = value;
        if (field === 'monthlyOffsetContribution') {
          nextValue = sanitiseFiniteNumber(value, 0, 0) as Scenario[K];
        } else if (
          field === 'annualRateChange' ||
          field === 'salaryGrowthChange' ||
          field === 'monthlyExpenseChange'
        ) {
          nextValue = sanitiseFiniteNumber(value, 0) as Scenario[K];
        }
        return {
          ...prev,
          scenario: {
            ...prev.scenario,
            [field]: nextValue,
          },
        };
      });
    },
    []
  );

  const updatePrimaryEmployment = useCallback(
    <K extends keyof Employment>(field: K, value: Employment[K]) => {
      setState((prev) => {
        if (prev.employment.length === 0) return prev;
        const [first, ...rest] = prev.employment;
        const updatedFirst: Employment = {
          ...first,
          [field]:
            field === 'rate'
              ? sanitiseFiniteNumber(value, 0, 0)
              : field === 'hoursPerWeek' ||
                  field === 'daysPerWeek' ||
                  field === 'weeksPerYear'
                ? sanitiseFiniteNumber(value, 0, 0)
                : field === 'employerSuperRate'
                  ? sanitiseFiniteNumber(value, 0, 0)
                  : field === 'salaryGrowth'
                    ? sanitiseFiniteNumber(value, 0)
                    : value,
        };
        return {
          ...prev,
          employment: [updatedFirst, ...rest],
        };
      });
    },
    []
  );

  const updatePrimaryMortgage = useCallback(
    <K extends keyof Mortgage>(field: K, value: Mortgage[K]) => {
      setState((prev) => {
        if (prev.mortgages.length === 0) return prev;
        const [first, ...rest] = prev.mortgages;
        const updatedFirst: Mortgage = {
          ...first,
          [field]:
            field === 'principal' ||
            field === 'offset' ||
            field === 'annualRate' ||
            field === 'monthlyRepayment' ||
            field === 'extraMonthlyRepayment'
              ? sanitiseFiniteNumber(value, 0, 0)
              : value,
        };
        return {
          ...prev,
          mortgages: [updatedFirst, ...rest],
        };
      });
    },
    []
  );

  const updateExpenseAmount = useCallback((expenseId: string, amount: number) => {
    const safeAmount = sanitiseFiniteNumber(amount, 0, 0);
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((expense: Expense) =>
        expense.id === expenseId ? { ...expense, amount: safeAmount } : expense
      ),
    }));
  }, []);

  const resetDemoState = useCallback(() => {
    const fresh = cloneDemoState();
    setState(fresh);
    setHorizonMonthsState(360);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(HORIZON_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors.
    }
  }, []);

  const totals = useMemo(() => computeTotals(state), [state]);
  const projections = useMemo(
    () => projectScenario(state, horizonMonths),
    [state, horizonMonths]
  );

  return {
    state,
    horizonMonths,
    setHorizonMonths,
    updateScenario,
    updatePrimaryEmployment,
    updatePrimaryMortgage,
    updateExpenseAmount,
    resetDemoState,
    totals,
    projections,
  };
}