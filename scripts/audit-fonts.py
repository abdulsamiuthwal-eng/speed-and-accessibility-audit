"""Audit webfont loading, font-display, preloads, and WOFF2 transfer sizes."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

CONFIG_PATH = Path("config/routes.day04.json")


def to_kib(num_bytes: int) -> float:
    return round(num_bytes / 1024.0, 1)


def main() -> None:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    out_dir = Path(cfg["reportDir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    home_url = cfg["targets"][0]["url"]

    font_responses: list[dict] = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1350, "height": 940})

        def on_response(res) -> None:
            ct = (res.headers.get("content-type") or "").lower()
            if res.request.resource_type == "font" or "font" in ct or res.url.lower().endswith((".woff2", ".woff")):
                cl = res.headers.get("content-length")
                size_bytes = int(cl) if (cl and cl.isdigit()) else 0
                if size_bytes == 0 and res.status == 200:
                    try:
                        size_bytes = len(res.body())
                    except Exception:
                        size_bytes = 0
                font_responses.append(
                    {
                        "url": res.url,
                        "status": res.status,
                        "contentType": ct.split(";")[0].strip(),
                        "cacheControl": res.headers.get("cache-control", ""),
                        "sizeBytes": size_bytes,
                        "kib": to_kib(size_bytes),
                    }
                )

        page.on("response", on_response)
        page.goto(home_url, wait_until="networkidle", timeout=45000)
        page.wait_for_timeout(800)

        dom_fonts = page.evaluate(
            """async () => {
                await document.fonts.ready;
                const loadedFaces = [...document.fonts].map((f) => ({
                    family: f.family.replace(/['"]/g, ''),
                    weight: f.weight,
                    style: f.style,
                    status: f.status,
                    display: f.display || 'unknown',
                }));
                const preloads = [...document.querySelectorAll('link[rel="preload"][as="font"]')].map((l) => ({
                    href: l.getAttribute('href') || '',
                    type: l.getAttribute('type') || '',
                    crossorigin: l.getAttribute('crossorigin'),
                }));
                const cssDisplays = [];
                for (const sheet of document.styleSheets) {
                    try {
                        for (const rule of sheet.cssRules || []) {
                            if (rule instanceof CSSFontFaceRule) {
                                cssDisplays.push({
                                    family: (rule.style.getPropertyValue('font-family') || '').replace(/['"]/g, '').trim(),
                                    weight: rule.style.getPropertyValue('font-weight') || '400',
                                    display: rule.style.getPropertyValue('font-display') || 'auto (default)',
                                    unicodeRange: rule.style.getPropertyValue('unicode-range') ? 'subsetted' : 'full',
                                });
                            }
                        }
                    } catch (_err) {}
                }
                return { loadedFaces, preloads, cssDisplays };
            }"""
        )
        browser.close()

    total_font_bytes = sum(f["sizeBytes"] for f in font_responses)
    loaded_count = sum(1 for f in dom_fonts["loadedFaces"] if f["status"] == "loaded")
    unloaded_count = sum(1 for f in dom_fonts["loadedFaces"] if f["status"] != "loaded")
    non_swap_faces = [d for d in dom_fonts["cssDisplays"] if d["display"] not in ("swap", "optional")]

    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "url": home_url,
        "fontRequests": len(font_responses),
        "totalFontBytes": total_font_bytes,
        "totalFontKiB": to_kib(total_font_bytes),
        "loadedFacesCount": loaded_count,
        "unloadedFacesCount": unloaded_count,
        "preloadCount": len(dom_fonts["preloads"]),
        "nonSwapFacesCount": len(non_swap_faces),
        "fontResponses": sorted(font_responses, key=lambda x: x["sizeBytes"], reverse=True),
        "preloads": dom_fonts["preloads"],
        "cssFontFaces": dom_fonts["cssDisplays"],
    }

    md_lines = [
        "# Day 4 — Webfont Inventory, `font-display` & Transfer Audit",
        "",
        f"Live audit of `{home_url}`.",
        "",
        f"- **Font files downloaded:** {len(font_responses)} (**{to_kib(total_font_bytes)} KiB** total)",
        f"- **Preloaded font links (`rel=\"preload\" as=\"font\"`):** {len(dom_fonts['preloads'])}",
        f"- **Registered `@font-face` loaded vs unloaded:** `{loaded_count}` loaded / `{unloaded_count}` unloaded",
        f"- **`@font-face` rules not using `swap`/`optional`:** `{len(non_swap_faces)}`",
        "",
        "## Downloaded Font Files",
        "",
        "| URL | Size (KiB) | Status | Cache-Control |",
        "| --- | ---: | ---: | --- |",
    ]
    for f in payload["fontResponses"]:
        md_lines.append(f"| `{f['url']}` | **{f['kib']}** | {f['status']} | `{f['cacheControl'] or 'missing'}` |")

    md_lines.extend(["", "## `@font-face` Rules", "", "| Family | Weight | `font-display` | Unicode Range |", "| --- | --- | --- | --- |"])
    for d in dom_fonts["cssDisplays"]:
        md_lines.append(f"| `{d['family']}` | `{d['weight']}` | `{d['display']}` | `{d['unicodeRange']}` |")

    json_path = out_dir / "font-audit.json"
    md_path = out_dir / "font-audit.md"
    json_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    md_path.write_text("\n".join(md_lines) + "\n", encoding="utf-8")
    print(f"Saved {json_path} ({len(font_responses)} fonts, {to_kib(total_font_bytes)} KiB)")
    print(f"Saved {md_path}")


if __name__ == "__main__":
    main()
