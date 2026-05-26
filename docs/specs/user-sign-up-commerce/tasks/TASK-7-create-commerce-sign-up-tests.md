# TASK-7 - Create commerce sign-up tests

**Target file:** `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.spec.ts` (new)
**SDD reference:** Sections 3.7, 5, 6
**Depends on:** TASK-2, TASK-3, TASK-4, TASK-5
**Blocked by:** TASK-2, TASK-3, TASK-4, TASK-5

---

## Context

Commerce sign-up contains validation and payload construction rules that must be protected by tests. The project uses Vitest globals in `tsconfig.spec.json`, so mocks should use Vitest APIs without `any`.

## Plan

1. Configure `TestBed` with the standalone component.
2. Provide an empty router with `provideRouter([])` for `routerLink`.
3. Mock `CommerceSignUpApiService.createCommerce` using `vi.fn`.
4. Test invalid form submission.
5. Test normalized `COMMERCE` payload construction.
6. Test success feedback.
7. Test controlled API error feedback.

## What to do

Create `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.spec.ts` using the complete snippet from SDD section 3.7.

The mock must be typed like this:

```ts
let createCommerce: MockedFunction<CommerceSignUpApiService['createCommerce']>;
createCommerce = vi.fn<CommerceSignUpApiService['createCommerce']>();
```

The test provider must include:

```ts
providers: [
  provideRouter([]),
  { provide: CommerceSignUpApiService, useValue: { createCommerce } },
],
```

The payload expectation must verify:

```ts
expect(createCommerce).toHaveBeenCalledOnce();
expect(createCommerce).toHaveBeenCalledWith({
  type: 'COMMERCE',
  name: 'Padaria Central',
  contactName: 'Maria Silva',
  email: 'maria@padariacentral.com.br',
  phone: '+5511999999999',
  governmentIdentifier: '12345678000195',
});
```

## Implementation notes

Fill the form through DOM input events, not by reaching into protected component members. This keeps tests aligned with the actual user interaction surface.

## Acceptance criteria

- [ ] Tests cover invalid form submission.
- [ ] Tests verify `type: 'COMMERCE'` in the submitted payload.
- [ ] Tests verify email normalization.
- [ ] Tests verify success state rendering.
- [ ] Tests verify controlled API error rendering.
- [ ] No `any` is introduced in test mocks.
- [ ] `npm run test` passes without errors after all dependent tasks are complete.
