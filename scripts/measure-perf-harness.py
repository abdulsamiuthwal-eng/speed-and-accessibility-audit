"""Measure Day 6 performance metrics comparing /baseline/ vs /fixed/ locally."""

from __future__ import annotations

import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

REPO_ROOT = Path(__file__).resolve().parents[1]
CONFIG_PATH = REPO_ROOT / "config" / "perf.day06.json"
OUT_JSON = REPO_ROOT / "reports" / "day-06" / "perf-comparison.json"
OUT_MD = REPO_ROOT / "reports" / "day-06" / "perf-comparison.md"
PORT = 4175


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


def measure_route(page, url: str) -> dict:
    # Install Long Task observer before navigation starts.
    page.add_init_script(
        """() => {
            window.__longTasks = [];
            try {
                const po = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        window.__longTasks.push({
                            name: entry.name,
                            duration: Math.round(entry.duration * 100) / 100
                        });
                    }
                });
                po.observe({ type: 'longtask', buffered: true });
            } catch {}
        }"""
    )

    response = page.goto(url, wait_until="load")
    page.wait_for_timeout(200)

    headers = response.headers if response else {}
    body_bytes = len(response.body()) if response else 0

    metrics = page.evaluate(
        """() => {
            const preloadFonts = document.querySelectorAll('link[rel="preload"][as="font"]').length;
            const renderBlockingStylesheets = document.querySelectorAll('link[rel="stylesheet"]').length;
            const imgs = [...document.querySelectorAll('img')];
            const missingDims = imgs.filter(img => !img.getAttribute('width') || !img.getAttribute('height')).length;
            const lazyImgs = imgs.filter(img => img.getAttribute('loading') === 'lazy').length;
            const video = document.querySelector('video');
            const videoPreload = video ? (video.getAttribute('preload') || 'none') : null;
            const deferredScripts = [...document.querySelectorAll('script[defer]')].length;
            const longTasks = window.__longTasks || [];
            const totalBlockingMs = longTasks.reduce((acc, t) => acc + Math.max(0, t.duration - 50), 0);
            const nav = performance.getEntriesByType('navigation')[0];
            return {
                preloadFonts,
                renderBlockingStylesheets,
                totalImages: imgs.length,
                missingDims,
                lazyImgs,
                videoPreload,
                deferredScripts,
                longTaskCount: longTasks.length,
                maxLongTaskMs: longTasks.reduce((m, t) => Math.max(m, t.duration), 0),
                totalBlockingMs: Math.round(totalBlockingMs * 100) / 100,
                domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd * 100) / 100 : 0,
                loadMs: nav ? Math.round(nav.loadEventEnd * 100) / 100 : 0,
            };
        }"""
    )

    metrics["htmlDecodedBytes"] = body_bytes
    metrics["contentEncoding"] = headers.get("content-encoding", "none")
    metrics["cspReportOnly"] = bool(headers.get("content-security-policy-report-only"))
    return metrics


def write_markdown(report: dict) -> None:
    b = report["results"]["baseline"]
    f = report["results"]["fixed"]
    lines = [
        "# Day 6 Performance Comparison Report (`baseline` vs `fixed`)",
        "",
        f"- **Generated:** `{report['generatedAt']}`",
        "- **Harness:** Local Node fixture server with gzip & `CSP-Report-Only` on `/fixed/`",
        "- **Scope:** Measures real Playwright navigation & Long Task metrics on the reproducible local harness (`PERF-01`..`PERF-06`, `SEC-01`).",
        "",
        "| Metric (Finding ID) | Baseline | Fixed | Budget / Target |",
        "| --- | ---: | ---: | --- |",
        f"| Long Tasks (`>50ms`) (`PERF-01`) | {b['longTaskCount']} | {f['longTaskCount']} | `<= {report['budgets']['maxLongTasks']}` |",
        f"| Max Long Task (`ms`) (`PERF-01`) | {b['maxLongTaskMs']} | {f['maxLongTaskMs']} | `< 50` |",
        f"| Total Blocking Time (`ms`) (`PERF-01`) | {b['totalBlockingMs']} | {f['totalBlockingMs']} | `<= {report['budgets']['maxBlockingMs']}` |",
        f"| Preloaded Fonts (`PERF-06`) | {b['preloadFonts']} | {f['preloadFonts']} | `<= {report['budgets']['maxPreloadedFonts']}` |",
        f"| Render-Blocking Stylesheets (`PERF-04`) | {b['renderBlockingStylesheets']} | {f['renderBlockingStylesheets']} | `<= {report['budgets']['maxRenderBlockingStylesheets']}` |",
        f"| Images Missing `width`/`height` (`PERF-05`) | {b['missingDims']} / {b['totalImages']} | {f['missingDims']} / {f['totalImages']} | `0` |",
        f"| Lazy-Loaded Images (`PERF-05`) | {b['lazyImgs']} / {b['totalImages']} | {f['lazyImgs']} / {f['totalImages']} | All below-fold |",
        f"| Video `preload` (`PERF-02`) | `{b['videoPreload']}` | `{f['videoPreload']}` | `none` / `metadata` |",
        f"| Deferred Scripts (`PERF-03`) | {b['deferredScripts']} | {f['deferredScripts']} | `>= 1` |",
        f"| HTML Content-Encoding | `{b['contentEncoding']}` | `{f['contentEncoding']}` | `gzip` |",
        f"| HTML Decoded Bytes | {b['htmlDecodedBytes']} | {f['htmlDecodedBytes']} | `<= {report['budgets']['maxInitialHtmlBytes']}` |",
        f"| `CSP-Report-Only` Header (`SEC-01`) | `{b['cspReportOnly']}` | `{f['cspReportOnly']}` | `true` |",
        f"| DOMContentLoaded (`ms`) | {b['domContentLoadedMs']} | {f['domContentLoadedMs']} | Lower is better |",
        f"| Load Event (`ms`) | {b['loadMs']} | {f['loadMs']} | Lower is better |",
        "",
        "## Note",
        "- These gains are verified strictly on the local reproducible harness (`harness/baseline/` vs `harness/fixed/`). Live `nexlevr.janeeshp.com` production scores require upstream deployment.",
    ]
    OUT_MD.parent.mkdir(parents=True, exist_ok=True)
    OUT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    base_url = f"http://127.0.0.1:{PORT}"
    env = {**dict(__import__("os").environ), "PORT": str(PORT)}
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
            context = browser.new_context(reduced_motion="reduce")
            page_b = context.new_page()
            baseline = measure_route(page_b, f"{base_url}{cfg['routes']['baseline']}")
            page_b.close()

            page_f = context.new_page()
            fixed = measure_route(page_f, f"{base_url}{cfg['routes']['fixed']}")
            page_f.close()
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


if __name__ == "__main__":
    main()
