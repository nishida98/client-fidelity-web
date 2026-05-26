# TASK-1 - Update root component state

**Target file:** `src/app/app.ts` (existing)
**SDD reference:** Section 3.1
**Depends on:** none
**Blocked by:** none

---

## Context

The root component currently exposes only the generated placeholder `title` signal. The landing page needs typed content collections for repeated workflow and benefit sections so the template stays simple and business copy is centralized.

## What to do

Replace the full contents of `src/app/app.ts` with:

```ts
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

interface LandingStep {
  readonly label: string;
  readonly title: string;
  readonly description: string;
}

interface Benefit {
  readonly title: string;
  readonly description: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly loyaltySteps = signal<readonly LandingStep[]>([
    {
      label: '1',
      title: 'Register customers',
      description: 'Add each customer once and keep their loyalty progress easy to find.',
    },
    {
      label: '2',
      title: 'Record purchases',
      description: 'Log every qualifying purchase or visit in a few seconds.',
    },
    {
      label: '3',
      title: 'Reward loyalty',
      description: 'See when customers qualify for discounts, prizes, or free products.',
    },
  ]);

  protected readonly benefits = signal<readonly Benefit[]>([
    {
      title: 'No paper cards',
      description: 'Keep purchase history digital, searchable, and harder to lose.',
    },
    {
      title: 'Simple rules',
      description: 'Set the purchase count needed for a reward and let the app track progress.',
    },
    {
      title: 'Built for repeat visits',
      description: 'Help small teams recognize loyal customers consistently.',
    },
  ]);
}
```

## Implementation notes

Signals are used here because the generated app already uses Angular Signals. The arrays are typed as readonly to avoid accidental mutation from template-facing state.

## Acceptance criteria

- [ ] `title` placeholder signal is removed.
- [ ] `loyaltySteps` and `benefits` are strongly typed.
- [ ] No `any` type is introduced.
- [ ] `npm run build` passes without errors.
