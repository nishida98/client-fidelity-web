# TASK-11 - E2E verification

**Target file:** project behavior (verification)
**SDD reference:** Sections 4, 6, 7
**Depends on:** TASK-1, TASK-2, TASK-3, TASK-4, TASK-5, TASK-6, TASK-7, TASK-8, TASK-9, TASK-10
**Blocked by:** TASK-1, TASK-2, TASK-3, TASK-4, TASK-5, TASK-6, TASK-7, TASK-8, TASK-9, TASK-10

---

## Context

This final task verifies that the login implementation matches the API contract, preserves account-enumeration protection, stores JWTs only through the storage service, and remains responsive and accessible.

## Plan

1. Run build.
2. Run tests.
3. Verify route behavior from landing to `/login`.
4. Verify request-code validation and success flow.
5. Verify code validation and token verification flow.
6. Verify JWT storage behavior in `sessionStorage`.
7. Verify controlled errors.
8. Verify responsive layout.

## What to do

Run:

```bash
npm run build
npm run test
```

Manual/browser checklist:

- Open `/`.
- Click `Sign in`.
- Confirm navigation to `/login`.
- Submit empty request-code form and confirm validation.
- Request code with an email and confirm the UI advances to code entry without account-existence copy.
- Submit invalid code format and confirm validation.
- Submit valid 6-digit code and confirm signed-in state.
- Confirm token response is stored in `sessionStorage` under `client-fidelity.auth-token`.
- Confirm the app does not write auth token data to `localStorage`.
- Trigger `AUTH_CODE_ALREADY_SENT` and confirm retry seconds render.
- Trigger `INVALID_AUTHENTICATION_CODE` and confirm controlled error render.

Responsive checklist:

- [ ] iPhone SE/mobile small has no unintended horizontal overflow.
- [ ] Mobile medium keeps labels, inputs, radio controls, and errors readable.
- [ ] Tablet layout keeps action buttons usable.
- [ ] Desktop layout remains centered and readable.
- [ ] Ultrawide layout does not stretch the form beyond intended content width.
- [ ] Keyboard focus is visible on links, radio inputs, text inputs, and buttons.

## Implementation notes

If backend delivery is unavailable locally, use test mocks or dev backend behavior. Do not add frontend fallback behavior that is not defined by the API contract.

## Acceptance criteria

- [ ] Landing page sign-in action navigates to `/login`.
- [ ] `/login` renders a two-step authentication-code login page.
- [ ] User can select `EMAIL` or `PHONE`.
- [ ] Identifier is required before requesting a code.
- [ ] Email identifiers are trimmed and lowercased before submission.
- [ ] `POST /auth/codes` uses the configured environment endpoint.
- [ ] A `202 Accepted` response advances to code entry without revealing whether the user exists.
- [ ] Resend lockout displays `AUTH_CODE_ALREADY_SENT` and `retryAfterSeconds`.
- [ ] Phone delivery configuration errors can be shown as controlled errors.
- [ ] Verification requires a 6-digit numeric code.
- [ ] `POST /auth/token` uses the configured environment endpoint.
- [ ] Invalid, expired, consumed, locked, or missing challenges show `INVALID_AUTHENTICATION_CODE`.
- [ ] Successful token verification stores the JWT response through `AuthTokenStorageService`.
- [ ] JWT is stored in `sessionStorage`, not `localStorage`.
- [ ] Stored tokens include `tokenType`, `accessToken`, `expiresAt`, and `storedAt`.
- [ ] Expired, malformed, or unparsable stored token values are cleared and treated as unauthenticated.
- [ ] Token storage tests cover save, read, clear, expired-token cleanup, and malformed-token cleanup.
- [ ] JWT access token is not logged.
- [ ] No password, refresh token, route guard, or dashboard redirect behavior is introduced.
- [ ] The UI has labels, visible focus styles, and error text associated with form fields.
- [ ] The layout works on mobile, tablet, desktop, and ultrawide without unintended horizontal overflow.
- [ ] Unit tests cover request-code validation, request-code success, token verification success, token storage, resend lockout error, and invalid-code error.
- [ ] `npm run build` passes without errors.
- [ ] `npm run test` passes without errors.
