# TASK-6 - Create commerce sign-up responsive styles

**Target file:** `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.css` (new)
**SDD reference:** Sections 3.6, 5, 6
**Depends on:** TASK-5
**Blocked by:** TASK-5

---

## Context

The sign-up page must be usable on mobile, tablet, desktop, and ultrawide screens. The CSS should follow the landing page visual language while keeping form controls touch-friendly and readable.

## Plan

1. Start with mobile-first layout.
2. Constrain content width with fluid sizing.
3. Use grid for the form and introduce two columns only at the tablet breakpoint.
4. Keep interactive elements at least `44px` tall.
5. Add visible focus styles and clear error/success states.
6. Check for fixed widths or styles that can cause horizontal overflow.

## What to do

Create `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.css` using the complete snippet from SDD section 3.6.

Important responsive requirements:

```css
.sign-up-shell {
  display: grid;
  width: min(100%, 42rem);
  gap: 1.25rem;
  margin: 0 auto;
  padding: 1rem 0 2rem;
}
```

```css
.field input,
.submit-button {
  min-height: 2.75rem;
}
```

```css
@media (min-width: 48rem) {
  .sign-up-form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 1.5rem;
  }
}
```

## Implementation notes

Keep styles local to the component. Do not introduce global CSS for this page unless a separate spec requires it.

## Acceptance criteria

- [ ] Styles are mobile-first.
- [ ] No unnecessary fixed width is introduced.
- [ ] Inputs and submit button are touch-friendly.
- [ ] Focus state is visible.
- [ ] Layout adapts at tablet width.
- [ ] Page is constrained for comfortable reading on ultrawide screens.
- [ ] `npm run build` passes without errors after all dependent tasks are complete.
