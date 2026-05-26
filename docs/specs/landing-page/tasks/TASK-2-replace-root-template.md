# TASK-2 - Replace root template

**Target file:** `src/app/app.html` (existing)
**SDD reference:** Section 3.2
**Depends on:** TASK-1
**Blocked by:** TASK-1

---

## Context

The current root template is the Angular CLI placeholder page. It does not communicate the product purpose, the simple loyalty workflow, or the required sign-in/sign-up actions.

## What to do

Replace the full contents of `src/app/app.html` with:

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

## Implementation notes

The sign-in and sign-up links use placeholder anchors because authentication routes are explicitly out of scope. Keep semantic landmarks and `aria-labelledby` relationships to support screen reader navigation.

## Acceptance criteria

- [ ] Angular placeholder content is removed.
- [ ] The first screen presents the `Client Fidelity` identity.
- [ ] The page includes visible `Sign in` and `Sign up` links.
- [ ] The page explains the loyalty workflow.
- [ ] `npm run build` passes without errors.
