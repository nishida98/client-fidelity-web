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
