import { useFinancialState } from './hooks/useFinancialState';
import { SummaryCards } from './components/SummaryCards';
import { ScenarioControls } from './components/ScenarioControls';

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

      <ScenarioControls 
        scenario={state.scenario}
        horizonMonths={horizonMonths}
        onUpdateScenario={updateScenario}
        onHorizonChange={setHorizonMonths}
        onReset={resetDemoState}
      />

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