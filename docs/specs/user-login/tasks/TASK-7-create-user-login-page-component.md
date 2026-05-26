# TASK-7 - Create user login page component

**Target file:** `src/app/features/auth/pages/user-login-page/user-login-page.component.ts` (new)
**SDD reference:** Section 3.7
**Depends on:** TASK-3, TASK-4, TASK-5
**Blocked by:** TASK-3, TASK-4, TASK-5

---

## Context

The login page coordinates the two-step authentication-code flow: request code, enter code, verify token, and store the JWT response. It must preserve the API's account-enumeration protection and keep token persistence behind the storage service.

## Plan

1. Create a standalone component with Reactive Forms.
2. Add local state for request-code, verify-code, and authenticated steps.
3. Add request-code form with method and identifier.
4. Add verify-code form with 6-digit validation.
5. Normalize email identifiers before requesting a code.
6. Advance to code entry on `202 Accepted` without revealing account existence.
7. Store successful JWT responses through `AuthTokenStorageService`.
8. Use `takeUntilDestroyed()` for manual subscriptions.

## What to do

Create `src/app/features/auth/pages/user-login-page/user-login-page.component.ts` using SDD section 3.7.

Required injected services:

```ts
private readonly authTokenStorage = inject(AuthTokenStorageService);
private readonly userLoginApi = inject(UserLoginApiService);
```

On successful token verification:

```ts
this.authTokenStorage.saveToken(token);
this.token.set(token);
this.step.set('AUTHENTICATED');
```

## Implementation notes

Do not write directly to `sessionStorage` in the component. Do not log the JWT. Do not introduce route guards or redirects.

## Acceptance criteria

- [ ] Component uses Reactive Forms.
- [ ] User can choose `EMAIL` or `PHONE`.
- [ ] Empty identifier does not submit.
- [ ] Email identifier is lowercased before submission.
- [ ] Code validation requires exactly 6 digits.
- [ ] Successful code request advances to verification step.
- [ ] Successful token verification calls `AuthTokenStorageService.saveToken()`.
- [ ] Manual subscriptions use `takeUntilDestroyed()`.
- [ ] `npm run build` passes after all dependent tasks are complete.
