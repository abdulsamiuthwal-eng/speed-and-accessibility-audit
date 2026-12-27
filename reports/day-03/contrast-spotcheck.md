# Day 3 — Computed Text Contrast Spot-Check (`nexlevr.app`)

- **Solid/alpha text elements evaluated:** 49
- **Gradient `background-clip: text` elements (manual check required):** 6
- **Confirmed below WCAG 2.1 AA (`4.5:1` normal / `3.0:1` large):** **`5`**

> Note: Gradient-clipped headlines (`color: transparent`) are separated from solid-color failures to avoid false positives; verify minimum gradient stop contrast visually in both light and dark modes.

## Confirmed Low-Contrast Findings

| Tag | Sample Text | Font | FG | Resolved BG | Ratio | Required |
| --- | --- | --- | --- | --- | ---: | ---: |
| `span` | `AI-Powered Growth` | 72.9px/700 | `rgba(0, 0, 0, 0)` | `rgb(27, 22, 17)` | **1.0:1** | 3.0:1 |
| `span` | `AI Strategy` | 72.9px/700 | `rgba(0, 0, 0, 0)` | `rgb(27, 22, 17)` | **1.0:1** | 3.0:1 |
| `span` | `AI Era Creatives` | 72.9px/700 | `rgba(0, 0, 0, 0)` | `rgb(27, 22, 17)` | **1.0:1** | 3.0:1 |
| `span` | `business advantage.` | 54px/700 | `rgb(255, 59, 69)` | `rgb(239, 230, 218)` | **2.85:1** | 3.0:1 |
| `p` | `Strategy, design and engineering under one roof.` | 12px/400 | `rgba(23, 20, 15, 0.56)` | `rgb(255, 255, 255)` | **4.2:1** | 4.5:1 |

## Gradient-Clipped Text (Requires Manual Visual Verification)

- `span` `business` (94.446px/400)
- `span` `advantage.` (94.446px/400)
- `span` `Unfair Advantage` (72.9px/400)
- `span` `Competitive Edge` (72.9px/400)
- `span` `Building What’s Next` (72.9px/400)
- `span` `build for you?` (72.9px/700)
