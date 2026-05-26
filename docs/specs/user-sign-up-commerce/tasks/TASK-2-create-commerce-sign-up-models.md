# TASK-2 - Create commerce sign-up models

**Target file:** `src/app/features/auth/models/commerce-sign-up.models.ts` (new)
**SDD reference:** Sections 3.2, 5, 6
**Depends on:** none
**Blocked by:** none

---

## Context

The API contract defines a `COMMERCE` create-user request and response, but the frontend has no typed contract for that payload. This task creates commerce-only models so later tasks cannot accidentally submit or model `COMMERCE_CLIENT` behavior.

## Plan

1. Create the `src/app/features/auth/models` folder if needed.
2. Add request, response, form value, API error, and controlled failure types.
3. Restrict `UserType` to `'COMMERCE'`.
4. Do not add fields that are not present in the API contract.

## What to do

Create `src/app/features/auth/models/commerce-sign-up.models.ts`:

```ts
export type UserType = 'COMMERCE';

export interface CommerceSignUpFormValue {
  readonly name: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly governmentIdentifier: string;
}

export interface CommerceSignUpRequest {
  readonly type: UserType;
  readonly name: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly governmentIdentifier: string;
}

export interface CommerceSignUpResponse {
  readonly id: string;
  readonly type: UserType;
  readonly name: string;
  readonly contactName: string;
  readonly email: string;
  readonly phone: string;
  readonly governmentIdentifier: string;
  readonly createdAt: string;
}

export interface ApiErrorDetail {
  readonly field: string;
  readonly message: string;
}

export interface ApiErrorResponse {
  readonly code: string;
  readonly message: string;
  readonly details?: readonly ApiErrorDetail[];
}

export type CommerceSignUpErrorCode =
  | 'MALFORMED_JSON'
  | 'UNKNOWN_USER_TYPE'
  | 'COMMERCE_ALREADY_EXISTS'
  | 'VALIDATION_FAILED'
  | 'USER_CREATION_FAILED'
  | 'UNKNOWN_ERROR';

export interface CommerceSignUpFailure {
  readonly code: CommerceSignUpErrorCode;
  readonly message: string;
  readonly details: readonly ApiErrorDetail[];
}
```

## Implementation notes

Do not widen `UserType` to include `COMMERCE_CLIENT`. The narrow type is intentional because this feature supports commerce sign up only.

## Acceptance criteria

- [ ] All commerce sign-up contracts are strongly typed.
- [ ] No `any` is introduced.
- [ ] `UserType` only allows `'COMMERCE'`.
- [ ] No password, token, or authentication-code models are added.
- [ ] `npm run build` passes without errors after all dependent tasks are complete.
