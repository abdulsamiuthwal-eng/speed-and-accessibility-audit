"""Live Playwright keyboard Tab focus-ring and prefers-reduced-motion audit."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

TARGET_URL = "https://www.nexlevr.app/"
OUT_DIR = Path("reports/day-03")
MAX_TABS = 25


def run_keyboard_audit(browser) -> dict:
    context = browser.new_context(viewport={"width": 1350, "height": 940})
    page = context.new_page()
    page.goto(TARGET_URL, wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(800)

    stops = []
    seen_keys = set()
    trap_detected = False

    for step in range(1, MAX_TABS + 1):
        page.keyboard.press("Tab")
        page.wait_for_timeout(100)
        info = page.evaluate(
            """() => {
                const el = document.activeElement;
                if (!el || el === document.body || el === document.documentElement) {
                    return { isBody: true, tag: el?.tagName?.toLowerCase() || 'none' };
                }
                const cs = getComputedStyle(el);
                const r = el.getBoundingClientRect();
                const hasOutline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
                const hasBoxShadow = cs.boxShadow && cs.boxShadow !== 'none';
                const label = (el.getAttribute('aria-label') || el.innerText || el.textContent || el.getAttribute('title') || '').trim().replace(/\\s+/g, ' ').slice(0, 60);
                return {
                    isBody: false,
                    tag: el.tagName.toLowerCase(),
                    role: el.getAttribute('role') || '',
                    label,
                    href: el.getAttribute('href') || '',
                    visible: r.width > 0 && r.height > 0,
                    offscreen: r.bottom < 0 || r.top > window.innerHeight * 6 || r.right < 0 || r.left > window.innerWidth,
                    outlineStyle: cs.outlineStyle,
                    outlineWidth: cs.outlineWidth,
                    outlineColor: cs.outlineColor,
                    boxShadow: cs.boxShadow === 'none' ? '' : cs.boxShadow.slice(0, 80),
                    hasVisibleIndicator: Boolean(hasOutline || hasBoxShadow),
                    top: Math.round(r.top),
                    left: Math.round(r.left),
                };
            }"""
        )
        info["step"] = step
        if not info.get("isBody"):
            sig = (info["tag"], info["label"], info["href"], info["left"], info["top"])
            if step > 2 and stops and sig == (stops[-1].get("tag"), stops[-1].get("label"), stops[-1].get("href"), stops[-1].get("left"), stops[-1].get("top")):
                trap_detected = True
            seen_keys.add(sig)
        stops.append(info)

    context.close()
    active_stops = [s for s in stops if not s.get("isBody")]
    missing_focus = [s for s in active_stops if not s["hasVisibleIndicator"]]
    invisible_stops = [s for s in active_stops if not s["visible"]]
    return {
        "maxTabsTested": MAX_TABS,
        "uniqueElementsFocused": len(seen_keys),
        "trapDetected": trap_detected,
        "focusIndicatorMissingCount": len(missing_focus),
        "invisibleFocusCount": len(invisible_stops),
        "stops": stops,
    }


def run_reduced_motion_audit(browser, scheme: str) -> dict:
    context = browser.new_context(
        viewport={"width": 1350, "height": 940},
        reduced_motion=scheme,
    )
    page = context.new_page()
    page.goto(TARGET_URL, wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(1200)

    state = page.evaluate(
        """() => {
            const mediaMatches = matchMedia('(prefers-reduced-motion: reduce)').matches;
            const videos = [...document.querySelectorAll('video')].map((v) => ({
                src: v.getAttribute('src') || '',
                autoplay: v.hasAttribute('autoplay'),
                paused: v.paused,
                currentTime: Number((v.currentTime || 0).toFixed(3)),
            }));
            const activeAnimations = document.getAnimations ? document.getAnimations().length : -1;
            return { mediaMatches, videos, activeAnimations };
        }"""
    )
    context.close()
    return {"reducedMotionSetting": scheme, **state}


def format_markdown(keyboard: dict, motion_runs: list[dict]) -> str:
    lines = [
        "# Day 3 — Keyboard Focus & `prefers-reduced-motion` Audit (`nexlevr.app`)",
        "",
        "## Keyboard Tab Navigation",
        "",
        f"- **Tab presses tested:** {keyboard['maxTabsTested']}",
        f"- **Unique focusable elements reached:** {keyboard['uniqueElementsFocused']}",
        f"- **Keyboard trap detected:** `{keyboard['trapDetected']}`",
        f"- **Focused elements with no outline/box-shadow indicator:** **`{keyboard['focusIndicatorMissingCount']}`**",
        f"- **Zero-size / hidden elements receiving focus:** `{keyboard['invisibleFocusCount']}`",
        "",
        "| Tab # | Tag | Label | Visible | Indicator | Outline | Box-Shadow |",
        "| ---: | --- | --- | :---: | :---: | --- | --- |",
    ]
    for s in keyboard["stops"]:
        if s.get("isBody"):
            lines.append(f"| {s['step']} | `{s['tag']}` | *(document body)* | - | - | - | - |")
        else:
            ind = "YES" if s["hasVisibleIndicator"] else "**NO**"
            out = f"{s['outlineWidth']} {s['outlineStyle']}"
            bs = s["boxShadow"][:40] if s["boxShadow"] else "-"
            lines.append(f"| {s['step']} | `{s['tag']}` | `{s['label']}` | {s['visible']} | {ind} | `{out}` | `{bs}` |")

    lines.extend(["", "## `prefers-reduced-motion` Behavior", ""])
    for m in motion_runs:
        lines.append(f"### Mode: `{m['reducedMotionSetting']}` (media query matches: `{m['mediaMatches']}`)")
        lines.append(f"- **Active Web Animations API count:** `{m['activeAnimations']}`")
        for v in m["videos"]:
            lines.append(f"- **Video `{v['src']}`:** autoplay=`{v['autoplay']}`, paused=`{v['paused']}`, currentTime=`{v['currentTime']}s`")
        lines.append("")

    return "\n".join(lines) + "\n"


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        keyboard = run_keyboard_audit(browser)
        motion_runs = [
            run_reduced_motion_audit(browser, "no-preference"),
            run_reduced_motion_audit(browser, "reduce"),
        ]
        browser.close()

    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "targetUrl": TARGET_URL,
        "keyboard": keyboard,
        "reducedMotion": motion_runs,
    }
    json_path = OUT_DIR / "keyboard-and-motion-audit.json"
    md_path = OUT_DIR / "keyboard-and-motion-audit.md"
    json_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    md_path.write_text(format_markdown(keyboard, motion_runs), encoding="utf-8")
    print(f"Saved {json_path}")
    print(f"Saved {md_path}")


if __name__ == "__main__":
    main()
