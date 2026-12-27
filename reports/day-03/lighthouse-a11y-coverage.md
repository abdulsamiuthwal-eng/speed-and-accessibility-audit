# Day 3 — Lighthouse Automated Accessibility Coverage Gap (`nexlevr.app`)

Automated Lighthouse scores (`100`) only evaluate a subset of WCAG 2.1 AA. This report extracts the **manual checks** and **not-applicable** audits from Day 1 Lighthouse `13.9.1` JSON reports so Day 3 manual/Playwright testing targets real blind spots.

## DESKTOP — Automated Score: 100/100

- **Passed automated audits:** 28
- **Failed automated audits:** 0
- **Manual checks (not automated):** 10
- **Not applicable on homepage:** 39

### Manual Checks Required Beyond Lighthouse

- `focusable-controls` — Interactive controls are keyboard focusable
- `interactive-element-affordance` — Interactive elements indicate their purpose and state
- `logical-tab-order` — The page has a logical tab order
- `visual-order-follows-dom` — Visual order on the page follows DOM order
- `focus-traps` — User focus is not accidentally trapped in a region
- `managed-focus` — The user's focus is directed to new content added to the page
- `use-landmarks` — HTML5 landmark elements are used to improve navigation
- `offscreen-content-hidden` — Offscreen content is hidden from assistive technology
- `custom-controls-labels` — Custom controls have associated labels
- `custom-controls-roles` — Custom controls have ARIA roles

## MOBILE — Automated Score: 100/100

- **Passed automated audits:** 27
- **Failed automated audits:** 0
- **Manual checks (not automated):** 10
- **Not applicable on homepage:** 40

### Manual Checks Required Beyond Lighthouse

- `focusable-controls` — Interactive controls are keyboard focusable
- `interactive-element-affordance` — Interactive elements indicate their purpose and state
- `logical-tab-order` — The page has a logical tab order
- `visual-order-follows-dom` — Visual order on the page follows DOM order
- `focus-traps` — User focus is not accidentally trapped in a region
- `managed-focus` — The user's focus is directed to new content added to the page
- `use-landmarks` — HTML5 landmark elements are used to improve navigation
- `offscreen-content-hidden` — Offscreen content is hidden from assistive technology
- `custom-controls-labels` — Custom controls have associated labels
- `custom-controls-roles` — Custom controls have ARIA roles

