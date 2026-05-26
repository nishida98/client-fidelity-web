import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  api: {
    // Mantemos a URL base em environment para separar deploy/configuracao
    // de codigo de dominio e evitar endpoints hardcoded nos services.
    baseUrl: '',
    endpoints: {
      users: '/users',
      authCodes: '/auth/codes',
      authToken: '/auth/token',
    },
  },
};
