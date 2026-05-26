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
