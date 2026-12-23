export type EmploymentFrequency = 'annual' | 'hourly' | 'daily';
export type ExpenseFrequency = 'weekly' | 'fortnightly' | 'monthly' | 'annually';

export interface Employment {
  id: string;
  name: string;
  frequency: EmploymentFrequency;
  rate: number;
  hoursPerWeek: number;
  daysPerWeek: number;
  weeksPerYear: number;
  salaryGrowth: number;
  employerSuperRate: number;
}

export interface Mortgage {
  id: string;
  propertyName: string;
  principal: number;
  offset: number;
  annualRate: number;
  monthlyRepayment: number;
  extraMonthlyRepayment: number;
}

export interface Expense {
  id: string;
  name: string;
  amount: number;
  frequency: ExpenseFrequency;
}

export interface Scenario {
  id: string;
  name: string;
  annualRateChange: number;
  salaryGrowthChange: number;
  monthlyExpenseChange: number;
  monthlyOffsetContribution: number;
}

export interface ProjectionPoint {
  month: number;
  label: string;
  loanBalance: number;
  offsetBalance: number;
  netDebt: number;
  interestPaid: number;
}

export interface FinancialState {
  employment: Employment[];
  mortgages: Mortgage[];
  expenses: Expense[];
  scenario: Scenario;
}