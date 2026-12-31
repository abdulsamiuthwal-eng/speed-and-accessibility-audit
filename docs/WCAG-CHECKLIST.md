# WCAG 2.1 AA Manual & Automated Checklist — `nexlevr.app`

Status evaluated across 5 live routes (`/`, `/proof`, `/blast`, `/tasks`, `/rules`) on **Day 3 (`2026-12-27`)** against `https://nexlevr.janeeshp.com/`.

| WCAG Criterion | Level | Result | Evidence |
| --- | :---: | :---: | --- |
| `1.1.1` Non-text Content (`img alt`) | A | Pass (`189/189` imgs) | `0` images missing `alt` across all 5 routes (`/proof` alone has `138` images) |
| `1.1.1` Non-text Content (inline SVG) | A | **Needs Fix** | `/rules` has `1` SVG (`>=24px`) without `aria-hidden` or accessible name |
| `1.3.1` Info & Relationships (Headings) | A | Pass | Exactly `1` visible `<h1>` and `0` heading-level skips on all 5 routes |
| `1.3.1` Info & Relationships (Landmarks) | A | **Needs Fix** | `1` of `2` `<nav>` landmarks lacks `aria-label` on every route |
| `1.4.3` Contrast (Minimum) | AA | **Needs Fix** | Homepage light mode: `business advantage.` (`2.85:1 < 3.0:1`), `Strategy, design and engineering under one roof.` (`4.2:1 < 4.5:1`) |
| `1.4.4` Resize / Zoom Allowed | AA | Pass | Viewport meta does not disable pinch zoom on any audited route |
| `2.1.2` No Keyboard Trap | A | Pass | `25` unique Tab stops reached sequentially with `trapDetected: false` |
| `2.2.2` Pause, Stop, Hide | A | **Needs Fix** | Hero `<video src="/hero-film-v3.mp4">` autoplays & loops continuously with `controls=false` |
| `2.3.3` Animation from Interactions / Reduced Motion | AAA/Best | **Needs Fix** | Web Animations drop `20 -> 2` under `prefers-reduced-motion: reduce`, yet hero `<video>` stays playing (`paused: false`) |
| `2.4.1` Bypass Blocks (Skip Link) | A | **Needs Fix** | No skip-to-content link present on any of the 5 routes |
| `2.4.7` Focus Visible | AA | Partial | All `25` stops show focus ring (`24` rely on thin browser `0.91px auto` outline — recommend explicit `2px` high-contrast `:focus-visible`) |
| `2.5.8` Target Size (Minimum `24x24px`) | AA (2.2) | **Needs Fix** | `Back to top` (`96x21px`) & `Cookie policy` (`100x19px`) on all 5 routes; `public intern directory` (`193x23px`) on `/proof` |
| `3.1.1` Language of Page | A | Pass | `<html lang="en">` verified across all 5 routes |
| `4.1.2` Name, Role, Value | A | **Needs Fix** | `1` unnamed visible control on `/proof` and `1` unnamed visible control on `/tasks` |

## Day 7 Local Harness Verification (`harness/fixed/`)
All 6 live failure areas (`A11Y-02`..`A11Y-07`) are resolved and verified `10 / 10 PASS` in `reports/day-07/summary.md` (`6.29:1` accent contrast, `7.06:1` subtitle contrast, `2px` focus rings, skip link first Tab stop, `0` traps, `0` sub-24px targets, `0` unnamed controls/SVGs/navs, reduced-motion video pause + visible Play/Pause toggle).
