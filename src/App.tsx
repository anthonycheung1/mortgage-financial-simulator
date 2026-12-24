import { useFinancialState } from './hooks/useFinancialState';
import { SummaryCards } from './components/SummaryCards';

export function App() {
  const {
    state,
    horizonMonths,
    setHorizonMonths,
    updateScenario,
    resetDemoState,
    totals,
    projections,
  } = useFinancialState();

  const finalPoint = projections[projections.length - 1];

  return (
    <main className="app-shell">
      <header>
        <h1>Mortgage &amp; Financial Planning Simulator</h1>
        <button type="button" onClick={resetDemoState}>
          Reset Demo Data
        </button>
      </header>

      <section aria-label="Scenario controls">
        <label>
          Rate change (percentage points): {state.scenario.annualRateChange.toFixed(2)}
          <input
            type="range"
            min={-3}
            max={4}
            step={0.25}
            value={state.scenario.annualRateChange}
            onChange={(e) => updateScenario('annualRateChange', Number(e.target.value))}
          />
        </label>

        <label>
          Monthly PPOR offset top-up ($):
          <input
            type="number"
            min={0}
            step={100}
            value={state.scenario.monthlyOffsetContribution}
            onChange={(e) => updateScenario('monthlyOffsetContribution', Number(e.target.value))}
          />
        </label>

        <label>
          Monthly expense change ($):
          <input
            type="number"
            step={100}
            value={state.scenario.monthlyExpenseChange}
            onChange={(e) => updateScenario('monthlyExpenseChange', Number(e.target.value))}
          />
        </label>

        <label>
          Horizon (months)
          <select
            value={horizonMonths}
            onChange={(e) => setHorizonMonths(Number(e.target.value))}
          >
            <option value={60}>5 years (60m)</option>
            <option value={120}>10 years (120m)</option>
            <option value={240}>20 years (240m)</option>
            <option value={360}>30 years (360m)</option>
          </select>
        </label>
      </section>

      <SummaryCards
        grossAnnual={totals.grossAnnual}
        netAnnual={totals.netAnnual}
        monthlyExpenses={totals.monthlyExpenses}
        totalPrincipal={totals.totalPrincipal}
        totalOffset={totals.totalOffset}
        netDebt={totals.netDebt}
        projectedInterest={finalPoint ? finalPoint.interestPaid : 0}
        horizonMonths={horizonMonths}
      />
    </main>
  );
}

export default App;