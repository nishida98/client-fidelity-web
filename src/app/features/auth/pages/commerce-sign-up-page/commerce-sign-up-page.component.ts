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
