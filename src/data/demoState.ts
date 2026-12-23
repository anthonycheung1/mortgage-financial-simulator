import type { FinancialState } from '../types/finance';

export const demoState: FinancialState = {
  employment: [
    {
      id: '1',
      name: 'Analyst',
      frequency: 'annual',
      rate: 100000,
      hoursPerWeek: 35,
      daysPerWeek: 5,
      weeksPerYear: 52,
      salaryGrowth: 3, // This means a salary growth rate of 3%
      employerSuperRate: 12 // This means a superannuation contribution rate of 12%
    },
    {
      id: '2',
      name: 'Tutor',
      frequency: 'hourly',
      rate: 70,
      hoursPerWeek: 5,
      daysPerWeek: 2,
      weeksPerYear: 40,
      salaryGrowth: 3, // This means a salary growth rate of 3%
      employerSuperRate: 12 // This means a superannuation contribution rate of 12%
    }
  ],
  mortgages: [
    {
      id: 'loan-ppor',
      propertyName: 'Campsie, NSW',
      principal: 700000,
      offset: 100000,
      annualRate: 6.12,
      monthlyRepayment: 4000,
      extraMonthlyRepayment: 100
    },
    {
      id: 'loan-investment',
      propertyName: 'Auburn, NSW',
      principal: 500000,
      offset: 10000,
      annualRate: 6.25,
      monthlyRepayment: 3000,
      extraMonthlyRepayment: 0
    }
  ],
  expenses: [
    { 
      id: '1',
      name: 'Groceries',
      amount: 200,
      frequency: 'weekly'
    },
    { 
      id: '2',
      name: 'Utilities',
      amount: 150,
      frequency: 'monthly'
    },
    { 
      id: '3',
      name: 'Mobile',
      amount: 35,
      frequency: 'monthly'
    },
    { 
      id: '4',
      name: 'Transport',
      amount: 50,
      frequency: 'weekly'
    }
  ],
  scenario: {
    id: 'baseline',
    name: 'Baseline',
    annualRateChange: 0,
    salaryGrowthChange: 0,
    monthlyExpenseChange: 0,
    monthlyOffsetContribution: 0
  },
};