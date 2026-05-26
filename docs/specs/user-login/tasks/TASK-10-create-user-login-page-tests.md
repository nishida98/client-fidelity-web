# TASK-10 - Create user login page tests

**Target file:** `src/app/features/auth/pages/user-login-page/user-login-page.component.spec.ts` (new)
**SDD reference:** Section 3.10
**Depends on:** TASK-4, TASK-5, TASK-7, TASK-8
**Blocked by:** TASK-4, TASK-5, TASK-7, TASK-8

---

## Context

The login page contains the main user-facing flow and must be covered through DOM interactions. Tests should verify code request, code verification, token storage, lockout errors, and invalid-code errors.

## Plan

1. Configure `TestBed` with the standalone login component.
2. Mock `UserLoginApiService` methods with Vitest.
3. Mock `AuthTokenStorageService.saveToken`.
4. Test empty identifier validation.
5. Test email normalization and verification-step transition.
6. Test token verification success and storage call.
7. Test resend lockout display.
8. Test invalid-code display.

## What to do

Create `src/app/features/auth/pages/user-login-page/user-login-page.component.spec.ts` using SDD section 3.10.

Required storage assertion:

```ts
expect(saveToken).toHaveBeenCalledWith(token);
```

Required request-code expectation:

```ts
expect(requestAuthenticationCode).toHaveBeenCalledWith({
  method: 'EMAIL',
  identifier: 'customer@email.com',
});
```

## Implementation notes

Use DOM events instead of accessing protected component members. Do not use `any` for mocks.

## Acceptance criteria

- [ ] Empty identifier validation is tested.
- [ ] Email normalization is tested.
- [ ] Successful code request transition is tested.
- [ ] Successful token verification is tested.
- [ ] Token storage call is tested.
- [ ] Resend lockout error is tested.
- [ ] Invalid-code error is tested.
- [ ] `npm run test` passes after all dependent tasks are complete.
