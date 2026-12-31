"""Verify reduced-motion video handling, labels, landmarks, and 24px targets."""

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
OUT_JSON = REPO_ROOT / "reports" / "day-07" / "motion-and-targets.json"
OUT_MD = REPO_ROOT / "reports" / "day-07" / "motion-and-targets.md"
PORT = 4179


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


def audit_motion_and_semantics(page, url: str) -> dict:
    page.goto(url, wait_until="load")
    page.wait_for_timeout(150)
    return page.evaluate(
        """() => {
            const video = document.querySelector('video');
            const toggleBtn = document.getElementById('video-toggle');
            const navs = [...document.querySelectorAll('nav')];
            const unlabeledNavs = navs.filter(n => !n.getAttribute('aria-label') && !n.getAttribute('aria-labelledby')).length;
            const buttons = [...document.querySelectorAll('button')];
            const unnamedControls = buttons.filter(b => !(b.getAttribute('aria-label') || b.innerText.trim())).length;
            const svgs = [...document.querySelectorAll('svg[role="img"]')];
            const unnamedSvgs = svgs.filter(s => !(s.getAttribute('aria-label') || s.querySelector('title'))).length;
            const smallTargets = [...document.querySelectorAll('a, button')].filter(el => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0 && (r.height < 24 || r.width < 24);
            }).length;

            return {
                videoPausedUnderReducedMotion: video ? video.paused : false,
                videoHasAutoplayAttr: video ? video.hasAttribute('autoplay') : false,
                videoHasControlsAttr: video ? video.hasAttribute('controls') : false,
                videoReducedMotionHandled: video ? video.dataset.reducedMotionHandled === 'true' : false,
                hasVisibleVideoToggle: Boolean(toggleBtn),
                unlabeledNavs,
                unnamedControls,
                unnamedSvgs,
                smallTargets,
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
            ctx = browser.new_context(reduced_motion="reduce")
            page = ctx.new_page()
            baseline = audit_motion_and_semantics(page, f"{base_url}{cfg['routes']['baseline']}")
            fixed = audit_motion_and_semantics(page, f"{base_url}{cfg['routes']['fixed']}")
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
        "# Day 7 Reduced Motion, Labels & Target Size Audit (`A11Y-02`, `A11Y-03`, `A11Y-06`)",
        "",
        f"- **Generated:** `{report['generatedAt']}`",
        "",
        "| Metric | Baseline | Fixed | Target |",
        "| --- | ---: | ---: | --- |",
        f"| Video Paused Under `prefers-reduced-motion` | `{baseline['videoPausedUnderReducedMotion']}` | **`{fixed['videoPausedUnderReducedMotion']}`** | `true` |",
        f"| Video `autoplay` Attribute Present | `{baseline['videoHasAutoplayAttr']}` | **`{fixed['videoHasAutoplayAttr']}`** | `false` |",
        f"| Visible Play/Pause Toggle Button | `{baseline['hasVisibleVideoToggle']}` | **`{fixed['hasVisibleVideoToggle']}`** | `true` |",
        f"| Unlabeled `<nav>` Landmarks | {baseline['unlabeledNavs']} | **{fixed['unlabeledNavs']}** | `0` |",
        f"| Unnamed Controls | {baseline['unnamedControls']} | **{fixed['unnamedControls']}** | `0` |",
        f"| Unnamed `role=img` SVGs | {baseline['unnamedSvgs']} | **{fixed['unnamedSvgs']}** | `0` |",
        f"| Sub-24px Interactive Targets | {baseline['smallTargets']} | **{fixed['smallTargets']}** | `0` |",
        "",
    ])
    OUT_MD.write_text(md, encoding="utf-8")
    print(md)


if __name__ == "__main__":
    main()
