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
