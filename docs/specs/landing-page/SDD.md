# SDD - Landing Page

## 1. Context and Problem

The current Angular application is still using the default generated shell. `src/app/app.html` starts with Angular placeholder comments and inline demo styles at line 1, then renders the default "Hello, client-fidelity-web" content instead of explaining the customer loyalty product. `src/app/app.css` is empty, so the app has no product-specific visual identity.

The existing root component in `src/app/app.ts` only exposes a placeholder `title` signal at line 11. The current test in `src/app/app.spec.ts` asserts that placeholder title at line 21, so it will fail once the landing page content replaces the generated Angular content.

Without a focused landing page, first-time users do not quickly understand that the product helps small businesses track purchases and reward loyal customers. This creates a poor customer experience because the app does not communicate its purpose, ease of use, or account entry points.

---

## 2. Scope of the Fix

### 2.1 What changes

| Area | Current situation | Target situation |
|---|---|---|
| `src/app/app.html` | Angular CLI placeholder template with framework links and demo content. | Product landing page showing a simple loyalty workflow, value proposition, sign-in button, and sign-up button. |
| `src/app/app.css` | Empty file. | Responsive, accessible visual identity with a calm small-business palette, clear hierarchy, and mobile-first layout. |
| `src/app/app.ts` | Placeholder `title` signal for generated template. | Static arrays/signals for landing page content that keep repeated template data out of the HTML. |
| `src/app/app.spec.ts` | Test expects generated placeholder title. | Tests verify product headline and sign-in/sign-up actions render. |
| `src/styles.css` | Generated global comment only. | Minimal global reset and app-wide typography/background defaults. |

### 2.2 What does not change

- No backend or REST API implementation.
- No authentication flow implementation.
- No routing changes beyond keeping the existing root application route behavior.
- No real sign-in or sign-up destination yet; buttons will use placeholder-safe links or anchors until auth routes exist.
- No customer, purchase, or reward management screens.

---

## 3. Solution Design

### 3.1 Root component state

Modify `src/app/app.ts` around line 1 to remove the unused placeholder `title` signal and expose small typed collections for repeated landing page sections.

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

The interfaces keep the template data strongly typed and make the repeated sections easier to evolve without adding backend behavior.

### 3.2 Landing page template

Replace all generated content in `src/app/app.html` starting at line 1 with the product landing page below.

```html
<main class="landing-page">
  <nav class="topbar" aria-label="Main navigation">
    <a class="brand" href="/" aria-label="Client Fidelity home">
      <span class="brand-mark" aria-hidden="true">CF</span>
      <span>Client Fidelity</span>
    </a>

    <div class="auth-actions" aria-label="Account actions">
      <a class="button button-ghost" href="#signin">Sign in</a>
      <a class="button button-primary" href="#signup">Sign up</a>
    </div>
  </nav>

  <section class="hero" aria-labelledby="hero-title">
    <div class="hero-copy">
      <p class="eyebrow">Loyalty tracking for small businesses</p>
      <h1 id="hero-title">Reward loyal customers without paper cards.</h1>
      <p class="hero-description">
        Track purchases, see reward progress, and make every repeat visit easier to recognize.
      </p>

      <div class="hero-actions">
        <a class="button button-primary" href="#signup">Start free</a>
        <a class="button button-secondary" href="#workflow">See how it works</a>
      </div>
    </div>

    <section class="loyalty-preview" aria-label="Example loyalty progress">
      <div class="preview-header">
        <div>
          <p class="preview-label">Today</p>
          <h2>Maria Santos</h2>
        </div>
        <span class="reward-status">8 / 10</span>
      </div>

      <div class="progress-track" aria-label="8 of 10 purchases completed">
        <span class="progress-fill"></span>
      </div>

      <p class="preview-note">2 more purchases until a free coffee reward.</p>
    </section>
  </section>

  <section id="workflow" class="workflow" aria-labelledby="workflow-title">
    <div class="section-heading">
      <p class="eyebrow">Simple workflow</p>
      <h2 id="workflow-title">Three steps your team can use every day.</h2>
    </div>

    <div class="step-grid">
      @for (step of loyaltySteps(); track step.title) {
        <article class="step-card">
          <span class="step-number">{{ step.label }}</span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.description }}</p>
        </article>
      }
    </div>
  </section>

  <section class="benefits" aria-labelledby="benefits-title">
    <div class="section-heading">
      <p class="eyebrow">Why it helps</p>
      <h2 id="benefits-title">Made for businesses that need clear tracking, not complexity.</h2>
    </div>

    <div class="benefit-grid">
      @for (benefit of benefits(); track benefit.title) {
        <article class="benefit-item">
          <h3>{{ benefit.title }}</h3>
          <p>{{ benefit.description }}</p>
        </article>
      }
    </div>
  </section>
</main>

<router-outlet />
```

The template uses direct, product-focused copy and visible account actions. Placeholder anchors keep the buttons accessible and testable while authentication routes are out of scope.

### 3.3 Landing page styles

Replace `src/app/app.css` from line 1 with mobile-first styles that define the product identity locally.

```css
:host {
  --color-ink: #1f2933;
  --color-muted: #5f6f7a;
  --color-surface: #ffffff;
  --color-background: #f7faf7;
  --color-primary: #256f5b;
  --color-primary-dark: #174f41;
  --color-accent: #f2b84b;
  --color-accent-soft: #fff4d8;
  --color-border: #dce7df;

  display: block;
  min-height: 100dvh;
  color: var(--color-ink);
}

.landing-page {
  min-height: 100dvh;
  background:
    linear-gradient(135deg, rgba(37, 111, 91, 0.1), rgba(242, 184, 75, 0.12)),
    var(--color-background);
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: min(100% - 2rem, 72rem);
  margin: 0 auto;
  padding: 1rem 0;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  color: var(--color-ink);
  font-weight: 800;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  place-items: center;
  border-radius: 0.75rem;
  background: var(--color-primary);
  color: #ffffff;
}

.auth-actions,
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.button {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  font-weight: 700;
  text-decoration: none;
}

.button-primary {
  background: var(--color-primary);
  color: #ffffff;
}

.button-primary:hover,
.button-primary:focus-visible {
  background: var(--color-primary-dark);
}

.button-secondary,
.button-ghost {
  border: 1px solid var(--color-border);
  background: rgba(255, 255, 255, 0.75);
  color: var(--color-primary-dark);
}

.hero {
  display: grid;
  width: min(100% - 2rem, 72rem);
  margin: 0 auto;
  gap: 2rem;
  padding: 3rem 0 2rem;
}

.eyebrow {
  margin: 0 0 0.75rem;
  color: var(--color-primary);
  font-size: 0.8125rem;
  font-weight: 800;
  letter-spacing: 0;
  text-transform: uppercase;
}

.hero h1,
.section-heading h2 {
  margin: 0;
  max-width: 42rem;
  line-height: 1.05;
}

.hero h1 {
  font-size: clamp(2.5rem, 8vw, 4.75rem);
}

.hero-description {
  max-width: 36rem;
  margin: 1rem 0 1.5rem;
  color: var(--color-muted);
  font-size: 1.125rem;
  line-height: 1.6;
}

.loyalty-preview,
.step-card,
.benefit-item {
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  background: var(--color-surface);
  box-shadow: 0 1rem 2.5rem rgba(31, 41, 51, 0.08);
}

.loyalty-preview {
  align-self: center;
  padding: 1.25rem;
}

.preview-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.preview-label,
.preview-note {
  margin: 0;
  color: var(--color-muted);
}

.preview-header h2 {
  margin: 0.25rem 0 0;
  font-size: 1.25rem;
}

.reward-status {
  border-radius: 999px;
  background: var(--color-accent-soft);
  color: #77500c;
  padding: 0.375rem 0.625rem;
  font-weight: 800;
}

.progress-track {
  height: 0.75rem;
  margin: 1.5rem 0 0.75rem;
  overflow: hidden;
  border-radius: 999px;
  background: #e8eee9;
}

.progress-fill {
  display: block;
  width: 80%;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--color-primary), var(--color-accent));
}

.workflow,
.benefits {
  width: min(100% - 2rem, 72rem);
  margin: 0 auto;
  padding: 2rem 0;
}

.section-heading h2 {
  font-size: clamp(1.75rem, 5vw, 3rem);
}

.step-grid,
.benefit-grid {
  display: grid;
  gap: 1rem;
  margin-top: 1.5rem;
}

.step-card,
.benefit-item {
  padding: 1.25rem;
}

.step-number {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border-radius: 999px;
  background: var(--color-accent-soft);
  color: #77500c;
  font-weight: 900;
}

.step-card h3,
.benefit-item h3 {
  margin: 1rem 0 0.5rem;
}

.step-card p,
.benefit-item p {
  margin: 0;
  color: var(--color-muted);
  line-height: 1.6;
}

@media (min-width: 48rem) {
  .hero {
    grid-template-columns: minmax(0, 1.25fr) minmax(20rem, 0.75fr);
    align-items: center;
    padding: 5rem 0 3rem;
  }

  .step-grid,
  .benefit-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
```

The palette combines deep green for trust and everyday operations, warm gold for rewards, off-white surfaces for clarity, and neutral text for readability. The layout is mobile-first and avoids fixed widths that would break small screens.

### 3.4 Global styles

Modify `src/styles.css` from line 1 to replace the generated comment with global defaults.

```css
* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-family:
    Inter,
    ui-sans-serif,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
  background: #f7faf7;
}

a:focus-visible,
button:focus-visible {
  outline: 3px solid #f2b84b;
  outline-offset: 3px;
}
```

These global styles keep the app baseline predictable and improve keyboard focus visibility without introducing a design system yet.

### 3.5 Test update

Modify `src/app/app.spec.ts` around line 17 so tests assert the landing page behavior instead of generated placeholder content.

```ts
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the loyalty landing page headline', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain(
      'Reward loyal customers without paper cards.',
    );
  });

  it('should render account action links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll<HTMLAnchorElement>('.auth-actions a')).map(
      link => link.textContent?.trim(),
    );

    expect(links).toEqual(['Sign in', 'Sign up']);
  });
});
```

The tests protect the user-facing purpose of the landing page and the required sign-in/sign-up actions.

---

## 4. Flow after the fix

```txt
Visitor opens app
  |
  v
Landing page shows product identity and simple loyalty value proposition
  |
  +--> Visitor clicks "See how it works"
  |       |
  |       v
  |     Page scrolls to simple workflow section
  |
  +--> Visitor clicks "Sign in" or "Sign up"
          |
          v
        Placeholder account anchors are reached until auth routes exist
```

---

## 5. Files to modify/create

| File | Type of change |
|---|---|
| `src/app/app.ts` | Modify - replace placeholder title with typed landing page content collections. |
| `src/app/app.html` | Modify - replace Angular placeholder template with product landing page. |
| `src/app/app.css` | Modify - add responsive landing page visual identity and layout styles. |
| `src/styles.css` | Modify - add minimal global reset, typography, background, and focus styles. |
| `src/app/app.spec.ts` | Modify - update tests to verify the landing page headline and auth actions. |

---

## 6. Acceptance Criteria

- [ ] The first screen presents "Client Fidelity" as the product identity.
- [ ] The landing page communicates that the app tracks purchases and rewards loyal customers.
- [ ] The visual design uses a simple, trustworthy palette suitable for small businesses.
- [ ] The page includes visible "Sign in" and "Sign up" buttons.
- [ ] The page includes a clear workflow explaining how the solution is easy to use.
- [ ] The layout works on mobile and desktop without horizontal overflow.
- [ ] Keyboard focus is visible on interactive links.
- [ ] Unit tests verify the landing page headline and account actions.
- [ ] `npm run build` passes without errors.
- [ ] `npm run test` passes without errors.

---

## 7. Additional considerations

The sign-in and sign-up buttons intentionally use placeholder anchors because authentication routes are out of scope for this page. When authentication is implemented, these links should be replaced with real Angular routes.

No image asset is introduced in this first version. The visual identity is carried by layout, typography, palette, and an in-product loyalty progress preview to keep the initial implementation small and fast.
