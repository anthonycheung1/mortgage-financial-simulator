import { useState } from 'react';
import type { Employment, FinancialState, Mortgage } from '../types/finance';

type BaselineEditorProps = {
  state: FinancialState;
  onUpdateEmployment: <K extends keyof Employment>(field: K, value: Employment[K]) => void;
  onUpdateMortgage: <K extends keyof Mortgage>(field: K, value: Mortgage[K]) => void;
  onUpdateExpenseAmount: (expenseId: string, amount: number) => void;
};

function parseFinite(raw: string, fallback = 0): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatAud(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function BaselineEditor({
  state,
  onUpdateEmployment,
  onUpdateMortgage,
  onUpdateExpenseAmount,
}: BaselineEditorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const primaryJob = state.employment[0];
  const primaryLoan = state.mortgages[0];

  return (
    <section aria-label="Baseline profile editor" className="baseline-panel">
      <div className="baseline-header">
        <div>
          <h2>Baseline Profile (Seeded from Demo Fixture)</h2>
          <p className="table-meta">
            Changes persist locally in this browser; Reset Demo Data clears overrides.
          </p>
        </div>

        <button
          type="button"
          className="secondary-btn"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          {isOpen ? 'Hide Baseline Editor' : 'Edit Baseline Profile'}
        </button>
      </div>

      <dl className="baseline-grid">
        <div>
          <dt>Primary Income</dt>
          <dd className="num">
            {primaryJob ? `${formatAud(primaryJob.rate)} / ${primaryJob.frequency}` : 'None'}
          </dd>
        </div>
        <div>
          <dt>Primary Loan (PPOR)</dt>
          <dd className="num">
            {primaryLoan ? formatAud(primaryLoan.principal) : formatAud(0)}
          </dd>
        </div>
        <div>
          <dt>PPOR Offset Balance</dt>
          <dd className="num">
            {primaryLoan ? formatAud(primaryLoan.offset) : formatAud(0)}
          </dd>
        </div>
        <div>
          <dt>Expense Categories</dt>
          <dd className="num">{state.expenses.length}</dd>
        </div>
      </dl>

      {isOpen && (
        <div className="baseline-editor-grid">
          {primaryJob && (
            <fieldset className="editor-group">
              <legend>Primary Employment ({primaryJob.name})</legend>
              <label>
                Base rate ({primaryJob.frequency})
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={primaryJob.rate}
                  onChange={(e) =>
                    onUpdateEmployment('rate', Math.max(0, parseFinite(e.target.value, 0)))
                  }
                />
              </label>
              <label>
                Salary growth (%)
                <input
                  type="number"
                  step={0.25}
                  value={primaryJob.salaryGrowth}
                  onChange={(e) =>
                    onUpdateEmployment('salaryGrowth', parseFinite(e.target.value, 0))
                  }
                />
              </label>
            </fieldset>
          )}

          {primaryLoan && (
            <fieldset className="editor-group">
              <legend>Primary Mortgage ({primaryLoan.propertyName})</legend>
              <label>
                Principal ($)
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={primaryLoan.principal}
                  onChange={(e) =>
                    onUpdateMortgage('principal', Math.max(0, parseFinite(e.target.value, 0)))
                  }
                />
              </label>
              <label>
                Offset balance ($)
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={primaryLoan.offset}
                  onChange={(e) =>
                    onUpdateMortgage('offset', Math.max(0, parseFinite(e.target.value, 0)))
                  }
                />
              </label>
              <label>
                Annual rate (%)
                <input
                  type="number"
                  min={0}
                  step={0.05}
                  value={primaryLoan.annualRate}
                  onChange={(e) =>
                    onUpdateMortgage('annualRate', Math.max(0, parseFinite(e.target.value, 0)))
                  }
                />
              </label>
            </fieldset>
          )}

          <fieldset className="editor-group">
            <legend>Baseline Expenses</legend>
            {state.expenses.map((expense) => (
              <label key={expense.id}>
                {expense.name} ({expense.frequency})
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={expense.amount}
                  onChange={(e) =>
                    onUpdateExpenseAmount(expense.id, Math.max(0, parseFinite(e.target.value, 0)))
                  }
                />
              </label>
            ))}
          </fieldset>
        </div>
      )}
    </section>
  );
}