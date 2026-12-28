"""Audit images across all 5 routes for sizing waste, format, lazy loading & CLS risk."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

CONFIG_PATH = Path("config/routes.day04.json")


def audit_route_images(page, target: dict) -> dict:
    page.goto(target["url"], wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(800)
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    page.wait_for_timeout(800)
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(200)

    imgs = page.evaluate(
        """() => {
            const vh = window.innerHeight || 940;
            return [...document.querySelectorAll('img')].map((img) => {
                const r = img.getBoundingClientRect();
                const absTop = r.top + window.scrollY;
                const src = img.currentSrc || img.getAttribute('src') || '';
                const lower = src.toLowerCase();
                let ext = 'other';
                if (lower.includes('.avif') || lower.includes('format=avif')) ext = 'avif';
                else if (lower.includes('.webp') || lower.includes('format=webp')) ext = 'webp';
                else if (lower.includes('.svg')) ext = 'svg';
                else if (lower.includes('.png')) ext = 'png';
                else if (lower.includes('.jpg') || lower.includes('.jpeg')) ext = 'jpeg';
                const rw = Math.round(r.width);
                const rh = Math.round(r.height);
                const nw = img.naturalWidth || 0;
                const nh = img.naturalHeight || 0;
                const oversized = rw > 0 && rh > 0 && nw > rw * 2 && nh > rh * 2;
                const belowFold = absTop > vh * 1.15;
                const loading = img.getAttribute('loading') || 'eager(default)';
                const hasExplicitDims = img.hasAttribute('width') && img.hasAttribute('height');
                return {
                    src: src.slice(0, 140),
                    ext,
                    renderedW: rw,
                    renderedH: rh,
                    naturalW: nw,
                    naturalH: nh,
                    oversized,
                    belowFold,
                    loading,
                    hasExplicitDims,
                    hasSrcset: Boolean(img.getAttribute('srcset')),
                    hasSizes: Boolean(img.getAttribute('sizes')),
                };
            });
        }"""
    )

    ext_counts: dict[str, int] = {}
    for im in imgs:
        ext_counts[im["ext"]] = ext_counts.get(im["ext"], 0) + 1

    oversized = [im for im in imgs if im["oversized"]]
    below_fold_eager = [im for im in imgs if im["belowFold"] and im["loading"] != "lazy"]
    missing_dims = [im for im in imgs if not im["hasExplicitDims"] and im["renderedW"] > 0]
    legacy_raster = [im for im in imgs if im["ext"] in ("png", "jpeg")]

    return {
        "id": target["id"],
        "label": target["label"],
        "url": page.url,
        "totalImages": len(imgs),
        "formatBreakdown": ext_counts,
        "oversizedCount": len(oversized),
        "belowFoldEagerCount": len(below_fold_eager),
        "missingExplicitDimsCount": len(missing_dims),
        "legacyRasterCount": len(legacy_raster),
        "topOversized": sorted(
            oversized,
            key=lambda x: (x["naturalW"] * x["naturalH"]) - (x["renderedW"] * x["renderedH"]),
            reverse=True,
        )[:10],
    }


def format_markdown(results: list[dict]) -> str:
    lines = [
        "# Day 4 — Multi-Route Image Sizing, Formats & Lazy-Loading Audit",
        "",
        "| Route | Images | Legacy PNG/JPEG | Oversized (>2x) | Below-Fold Eager | Missing `width`/`height` |",
        "| --- | ---: | ---: | ---: | ---: | ---: |",
    ]
    for r in results:
        lines.append(
            f"| `{r['id']}` ({r['label']}) | **{r['totalImages']}** | {r['legacyRasterCount']} | **{r['oversizedCount']}** | {r['belowFoldEagerCount']} | {r['missingExplicitDimsCount']} |"
        )
    lines.append("")
    for r in results:
        lines.append(f"## {r['label']} (`{r['url']}`)")
        lines.append(f"- **Formats:** `{json.dumps(r['formatBreakdown'])}`")
        if r["topOversized"]:
            lines.append("- **Top oversized images (>2x rendered dimensions):**")
            for im in r["topOversized"][:5]:
                lines.append(
                    f"  - `{im['src']}` — natural `{im['naturalW']}x{im['naturalH']}` vs rendered `{im['renderedW']}x{im['renderedH']}` (`{im['ext']}`, `loading={im['loading']}`)"
                )
        else:
            lines.append("- No images exceeded 2x rendered dimensions.")
        lines.append("")
    return "\n".join(lines) + "\n"


def main() -> None:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    out_dir = Path(cfg["reportDir"])
    out_dir.mkdir(parents=True, exist_ok=True)

    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1350, "height": 940})
        page = context.new_page()
        for target in cfg["targets"]:
            results.append(audit_route_images(page, target))
        context.close()
        browser.close()

    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "routesAudited": len(results),
        "totalImagesAcrossRoutes": sum(r["totalImages"] for r in results),
        "totalOversizedAcrossRoutes": sum(r["oversizedCount"] for r in results),
        "results": results,
    }
    json_path = out_dir / "image-audit.json"
    md_path = out_dir / "image-audit.md"
    json_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    md_path.write_text(format_markdown(results), encoding="utf-8")
    print(f"Saved {json_path} (totalImages={payload['totalImagesAcrossRoutes']}, oversized={payload['totalOversizedAcrossRoutes']})")
    print(f"Saved {md_path}")


if __name__ == "__main__":
    main()
