# TASK-3 - Create user login models

**Target file:** `src/app/features/auth/models/user-login.models.ts` (new)
**SDD reference:** Section 3.3
**Depends on:** none
**Blocked by:** none

---

## Context

The login flow needs typed contracts for requesting authentication codes, verifying codes, storing JWT responses, and mapping API errors. These models should follow the API contract exactly and avoid password or refresh-token fields.

## Plan

1. Add authentication method types.
2. Add request-code form, request, and response types.
3. Add verify-code form, request, and token response types.
4. Add stored token type with `storedAt`.
5. Add API error and controlled failure types.

## What to do

Create `src/app/features/auth/models/user-login.models.ts` using SDD section 3.3.

Key contracts:

```ts
export type AuthenticationMethod = 'EMAIL' | 'PHONE';

export interface VerifyAuthenticationCodeResponse {
  readonly tokenType: 'Bearer';
  readonly accessToken: string;
  readonly expiresAt: string;
}

export interface StoredAuthenticationToken {
  readonly tokenType: 'Bearer';
  readonly accessToken: string;
  readonly expiresAt: string;
  readonly storedAt: string;
}
```

## Implementation notes

Do not include password, refresh token, user profile, dashboard, or guard types.

## Acceptance criteria

- [ ] Request-code contracts are typed.
- [ ] Verify-code contracts are typed.
- [ ] Stored token contract includes `storedAt`.
- [ ] Error codes include login contract errors.
- [ ] No `any` is introduced.
- [ ] `npm run build` passes after all dependent tasks are complete.
