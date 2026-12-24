import type { ProjectionPoint } from '../types/finance';

type ProjectionTableProps = {
  projections: ProjectionPoint[];
  horizonMonths?: number;
};

function formatAud(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function ProjectionTable({ projections, horizonMonths }: ProjectionTableProps) {
  if (projections.length === 0) {
    return (
      <section aria-label="Projection schedule" className="table-panel">
        <h2>Projection Schedule</h2>
        <p className="empty-state">No projection data available for this horizon.</p>
      </section>
    );
  }

  const milestones = projections.filter((point) => point.month % 12 === 0);
  const finalPoint = projections[projections.length - 1];
  const rows = milestones[milestones.length - 1]?.month === finalPoint.month
      ? milestones
      : [...milestones, finalPoint];

  return (
    <section aria-label="Projection schedule" className="table-panel">
      <div className="table-header">
        <h2>Projection Schedule</h2>
        {horizonMonths !== undefined && (
          <span className="table-meta">{horizonMonths}-month horizon</span>
        )}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Period</th>
              <th className="num">Loan Balance</th>
              <th className="num">Offset Balance</th>
              <th className="num">Net Debt</th>
              <th className="num">Cumulative Interest</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((point) => (
              <tr key={point.month}>
                <td>{point.label || `Month ${point.month}`}</td>
                <td className="num">{formatAud(point.loanBalance)}</td>
                <td className="num">{formatAud(point.offsetBalance)}</td>
                <td className="num">{formatAud(point.netDebt)}</td>
                <td className="num">{formatAud(point.interestPaid)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}