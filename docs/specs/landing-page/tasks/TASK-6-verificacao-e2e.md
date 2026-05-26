# TASK-6 - E2E verification

**Target file:** full landing page verification (existing project)
**SDD reference:** Section 6
**Depends on:** TASK-1, TASK-2, TASK-3, TASK-4, TASK-5
**Blocked by:** TASK-1, TASK-2, TASK-3, TASK-4, TASK-5

---

## Context

After all landing page files are updated, the implementation must be verified against the SDD acceptance criteria. This task confirms the page is usable, responsive, accessible enough for the current scope, and buildable.

## What to do

Run the project validations:

```bash
npm run build
npm run test
```

Manually inspect the page in a browser or responsive preview at mobile and desktop widths.

## Implementation notes

Sign-in and sign-up links are expected to be placeholder anchors for now. Do not add authentication routes in this task because they are explicitly out of scope.

## Acceptance criteria

- [ ] The first screen presents `Client Fidelity` as the product identity.
- [ ] The landing page communicates that the app tracks purchases and rewards loyal customers.
- [ ] The visual design uses a simple, trustworthy palette suitable for small businesses.
- [ ] The page includes visible `Sign in` and `Sign up` buttons.
- [ ] The page includes a clear workflow explaining how the solution is easy to use.
- [ ] The layout works on mobile and desktop without horizontal overflow.
- [ ] Keyboard focus is visible on interactive links.
- [ ] Unit tests verify the landing page headline and account actions.
- [ ] `npm run build` passes without errors.
- [ ] `npm run test` passes without errors.
