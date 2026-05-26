# TASK-5 - Update root tests

**Target file:** `src/app/app.spec.ts` (existing)
**SDD reference:** Section 3.5
**Depends on:** TASK-2
**Blocked by:** TASK-2

---

## Context

The current test asserts the generated Angular placeholder title. After replacing the template, tests should protect the landing page headline and the required sign-in/sign-up actions.

## What to do

Replace the full contents of `src/app/app.spec.ts` with:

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

## Implementation notes

These tests intentionally check user-visible content rather than CSS details. This keeps the tests stable while protecting the core landing page requirements.

## Acceptance criteria

- [ ] Placeholder title assertion is removed.
- [ ] Headline rendering is tested.
- [ ] Sign-in/sign-up actions are tested.
- [ ] `npm run test` passes without errors.
- [ ] `npm run build` passes without errors.
