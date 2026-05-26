# TASK-3 - Add landing page styles

**Target file:** `src/app/app.css` (existing)
**SDD reference:** Section 3.3
**Depends on:** TASK-2
**Blocked by:** TASK-2

---

## Context

`src/app/app.css` is empty, so the application has no product-specific identity or responsive layout. The landing page needs a calm, trustworthy palette and mobile-first styling that communicates simplicity.

## What to do

Replace the full contents of `src/app/app.css` with:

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

## Implementation notes

The palette uses deep green for trust and warm gold for reward moments. The layout is mobile-first and uses fluid widths to avoid horizontal overflow on small screens.

## Acceptance criteria

- [ ] The page has a clear product-specific visual identity.
- [ ] The palette is not dominated by a single hue.
- [ ] Buttons meet touch-friendly minimum height.
- [ ] Layout adapts from mobile to desktop.
- [ ] `npm run build` passes without errors.
