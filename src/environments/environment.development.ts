import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: false,
  api: {
    // Development usa o mesmo caminho relativo por padrao para permitir proxy
    // local sem acoplar o frontend a uma porta especifica de backend.
    baseUrl: '',
    endpoints: {
      users: '/users',
      authCodes: '/auth/codes',
      authToken: '/auth/token',
    },
  },
};
