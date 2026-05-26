# SDD - Commerce User Sign Up

## 1. Context and Problem

The current Angular application has a product landing page in `src/app/app.html` and account action anchors that point to `#signin` and `#signup`. There is no route registered in `src/app/app.routes.ts`; the route array is empty, so the application does not currently expose a real commerce sign-up screen.

The backend contract in `C:\_development\client-fidelity\docs\api-contracts.md` defines `POST /users` for creating users. This specification covers only the `COMMERCE` request shape and must not implement `COMMERCE_CLIENT`, password registration, automatic login, or authentication-code verification because those behaviors are not part of the requested scope.

Without a commerce sign-up flow, businesses can see the landing page but cannot submit the required commerce registration data: business name, contact name, email, phone, and Brazilian CNPJ.

---

## 2. Scope of the Fix

### 2.1 What changes

| Area                                                                                        | Current situation                                                    | Target situation                                                                                                         |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `src/app/app.routes.ts`                                                                     | No routes are configured.                                            | A `/signup` route lazy-loads the commerce sign-up page.                                                                  |
| `src/app/app.config.ts`                                                                     | Router providers are configured, but no HTTP provider is registered. | `provideHttpClient()` is registered so the sign-up API service can call `POST /users`.                                   |
| `src/app/app.html`                                                                          | Sign-up links point to the local `#signup` anchor.                   | Sign-up links navigate to `/signup` using `routerLink`.                                                                  |
| `src/app/app.ts`                                                                            | Root component imports only `RouterOutlet`.                          | Root component imports `RouterLink` because the landing page will use Angular router links.                              |
| `src/app/features/auth/models/commerce-sign-up.models.ts`                                   | No commerce sign-up request, response, or error types exist.         | Strongly typed request, response, and API error contracts are created for `COMMERCE` only.                               |
| `src/app/features/auth/services/commerce-sign-up-api.service.ts`                            | No API integration exists for creating commerce users.               | A focused API service sends `POST /users` with `type: "COMMERCE"` and maps API failures into controlled errors.          |
| `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.ts`      | No commerce sign-up page exists.                                     | A standalone Reactive Forms page validates the commerce fields and submits the request.                                  |
| `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.html`    | No commerce sign-up template exists.                                 | Accessible form fields, validation messages, submit loading state, and success/error feedback are rendered.              |
| `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.css`     | No commerce sign-up styles exist.                                    | Mobile-first, accessible, responsive styles are added for the form page.                                                 |
| `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.spec.ts` | No tests cover commerce sign-up behavior.                            | Tests verify required validation, `COMMERCE` payload construction, loading state, success state, and handled API errors. |

### 2.2 What does not change

- No `COMMERCE_CLIENT` sign-up UI or request path.
- No password field, password rules, or password-based authentication.
- No authentication-code request or verification flow.
- No automatic login after successful account creation.
- No backend contract changes.
- No global state management library.
- No implementation for editing an existing commerce user.

---

## 3. Solution Design

### 3.1 Routing and app shell

Modify `src/app/app.routes.ts` from line 3 to lazy-load the sign-up page.

```ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'signup',
    loadComponent: () =>
      import('./features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component').then(
        (component) => component.CommerceSignUpPageComponent,
      ),
  },
];
```

Modify `src/app/app.config.ts` from line 1 to register `provideHttpClient()`.

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient(), provideRouter(routes)],
};
```

Modify `src/app/app.ts` from line 2 to import `RouterLink` and add it to component imports.

```ts
import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

interface LandingStep {
  readonly label: string;
  readonly title: string;
  readonly description: string;
}

interface Benefit {
  readonly title: string;
  readonly description: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly loyaltySteps = signal<readonly LandingStep[]>([
    {
      label: '1',
      title: 'Register customers',
      description: 'Add each customer once and keep their loyalty progress easy to find.',
    },
    {
      label: '2',
      title: 'Record purchases',
      description: 'Log every qualifying purchase or visit in a few seconds.',
    },
    {
      label: '3',
      title: 'Reward loyalty',
      description: 'See when customers qualify for discounts, prizes, or free products.',
    },
  ]);

  protected readonly benefits = signal<readonly Benefit[]>([
    {
      title: 'No paper cards',
      description: 'Keep purchase history digital, searchable, and harder to lose.',
    },
    {
      title: 'Simple rules',
      description: 'Set the purchase count needed for a reward and let the app track progress.',
    },
    {
      title: 'Built for repeat visits',
      description: 'Help small teams recognize loyal customers consistently.',
    },
  ]);
}
```

Modify only the sign-up links in `src/app/app.html` so they use Angular routing.

```html
<a class="button button-primary" routerLink="/signup">Sign up</a>
<a class="button button-primary" routerLink="/signup">Start free</a>
```

The sign-in link remains unchanged because sign-in is outside this specification.

### 3.2 Commerce sign-up models

Create `src/app/features/auth/models/commerce-sign-up.models.ts`.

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

The `UserType` is intentionally restricted to `'COMMERCE'` because this feature must not send or model `COMMERCE_CLIENT`.

### 3.3 Commerce sign-up API service

Create `src/app/features/auth/services/commerce-sign-up-api.service.ts`.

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
      .pipe(catchError((error) => throwError(() => this.toCommerceSignUpFailure(error))));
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

The service does not add authentication headers because the create-user contract does not require an authenticated request.

### 3.4 Commerce sign-up page component

Create `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.ts`.

```ts
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import {
  CommerceSignUpFailure,
  CommerceSignUpFormValue,
  CommerceSignUpRequest,
  CommerceSignUpResponse,
} from '../../models/commerce-sign-up.models';
import { CommerceSignUpApiService } from '../../services/commerce-sign-up-api.service';

@Component({
  selector: 'app-commerce-sign-up-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './commerce-sign-up-page.component.html',
  styleUrl: './commerce-sign-up-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommerceSignUpPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly commerceSignUpApi = inject(CommerceSignUpApiService);

  protected readonly isSubmitting = signal(false);
  protected readonly createdCommerce = signal<CommerceSignUpResponse | null>(null);
  protected readonly submitError = signal<CommerceSignUpFailure | null>(null);

  protected readonly hasFieldErrors = computed(() => (this.submitError()?.details.length ?? 0) > 0);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required]],
    contactName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    governmentIdentifier: ['', [Validators.required, Validators.pattern(/^\d{14}$/)]],
  });

  protected submit(): void {
    if (this.form.invalid) {
      // Marcamos todos os campos para exibir feedback imediato apos a primeira tentativa.
      // Isso preserva a acessibilidade porque cada mensagem ja fica associada ao input.
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.submitError.set(null);
    this.createdCommerce.set(null);

    this.commerceSignUpApi
      .createCommerce(this.toRequest(this.form.getRawValue()))
      .pipe(
        // finalize centraliza o encerramento do estado de loading para sucesso e erro.
        // Assim evitamos estados presos quando a requisicao falha.
        finalize(() => this.isSubmitting.set(false)),
        // Mesmo em requisicoes HTTP curtas, manter takeUntilDestroyed padroniza
        // subscriptions manuais e evita vazamentos se o componente for destruido.
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (commerce) => this.createdCommerce.set(commerce),
        error: (failure: CommerceSignUpFailure) => this.submitError.set(failure),
      });
  }

  protected fieldError(field: keyof CommerceSignUpFormValue): string | null {
    const control = this.form.controls[field];

    if (!control.touched || control.valid) {
      return null;
    }

    if (control.hasError('required')) {
      return 'This field is required.';
    }

    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }

    if (control.hasError('pattern') && field === 'governmentIdentifier') {
      return 'Enter a Brazilian CNPJ with 14 digits.';
    }

    return 'Enter a valid value.';
  }

  private toRequest(value: CommerceSignUpFormValue): CommerceSignUpRequest {
    // O contrato exige type COMMERCE e CNPJ normalizado para digitos.
    // Mantemos essa montagem fora do template para evitar regra de negocio no HTML.
    return {
      type: 'COMMERCE',
      name: value.name.trim(),
      contactName: value.contactName.trim(),
      email: value.email.trim().toLowerCase(),
      phone: value.phone.trim(),
      governmentIdentifier: value.governmentIdentifier.replace(/\D/g, ''),
    };
  }
}
```

The manual `subscribe` is acceptable here because the submit action produces an imperative UI state transition. `takeUntilDestroyed()` is still required by project convention, and `finalize` keeps loading state deterministic across success and error paths.

### 3.5 Commerce sign-up template

Create `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.html`.

```html
<main class="sign-up-page">
  <section class="sign-up-shell" aria-labelledby="sign-up-title">
    <a class="back-link" routerLink="/">Back to home</a>

    <div class="sign-up-copy">
      <p class="eyebrow">Commerce account</p>
      <h1 id="sign-up-title">Create your commerce account</h1>
      <p>Register the business that will manage customers, purchases, and loyalty rewards.</p>
    </div>

    @if (createdCommerce(); as commerce) {
    <section class="status-message status-success" aria-live="polite">
      <h2>Account created</h2>
      <p>{{ commerce.name }} was registered successfully.</p>
    </section>
    } @if (submitError(); as error) {
    <section class="status-message status-error" aria-live="assertive">
      <h2>Could not create account</h2>
      <p>{{ error.message }}</p>

      @if (hasFieldErrors()) {
      <ul>
        @for (detail of error.details; track detail.field) {
        <li>{{ detail.field }}: {{ detail.message }}</li>
        }
      </ul>
      }
    </section>
    }

    <form class="sign-up-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <div class="field">
        <label for="commerce-name">Business name</label>
        <input
          id="commerce-name"
          type="text"
          formControlName="name"
          autocomplete="organization"
          aria-describedby="commerce-name-error"
        />
        <p id="commerce-name-error" class="field-error">{{ fieldError('name') }}</p>
      </div>

      <div class="field">
        <label for="contact-name">Contact name</label>
        <input
          id="contact-name"
          type="text"
          formControlName="contactName"
          autocomplete="name"
          aria-describedby="contact-name-error"
        />
        <p id="contact-name-error" class="field-error">{{ fieldError('contactName') }}</p>
      </div>

      <div class="field">
        <label for="commerce-email">Email</label>
        <input
          id="commerce-email"
          type="email"
          formControlName="email"
          autocomplete="email"
          aria-describedby="commerce-email-error"
        />
        <p id="commerce-email-error" class="field-error">{{ fieldError('email') }}</p>
      </div>

      <div class="field">
        <label for="commerce-phone">Phone</label>
        <input
          id="commerce-phone"
          type="tel"
          formControlName="phone"
          autocomplete="tel"
          aria-describedby="commerce-phone-error"
        />
        <p id="commerce-phone-error" class="field-error">{{ fieldError('phone') }}</p>
      </div>

      <div class="field">
        <label for="commerce-cnpj">CNPJ</label>
        <input
          id="commerce-cnpj"
          type="text"
          inputmode="numeric"
          formControlName="governmentIdentifier"
          aria-describedby="commerce-cnpj-error"
        />
        <p id="commerce-cnpj-error" class="field-error">{{ fieldError('governmentIdentifier') }}</p>
      </div>

      <button class="submit-button" type="submit" [disabled]="isSubmitting()">
        {{ isSubmitting() ? 'Creating account...' : 'Create commerce account' }}
      </button>
    </form>
  </section>
</main>
```

The template keeps validation simple and avoids business rules in HTML. All inputs have labels and error descriptions for screen readers.

### 3.6 Commerce sign-up styles

Create `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.css`.

```css
:host {
  display: block;
  min-height: 100dvh;
  color: #1f2933;
}

.sign-up-page {
  min-height: 100dvh;
  background: #f7faf7;
  padding: 1rem;
}

.sign-up-shell {
  display: grid;
  width: min(100%, 42rem);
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

.sign-up-copy h1 {
  margin: 0;
  font-size: clamp(2rem, 7vw, 3.5rem);
  line-height: 1.05;
}

.sign-up-copy p {
  margin: 1rem 0 0;
  color: #5f6f7a;
  line-height: 1.6;
}

.sign-up-form,
.status-message {
  border: 1px solid #dce7df;
  border-radius: 0.5rem;
  background: #ffffff;
  box-shadow: 0 1rem 2.5rem rgba(31, 41, 51, 0.08);
}

.sign-up-form {
  display: grid;
  gap: 1rem;
  padding: 1rem;
}

.field {
  display: grid;
  gap: 0.375rem;
}

.field label {
  font-weight: 800;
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

.submit-button {
  min-height: 2.75rem;
  border: 0;
  border-radius: 0.5rem;
  background: #256f5b;
  color: #ffffff;
  cursor: pointer;
  font: inherit;
  font-weight: 800;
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

.status-success {
  border-color: #a7d7bf;
}

@media (min-width: 48rem) {
  .sign-up-page {
    padding: 2rem;
  }

  .sign-up-shell {
    padding-top: 3rem;
  }

  .sign-up-form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 1.5rem;
  }

  .field:first-child,
  .submit-button {
    grid-column: 1 / -1;
  }
}
```

The styles are mobile-first, avoid fixed widths, keep touch targets at least `44px`, and constrain the form width for readability on ultrawide screens.

### 3.7 Tests

Create `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.spec.ts`.

```ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import type { MockedFunction } from 'vitest';

import {
  CommerceSignUpFailure,
  CommerceSignUpResponse,
} from '../../models/commerce-sign-up.models';
import { CommerceSignUpApiService } from '../../services/commerce-sign-up-api.service';
import { CommerceSignUpPageComponent } from './commerce-sign-up-page.component';

describe('CommerceSignUpPageComponent', () => {
  let fixture: ComponentFixture<CommerceSignUpPageComponent>;
  let createCommerce: MockedFunction<CommerceSignUpApiService['createCommerce']>;

  const createdCommerce: CommerceSignUpResponse = {
    id: 'usr_01HX9M6VQ8Y7QK4Z3J5A2B1C0D',
    type: 'COMMERCE',
    name: 'Padaria Central',
    contactName: 'Maria Silva',
    email: 'maria@padariacentral.com.br',
    phone: '+5511999999999',
    governmentIdentifier: '12345678000195',
    createdAt: '2026-05-25T23:30:00Z',
  };

  beforeEach(async () => {
    createCommerce = vi.fn<CommerceSignUpApiService['createCommerce']>();

    await TestBed.configureTestingModule({
      imports: [CommerceSignUpPageComponent],
      providers: [
        provideRouter([]),
        { provide: CommerceSignUpApiService, useValue: { createCommerce } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CommerceSignUpPageComponent);
    fixture.detectChanges();
  });

  it('should not submit when required fields are empty', () => {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;

    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(createCommerce).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('This field is required.');
  });

  it('should submit only the COMMERCE payload defined by the API contract', () => {
    createCommerce.mockReturnValue(of(createdCommerce));

    fillValidForm();
    submitForm();

    expect(createCommerce).toHaveBeenCalledOnce();
    expect(createCommerce).toHaveBeenCalledWith({
      type: 'COMMERCE',
      name: 'Padaria Central',
      contactName: 'Maria Silva',
      email: 'maria@padariacentral.com.br',
      phone: '+5511999999999',
      governmentIdentifier: '12345678000195',
    });
  });

  it('should render a success state after creating the commerce account', () => {
    createCommerce.mockReturnValue(of(createdCommerce));

    fillValidForm();
    submitForm();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Account created');
    expect(fixture.nativeElement.textContent).toContain(
      'Padaria Central was registered successfully.',
    );
  });

  it('should render controlled API errors', () => {
    const failure: CommerceSignUpFailure = {
      code: 'COMMERCE_ALREADY_EXISTS',
      message: 'Commerce already exists for the provided CNPJ.',
      details: [],
    };
    createCommerce.mockReturnValue(throwError(() => failure));

    fillValidForm();
    submitForm();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Could not create account');
    expect(fixture.nativeElement.textContent).toContain(
      'Commerce already exists for the provided CNPJ.',
    );
  });

  function fillValidForm(): void {
    setInputValue('#commerce-name', 'Padaria Central');
    setInputValue('#contact-name', 'Maria Silva');
    setInputValue('#commerce-email', 'MARIA@PADARIACENTRAL.COM.BR');
    setInputValue('#commerce-phone', '+5511999999999');
    setInputValue('#commerce-cnpj', '12345678000195');
  }

  function setInputValue(selector: string, value: string): void {
    const input = fixture.nativeElement.querySelector(selector) as HTMLInputElement;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  function submitForm(): void {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
  }
});
```

The test mock uses Vitest because `tsconfig.spec.json` registers `vitest/globals`. Do not use `any` for the mocked service.

---

## 4. Flow after the fix

```txt
Visitor opens landing page
  |
  v
Visitor clicks "Sign up" or "Start free"
  |
  v
/signup renders commerce sign-up form
  |
  v
Visitor fills business name, contact name, email, phone, and CNPJ
  |
  v
Frontend validates required fields, email format, and 14-digit CNPJ
  |
  v
POST /users with type COMMERCE
  |
  +--> 201 Created
  |       |
  |       v
  |     Success message confirms commerce account creation
  |
  +--> 400 / 409 / 422 / 500
          |
          v
        Controlled error message is shown without leaking technical details
```

---

## 5. Files to modify/create

| File                                                                                        | Type of change                                                        |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `src/app/app.routes.ts`                                                                     | Modify - add lazy `/signup` route.                                    |
| `src/app/app.config.ts`                                                                     | Modify - register `provideHttpClient()`.                              |
| `src/app/app.html`                                                                          | Modify - route sign-up links to `/signup`.                            |
| `src/app/app.ts`                                                                            | Modify - import `RouterLink` for routed sign-up links.                |
| `src/app/features/auth/models/commerce-sign-up.models.ts`                                   | Create - define commerce-only request, response, and error contracts. |
| `src/app/features/auth/services/commerce-sign-up-api.service.ts`                            | Create - call `POST /users` for commerce creation.                    |
| `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.ts`      | Create - implement the Reactive Forms page behavior.                  |
| `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.html`    | Create - implement accessible sign-up form markup.                    |
| `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.css`     | Create - implement responsive mobile-first styles.                    |
| `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.spec.ts` | Create - test commerce sign-up behavior.                              |

---

## 6. Acceptance Criteria

- [ ] Landing page sign-up actions navigate to `/signup`.
- [ ] `/signup` renders a commerce-only account creation form.
- [ ] The form includes `name`, `contactName`, `email`, `phone`, and `governmentIdentifier`.
- [ ] The submitted request always includes `type: "COMMERCE"`.
- [ ] The submitted request never includes `COMMERCE_CLIENT` fields or behavior.
- [ ] Required fields are validated before submission.
- [ ] Email format is validated before submission.
- [ ] CNPJ must contain 14 digits before submission.
- [ ] API field errors from `details` can be shown to the user.
- [ ] `COMMERCE_ALREADY_EXISTS` is shown as a controlled duplicate-commerce error.
- [ ] Unknown or technical failures are shown as controlled generic errors.
- [ ] The UI has labels, visible focus styles, and error text associated with form fields.
- [ ] The layout works on mobile, tablet, desktop, and ultrawide without unintended horizontal overflow.
- [ ] Unit tests cover invalid form submission, commerce payload construction, success state, and API error state.
- [ ] `npm run build` passes without errors.
- [ ] `npm run test` passes without errors.

---

## 7. Additional considerations

The API contract does not define password creation, email verification, phone verification, or automatic token issuance as part of `POST /users`; those flows must remain separate until their own specifications are written.

The backend remains the source of truth for validation. Frontend validation exists to improve user experience and reduce avoidable requests, but API errors must still be handled because server-side validation can reject values that the browser accepts.

Phone validity is intentionally kept as required-only in the first frontend implementation because the contract says the backend normalizes phone values but does not define the exact accepted phone format. CNPJ uses a 14-digit validation because the contract explicitly identifies it as a Brazilian CNPJ and defines digit normalization.
