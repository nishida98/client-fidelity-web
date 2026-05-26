# TASK-9 - Create user login responsive styles

**Target file:** `src/app/features/auth/pages/user-login-page/user-login-page.component.css` (new)
**SDD reference:** Section 3.9
**Depends on:** TASK-8
**Blocked by:** TASK-8

---

## Context

The login page must be readable and usable on mobile, tablet, desktop, and ultrawide screens. Styles should match the existing landing and sign-up visual language while keeping form controls touch-friendly.

## Plan

1. Add mobile-first page and shell layout.
2. Constrain form width with fluid sizing.
3. Style fieldset, radio options, inputs, buttons, and status messages.
4. Add visible focus styles.
5. Add tablet breakpoint for action layout.

## What to do

Create `src/app/features/auth/pages/user-login-page/user-login-page.component.css` using SDD section 3.9.

Required touch-friendly control size:

```css
.field input,
.submit-button,
.secondary-button {
  min-height: 2.75rem;
}
```

Required responsive shell:

```css
.login-shell {
  display: grid;
  width: min(100%, 38rem);
  gap: 1.25rem;
  margin: 0 auto;
}
```

## Implementation notes

Keep styles local to the login component. Do not introduce global CSS for this page.

## Acceptance criteria

- [ ] Styles are mobile-first.
- [ ] Controls are touch-friendly.
- [ ] Focus states are visible.
- [ ] Layout is constrained on ultrawide screens.
- [ ] No unintended horizontal overflow is introduced.
- [ ] `npm run build` passes after all dependent tasks are complete.
