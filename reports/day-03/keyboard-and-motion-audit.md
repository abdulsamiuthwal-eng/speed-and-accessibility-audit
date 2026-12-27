# Day 3 — Keyboard Focus & `prefers-reduced-motion` Audit (`nexlevr.app`)

## Keyboard Tab Navigation

- **Tab presses tested:** 25
- **Unique focusable elements reached:** 25
- **Keyboard trap detected:** `False`
- **Focused elements with no outline/box-shadow indicator:** **`0`**
- **Zero-size / hidden elements receiving focus:** `0`

| Tab # | Tag | Label | Visible | Indicator | Outline | Box-Shadow |
| ---: | --- | --- | :---: | :---: | --- | --- |
| 1 | `a` | `Nexlevr home` | True | YES | `0.909091px auto` | `-` |
| 2 | `a` | `Nexus` | True | YES | `0.909091px auto` | `-` |
| 3 | `a` | `Proof` | True | YES | `0.909091px auto` | `-` |
| 4 | `a` | `Blast` | True | YES | `0.909091px auto` | `-` |
| 5 | `a` | `Tasks` | True | YES | `0.909091px auto` | `-` |
| 6 | `a` | `Internship` | True | YES | `0.909091px auto` | `-` |
| 7 | `button` | `Switch to dark mode` | True | YES | `0.909091px auto` | `rgba(23, 20, 15, 0.04) 0px 1px 2px 0px` |
| 8 | `a` | `Schedule a call with Nexlevr` | True | YES | `0.909091px auto` | `-` |
| 9 | `a` | `Start on WhatsApp` | True | YES | `0.909091px auto` | `-` |
| 10 | `a` | `Learn more about AI agents and automation` | True | YES | `0.909091px auto` | `-` |
| 11 | `button` | `Automate: AI agents and automation` | True | YES | `2.72727px solid` | `rgb(93, 8, 8) 0px 1px 0px 0px` |
| 12 | `button` | `Chat with Nexlevr` | True | YES | `0.909091px auto` | `-` |
| 13 | `a` | `Instagram` | True | YES | `0.909091px auto` | `rgba(160, 20, 30, 0.7) 0px 8px 18px -10p` |
| 14 | `a` | `LinkedIn` | True | YES | `0.909091px auto` | `rgba(160, 20, 30, 0.7) 0px 8px 18px -10p` |
| 15 | `a` | `GitHub` | True | YES | `0.909091px auto` | `rgba(160, 20, 30, 0.7) 0px 8px 18px -10p` |
| 16 | `a` | `WhatsApp` | True | YES | `0.909091px auto` | `rgba(160, 20, 30, 0.7) 0px 8px 18px -10p` |
| 17 | `a` | `Email` | True | YES | `0.909091px auto` | `rgba(160, 20, 30, 0.7) 0px 8px 18px -10p` |
| 18 | `a` | `Nexus` | True | YES | `0.909091px auto` | `-` |
| 19 | `a` | `Proof` | True | YES | `0.909091px auto` | `-` |
| 20 | `a` | `Blast` | True | YES | `0.909091px auto` | `-` |
| 21 | `a` | `Tasks` | True | YES | `0.909091px auto` | `-` |
| 22 | `a` | `Internship` | True | YES | `0.909091px auto` | `-` |
| 23 | `button` | `Make the robot dance` | True | YES | `0.909091px auto` | `-` |
| 24 | `a` | `Back to top` | True | YES | `0.909091px auto` | `-` |
| 25 | `a` | `Cookie policy` | True | YES | `0.909091px auto` | `-` |

## `prefers-reduced-motion` Behavior

### Mode: `no-preference` (media query matches: `False`)
- **Active Web Animations API count:** `20`
- **Video `/hero-film-v3.mp4`:** autoplay=`True`, paused=`False`, currentTime=`19.995s`

### Mode: `reduce` (media query matches: `True`)
- **Active Web Animations API count:** `2`
- **Video `/hero-film-v3.mp4`:** autoplay=`True`, paused=`False`, currentTime=`19.916s`

