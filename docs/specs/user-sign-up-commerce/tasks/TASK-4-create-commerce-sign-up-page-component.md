# TASK-4 - Create commerce sign-up page component

**Target file:** `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.ts` (new)
**SDD reference:** Sections 3.4, 5, 6
**Depends on:** TASK-2, TASK-3
**Blocked by:** TASK-2, TASK-3

---

## Context

The commerce sign-up page coordinates form validation, request payload creation, submit loading state, success state, and controlled errors. The component must keep business rules out of the template and submit only the `COMMERCE` request shape.

## Plan

1. Create the page folder under `src/app/features/auth/pages`.
2. Build a standalone component with `ReactiveFormsModule` and `RouterLink`.
3. Add strongly typed non-nullable form controls.
4. Validate required fields, email format, and 14-digit CNPJ.
5. Submit a normalized `COMMERCE` payload through `CommerceSignUpApiService`.
6. Use `finalize()` and `takeUntilDestroyed()` for deterministic loading and subscription cleanup.

## What to do

Create `src/app/features/auth/pages/commerce-sign-up-page/commerce-sign-up-page.component.ts` using the complete snippet from SDD section 3.4.

Key requirements from that snippet:

```ts
@Component({
  selector: 'app-commerce-sign-up-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './commerce-sign-up-page.component.html',
  styleUrl: './commerce-sign-up-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommerceSignUpPageComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly commerceSignUpApi = inject(CommerceSignUpApiService);
}
```

The form must include:

```ts
protected readonly form = this.fb.group({
  name: ['', [Validators.required]],
  contactName: ['', [Validators.required]],
  email: ['', [Validators.required, Validators.email]],
  phone: ['', [Validators.required]],
  governmentIdentifier: ['', [Validators.required, Validators.pattern(/^\d{14}$/)]],
});
```

The request mapping must always include:

```ts
return {
  type: 'COMMERCE',
  name: value.name.trim(),
  contactName: value.contactName.trim(),
  email: value.email.trim().toLowerCase(),
  phone: value.phone.trim(),
  governmentIdentifier: value.governmentIdentifier.replace(/\D/g, ''),
};
```

## Implementation notes

Add didactic comments for form submission, loading cleanup, subscription cleanup, and payload mapping as described in the SDD. Do not add password, token, or `COMMERCE_CLIENT` behavior.

## Acceptance criteria

- [ ] Component uses `ChangeDetectionStrategy.OnPush`.
- [ ] Component uses Reactive Forms.
- [ ] Invalid forms call `markAllAsTouched()` and do not submit.
- [ ] Submitted payload always uses `type: 'COMMERCE'`.
- [ ] Email is lowercased before submission.
- [ ] CNPJ is normalized to digits before submission.
- [ ] Manual subscription uses `takeUntilDestroyed()`.
- [ ] `npm run build` passes without errors after all dependent tasks are complete.
