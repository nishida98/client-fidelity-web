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
