# TASK-3 - Create commerce sign-up API service

**Target file:** `src/app/features/auth/services/commerce-sign-up-api.service.ts` (new)
**SDD reference:** Sections 3.3, 5, 6
**Depends on:** TASK-2
**Blocked by:** TASK-2

---

## Context

The frontend needs a focused service for the `POST /users` contract. The service should only handle HTTP communication and controlled error mapping, leaving form assembly and UI state to the page component.

## Plan

1. Create the `src/app/features/auth/services` folder if needed.
2. Inject `HttpClient`.
3. Implement `createCommerce()` against `/users`.
4. Convert API and technical failures into `CommerceSignUpFailure`.
5. Keep the service free of UI state and business-heavy form logic.

## What to do

Create `src/app/features/auth/services/commerce-sign-up-api.service.ts`:

```ts
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

import {
  ApiErrorResponse,
  CommerceSignUpFailure,
  CommerceSignUpRequest,
  CommerceSignUpResponse,
} from '../models/commerce-sign-up.models';

@Injectable({ providedIn: 'root' })
export class CommerceSignUpApiService {
  private readonly usersEndpoint = '/users';

  constructor(private readonly http: HttpClient) {}

  createCommerce(request: CommerceSignUpRequest): Observable<CommerceSignUpResponse> {
    // Este service conhece apenas o contrato HTTP. A montagem do formulario
    // fica na page para manter a camada de API pequena e facil de testar.
    return this.http
      .post<CommerceSignUpResponse>(this.usersEndpoint, request)
      .pipe(catchError(error => throwError(() => this.toCommerceSignUpFailure(error))));
  }

  private toCommerceSignUpFailure(error: unknown): CommerceSignUpFailure {
    // Convertemos erros tecnicos em um contrato controlado para a UI.
    // Isso evita vazar detalhes internos e mantem mensagens previsiveis.
    if (error instanceof HttpErrorResponse && this.isApiErrorResponse(error.error)) {
      return {
        code: this.toKnownErrorCode(error.error.code),
        message: error.error.message,
        details: error.error.details ?? [],
      };
    }

    return {
      code: 'UNKNOWN_ERROR',
      message: 'Could not create commerce account.',
      details: [],
    };
  }

  private isApiErrorResponse(value: unknown): value is ApiErrorResponse {
    return (
      typeof value === 'object' &&
      value !== null &&
      'code' in value &&
      'message' in value &&
      typeof value.code === 'string' &&
      typeof value.message === 'string'
    );
  }

  private toKnownErrorCode(code: string): CommerceSignUpFailure['code'] {
    switch (code) {
      case 'MALFORMED_JSON':
      case 'UNKNOWN_USER_TYPE':
      case 'COMMERCE_ALREADY_EXISTS':
      case 'VALIDATION_FAILED':
      case 'USER_CREATION_FAILED':
        return code;
      default:
        return 'UNKNOWN_ERROR';
    }
  }
}
```

## Implementation notes

Do not add authentication headers here. The API contract does not require authentication for user creation.

## Acceptance criteria

- [ ] `createCommerce()` sends `POST /users`.
- [ ] The service returns `Observable<CommerceSignUpResponse>`.
- [ ] API errors are mapped to `CommerceSignUpFailure`.
- [ ] Unknown errors use `UNKNOWN_ERROR`.
- [ ] No `any` is introduced.
- [ ] `npm run build` passes without errors after all dependent tasks are complete.
