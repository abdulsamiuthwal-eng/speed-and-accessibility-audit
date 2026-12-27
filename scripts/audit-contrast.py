"""Live computed WCAG 2.1 AA text contrast spot-check on nexlevr.app."""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

TARGET_URL = "https://www.nexlevr.app/"
OUT_DIR = Path("reports/day-03")


def parse_rgba(value: str) -> tuple[float, float, float, float]:
    nums = [float(x) for x in re.findall(r"[\d.]+", value)]
    if len(nums) == 3:
        return nums[0], nums[1], nums[2], 1.0
    if len(nums) >= 4:
        return nums[0], nums[1], nums[2], nums[3]
    return 0.0, 0.0, 0.0, 0.0


def rel_luminance(r: float, g: float, b: float) -> float:
    def ch(v: float) -> float:
        s = v / 255.0
        return s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4

    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast_ratio(fg: tuple[float, float, float], bg: tuple[float, float, float]) -> float:
    l1 = rel_luminance(*fg)
    l2 = rel_luminance(*bg)
    hi, lo = max(l1, l2), min(l1, l2)
    return round((hi + 0.05) / (lo + 0.05), 2)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1350, "height": 940})
        page.goto(TARGET_URL, wait_until="networkidle", timeout=45000)
        page.wait_for_timeout(800)

        samples = page.evaluate(
            """() => {
                function effectiveBg(el) {
                    let node = el;
                    while (node && node !== document.documentElement) {
                        const bg = getComputedStyle(node).backgroundColor;
                        const m = bg.match(/[\\d.]+/g);
                        if (m && (m.length === 3 || parseFloat(m[3]) > 0.85)) {
                            return { color: bg, from: node.tagName.toLowerCase(), opaque: true };
                        }
                        node = node.parentElement;
                    }
                    return { color: getComputedStyle(document.body).backgroundColor || 'rgb(0,0,0)', from: 'body', opaque: false };
                }

                const els = [...document.querySelectorAll('h1,h2,h3,p,a,button,span,li,footer a,footer p')];
                const out = [];
                const seen = new Set();
                for (const el of els) {
                    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue.trim()).join(' ').trim();
                    if (!text || text.length < 2) continue;
                    const r = el.getBoundingClientRect();
                    if (r.width === 0 || r.height === 0) continue;
                    const cs = getComputedStyle(el);
                    if (parseFloat(cs.opacity) < 0.2 || cs.visibility === 'hidden') continue;
                    const bg = effectiveBg(el);
                    const key = `${text.slice(0, 40)}|${cs.color}|${bg.color}`;
                    if (seen.has(key)) continue;
                    seen.add(key);
                    const bgClip = cs.webkitBackgroundClip || cs.backgroundClip || '';
                    const isGradientText = bgClip === 'text' && cs.color === 'rgba(0, 0, 0, 0)';
                    out.push({
                        tag: el.tagName.toLowerCase(),
                        text: text.slice(0, 60),
                        fg: cs.color,
                        bg: bg.color,
                        bgOpaque: bg.opaque,
                        isGradientText,
                        fontSizePx: parseFloat(cs.fontSize),
                        fontWeight: parseInt(cs.fontWeight, 10) || 400,
                        opacity: parseFloat(cs.opacity),
                    });
                }
                return out;
            }"""
        )
        browser.close()

    checked = []
    failing = []
    gradient_text = []
    for s in samples:
        if s.get("isGradientText"):
            gradient_text.append(s)
            continue
        fg_rgba = parse_rgba(s["fg"])
        bg_rgba = parse_rgba(s["bg"])
        # Blend foreground alpha over resolved background
        a = fg_rgba[3] * s["opacity"]
        blended_fg = (
            fg_rgba[0] * a + bg_rgba[0] * (1 - a),
            fg_rgba[1] * a + bg_rgba[1] * (1 - a),
            fg_rgba[2] * a + bg_rgba[2] * (1 - a),
        )
        ratio = contrast_ratio(blended_fg, bg_rgba[:3])
        is_large = s["fontSizePx"] >= 24 or (s["fontSizePx"] >= 18.66 and s["fontWeight"] >= 700)
        threshold = 3.0 if is_large else 4.5
        passed = ratio >= threshold
        entry = {
            **s,
            "contrastRatio": ratio,
            "wcagThreshold": threshold,
            "isLargeText": is_large,
            "passesAA": passed,
        }
        checked.append(entry)
        if not passed:
            failing.append(entry)

    failing.sort(key=lambda x: x["contrastRatio"])

    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "targetUrl": TARGET_URL,
        "totalSampled": len(checked),
        "gradientTextCount": len(gradient_text),
        "failingCount": len(failing),
        "failing": failing,
        "gradientText": gradient_text,
        "samples": checked[:80],
    }
    json_path = OUT_DIR / "contrast-spotcheck.json"
    md_lines = [
        "# Day 3 — Computed Text Contrast Spot-Check (`nexlevr.app`)",
        "",
        f"- **Solid/alpha text elements evaluated:** {len(checked)}",
        f"- **Gradient `background-clip: text` elements (manual check required):** {len(gradient_text)}",
        f"- **Confirmed below WCAG 2.1 AA (`4.5:1` normal / `3.0:1` large):** **`{len(failing)}`**",
        "",
        "> Note: Gradient-clipped headlines (`color: transparent`) are separated from solid-color failures to avoid false positives; verify minimum gradient stop contrast visually in both light and dark modes.",
        "",
        "## Confirmed Low-Contrast Findings",
        "",
    ]
    if not failing:
        md_lines.append("- No sampled solid-background text fell below WCAG 2.1 AA thresholds.")
    else:
        md_lines.extend([
            "| Tag | Sample Text | Font | FG | Resolved BG | Ratio | Required |",
            "| --- | --- | --- | --- | --- | ---: | ---: |",
        ])
        for f in failing[:25]:
            md_lines.append(
                f"| `{f['tag']}` | `{f['text'].replace('|', '/')}` | {f['fontSizePx']}px/{f['fontWeight']} | `{f['fg']}` | `{f['bg']}` | **{f['contrastRatio']}:1** | {f['wcagThreshold']}:1 |"
            )

    if gradient_text:
        md_lines.extend([
            "",
            "## Gradient-Clipped Text (Requires Manual Visual Verification)",
            "",
            *[f"- `{g['tag']}` `{g['text'].replace('|', '/')}` ({g['fontSizePx']}px/{g['fontWeight']})" for g in gradient_text],
        ])

    md_path = OUT_DIR / "contrast-spotcheck.md"
    json_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    md_path.write_text("\n".join(md_lines) + "\n", encoding="utf-8")
    print(f"Saved {json_path} (sampled={len(checked)}, failing={len(failing)})")
    print(f"Saved {md_path}")


if __name__ == "__main__":
    main()
