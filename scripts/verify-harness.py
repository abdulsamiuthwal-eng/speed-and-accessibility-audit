"""Verify Day 5 local harness fixtures against PERF-01..06 & A11Y-02..07 budgets."""

from __future__ import annotations

import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[1]
CONFIG_PATH = REPO_ROOT / "config" / "harness.day05.json"
OUT_JSON = REPO_ROOT / "reports" / "day-05" / "harness-baseline.json"
OUT_MD = REPO_ROOT / "reports" / "day-05" / "harness-baseline.md"


def wait_for_server(url: str, timeout_s: float = 10.0) -> None:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=1.0) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.2)
    raise RuntimeError(f"Harness server did not start within {timeout_s}s: {url}")


def audit_page(page, url: str) -> dict:
    page.goto(url, wait_until="domcontentloaded")
    page.wait_for_timeout(150)

    data = page.evaluate(
        """() => {
            const preloadFonts = document.querySelectorAll('link[rel="preload"][as="font"]').length;
            const imgs = [...document.querySelectorAll('img')];
            const missingDims = imgs.filter(img => !img.getAttribute('width') || !img.getAttribute('height')).length;
            const lazyImgs = imgs.filter(img => img.getAttribute('loading') === 'lazy').length;
            const skipLink = !!document.querySelector('a[href="#main"]');
            const navs = [...document.querySelectorAll('nav')];
            const unlabeledNavs = navs.filter(n => !n.getAttribute('aria-label') && !n.getAttribute('aria-labelledby')).length;
            const buttons = [...document.querySelectorAll('button')];
            const unnamedButtons = buttons.filter(b => !(b.getAttribute('aria-label') || b.innerText.trim())).length;
            const svgs = [...document.querySelectorAll('svg[role="img"]')];
            const unnamedSvgs = svgs.filter(s => !(s.getAttribute('aria-label') || s.querySelector('title'))).length;
            const smallTargets = [...document.querySelectorAll('a, button')].filter(el => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0 && r.height < 24;
            }).length;
            const video = document.querySelector('video');
            const videoPreload = video ? (video.getAttribute('preload') || 'none') : null;
            const videoControls = video ? video.hasAttribute('controls') : false;
            const reducedHandled = video ? video.dataset.reducedMotionHandled : null;
            const focusEl = document.querySelector('a, button');
            let focusOutlineWidth = 0;
            if (focusEl) {
                focusEl.focus();
                focusOutlineWidth = parseFloat(getComputedStyle(focusEl).outlineWidth || '0');
            }
            return {
                preloadFonts,
                totalImages: imgs.length,
                missingDims,
                lazyImgs,
                skipLink,
                unlabeledNavs,
                unnamedButtons,
                unnamedSvgs,
                smallTargets,
                videoPreload,
                videoControls,
                reducedHandled,
                focusOutlineWidth,
            };
        }"""
    )
    return data


def write_markdown(report: dict) -> None:
    b = report["results"]["baseline"]
    f = report["results"]["fixed"]
    lines = [
        "# Day 5 Harness Verification Report (`baseline` vs `fixed` scaffold)",
        "",
        f"- **Generated:** `{report['generatedAt']}`",
        "- **Server:** Local Node fixture server (`scripts/serve-harness.mjs`)",
        "- **Scope:** Reproduces Day 1–4 top findings locally and verifies the Day 6–7 fixed scaffold.",
        "",
        "| Metric (Finding ID) | Baseline | Fixed Scaffold | Budget / Target |",
        "| --- | ---: | ---: | --- |",
        f"| Preloaded Fonts (`PERF-06`) | {b['preloadFonts']} | {f['preloadFonts']} | `<= {report['budgets']['maxPreloadedFonts']}` |",
        f"| Images Missing `width`/`height` (`PERF-05`) | {b['missingDims']} / {b['totalImages']} | {f['missingDims']} / {f['totalImages']} | `0` |",
        f"| Lazy-Loaded Images (`PERF-05`) | {b['lazyImgs']} / {b['totalImages']} | {f['lazyImgs']} / {f['totalImages']} | All below-fold |",
        f"| Video `preload` (`PERF-02`) | `{b['videoPreload']}` | `{f['videoPreload']}` | `none` / `metadata` |",
        f"| Video Controls (`A11Y-03`) | `{b['videoControls']}` | `{f['videoControls']}` | `true` |",
        f"| Reduced-Motion Guard (`A11Y-03`) | `{b['reducedHandled']}` | `{f['reducedHandled']}` | `true` |",
        f"| Skip Link Present (`A11Y-05`) | `{b['skipLink']}` | `{f['skipLink']}` | `true` |",
        f"| Unlabeled `<nav>` (`A11Y-05`) | {b['unlabeledNavs']} | {f['unlabeledNavs']} | `0` |",
        f"| Unnamed Buttons (`A11Y-02`) | {b['unnamedButtons']} | {f['unnamedButtons']} | `0` |",
        f"| Unnamed `role=img` SVGs (`A11Y-02`) | {b['unnamedSvgs']} | {f['unnamedSvgs']} | `0` |",
        f"| Sub-24px Interactive Targets (`A11Y-06`) | {b['smallTargets']} | {f['smallTargets']} | `0` |",
        f"| Focus Outline Width (`A11Y-07`) | `{b['focusOutlineWidth']}px` | `{f['focusOutlineWidth']}px` | `>= {report['budgets']['minFocusOutlinePx']}px` |",
        "",
        "## Note",
        "- This local harness reproduces the defect patterns verified on live `nexlevr.janeeshp.com` during Days 1–4 without claiming live production scores changed.",
    ]
    OUT_MD.parent.mkdir(parents=True, exist_ok=True)
    OUT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    base_url = f"http://{cfg['server']['host']}:{cfg['server']['port']}"
    proc = subprocess.Popen(
        ["node", str(REPO_ROOT / "scripts" / "serve-harness.mjs")],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    try:
        wait_for_server(f"{base_url}/health")
        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(reduced_motion="reduce")
            page = context.new_page()
            baseline = audit_page(page, f"{base_url}{cfg['server']['baselinePath']}")
            fixed = audit_page(page, f"{base_url}{cfg['server']['fixedPath']}")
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
    write_markdown(report)
    print(OUT_MD.read_text(encoding="utf-8"))

    # Sanity check: fixed scaffold should satisfy core structural assertions.
    if fixed["missingDims"] != 0 or not fixed["skipLink"] or fixed["unnamedButtons"] != 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
