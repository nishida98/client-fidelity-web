import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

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
  selector: 'app-landing-page',
  imports: [RouterLink],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.css',
})
export class LandingPageComponent {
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
