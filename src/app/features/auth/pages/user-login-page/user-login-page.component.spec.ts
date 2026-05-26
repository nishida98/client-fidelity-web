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

  it('should verify the 6-digit code, store the token, and render signed-in state', () => {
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
