"""Verify computed WCAG 2.1 AA contrast ratios on /baseline/ vs /fixed/."""

from __future__ import annotations

import json
import os
import subprocess
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[1]
CONFIG_PATH = REPO_ROOT / "config" / "a11y.day07.json"
OUT_JSON = REPO_ROOT / "reports" / "day-07" / "contrast-comparison.json"
OUT_MD = REPO_ROOT / "reports" / "day-07" / "contrast-comparison.md"
PORT = 4177


def wait_for_server(url: str, timeout_s: float = 10.0) -> None:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.0) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.15)
    raise RuntimeError(f"Harness server did not start within {timeout_s}s: {url}")


def measure_contrast(page, url: str) -> dict:
    page.goto(url, wait_until="load")
    page.wait_for_timeout(150)
    return page.evaluate(
        """() => {
            function parseRgba(str) {
                const m = str.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
                if (!m) return [0, 0, 0, 1];
                return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
            }
            function blendOverWhite([r, g, b, a]) {
                return [
                    r * a + 255 * (1 - a),
                    g * a + 255 * (1 - a),
                    b * a + 255 * (1 - a),
                ];
            }
            function luminance([r, g, b]) {
                const srgb = [r, g, b].map(v => {
                    const c = v / 255;
                    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
                });
                return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
            }
            function contrast(fgStr, bgStr) {
                const fg = blendOverWhite(parseRgba(fgStr));
                const bg = blendOverWhite(parseRgba(bgStr === 'rgba(0, 0, 0, 0)' ? 'rgb(255,255,255)' : bgStr));
                const l1 = luminance(fg);
                const l2 = luminance(bg);
                const hi = Math.max(l1, l2);
                const lo = Math.min(l1, l2);
                return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
            }

            const bodyBg = getComputedStyle(document.body).backgroundColor;
            const accentEl = document.querySelector('.accent, .accent-bad');
            const subEl = document.querySelector('.hero-subtitle');
            const accentCs = getComputedStyle(accentEl);
            const subCs = getComputedStyle(subEl);

            return {
                accentText: accentEl ? accentEl.textContent.trim() : '',
                accentColor: accentCs.color,
                accentFontSizePx: parseFloat(accentCs.fontSize),
                accentContrast: contrast(accentCs.color, bodyBg),
                subtitleText: subEl ? subEl.textContent.trim() : '',
                subtitleColor: subCs.color,
                subtitleFontSizePx: parseFloat(subCs.fontSize),
                subtitleContrast: contrast(subCs.color, bodyBg),
            };
        }"""
    )


def main() -> None:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    base_url = f"http://127.0.0.1:{PORT}"
    env = {**os.environ, "PORT": str(PORT)}
    proc = subprocess.Popen(
        ["node", str(REPO_ROOT / "scripts" / "serve-harness.mjs")],
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    try:
        wait_for_server(f"{base_url}/health")
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()
            baseline = measure_contrast(page, f"{base_url}{cfg['routes']['baseline']}")
            fixed = measure_contrast(page, f"{base_url}{cfg['routes']['fixed']}")
            browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()

    report = {
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "budgets": cfg["budgets"],
        "results": {"baseline": baseline, "fixed": fixed},
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    md = "\n".join([
        "# Day 7 WCAG 2.1 AA Contrast Ratio Comparison (`A11Y-04`)",
        "",
        f"- **Generated:** `{report['generatedAt']}`",
        "",
        "| Element | Baseline Ratio | Fixed Ratio | WCAG AA Threshold |",
        "| --- | ---: | ---: | --- |",
        f"| Hero Accent (`business advantage.`) | `{baseline['accentContrast']}:1` | **`{fixed['accentContrast']}:1`** | `>= 3.0:1` (large) / `>= 4.5:1` (normal) |",
        f"| Hero Subtitle (`Strategy, design...`) | `{baseline['subtitleContrast']}:1` | **`{fixed['subtitleContrast']}:1`** | `>= 4.5:1` (normal text) |",
        "",
    ])
    OUT_MD.write_text(md, encoding="utf-8")
    print(md)


if __name__ == "__main__":
    main()
