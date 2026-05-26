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
