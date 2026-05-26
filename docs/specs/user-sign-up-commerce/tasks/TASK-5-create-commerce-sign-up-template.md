# TASK-5 - Create commerce sign-up template

**Target file:** `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.html` (new)
**SDD reference:** Sections 3.5, 5, 6
**Depends on:** TASK-4
**Blocked by:** TASK-4

---

## Context

The page needs an accessible form for the exact commerce fields required by the API contract. The template should stay simple and delegate validation and payload logic to the component.

## Plan

1. Add page heading and back link.
2. Render success and error status regions with appropriate `aria-live` values.
3. Add labeled inputs for business name, contact name, email, phone, and CNPJ.
4. Associate field errors with inputs using `aria-describedby`.
5. Add a disabled loading submit state.

## What to do

Create `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.html` using the complete snippet from SDD section 3.5.

The form must start with:

```html
<form class="sign-up-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
```

Every input must have:

- A visible `<label>`.
- A stable `id`.
- A matching error paragraph id referenced by `aria-describedby`.
- The correct `formControlName`.

The submit button must use:

```html
<button class="submit-button" type="submit" [disabled]="isSubmitting()">
  {{ isSubmitting() ? 'Creating account...' : 'Create commerce account' }}
</button>
```

## Implementation notes

Do not call complex functions in the template other than the simple `fieldError()` accessor already defined by the component. Do not add fields that are not required by the `COMMERCE` contract.

## Acceptance criteria

- [ ] Template renders fields for `name`, `contactName`, `email`, `phone`, and `governmentIdentifier`.
- [ ] Each input has a visible label.
- [ ] Each input has associated error text via `aria-describedby`.
- [ ] Success state uses `aria-live="polite"`.
- [ ] Error state uses `aria-live="assertive"`.
- [ ] Submit button shows loading text while submitting.
- [ ] `npm run build` passes without errors after all dependent tasks are complete.
