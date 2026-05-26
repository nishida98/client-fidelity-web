# TASK-5 - Create auth token storage service

**Target file:** `src/app/features/auth/services/auth-token-storage.service.ts` (new)
**SDD reference:** Section 3.5
**Depends on:** TASK-3
**Blocked by:** TASK-3

---

## Context

JWT storage must be centralized so browser storage access, expiration checks, and malformed-value cleanup do not spread across components. The spec chooses `sessionStorage` because refresh tokens and renewal are not part of the API contract.

## Plan

1. Create `AuthTokenStorageService`.
2. Save successful token responses as `StoredAuthenticationToken`.
3. Add `storedAt` when saving.
4. Read only valid, non-expired values.
5. Clear expired, malformed, or unparsable values.
6. Add explicit `clearToken()`.

## What to do

Create `src/app/features/auth/services/auth-token-storage.service.ts` using SDD section 3.5.

Required storage key:

```ts
private readonly storageKey = 'client-fidelity.auth-token';
```

Required public API:

```ts
saveToken(token: VerifyAuthenticationCodeResponse): void
readToken(): StoredAuthenticationToken | null
clearToken(): void
```

## Implementation notes

Use `sessionStorage`, not `localStorage`. Do not decode the JWT and do not log the token.

## Acceptance criteria

- [ ] Token is saved in `sessionStorage`.
- [ ] Saved token includes `tokenType`, `accessToken`, `expiresAt`, and `storedAt`.
- [ ] `readToken()` returns `null` for missing values.
- [ ] `readToken()` clears and returns `null` for expired values.
- [ ] `readToken()` clears and returns `null` for malformed values.
- [ ] `clearToken()` removes the stored value.
- [ ] `npm run build` passes after all dependent tasks are complete.
