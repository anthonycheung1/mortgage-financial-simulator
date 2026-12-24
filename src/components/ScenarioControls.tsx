import type { Scenario } from '../types/finance';

type ScenarioControlsProps = {
  scenario: Scenario;
  horizonMonths: number;
  onUpdateScenario: <K extends keyof Scenario>(field: K, value: Scenario[K]) => void;
  onHorizonChange: (months: number) => void;
  onReset: () => void;
};

function parseNumberInput(raw: string, fallback = 0): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function ScenarioControls({
  scenario,
  horizonMonths,
  onUpdateScenario,
  onHorizonChange,
  onReset,
}: ScenarioControlsProps) {
  return (
    <section aria-label="Scenario controls" className="controls-panel">
      <label>
        Rate change (percentage points): {scenario.annualRateChange.toFixed(2)}
        <input
          type="range"
          min={-3}
          max={4}
          step={0.25}
          value={scenario.annualRateChange}
          onChange={(e) => onUpdateScenario('annualRateChange', parseNumberInput(e.target.value))}
        />
      </label>

      <label>
        Monthly PPOR offset top-up ($):
        <input
          type="number"
          min={0}
          step={100}
          value={scenario.monthlyOffsetContribution}
          onChange={(e) => onUpdateScenario('monthlyOffsetContribution', Math.max(0, parseNumberInput(e.target.value, 0)))}
        />
      </label>

      <label>
        Monthly expense change ($):
        <input
          type="number"
          step={100}
          value={scenario.monthlyExpenseChange}
          onChange={(e) => onUpdateScenario('monthlyExpenseChange', parseNumberInput(e.target.value, 0))}
        />
      </label>

      <label>
        Horizon (months)
        <select
          value={horizonMonths}
          onChange={(e) => onHorizonChange(parseNumberInput(e.target.value))}
        >
          <option value={60}>5 years (60m)</option>
          <option value={120}>10 years (120m)</option>
          <option value={240}>20 years (240m)</option>
          <option value={360}>30 years (360m)</option>
        </select>
      </label>

      <button type="button" onClick={onReset}>
        Reset Demo Data
      </button>

      <p className="domain-note">
        Extra monthly offset top-ups apply to PPOR (<code>loans[0]</code>). All projections are illustrative and not financial advice.
      </p>
    </section>
  );
}