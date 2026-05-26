# SDD - User Login

## 1. Context and Problem

The current Angular app has route-based pages for the landing page and commerce sign up. The landing page still renders a `Sign in` link pointing to `#signin`, and `src/app/app.routes.ts` does not expose a login route.

The API contract in `C:\_development\client-fidelity\docs\api-contracts.md` defines login as a two-step authentication-code flow: `POST /auth/codes` requests a short-lived code by email or phone, and `POST /auth/token` verifies the code and returns a Bearer JWT. The contract does not define password login, refresh tokens, user profile loading, or a dashboard route.

Without a login flow, existing users cannot request an authentication code, enter the received 6-digit code, or receive the access token needed by future authenticated features.

---

## 2. Scope of the Fix

### 2.1 What changes

| Area | Current situation | Target situation |
|---|---|---|
| `src/environments/environment.model.ts` | API endpoints include only `users`. | API endpoints include `users`, `authCodes`, and `authToken`. |
| `src/environments/environment.ts` | Only `/users` is configured. | Production config includes `/users`, `/auth/codes`, and `/auth/token`. |
| `src/environments/environment.development.ts` | Only `/users` is configured. | Development config includes `/users`, `/auth/codes`, and `/auth/token`. |
| `src/app/app.routes.ts` | Routes exist for `/` and `/signup`. | A `/login` route lazy-loads the login page. |
| `src/app/features/landing/pages/landing-page/landing-page.component.html` | Sign-in link points to `#signin`. | Sign-in link navigates to `/login` using `routerLink`. |
| `src/app/features/auth/models/user-login.models.ts` | No login request, response, or error types exist. | Strongly typed contracts are created for requesting and verifying authentication codes. |
| `src/app/features/auth/services/user-login-api.service.ts` | No login API integration exists. | A focused API service calls `POST /auth/codes` and `POST /auth/token` and maps API failures into controlled errors. |
| `src/app/features/auth/services/auth-token-storage.service.ts` | No token storage boundary exists. | A dedicated service stores the JWT response in `sessionStorage`, reads non-expired tokens, and clears expired or invalid values. |
| `src/app/features/auth/services/auth-token-storage.service.spec.ts` | No token storage tests exist. | Tests protect save, read, clear, expired-token cleanup, and malformed-token cleanup behavior. |
| `src/app/features/auth/pages/user-login-page/user-login-page.component.ts` | No login page behavior exists. | A standalone page coordinates identifier entry, code verification, loading states, token storage, success state, and controlled errors. |
| `src/app/features/auth/pages/user-login-page/user-login-page.component.html` | No login page template exists. | Accessible two-step form UI is rendered. |
| `src/app/features/auth/pages/user-login-page/user-login-page.component.css` | No login page styles exist. | Mobile-first, accessible, responsive styles are added for the login page. |
| `src/app/features/auth/pages/user-login-page/user-login-page.component.spec.ts` | No tests cover login behavior. | Tests verify request-code validation, `202` flow, token verification, lockout error, and invalid-code error. |

### 2.2 What does not change

- No password-based login.
- No password reset.
- No refresh token handling.
- No route guards.
- No authenticated dashboard redirect, because no dashboard route exists yet.
- No backend contract changes.
- No phone delivery fallback behavior beyond showing the API error defined by the contract.

---

## 3. Solution Design

### 3.1 Environment endpoints

Modify `src/environments/environment.model.ts` to add login endpoints.

```ts
export interface AppEnvironment {
  readonly production: boolean;
  readonly api: ApiEnvironment;
}

export interface ApiEnvironment {
  readonly baseUrl: string;
  readonly endpoints: ApiEndpoints;
}

export interface ApiEndpoints {
  readonly users: string;
  readonly authCodes: string;
  readonly authToken: string;
}
```

Modify `src/environments/environment.ts` and `src/environments/environment.development.ts` to include the login endpoints.

```ts
import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  api: {
    // Mantemos endpoints em environment para evitar URLs hardcoded
    // nos services e permitir configuracao por ambiente.
    baseUrl: '',
    endpoints: {
      users: '/users',
      authCodes: '/auth/codes',
      authToken: '/auth/token',
    },
  },
};
```

Development uses the same endpoint paths and keeps `baseUrl: ''` so local proxy configuration can be introduced later without touching services.

### 3.2 Routing and landing sign-in link

Modify `src/app/app.routes.ts` to add the `/login` route.

```ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/landing/pages/landing-page/landing-page.component').then(
        (component) => component.LandingPageComponent,
      ),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/user-login-page/user-login-page.component').then(
        (component) => component.UserLoginPageComponent,
      ),
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('./features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component').then(
        (component) => component.CommerceSignUpPageComponent,
      ),
  },
];
```

Modify only the sign-in link in `src/app/features/landing/pages/landing-page/landing-page.component.html`.

```html
<a class="button button-ghost" routerLink="/login">Sign in</a>
```

### 3.3 User login models

Create `src/app/features/auth/models/user-login.models.ts`.

```ts
export type AuthenticationMethod = 'EMAIL' | 'PHONE';

export interface RequestAuthenticationCodeFormValue {
  readonly method: AuthenticationMethod;
  readonly identifier: string;
}

export interface RequestAuthenticationCodeRequest {
  readonly method: AuthenticationMethod;
  readonly identifier: string;
}

export interface RequestAuthenticationCodeResponse {
  readonly challengeId: string;
  readonly method: AuthenticationMethod;
  readonly expiresAt: string;
}

export interface VerifyAuthenticationCodeFormValue {
  readonly code: string;
}

export interface VerifyAuthenticationCodeRequest {
  readonly challengeId: string;
  readonly code: string;
}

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

export interface AuthenticationApiErrorDetail {
  readonly field: string;
  readonly message: string;
}

export interface AuthenticationApiErrorResponse {
  readonly code: string;
  readonly message: string;
  readonly details?: readonly AuthenticationApiErrorDetail[];
  readonly retryAfterSeconds?: number;
}

export type UserLoginErrorCode =
  | 'MALFORMED_JSON'
  | 'UNKNOWN_AUTHENTICATION_METHOD'
  | 'VALIDATION_FAILED'
  | 'AUTH_CODE_ALREADY_SENT'
  | 'AUTHENTICATION_DELIVERY_FAILED'
  | 'PHONE_DELIVERY_NOT_CONFIGURED'
  | 'INVALID_AUTHENTICATION_CODE'
  | 'TOKEN_CREATION_FAILED'
  | 'UNKNOWN_ERROR';

export interface UserLoginFailure {
  readonly code: UserLoginErrorCode;
  readonly message: string;
  readonly details: readonly AuthenticationApiErrorDetail[];
  readonly retryAfterSeconds?: number;
}
```

The models intentionally do not include password or refresh-token fields because the API contract does not define them. `StoredAuthenticationToken` mirrors the API token response and adds `storedAt` for client-side observability without decoding or logging the JWT.

### 3.4 User login API service

Create `src/app/features/auth/services/user-login-api.service.ts`.

```ts
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  AuthenticationApiErrorResponse,
  RequestAuthenticationCodeRequest,
  RequestAuthenticationCodeResponse,
  UserLoginFailure,
  VerifyAuthenticationCodeRequest,
  VerifyAuthenticationCodeResponse,
} from '../models/user-login.models';

@Injectable({ providedIn: 'root' })
export class UserLoginApiService {
  private readonly authCodesEndpoint = `${environment.api.baseUrl}${environment.api.endpoints.authCodes}`;
  private readonly authTokenEndpoint = `${environment.api.baseUrl}${environment.api.endpoints.authToken}`;

  constructor(private readonly http: HttpClient) {}

  requestAuthenticationCode(
    request: RequestAuthenticationCodeRequest,
  ): Observable<RequestAuthenticationCodeResponse> {
    // Este service conhece apenas o contrato HTTP. A page decide como
    // apresentar o fluxo de duas etapas sem acoplar UI a transporte.
    return this.http
      .post<RequestAuthenticationCodeResponse>(this.authCodesEndpoint, request)
      .pipe(catchError((error) => throwError(() => this.toUserLoginFailure(error))));
  }

  verifyAuthenticationCode(
    request: VerifyAuthenticationCodeRequest,
  ): Observable<VerifyAuthenticationCodeResponse> {
    // O token nunca deve ser logado. Este service apenas retorna o contrato;
    // armazenamento e expiracao ficam em AuthTokenStorageService.
    return this.http
      .post<VerifyAuthenticationCodeResponse>(this.authTokenEndpoint, request)
      .pipe(catchError((error) => throwError(() => this.toUserLoginFailure(error))));
  }

  private toUserLoginFailure(error: unknown): UserLoginFailure {
    // Convertemos erros tecnicos em um contrato controlado para a UI,
    // evitando expor detalhes internos e mantendo mensagens previsiveis.
    if (error instanceof HttpErrorResponse && this.isAuthenticationApiError(error.error)) {
      return {
        code: this.toKnownErrorCode(error.error.code),
        message: error.error.message,
        details: error.error.details ?? [],
        retryAfterSeconds: error.error.retryAfterSeconds,
      };
    }

    return {
      code: 'UNKNOWN_ERROR',
      message: 'Could not complete login.',
      details: [],
    };
  }

  private isAuthenticationApiError(value: unknown): value is AuthenticationApiErrorResponse {
    return (
      typeof value === 'object' &&
      value !== null &&
      'code' in value &&
      'message' in value &&
      typeof value.code === 'string' &&
      typeof value.message === 'string'
    );
  }

  private toKnownErrorCode(code: string): UserLoginFailure['code'] {
    switch (code) {
      case 'MALFORMED_JSON':
      case 'UNKNOWN_AUTHENTICATION_METHOD':
      case 'VALIDATION_FAILED':
      case 'AUTH_CODE_ALREADY_SENT':
      case 'AUTHENTICATION_DELIVERY_FAILED':
      case 'PHONE_DELIVERY_NOT_CONFIGURED':
      case 'INVALID_AUTHENTICATION_CODE':
      case 'TOKEN_CREATION_FAILED':
        return code;
      default:
        return 'UNKNOWN_ERROR';
    }
  }
}
```

The service maps both endpoints to the same controlled failure type because both belong to a single user-facing login flow.

### 3.5 Auth token storage service

Create `src/app/features/auth/services/auth-token-storage.service.ts`.

```ts
import { Injectable } from '@angular/core';

import {
  StoredAuthenticationToken,
  VerifyAuthenticationCodeResponse,
} from '../models/user-login.models';

@Injectable({ providedIn: 'root' })
export class AuthTokenStorageService {
  private readonly storageKey = 'client-fidelity.auth-token';

  saveToken(token: VerifyAuthenticationCodeResponse): void {
    // sessionStorage reduz persistencia acidental apos fechar a aba.
    // O token ainda e sensivel, entao mantemos o acesso centralizado neste service.
    const storedToken: StoredAuthenticationToken = {
      tokenType: token.tokenType,
      accessToken: token.accessToken,
      expiresAt: token.expiresAt,
      storedAt: new Date().toISOString(),
    };

    sessionStorage.setItem(this.storageKey, JSON.stringify(storedToken));
  }

  readToken(): StoredAuthenticationToken | null {
    const rawToken = sessionStorage.getItem(this.storageKey);

    if (!rawToken) {
      return null;
    }

    try {
      const parsedToken = JSON.parse(rawToken) as unknown;

      if (!this.isStoredAuthenticationToken(parsedToken)) {
        this.clearToken();
        return null;
      }

      if (this.isExpired(parsedToken.expiresAt)) {
        this.clearToken();
        return null;
      }

      return parsedToken;
    } catch {
      // Removemos valores corrompidos para evitar que o app confie
      // em estado local que nao segue o contrato esperado.
      this.clearToken();
      return null;
    }
  }

  clearToken(): void {
    sessionStorage.removeItem(this.storageKey);
  }

  private isStoredAuthenticationToken(value: unknown): value is StoredAuthenticationToken {
    return (
      typeof value === 'object' &&
      value !== null &&
      'tokenType' in value &&
      'accessToken' in value &&
      'expiresAt' in value &&
      'storedAt' in value &&
      value.tokenType === 'Bearer' &&
      typeof value.accessToken === 'string' &&
      typeof value.expiresAt === 'string' &&
      typeof value.storedAt === 'string'
    );
  }

  private isExpired(expiresAt: string): boolean {
    const expiresAtTime = Date.parse(expiresAt);

    if (Number.isNaN(expiresAtTime)) {
      return true;
    }

    return expiresAtTime <= Date.now();
  }
}
```

The storage decision is intentionally `sessionStorage`, not `localStorage`, because the API contract does not define refresh tokens and the current app does not have logout, guards, or token renewal. This keeps persistence limited to the current browser tab/session while still surviving a page reload.

### 3.6 Auth token storage tests

Create `src/app/features/auth/services/auth-token-storage.service.spec.ts`.

```ts
import { TestBed } from '@angular/core/testing';

import { VerifyAuthenticationCodeResponse } from '../models/user-login.models';
import { AuthTokenStorageService } from './auth-token-storage.service';

describe('AuthTokenStorageService', () => {
  let service: AuthTokenStorageService;

  const token: VerifyAuthenticationCodeResponse = {
    tokenType: 'Bearer',
    accessToken: 'jwt-token-value',
    expiresAt: '2999-01-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthTokenStorageService);
    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('should save and read a valid token', () => {
    service.saveToken(token);

    const storedToken = service.readToken();

    expect(storedToken).toEqual(
      expect.objectContaining({
        tokenType: 'Bearer',
        accessToken: 'jwt-token-value',
        expiresAt: '2999-01-01T00:00:00Z',
      }),
    );
    expect(storedToken?.storedAt).toBeTruthy();
  });

  it('should clear the stored token', () => {
    service.saveToken(token);

    service.clearToken();

    expect(service.readToken()).toBeNull();
  });

  it('should clear expired tokens while reading', () => {
    service.saveToken({
      ...token,
      expiresAt: '2000-01-01T00:00:00Z',
    });

    expect(service.readToken()).toBeNull();
  });

  it('should clear malformed token values while reading', () => {
    sessionStorage.setItem('client-fidelity.auth-token', '{not-valid-json');

    expect(service.readToken()).toBeNull();
  });
});
```

These tests intentionally avoid asserting the raw storage string except for malformed-value setup. The service contract is the public behavior: save, read, and clear.

### 3.7 User login page component

Create `src/app/features/auth/pages/user-login-page/user-login-page.component.ts`.

```ts
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import {
  AuthenticationMethod,
  RequestAuthenticationCodeFormValue,
  RequestAuthenticationCodeResponse,
  UserLoginFailure,
  VerifyAuthenticationCodeFormValue,
  VerifyAuthenticationCodeResponse,
} from '../../models/user-login.models';
import { AuthTokenStorageService } from '../../services/auth-token-storage.service';
import { UserLoginApiService } from '../../services/user-login-api.service';

type LoginStep = 'REQUEST_CODE' | 'VERIFY_CODE' | 'AUTHENTICATED';

@Component({
  selector: 'app-user-login-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './user-login-page.component.html',
  styleUrl: './user-login-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserLoginPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authTokenStorage = inject(AuthTokenStorageService);
  private readonly userLoginApi = inject(UserLoginApiService);

  protected readonly step = signal<LoginStep>('REQUEST_CODE');
  protected readonly challenge = signal<RequestAuthenticationCodeResponse | null>(null);
  protected readonly token = signal<VerifyAuthenticationCodeResponse | null>(null);
  protected readonly submitError = signal<UserLoginFailure | null>(null);
  protected readonly isRequestingCode = signal(false);
  protected readonly isVerifyingCode = signal(false);

  protected readonly hasFieldErrors = computed(
    () => (this.submitError()?.details.length ?? 0) > 0,
  );

  protected readonly requestCodeForm = this.fb.group({
    method: this.fb.control<AuthenticationMethod>('EMAIL', [Validators.required]),
    identifier: ['', [Validators.required]],
  });

  protected readonly verifyCodeForm = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  protected requestCode(): void {
    if (this.requestCodeForm.invalid) {
      // Marcamos os campos para mostrar feedback acessivel apos a primeira tentativa.
      this.requestCodeForm.markAllAsTouched();
      return;
    }

    this.isRequestingCode.set(true);
    this.submitError.set(null);
    this.challenge.set(null);
    this.token.set(null);

    this.userLoginApi
      .requestAuthenticationCode(this.toRequestCodePayload(this.requestCodeForm.getRawValue()))
      .pipe(
        // finalize centraliza a limpeza do loading para sucesso e erro.
        finalize(() => this.isRequestingCode.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (challenge) => {
          // O backend retorna 202 tambem para usuarios desconhecidos para evitar enumeracao.
          // A UI deve avancar do mesmo jeito e nao revelar se a conta existe.
          this.challenge.set(challenge);
          this.step.set('VERIFY_CODE');
        },
        error: (failure: UserLoginFailure) => this.submitError.set(failure),
      });
  }

  protected verifyCode(): void {
    const challenge = this.challenge();

    if (!challenge) {
      this.step.set('REQUEST_CODE');
      return;
    }

    if (this.verifyCodeForm.invalid) {
      // O codigo e validado localmente para evitar chamadas que o contrato
      // ja define como invalidas: exatamente 6 digitos numericos.
      this.verifyCodeForm.markAllAsTouched();
      return;
    }

    this.isVerifyingCode.set(true);
    this.submitError.set(null);

    this.userLoginApi
      .verifyAuthenticationCode({
        challengeId: challenge.challengeId,
        code: this.verifyCodeForm.getRawValue().code.trim(),
      })
      .pipe(
        finalize(() => this.isVerifyingCode.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (token) => {
          // Persistimos o token apenas via service dedicado para evitar
          // sessionStorage espalhado e manter a regra de expiracao centralizada.
          this.authTokenStorage.saveToken(token);
          this.token.set(token);
          this.step.set('AUTHENTICATED');
        },
        error: (failure: UserLoginFailure) => this.submitError.set(failure),
      });
  }

  protected changeIdentifier(): void {
    this.step.set('REQUEST_CODE');
    this.challenge.set(null);
    this.token.set(null);
    this.submitError.set(null);
    this.verifyCodeForm.reset({ code: '' });
  }

  protected requestCodeFieldError(field: keyof RequestAuthenticationCodeFormValue): string | null {
    const control = this.requestCodeForm.controls[field];

    if (!control.touched || control.valid) {
      return null;
    }

    return 'This field is required.';
  }

  protected verifyCodeFieldError(field: keyof VerifyAuthenticationCodeFormValue): string | null {
    const control = this.verifyCodeForm.controls[field];

    if (!control.touched || control.valid) {
      return null;
    }

    if (control.hasError('pattern')) {
      return 'Enter the 6-digit authentication code.';
    }

    return 'This field is required.';
  }

  private toRequestCodePayload(
    value: RequestAuthenticationCodeFormValue,
  ): RequestAuthenticationCodeFormValue {
    return {
      method: value.method,
      identifier:
        value.method === 'EMAIL'
          ? value.identifier.trim().toLowerCase()
          : value.identifier.trim(),
    };
  }
}
```

This component stores the returned JWT response through `AuthTokenStorageService` only after `POST /auth/token` succeeds. It must never log the token or write it directly to browser storage.

### 3.8 User login template

Create `src/app/features/auth/pages/user-login-page/user-login-page.component.html`.

```html
<main class="login-page">
  <section class="login-shell" aria-labelledby="login-title">
    <a class="back-link" routerLink="/">Back to home</a>

    <div class="login-copy">
      <p class="eyebrow">Account access</p>
      <h1 id="login-title">Sign in with an authentication code</h1>
      <p>Choose email or phone, receive a short-lived code, and enter it to access your account.</p>
    </div>

    @if (submitError(); as error) {
      <section class="status-message status-error" aria-live="assertive">
        <h2>Could not continue login</h2>
        <p>{{ error.message }}</p>

        @if (error.retryAfterSeconds) {
          <p>Try again in {{ error.retryAfterSeconds }} seconds.</p>
        }

        @if (hasFieldErrors()) {
          <ul>
            @for (detail of error.details; track detail.field) {
              <li>{{ detail.field }}: {{ detail.message }}</li>
            }
          </ul>
        }
      </section>
    }

    @if (step() === 'REQUEST_CODE') {
      <form class="login-form" [formGroup]="requestCodeForm" (ngSubmit)="requestCode()" novalidate>
        <fieldset class="method-fieldset">
          <legend>Where should we send the code?</legend>

          <label class="radio-option">
            <input type="radio" formControlName="method" value="EMAIL" />
            Email
          </label>

          <label class="radio-option">
            <input type="radio" formControlName="method" value="PHONE" />
            Phone
          </label>
        </fieldset>

        <div class="field">
          <label for="login-identifier">Email or phone</label>
          <input
            id="login-identifier"
            type="text"
            formControlName="identifier"
            autocomplete="username"
            aria-describedby="login-identifier-error"
          />
          <p id="login-identifier-error" class="field-error">
            {{ requestCodeFieldError('identifier') }}
          </p>
        </div>

        <button class="submit-button" type="submit" [disabled]="isRequestingCode()">
          {{ isRequestingCode() ? 'Sending code...' : 'Send authentication code' }}
        </button>
      </form>
    }

    @if (step() === 'VERIFY_CODE') {
      <form class="login-form" [formGroup]="verifyCodeForm" (ngSubmit)="verifyCode()" novalidate>
        <section class="status-message status-info" aria-live="polite">
          <h2>Code requested</h2>
          <p>Enter the 6-digit code before it expires.</p>
        </section>

        <div class="field">
          <label for="authentication-code">Authentication code</label>
          <input
            id="authentication-code"
            type="text"
            inputmode="numeric"
            formControlName="code"
            autocomplete="one-time-code"
            aria-describedby="authentication-code-error"
          />
          <p id="authentication-code-error" class="field-error">
            {{ verifyCodeFieldError('code') }}
          </p>
        </div>

        <div class="form-actions">
          <button class="submit-button" type="submit" [disabled]="isVerifyingCode()">
            {{ isVerifyingCode() ? 'Verifying code...' : 'Verify code' }}
          </button>
          <button class="secondary-button" type="button" (click)="changeIdentifier()">
            Change email or phone
          </button>
        </div>
      </form>
    }

    @if (step() === 'AUTHENTICATED') {
      <section class="status-message status-success" aria-live="polite">
        <h2>Signed in</h2>
        <p>Your access token was created successfully.</p>
      </section>
    }
  </section>
</main>
```

The template does not mention whether an identifier belongs to an existing user after the code request, preserving the account-enumeration protection described by the contract.

### 3.9 User login styles

Create `src/app/features/auth/pages/user-login-page/user-login-page.component.css`.

```css
:host {
  display: block;
  min-height: 100dvh;
  color: #1f2933;
}

.login-page {
  min-height: 100dvh;
  background: #f7faf7;
  padding: 1rem;
}

.login-shell {
  display: grid;
  width: min(100%, 38rem);
  gap: 1.25rem;
  margin: 0 auto;
  padding: 1rem 0 2rem;
}

.back-link {
  width: fit-content;
  color: #174f41;
  font-weight: 700;
}

.eyebrow {
  margin: 0 0 0.5rem;
  color: #256f5b;
  font-size: 0.8125rem;
  font-weight: 800;
  letter-spacing: 0;
  text-transform: uppercase;
}

.login-copy h1 {
  margin: 0;
  font-size: clamp(2rem, 7vw, 3.5rem);
  line-height: 1.05;
}

.login-copy p {
  margin: 1rem 0 0;
  color: #5f6f7a;
  line-height: 1.6;
}

.login-form,
.status-message {
  border: 1px solid #dce7df;
  border-radius: 0.5rem;
  background: #ffffff;
  box-shadow: 0 1rem 2.5rem rgba(31, 41, 51, 0.08);
}

.login-form {
  display: grid;
  gap: 1rem;
  padding: 1rem;
}

.method-fieldset {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  border: 0;
  padding: 0;
}

.method-fieldset legend,
.field label {
  font-weight: 800;
}

.radio-option {
  display: flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.625rem;
}

.field {
  display: grid;
  gap: 0.375rem;
}

.field input {
  min-height: 2.75rem;
  width: 100%;
  border: 1px solid #b7c8be;
  border-radius: 0.5rem;
  padding: 0.75rem;
  color: #1f2933;
  font: inherit;
}

.field input:focus {
  border-color: #256f5b;
  outline: 3px solid rgba(242, 184, 75, 0.55);
  outline-offset: 2px;
}

.field-error {
  min-height: 1.25rem;
  margin: 0;
  color: #9f1d1d;
  font-size: 0.875rem;
}

.form-actions {
  display: grid;
  gap: 0.75rem;
}

.submit-button,
.secondary-button {
  min-height: 2.75rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font: inherit;
  font-weight: 800;
}

.submit-button {
  border: 0;
  background: #256f5b;
  color: #ffffff;
}

.secondary-button {
  border: 1px solid #dce7df;
  background: #ffffff;
  color: #174f41;
}

.submit-button:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

.status-message {
  padding: 1rem;
}

.status-message h2 {
  margin: 0 0 0.5rem;
  font-size: 1rem;
}

.status-message p,
.status-message ul {
  margin: 0;
  color: #5f6f7a;
}

.status-error {
  border-color: #f0b3b3;
}

.status-info {
  border-color: #b7c8be;
}

.status-success {
  border-color: #a7d7bf;
}

@media (min-width: 48rem) {
  .login-page {
    padding: 2rem;
  }

  .login-shell {
    padding-top: 3rem;
  }

  .login-form {
    padding: 1.5rem;
  }

  .form-actions {
    grid-template-columns: 1fr auto;
    align-items: center;
  }
}
```

The styles are mobile-first, use fluid width constraints, and keep radio options, inputs, and buttons touch-friendly.

### 3.10 User login page tests

Create `src/app/features/auth/pages/user-login-page/user-login-page.component.spec.ts`.

```ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import type { MockedFunction } from 'vitest';

import {
  RequestAuthenticationCodeResponse,
  UserLoginFailure,
  VerifyAuthenticationCodeResponse,
} from '../../models/user-login.models';
import { AuthTokenStorageService } from '../../services/auth-token-storage.service';
import { UserLoginApiService } from '../../services/user-login-api.service';
import { UserLoginPageComponent } from './user-login-page.component';

describe('UserLoginPageComponent', () => {
  let fixture: ComponentFixture<UserLoginPageComponent>;
  let requestAuthenticationCode: MockedFunction<UserLoginApiService['requestAuthenticationCode']>;
  let verifyAuthenticationCode: MockedFunction<UserLoginApiService['verifyAuthenticationCode']>;
  let saveToken: MockedFunction<AuthTokenStorageService['saveToken']>;

  const challenge: RequestAuthenticationCodeResponse = {
    challengeId: 'cha_01HX9M6VQ8Y7QK4Z3J5A2B1C0D',
    method: 'EMAIL',
    expiresAt: '2026-05-25T23:35:00Z',
  };

  const token: VerifyAuthenticationCodeResponse = {
    tokenType: 'Bearer',
    accessToken: 'jwt-token-value',
    expiresAt: '2026-05-26T00:30:00Z',
  };

  beforeEach(async () => {
    requestAuthenticationCode = vi.fn<UserLoginApiService['requestAuthenticationCode']>();
    verifyAuthenticationCode = vi.fn<UserLoginApiService['verifyAuthenticationCode']>();
    saveToken = vi.fn<AuthTokenStorageService['saveToken']>();

    await TestBed.configureTestingModule({
      imports: [UserLoginPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: UserLoginApiService,
          useValue: { requestAuthenticationCode, verifyAuthenticationCode },
        },
        { provide: AuthTokenStorageService, useValue: { saveToken } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserLoginPageComponent);
    fixture.detectChanges();
  });

  it('should not request a code when identifier is empty', () => {
    submitForm();
    fixture.detectChanges();

    expect(requestAuthenticationCode).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('This field is required.');
  });

  it('should request an email authentication code and advance to verification', () => {
    requestAuthenticationCode.mockReturnValue(of(challenge));

    setInputValue('#login-identifier', 'CUSTOMER@EMAIL.COM');
    submitForm();
    fixture.detectChanges();

    expect(requestAuthenticationCode).toHaveBeenCalledWith({
      method: 'EMAIL',
      identifier: 'customer@email.com',
    });
    expect(fixture.nativeElement.textContent).toContain('Code requested');
  });

  it('should verify the 6-digit code and render signed-in state', () => {
    requestAuthenticationCode.mockReturnValue(of(challenge));
    verifyAuthenticationCode.mockReturnValue(of(token));

    setInputValue('#login-identifier', 'customer@email.com');
    submitForm();
    fixture.detectChanges();

    setInputValue('#authentication-code', '123456');
    submitForm();
    fixture.detectChanges();

    expect(verifyAuthenticationCode).toHaveBeenCalledWith({
      challengeId: challenge.challengeId,
      code: '123456',
    });
    expect(saveToken).toHaveBeenCalledWith(token);
    expect(fixture.nativeElement.textContent).toContain('Signed in');
  });

  it('should show resend lockout errors with retry seconds', () => {
    const failure: UserLoginFailure = {
      code: 'AUTH_CODE_ALREADY_SENT',
      message: 'An authentication code was already sent. Try again after it expires.',
      details: [],
      retryAfterSeconds: 240,
    };
    requestAuthenticationCode.mockReturnValue(throwError(() => failure));

    setInputValue('#login-identifier', 'customer@email.com');
    submitForm();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Could not continue login');
    expect(fixture.nativeElement.textContent).toContain('Try again in 240 seconds.');
  });

  it('should show invalid authentication code errors', () => {
    const failure: UserLoginFailure = {
      code: 'INVALID_AUTHENTICATION_CODE',
      message: 'Code is incorrect, expired, consumed, locked, or challenge does not exist.',
      details: [],
    };
    requestAuthenticationCode.mockReturnValue(of(challenge));
    verifyAuthenticationCode.mockReturnValue(throwError(() => failure));

    setInputValue('#login-identifier', 'customer@email.com');
    submitForm();
    fixture.detectChanges();

    setInputValue('#authentication-code', '123456');
    submitForm();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Could not continue login');
    expect(fixture.nativeElement.textContent).toContain(
      'Code is incorrect, expired, consumed, locked, or challenge does not exist.',
    );
  });

  function setInputValue(selector: string, value: string): void {
    const input = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function submitForm(): void {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
  }
});
```

The tests use DOM events instead of protected component access so they validate the same interaction surface users use.

---

## 4. Flow after the fix

```txt
Visitor opens landing page
  |
  v
Visitor clicks "Sign in"
  |
  v
/login renders request-code form
  |
  v
Visitor chooses EMAIL or PHONE and submits identifier
  |
  v
POST /auth/codes
  |
  +--> 202 Accepted
  |       |
  |       v
  |     UI advances to code entry without revealing whether the user exists
  |
  +--> 429 / 422 / 500 / 501
          |
          v
        Controlled error is shown

Visitor enters 6-digit code
  |
  v
POST /auth/token
  |
  +--> 200 OK
  |       |
  |       v
  |     Token is stored in sessionStorage through AuthTokenStorageService
  |       |
  |       v
  |     Success state shows sign-in succeeded
  |
  +--> 401 / 422 / 500
          |
          v
        Controlled error is shown
```

---

## 5. Files to modify/create

| File | Type of change |
|---|---|
| `src/environments/environment.model.ts` | Modify - add auth endpoint keys. |
| `src/environments/environment.ts` | Modify - add production auth endpoint values. |
| `src/environments/environment.development.ts` | Modify - add development auth endpoint values. |
| `src/app/app.routes.ts` | Modify - add lazy `/login` route. |
| `src/app/features/landing/pages/landing-page/landing-page.component.html` | Modify - route sign-in link to `/login`. |
| `src/app/features/auth/models/user-login.models.ts` | Create - define login request, response, and error contracts. |
| `src/app/features/auth/services/user-login-api.service.ts` | Create - call `POST /auth/codes` and `POST /auth/token`. |
| `src/app/features/auth/services/auth-token-storage.service.ts` | Create - centralize JWT session storage, token reading, expiration cleanup, and clearing. |
| `src/app/features/auth/services/auth-token-storage.service.spec.ts` | Create - test JWT session storage behavior. |
| `src/app/features/auth/pages/user-login-page/user-login-page.component.ts` | Create - implement two-step Reactive Forms login behavior. |
| `src/app/features/auth/pages/user-login-page/user-login-page.component.html` | Create - implement accessible login form markup. |
| `src/app/features/auth/pages/user-login-page/user-login-page.component.css` | Create - implement responsive mobile-first styles. |
| `src/app/features/auth/pages/user-login-page/user-login-page.component.spec.ts` | Create - test login behavior. |

---

## 6. Acceptance Criteria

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

---

## 7. Additional considerations

The API intentionally returns `202 Accepted` for unknown users when requesting a code. The frontend must not add copy or behavior that reveals whether an account exists.

Token storage is intentionally limited to `sessionStorage` in this spec. A future authentication-state spec should decide route guards, authenticated redirects, HTTP authorization interceptors, logout UI, token renewal, and cross-tab behavior.

Phone delivery can return `501 PHONE_DELIVERY_NOT_CONFIGURED`. The login page should display the controlled API message instead of silently falling back to email, because the contract does not define fallback delivery behavior.
