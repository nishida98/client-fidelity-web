# TASK-4 - Create user login API service

**Target file:** `src/app/features/auth/services/user-login-api.service.ts` (new)
**SDD reference:** Section 3.4
**Depends on:** TASK-1, TASK-3
**Blocked by:** TASK-1, TASK-3

---

## Context

The login flow uses two backend endpoints: `POST /auth/codes` and `POST /auth/token`. The service should only handle HTTP calls and controlled error mapping.

## Plan

1. Inject `HttpClient`.
2. Build endpoints from `environment.api.baseUrl` and configured endpoint variables.
3. Implement `requestAuthenticationCode()`.
4. Implement `verifyAuthenticationCode()`.
5. Convert API and technical errors into `UserLoginFailure`.

## What to do

Create `src/app/features/auth/services/user-login-api.service.ts` using SDD section 3.4.

Required endpoint fields:

```ts
private readonly authCodesEndpoint = `${environment.api.baseUrl}${environment.api.endpoints.authCodes}`;
private readonly authTokenEndpoint = `${environment.api.baseUrl}${environment.api.endpoints.authToken}`;
```

Required public methods:

```ts
requestAuthenticationCode(
  request: RequestAuthenticationCodeRequest,
): Observable<RequestAuthenticationCodeResponse>
```

```ts
verifyAuthenticationCode(
  request: VerifyAuthenticationCodeRequest,
): Observable<VerifyAuthenticationCodeResponse>
```

## Implementation notes

Never log the JWT returned by `/auth/token`. Do not store tokens in this service; storage belongs to `AuthTokenStorageService`.

## Acceptance criteria

- [ ] `POST /auth/codes` uses the environment endpoint.
- [ ] `POST /auth/token` uses the environment endpoint.
- [ ] API errors are mapped to `UserLoginFailure`.
- [ ] Unknown errors use `UNKNOWN_ERROR`.
- [ ] No token is logged or stored by this service.
- [ ] `npm run build` passes after all dependent tasks are complete.
