import './App.css';
import { useFinancialState } from './hooks/useFinancialState';
import { BaselineEditor } from './components/BaselineEditor';
import { SummaryCards } from './components/SummaryCards';
import { ScenarioControls } from './components/ScenarioControls';
import { ProjectionTable } from './components/ProjectionTable';

export function App() {
  const {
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
  } = useFinancialState();

  const finalPoint = projections[projections.length - 1];

  return (
    <main className="app-shell">
      <header>
        <h1>Mortgage &amp; Financial Planning Simulator</h1>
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

      <BaselineEditor
        state={state}
        onUpdateEmployment={updatePrimaryEmployment}
        onUpdateMortgage={updatePrimaryMortgage}
        onUpdateExpenseAmount={updateExpenseAmount}
      />

      <ProjectionTable
        projections={projections}
        horizonMonths={horizonMonths}
      />
    </main>
  );
}

export default App;