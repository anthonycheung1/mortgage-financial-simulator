import { describe, expect, it, beforeEach } from 'vitest';
import { render, fireEvent, screen } from '@testing-library/react';
import { useFinancialState } from './useFinancialState';
import { demoState } from '../data/demoState';

const STORAGE_KEY = 'mortgage-simulator:financial-state:v1';

function HookHarness() {
  const api = useFinancialState();
  const primaryLoan = api.state.mortgages[0];
  const primaryJob = api.state.employment[0];

  return (
    <div>
      <span data-testid="principal">{primaryLoan?.principal ?? 0}</span>
      <span data-testid="offset-topup">{api.state.scenario.monthlyOffsetContribution}</span>
      <span data-testid="expense-change">{api.state.scenario.monthlyExpenseChange}</span>
      <span data-testid="rate">{primaryJob?.rate ?? 0}</span>
      <span data-testid="horizon">{api.horizonMonths}</span>
      <span data-testid="projection-count">{api.projections.length}</span>
      <span data-testid="total-principal">{api.totals.totalPrincipal}</span>
      <span data-testid="total-offset">{api.totals.totalOffset}</span>
      <span data-testid="net-debt">{api.totals.netDebt}</span>

      <button
        type="button"
        onClick={() => api.updatePrimaryMortgage('principal', -50000)}
      >
        Clamp Principal
      </button>
      <button
        type="button"
        onClick={() => api.updatePrimaryMortgage('principal', Number.NaN)}
      >
        NaN Principal
      </button>
      <button
        type="button"
        onClick={() => api.updateScenario('monthlyOffsetContribution', -250)}
      >
        Clamp Top-Up
      </button>
      <button
        type="button"
        onClick={() => api.updateScenario('monthlyExpenseChange', -500)}
      >
        Lower Expenses
      </button>
      <button
        type="button"
        onClick={() => api.updatePrimaryEmployment('rate', 165000)}
      >
        Update Rate
      </button>
      <button
        type="button"
        onClick={() => api.setHorizonMonths(120)}
      >
        Set 120m Horizon
      </button>
      <button type="button" onClick={api.resetDemoState}>
        Reset
      </button>
    </div>
  );
}

describe('useFinancialState baseline editing, sanitisation, and persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('clamps negative baseline principal and scenario offset top-ups to 0', () => {
    render(<HookHarness />);

    fireEvent.click(screen.getByText('Clamp Principal'));
    fireEvent.click(screen.getByText('Clamp Top-Up'));

    expect(screen.getByTestId('principal').textContent).toBe('0');
    expect(screen.getByTestId('offset-topup').textContent).toBe('0');
  });

  it('sanitises non-finite principal updates without throwing', () => {
    render(<HookHarness />);

    fireEvent.click(screen.getByText('NaN Principal'));

    const principal = Number(screen.getByTestId('principal').textContent);
    expect(Number.isFinite(principal)).toBe(true);
    expect(principal).toBeGreaterThanOrEqual(0);
  });

  it('allows negative monthlyExpenseChange while clamping offset top-ups', () => {
    render(<HookHarness />);

    fireEvent.click(screen.getByText('Lower Expenses'));
    fireEvent.click(screen.getByText('Clamp Top-Up'));

    expect(screen.getByTestId('expense-change').textContent).toBe('-500');
    expect(screen.getByTestId('offset-topup').textContent).toBe('0');
  });

  it('keeps derived netDebt aligned with totalPrincipal minus totalOffset', () => {
    render(<HookHarness />);

    fireEvent.click(screen.getByText('Clamp Principal'));

    const totalPrincipal = Number(screen.getByTestId('total-principal').textContent);
    const totalOffset = Number(screen.getByTestId('total-offset').textContent);
    const netDebt = Number(screen.getByTestId('net-debt').textContent);

    expect(netDebt).toBe(totalPrincipal - totalOffset);
  });

  it('updates projection length when horizonMonths changes', () => {
    render(<HookHarness />);

    fireEvent.click(screen.getByText('Set 120m Horizon'));

    expect(screen.getByTestId('horizon').textContent).toBe('120');
    expect(screen.getByTestId('projection-count').textContent).toBe('120');
  });

  it('falls back to demoState when localStorage contains malformed JSON or wrong shape', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json');
    render(<HookHarness />);

    const expectedRate = String(demoState.employment[0]?.rate ?? 0);
    expect(screen.getByTestId('rate').textContent).toBe(expectedRate);

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ unexpected: true }));
    render(<HookHarness />);

    expect(screen.getAllByTestId('rate')[1]?.textContent).toBe(expectedRate);
  });

  it('persists edits to localStorage and clears overrides on resetDemoState', () => {
    const { unmount } = render(<HookHarness />);

    fireEvent.click(screen.getByText('Update Rate'));
    expect(screen.getByTestId('rate').textContent).toBe('165000');

    unmount();

    render(<HookHarness />);
    expect(screen.getByTestId('rate').textContent).toBe('165000');

    fireEvent.click(screen.getByText('Reset'));

    const expectedRate = String(demoState.employment[0]?.rate ?? 0);
    expect(screen.getByTestId('rate').textContent).toBe(expectedRate);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});