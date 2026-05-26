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
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function submitForm(): void {
    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
  }
});
