import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/landing/pages/landing-page/landing-page.component').then(
        (component) => component.LandingPageComponent,
      ),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/user-login-page/user-login-page.component').then(
        (component) => component.UserLoginPageComponent,
      ),
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('./features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component').then(
        (component) => component.CommerceSignUpPageComponent,
      ),
  },
];
