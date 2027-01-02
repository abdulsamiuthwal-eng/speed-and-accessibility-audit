# Patch 05 — WCAG 2.1 AA Contrast, Skip Link, Labels, Targets & Focus Rings (`A11Y-02`..`A11Y-07`)

## Problems (Verified Day 3)
- `A11Y-02`: `1` unnamed visible control on `/proof`, `1` on `/tasks`, `1` unnamed `>=24px` SVG on `/rules`.
- `A11Y-04`: `business advantage.` (`54px/700`) **`2.85:1`**, muted subtitle (`12px/400`) **`4.2:1`** in light mode.
- `A11Y-05`: Missing skip link on all 5 routes; `1/2` `<nav>` lacks `aria-label`.
- `A11Y-06`: Sub-24px links (`Back to top` `96×21`, `Cookie policy` `100×19`, `/proof` `public intern directory` `193×23`).
- `A11Y-07`: `24/25` Tab stops use thin default `0.91px auto` focus ring.

## Drop-In CSS (`globals.css`)
```css
/* A11Y-04: raise light-mode contrast above WCAG 2.1 AA thresholds */
:root {
  --accent-heading-light: #be123c; /* >= 5.5:1 on #ffffff */
  --text-muted-light: rgba(17, 24, 39, 0.72); /* >= 6.8:1 on #ffffff */
}

/* A11Y-05: accessible skip link */
.skip-link {
  position: absolute;
  left: -9999px;
}
.skip-link:focus {
  position: fixed;
  top: 12px;
  left: 12px;
  z-index: 9999;
  padding: 8px 14px;
  background: #111827;
  color: #ffffff;
  border-radius: 6px;
}

/* A11Y-06: minimum 24px interactive hit target */
.inline-target {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding-inline: 4px;
}

/* A11Y-07: visible high-contrast keyboard focus ring */
:where(a, button, input, select, textarea, [tabindex]):focus-visible,
main:focus {
  outline: 2px solid var(--accent-heading-light);
  outline-offset: 2px;
}
```

## Landmark & Skip-Link HTML Example (`A11Y-05`)
```html
<a class="skip-link inline-target" href="#main">Skip to main content</a>
<header>
  <nav aria-label="Primary">...</nav>
  <nav aria-label="Utilities">...</nav>
</header>
<main id="main" tabindex="-1">...</main>
```

## Rollout & Verification
- **Risk:** Low (additive CSS tokens, `aria-label`s, and skip link).
- **Verify:** Run `npm run a11y:day7` and confirm `10 / 10 PASS` (contrast `>= 4.5:1`, `2px` focus rings, `0` sub-24px targets).
