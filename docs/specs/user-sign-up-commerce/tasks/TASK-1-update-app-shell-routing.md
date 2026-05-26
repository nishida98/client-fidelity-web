# TASK-1 - Update app shell routing for commerce sign up

**Target files:** `src/app/app.routes.ts`, `src/app/app.config.ts`, `src/app/app.ts`, `src/app/app.html` (existing)
**SDD reference:** Sections 3.1, 5, 6
**Depends on:** none
**Blocked by:** none

---

## Context

The landing page currently has sign-up anchors that point to `#signup`, and `src/app/app.routes.ts` exports an empty route array. The commerce sign-up page needs a real `/signup` route and HTTP support before the form page can call `POST /users`.

## Plan

1. Add the lazy `/signup` route in `src/app/app.routes.ts`.
2. Register `provideHttpClient()` in `src/app/app.config.ts`.
3. Import `RouterLink` in `src/app/app.ts`.
4. Change only the landing page sign-up actions in `src/app/app.html` to `routerLink="/signup"`.
5. Run the app tests after downstream tasks exist because this route references the new component.

## What to do

Replace `src/app/app.routes.ts` with:

```ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'signup',
    loadComponent: () =>
      import('./features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component').then(
        component => component.CommerceSignUpPageComponent,
      ),
  },
];
```

Update `src/app/app.config.ts` to include `provideHttpClient()`:

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient(), provideRouter(routes)],
};
```

Update `src/app/app.ts` imports and component metadata:

```ts
import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
```

```ts
@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
```

Update only the two sign-up links in `src/app/app.html`:

```html
<a class="button button-primary" routerLink="/signup">Sign up</a>
<a class="button button-primary" routerLink="/signup">Start free</a>
```

## Implementation notes

Do not change the sign-in link because sign-in is outside this spec. Keep the route lazy-loaded so the sign-up page code is split from the landing page.

## Acceptance criteria

- [ ] `/signup` is registered as a lazy-loaded route.
- [ ] `provideHttpClient()` is configured once in application providers.
- [ ] Landing page sign-up actions use `routerLink="/signup"`.
- [ ] Sign-in behavior remains unchanged.
- [ ] `npm run build` passes without errors after all dependent tasks are complete.
