"""Verify keyboard Tab order, focus-ring width, skip-link, and zero keyboard traps."""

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
OUT_JSON = REPO_ROOT / "reports" / "day-07" / "keyboard-sweep.json"
OUT_MD = REPO_ROOT / "reports" / "day-07" / "keyboard-sweep.md"
PORT = 4178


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


def sweep_keyboard(page, url: str) -> dict:
    page.goto(url, wait_until="load")
    page.wait_for_timeout(150)

    stops = []
    seen = set()
    trap_detected = False
    consecutive_video = 0

    for step in range(30):
        page.keyboard.press("Tab")
        info = page.evaluate(
            """() => {
                const el = document.activeElement;
                if (!el || el === document.body) return null;
                const cs = getComputedStyle(el);
                return {
                    tag: el.tagName.toLowerCase(),
                    text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 40),
                    href: el.getAttribute('href') || '',
                    outlineWidthPx: parseFloat(cs.outlineWidth || '0'),
                    outlineStyle: cs.outlineStyle,
                };
            }"""
        )
        if not info:
            break
        key = f"{info['tag']}|{info['text']}|{info['href']}"
        if info["tag"] == "video":
            consecutive_video += 1
            if consecutive_video > 8:
                trap_detected = True
                break
            if key in seen:
                continue
        else:
            consecutive_video = 0
            if step > 1 and stops and key == f"{stops[-1]['tag']}|{stops[-1]['text']}|{stops[-1]['href']}":
                trap_detected = True
                break
        if key in seen and step > 3:
            break
        seen.add(key)
        stops.append(info)

    min_outline = min((s["outlineWidthPx"] for s in stops), default=0.0)
    first_is_skip = bool(stops and stops[0]["href"] == "#main")

    return {
        "tabStopsReached": len(stops),
        "firstStopIsSkipLink": first_is_skip,
        "minFocusOutlinePx": min_outline,
        "trapDetected": trap_detected,
        "stops": stops,
    }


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
            baseline = sweep_keyboard(page, f"{base_url}{cfg['routes']['baseline']}")
            fixed = sweep_keyboard(page, f"{base_url}{cfg['routes']['fixed']}")
            browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except subprocess.TimeoutExpired:
            proc.kill()

    report = {
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "results": {"baseline": baseline, "fixed": fixed},
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    md = "\n".join([
        "# Day 7 Keyboard Tab-Order & Focus-Ring Sweep (`A11Y-05`, `A11Y-07`)",
        "",
        f"- **Generated:** `{report['generatedAt']}`",
        "",
        "| Metric | Baseline | Fixed | Target |",
        "| --- | ---: | ---: | --- |",
        f"| Tab Stops Reached | {baseline['tabStopsReached']} | {fixed['tabStopsReached']} | All interactive elements |",
        f"| First Tab Stop Is Skip Link (`#main`) | `{baseline['firstStopIsSkipLink']}` | **`{fixed['firstStopIsSkipLink']}`** | `true` |",
        f"| Min Focus Outline Width (`px`) | `{baseline['minFocusOutlinePx']}px` | **`{fixed['minFocusOutlinePx']}px`** | `>= 2.0px` |",
        f"| Keyboard Trap Detected | `{baseline['trapDetected']}` | **`{fixed['trapDetected']}`** | `false` |",
        "",
    ])
    OUT_MD.write_text(md, encoding="utf-8")
    print(md)


if __name__ == "__main__":
    main()
