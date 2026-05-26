# TASK-8 - Create user login template

**Target file:** `src/app/features/auth/pages/user-login-page/user-login-page.component.html` (new)
**SDD reference:** Section 3.8
**Depends on:** TASK-7
**Blocked by:** TASK-7

---

## Context

The login UI needs accessible markup for selecting delivery method, entering an identifier, entering the authentication code, and seeing controlled errors. The template must not reveal whether an identifier belongs to an existing user.

## Plan

1. Add page heading and back link.
2. Render controlled errors with `aria-live="assertive"`.
3. Render request-code form for `EMAIL` or `PHONE`.
4. Render verify-code form after successful request.
5. Render authenticated success state.
6. Associate labels and error text with each input.

## What to do

Create `src/app/features/auth/pages/user-login-page/user-login-page.component.html` using SDD section 3.8.

Required forms:

```html
<form class="login-form" [formGroup]="requestCodeForm" (ngSubmit)="requestCode()" novalidate>
```

```html
<form class="login-form" [formGroup]="verifyCodeForm" (ngSubmit)="verifyCode()" novalidate>
```

Required success copy:

```html
<h2>Signed in</h2>
<p>Your access token was created successfully.</p>
```

## Implementation notes

Do not display copy such as "account not found" after requesting a code. The backend intentionally avoids account enumeration.

## Acceptance criteria

- [ ] Request-code form has radio options for `EMAIL` and `PHONE`.
- [ ] Identifier input has label and `aria-describedby`.
- [ ] Verify-code input has label and `aria-describedby`.
- [ ] Lockout retry seconds can be rendered.
- [ ] Success state uses `aria-live="polite"`.
- [ ] Error state uses `aria-live="assertive"`.
- [ ] `npm run build` passes after all dependent tasks are complete.
