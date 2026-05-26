import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';

import {
  ApiErrorResponse,
  CommerceSignUpFailure,
  CommerceSignUpRequest,
  CommerceSignUpResponse,
} from '../models/commerce-sign-up.models';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CommerceSignUpApiService {
  private readonly usersEndpoint = `${environment.api.baseUrl}${environment.api.endpoints.users}`;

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
