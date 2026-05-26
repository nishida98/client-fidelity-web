# TASK-6 - Create auth token storage tests

**Target file:** `src/app/features/auth/services/auth-token-storage.service.spec.ts` (new)
**SDD reference:** Section 3.6
**Depends on:** TASK-5
**Blocked by:** TASK-5

---

## Context

Token storage behavior is security-sensitive. Tests must protect save, read, clear, expired-token cleanup, and malformed-token cleanup so later auth work does not accidentally trust invalid local state.

## Plan

1. Instantiate `AuthTokenStorageService` through `TestBed`.
2. Clear `sessionStorage` before and after each test.
3. Test save/read for a future-expiring token.
4. Test explicit clear.
5. Test expired-token cleanup.
6. Test malformed-token cleanup.

## What to do

Create `src/app/features/auth/services/auth-token-storage.service.spec.ts` using SDD section 3.6.

Required cases:

- `should save and read a valid token`
- `should clear the stored token`
- `should clear expired tokens while reading`
- `should clear malformed token values while reading`

## Implementation notes

Do not assert the complete raw JSON string. Assert the public service behavior.

## Acceptance criteria

- [ ] Save/read behavior is tested.
- [ ] Explicit clear behavior is tested.
- [ ] Expired-token cleanup is tested.
- [ ] Malformed-token cleanup is tested.
- [ ] `sessionStorage` is cleaned between tests.
- [ ] `npm run test` passes after all dependent tasks are complete.
