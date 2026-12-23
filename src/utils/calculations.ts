import type { Employment, Expense, FinancialState, ProjectionPoint, Scenario } from '../types/finance';

export function toMonthlyExpense(expense: Expense): number {
  switch (expense.frequency) {
    case 'weekly':
      return expense.amount * 52 / 12;
    case 'fortnightly':
      return expense.amount * 26 / 12;
    case 'monthly':
      return expense.amount;
    case 'annually':
      return expense.amount / 12;
    default:
      console.warn('Invalid expense frequency.');
      return 0;
  }
}

export function annualGrossIncome(job: Employment): number {
  switch (job.frequency) {
    case 'annual':
      return job.rate;
    case 'hourly':
      return job.rate * job.hoursPerWeek * job.weeksPerYear;
    case 'daily':
      return job.rate * job.daysPerWeek * job.weeksPerYear;
  }
  return 0;
}

export function annualEmployerSuper(job: Employment): number {
  return annualGrossIncome(job) * job.employerSuperRate / 100;
}

export function annualIncomeTax(taxableIncome: number): number {
  // Resident Tax Rates for the 2026-27 Australian financial year
  if (taxableIncome <= 18200) {
    return 0;
  }
  else if (taxableIncome > 190000) {
    return 51370 + (taxableIncome - 190000) * 0.45;
  }
  else if (taxableIncome > 135000) {
    return 31020 + (taxableIncome - 135000) * 0.37;
  }
  else if (taxableIncome >= 45000) {
    return 4020 + (taxableIncome - 45000) * 0.3;
  }
  else { // Taxable income: $18,201 - $45,000
    return (taxableIncome - 18200) * 0.15;
  }
}

export function annualMedicareLevy(taxableIncome: number): number {
  return Math.max(0, taxableIncome) * 0.02;
}

export function annualNetIncome(annualGross: number): number {
  return annualGross - annualIncomeTax(annualGross) - annualMedicareLevy(annualGross);
}

export function calculateMonthlyInterest(principal: number, offset: number, annualRate: number, scenario: Scenario): number {
  const effectiveBalance = Math.max(0, principal - offset);
  const effectiveAnnualRate = Math.max(0, annualRate + scenario.annualRateChange);
  return effectiveBalance * (effectiveAnnualRate / 100) / 12;
}

export function projectScenario(state: FinancialState, months: number): ProjectionPoint[] {
  // Clone state.mortgages to avoid mutating the input state:
  const loans = state.mortgages.map((mortgage) => ({ ...mortgage })); // loans is an array of Mortgage type
  let cumulativeInterest = 0;
  let points: ProjectionPoint[] = [];
  let loanBalance = 0;
  let offsetBalance = 0;
  let netDebt = 0;

  for (let month = 1; month <= months; month++) {
    for (const loan of loans) {
      if (loan.principal > 0) {
        let interest = calculateMonthlyInterest(loan.principal, loan.offset, loan.annualRate, state.scenario);
        cumulativeInterest += interest;
        let principalReduction = (loan.monthlyRepayment + loan.extraMonthlyRepayment) - interest;
        loan.principal = Math.max(0, loan.principal - Math.max(0, principalReduction));
      }
    }

    // Assume any extra monthly offset contributions *only* go towards PPOR, i.e., loans[0], not investment properties.
    // Check if there are any loans first.
    if (loans.length > 0) {
      // Add monthly offset contributions *only* if it hasn't been paid off yet.
      if (loans[0].principal > 0) {
        // Contribute up to the principal only.
        const headroom = Math.max(0, loans[0].principal - loans[0].offset);
        const contribution = Math.min(state.scenario.monthlyOffsetContribution, headroom);
        loans[0].offset += contribution;
      }
    }

    // Calculate total loan balance
    loanBalance = 0;
    for (const mortgage of loans) {
      loanBalance += mortgage.principal;
    }

    // Calculate total offset balance
    offsetBalance = 0;
    for (const mortgage of loans) {
      offsetBalance += mortgage.offset;
    }

    netDebt = Math.max(0, loanBalance - offsetBalance);

    /*
      For month, loanBalance, offsetBalance, netDebt, the variable names and interface keys match up already.
      But `Month ${month}` and cumulativeInterest don't match their interface keys, so they need to be mapped explicitly.
    */
    points.push({ month, label: `Month ${month}`, loanBalance, offsetBalance, netDebt, interestPaid: cumulativeInterest });
  }

  return points;
}