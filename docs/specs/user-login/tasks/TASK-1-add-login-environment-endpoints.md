# TASK-1 - Add login environment endpoints

**Target files:** `src/environments/environment.model.ts`, `src/environments/environment.ts`, `src/environments/environment.development.ts` (existing)
**SDD reference:** Section 3.1
**Depends on:** none
**Blocked by:** none

---

## Context

The current environment contract only exposes the `users` endpoint. The login API service needs configured endpoint variables for `POST /auth/codes` and `POST /auth/token` so URLs are not hardcoded in services.

## Plan

1. Add `authCodes` and `authToken` to `ApiEndpoints`.
2. Add the endpoint values to production environment.
3. Add the same endpoint values to development environment.
4. Keep `baseUrl: ''` to preserve the existing relative URL behavior.

## What to do

Update `src/environments/environment.model.ts`:

```ts
export interface ApiEndpoints {
  readonly users: string;
  readonly authCodes: string;
  readonly authToken: string;
}
```

Update both environment files:

```ts
endpoints: {
  users: '/users',
  authCodes: '/auth/codes',
  authToken: '/auth/token',
},
```

## Implementation notes

Do not introduce backend hostnames or ports. Local proxy configuration can be added later without changing service code.

## Acceptance criteria

- [ ] `ApiEndpoints` includes `authCodes`.
- [ ] `ApiEndpoints` includes `authToken`.
- [ ] Production environment defines `/auth/codes` and `/auth/token`.
- [ ] Development environment defines `/auth/codes` and `/auth/token`.
- [ ] `npm run build` passes after all dependent tasks are complete.
