# TASK-2 - Add login route and landing sign-in link

**Target files:** `src/app/app.routes.ts`, `src/app/features/landing/pages/landing-page/landing-page.component.html` (existing)
**SDD reference:** Section 3.2
**Depends on:** none
**Blocked by:** none

---

## Context

The landing page has a `Sign in` link that points to `#signin`, and the router only exposes `/` and `/signup`. Login needs its own route so it renders as a separate page.

## Plan

1. Add a lazy `/login` route.
2. Keep existing `/` and `/signup` routes unchanged.
3. Change the landing sign-in link from `href="#signin"` to `routerLink="/login"`.

## What to do

Add this route between `/` and `/signup` in `src/app/app.routes.ts`:

```ts
{
  path: 'login',
  loadComponent: () =>
    import('./features/auth/pages/user-login-page/user-login-page.component').then(
      (component) => component.UserLoginPageComponent,
    ),
},
```

Update the sign-in link:

```html
<a class="button button-ghost" routerLink="/login">Sign in</a>
```

## Implementation notes

The route will reference a component created in a later task, so final build validation should happen after TASK-8.

## Acceptance criteria

- [ ] `/login` is registered as a lazy route.
- [ ] Landing page `Sign in` navigates through Angular router.
- [ ] `/signup` behavior remains unchanged.
- [ ] `npm run build` passes after all dependent tasks are complete.
