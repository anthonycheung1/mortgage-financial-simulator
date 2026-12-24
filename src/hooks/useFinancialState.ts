import { useMemo, useState } from 'react';
import { demoState } from '../data/demoState';
import { annualGrossIncome, annualNetIncome, toMonthlyExpense, projectScenario } from '../utils/calculations';
import type { FinancialState, ProjectionPoint, Scenario } from '../types/finance';

export function useFinancialState(initialState: FinancialState = demoState) {
  const [state, setState] = useState<FinancialState>(initialState);
  const [horizonMonths, setHorizonMonths] = useState<number>(360); // Use a 30-year projection by default.

  function updateScenario<K extends keyof Scenario>(field: K, value: Scenario[K]) {
    setState((prev) => ({
      ...prev,
      scenario: {
        ...prev.scenario,
        [field]: value,
      },
    }));
  }

  function resetDemoState() {
    setState(initialState);
    setHorizonMonths(360);
  }

  const totals = useMemo(() => {
    const grossAnnual = state.employment.reduce((sum, job) => sum + annualGrossIncome(job), 0);
    const netAnnual = annualNetIncome(grossAnnual);
    const baseMonthlyExpenses = state.expenses.reduce((sum, exp) => sum + toMonthlyExpense(exp), 0);
    const monthlyExpenses = Math.max(0, baseMonthlyExpenses + state.scenario.monthlyExpenseChange);
    const totalPrincipal = state.mortgages.reduce((sum, m) => sum + m.principal, 0);
    const totalOffset = state.mortgages.reduce((sum, m) => sum + m.offset, 0);

    return {
      grossAnnual,
      netAnnual,
      monthlyExpenses,
      totalPrincipal,
      totalOffset,
      netDebt: Math.max(0, totalPrincipal - totalOffset),
    };
  }, [state]);

  const projections: ProjectionPoint[] = useMemo(
    () => projectScenario(state, horizonMonths),
    [state, horizonMonths],
  );

  return {
    state,
    horizonMonths,
    setHorizonMonths,
    updateScenario,
    resetDemoState,
    totals,
    projections,
  };
}