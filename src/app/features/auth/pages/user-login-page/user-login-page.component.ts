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

  protected readonly hasFieldErrors = computed(() => (this.submitError()?.details.length ?? 0) > 0);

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
        value.method === 'EMAIL' ? value.identifier.trim().toLowerCase() : value.identifier.trim(),
    };
  }
}
