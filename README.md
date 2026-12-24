# Mortgage & Financial Planning Simulator

A responsive mortgage and financial planning simulator built with React, TypeScript, Vite and CSS, written with British/Australian spelling conventions throughout prose, UI copy and tests.

The application allows users to model interest-rate changes, extra monthly PPOR offset contributions, monthly expense adjustments and projection horizons against a seeded financial profile—or customise the underlying baseline profile directly in the browser. It provides instant summary metrics, a collapsible baseline editor covering multiple income streams, PPOR and investment mortgages, and baseline expenses, plus a milestone-sampled projection schedule designed for clarity across desktop and mobile screens.

## Live Demo

[View the live application](https://anthonycheung1.github.io/mortgage-financial-simulator)

## Repository

[View the source code](https://github.com/anthonycheung1/mortgage-financial-simulator)

## Features

- Interactive scenario controls for annual interest-rate changes (`-3.00` to `+4.00` percentage points), monthly PPOR offset top-ups, monthly expense adjustments and projection horizons (`5`, `10`, `20` and `30` years)
- Collapsible **Baseline Profile** editor (`BaselineEditor`) supporting all seeded income streams (including primary and secondary/tutoring income), all mortgages (PPOR and investment properties) and baseline expense categories
- Browser-local `localStorage` persistence for baseline edits and projection horizon preferences with defensive validation and `Number.isFinite` sanitisation
- One-click **Reset Demo Data** action that restores the `demoState.ts` baseline fixture, resets the projection horizon and clears saved `localStorage` overrides
- Live summary dashboard displaying gross annual income, net annual income, monthly expenses, total principal, total offset, net debt and projected cumulative interest
- Scannable projection schedule showing yearly milestones (every 12 months) plus the final horizon month without duplicating rows
- Safe `en-AU` currency formatting (`formatAud`) with `Number.isFinite` guards so invalid numeric states never render `NaN` or `Infinity`
- Defensive numeric input parsing and clamping so extra monthly PPOR offset contributions stay at or above `0`, baseline figures stay non-negative and monthly expense adjustments allow both positive and negative changes
- Empty-state fallback when no projection rows are available for a selected horizon
- Responsive layout across desktop and mobile viewports with horizontal table scrolling and `tabular-nums` alignment
- Accessibility polish: semantic `<main>`, `<section>`, `<header>` and `<table>` landmarks, explicit `aria-label` regions, `aria-expanded` toggles, `<label>` associations and visible `:focus-visible` outlines
- Automated unit tests with Vitest and continuous deployment to GitHub Pages via GitHub Actions

## Domain Rules

- Extra monthly offset contributions target the PPOR loan (`mortgages[0]`) only—not investment properties—and are clamped to `>= 0`.
- Baseline profile edits persist locally in `localStorage` (`mortgage-simulator:financial-state:v1` and `mortgage-simulator:horizon-months:v1`) until cleared via **Reset Demo Data**.
- `src/data/demoState.ts` remains the initial fixture and canonical reset baseline.

## Technologies

- React
- TypeScript
- Vite
- CSS3 (custom properties, CSS Grid, Flexbox)
- Vitest
- GitHub Actions / GitHub Pages

## Project Structure

```text
mortgage-financial-simulator/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── src/
│   ├── components/
│   │   ├── BaselineEditor.tsx
│   │   ├── ProjectionTable.tsx
│   │   ├── ScenarioControls.tsx
│   │   └── SummaryCards.tsx
│   ├── data/
│   │   └── demoState.ts
│   ├── hooks/
│   │   ├── useFinancialState.ts
│   │   └── useFinancialState.test.tsx
│   ├── types/
│   │   └── finance.ts
│   ├── utils/
│   │   ├── calculations.ts
│   │   └── calculations.test.ts
│   ├── App.css
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── README.md
