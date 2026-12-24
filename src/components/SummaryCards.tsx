type SummaryCardsProps = {
  grossAnnual: number;
  netAnnual: number;
  monthlyExpenses: number;
  totalPrincipal: number;
  totalOffset: number;
  netDebt: number;
  projectedInterest: number;
  horizonMonths: number;
}

function formatAud(value: number): string {
  return `$${Math.round(Number.isFinite(value) ? value : 0).toLocaleString('en-AU')}`;
}

export function SummaryCards({
  grossAnnual,
  netAnnual,
  monthlyExpenses,
  totalPrincipal,
  totalOffset,
  netDebt,
  projectedInterest,
  horizonMonths,
}: SummaryCardsProps) {
  return (
    <section aria-label="Summary" className="summary-grid">
      <article className="card">
        <h2>Net Debt</h2>
        <p>{formatAud(netDebt)}</p>
        <small>Principal ({formatAud(totalPrincipal)}) - Offset ({formatAud(totalOffset)})</small>
      </article>
      <article className="card">
        <h2>Monthly Expenses</h2>
        <p>{formatAud(monthlyExpenses)}</p>
      </article>
      <article className="card">
        <h2>Net Annual Income (Est.)</h2>
        <p>{formatAud(netAnnual)}</p>
        <small>Gross Annual Income (Est.): {formatAud(grossAnnual)}</small>
      </article>
      <article className="card">
        <h2>Projected Interest ({horizonMonths} months)</h2>
        <p>{formatAud(projectedInterest)}</p>
      </article>
    </section>
  );
}