# TASK-4 - Add global styles

**Target file:** `src/styles.css` (existing)
**SDD reference:** Section 3.4
**Depends on:** none
**Blocked by:** none

---

## Context

The global stylesheet currently contains only the generated Angular comment. The app needs a minimal reset, predictable typography, and visible keyboard focus defaults.

## What to do

Replace the full contents of `src/styles.css` with:

```css
* {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-family:
    Inter,
    ui-sans-serif,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
  background: #f7faf7;
}

a:focus-visible,
button:focus-visible {
  outline: 3px solid #f2b84b;
  outline-offset: 3px;
}
```

## Implementation notes

Keep this file small because the project does not have a full design system yet. Component-specific styles should remain in `src/app/app.css`.

## Acceptance criteria

- [ ] Global box sizing is predictable.
- [ ] Body margin is reset.
- [ ] Keyboard focus is visible for links and buttons.
- [ ] `npm run build` passes without errors.
