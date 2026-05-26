export interface AppEnvironment {
  readonly production: boolean;
  readonly api: ApiEnvironment;
}

export interface ApiEnvironment {
  readonly baseUrl: string;
  readonly endpoints: ApiEndpoints;
}

export interface ApiEndpoints {
  readonly users: string;
  readonly authCodes: string;
  readonly authToken: string;
}
