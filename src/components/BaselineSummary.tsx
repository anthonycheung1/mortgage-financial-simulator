import type { Expense, FinancialState } from '../types/finance';

type BaselineSummaryProps = {
  state: FinancialState;
};

function formatAud(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    maximumFractionDigits: 0,
  }).format(safe);
}

function toMonthlyExpense(expense: Expense): number {
  switch (expense.frequency) {
    case 'weekly':
      return (expense.amount * 52) / 12;
    case 'fortnightly':
      return (expense.amount * 26) / 12;
    case 'annually':
      return expense.amount / 12;
    case 'monthly':
    default:
      return expense.amount;
  }
}

export function BaselineSummary({ state }: BaselineSummaryProps) {
  const primaryMortgage = state.mortgages[0];
  const totalPrincipal = state.mortgages.reduce((sum, loan) => sum + loan.principal, 0);
  const totalOffset = state.mortgages.reduce((sum, loan) => sum + loan.offset, 0);
  const monthlyExpenses = state.expenses.reduce(
    (sum, expense) => sum + toMonthlyExpense(expense),
    0
  );

  const employmentNames =
    state.employment.length > 0
      ? state.employment.map((job) => `${job.name} (${job.frequency})`).join(', ')
      : 'None';

  const annualisedRateSum = state.employment.reduce((sum, job) => {
    if (job.frequency === 'annual') return sum + job.rate;
    if (job.frequency === 'hourly') return sum + job.rate * job.hoursPerWeek * job.weeksPerYear;
    return sum + job.rate * job.daysPerWeek * job.weeksPerYear;
  }, 0);

  return (
    <section aria-label="Baseline profile" className="baseline-panel">
      <div className="table-header">
        <h2>Baseline Profile</h2>
        <span className="table-meta">Read-only v1 fixture</span>
      </div>

      <dl className="baseline-grid">
        <div>
          <dt>Employment</dt>
          <dd>{employmentNames}</dd>
        </div>
        <div>
          <dt>Estimated Annualised Pay</dt>
          <dd className="num">{formatAud(annualisedRateSum)}</dd>
        </div>
        <div>
          <dt>Primary Loan (PPOR)</dt>
          <dd className="num">
            {primaryMortgage ? formatAud(primaryMortgage.principal) : formatAud(0)}
          </dd>
        </div>
        <div>
          <dt>Total Mortgage Principal</dt>
          <dd className="num">{formatAud(totalPrincipal)}</dd>
        </div>
        <div>
          <dt>Total Offset Balance</dt>
          <dd className="num">{formatAud(totalOffset)}</dd>
        </div>
        <div>
          <dt>Baseline Monthly Expenses</dt>
          <dd className="num">{formatAud(monthlyExpenses)}</dd>
        </div>
      </dl>
    </section>
  );
}