# TASK-8 - E2E verification

**Target file:** project behavior (verification)
**SDD reference:** Sections 4, 6, 7
**Depends on:** TASK-1, TASK-2, TASK-3, TASK-4, TASK-5, TASK-6, TASK-7
**Blocked by:** TASK-1, TASK-2, TASK-3, TASK-4, TASK-5, TASK-6, TASK-7

---

## Context

This task validates that the implemented commerce-only sign-up flow matches the SDD and the API contract. It is intentionally last because routing, form behavior, styling, and tests must exist before end-to-end verification is meaningful.

## Plan

1. Run static build validation.
2. Run unit tests.
3. Start the Angular dev server if manual browser validation is needed.
4. Verify the landing page sign-up actions navigate to `/signup`.
5. Verify form validation, success state, and controlled error behavior.
6. Check responsive layout at small mobile, mobile, tablet, desktop, and ultrawide widths.

## What to do

Run:

```bash
npm run build
npm run test
```

Manual/browser checklist:

- Open the landing page.
- Click `Sign up`.
- Confirm navigation to `/signup`.
- Return to the landing page.
- Click `Start free`.
- Confirm navigation to `/signup`.
- Submit the empty form and confirm required-field errors are visible.
- Enter an invalid email and confirm email validation is visible.
- Enter a CNPJ that is not 14 digits and confirm CNPJ validation is visible.
- Submit valid commerce data and confirm the request payload uses `type: "COMMERCE"`.
- Confirm no `COMMERCE_CLIENT`, password, token, or authentication-code behavior appears.
- Mock or trigger `COMMERCE_ALREADY_EXISTS` and confirm a controlled duplicate-commerce error is shown.
- Mock or trigger an unknown failure and confirm a generic controlled error is shown.

Responsive checklist:

- [ ] iPhone SE/mobile small has no unintended horizontal overflow.
- [ ] Mobile medium keeps labels, inputs, and errors readable.
- [ ] Tablet layout uses the intended form grid.
- [ ] Desktop layout remains readable and centered.
- [ ] Ultrawide layout does not stretch the form beyond the intended content width.
- [ ] Buttons and inputs remain touch-friendly.
- [ ] Keyboard focus is visible on links, inputs, and submit button.

## Implementation notes

If the backend is unavailable during browser verification, use the existing test/mocking approach instead of changing production code. Do not relax frontend validation just to match a temporary local backend state.

## Acceptance criteria

- [ ] Landing page sign-up actions navigate to `/signup`.
- [ ] `/signup` renders a commerce-only account creation form.
- [ ] The form includes `name`, `contactName`, `email`, `phone`, and `governmentIdentifier`.
- [ ] The submitted request always includes `type: "COMMERCE"`.
- [ ] The submitted request never includes `COMMERCE_CLIENT` fields or behavior.
- [ ] Required fields are validated before submission.
- [ ] Email format is validated before submission.
- [ ] CNPJ must contain 14 digits before submission.
- [ ] API field errors from `details` can be shown to the user.
- [ ] `COMMERCE_ALREADY_EXISTS` is shown as a controlled duplicate-commerce error.
- [ ] Unknown or technical failures are shown as controlled generic errors.
- [ ] The UI has labels, visible focus styles, and error text associated with form fields.
- [ ] The layout works on mobile, tablet, desktop, and ultrawide without unintended horizontal overflow.
- [ ] Unit tests cover invalid form submission, commerce payload construction, success state, and API error state.
- [ ] `npm run build` passes without errors.
- [ ] `npm run test` passes without errors.
