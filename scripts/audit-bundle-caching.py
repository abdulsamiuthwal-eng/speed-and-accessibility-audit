"""Inventory unique JS/CSS bundles and audit compression & cache-control headers."""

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

    bundles: dict[str, dict] = {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1350, "height": 940})
        page = context.new_page()

        def on_response(res) -> None:
            rt = res.request.resource_type
            if rt not in ("script", "stylesheet"):
                return
            if res.url in bundles:
                return
            headers = {k.lower(): v for k, v in res.headers.items()}
            cl = headers.get("content-length")
            size_bytes = int(cl) if (cl and cl.isdigit()) else 0
            if size_bytes == 0 and res.status == 200:
                try:
                    size_bytes = len(res.body())
                except Exception:
                    size_bytes = 0
            cc = headers.get("cache-control", "")
            immutable = "immutable" in cc.lower()
            long_lived = "max-age=31536000" in cc.lower() or immutable
            bundles[res.url] = {
                "url": res.url,
                "type": rt,
                "status": res.status,
                "sizeBytes": size_bytes,
                "kib": to_kib(size_bytes),
                "encoding": headers.get("content-encoding", "none"),
                "cacheControl": cc,
                "isImmutable": immutable,
                "isLongLived": long_lived,
                "sizeSource": "content-length" if (cl and cl.isdigit()) else "body-fallback",
            }

        page.on("response", on_response)
        for target in cfg["targets"]:
            page.goto(target["url"], wait_until="networkidle", timeout=45000)
            page.wait_for_timeout(400)
        context.close()
        browser.close()

    items = sorted(bundles.values(), key=lambda x: x["sizeBytes"], reverse=True)
    js_items = [x for x in items if x["type"] == "script"]
    css_items = [x for x in items if x["type"] == "stylesheet"]
    weak_cache = [x for x in items if not x["isLongLived"]]

    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "uniqueScripts": len(js_items),
        "uniqueStylesheets": len(css_items),
        "totalScriptKiB": to_kib(sum(x["sizeBytes"] for x in js_items)),
        "totalStylesheetKiB": to_kib(sum(x["sizeBytes"] for x in css_items)),
        "weakCacheCount": len(weak_cache),
        "topBundles": items[:25],
        "weakCacheItems": weak_cache,
    }

    md_lines = [
        "# Day 4 — Unique JS/CSS Bundle & Cache-Control Audit",
        "",
        f"Collected across all 5 live routes on `{cfg['activeOrigin']}`.",
        "",
        f"- **Unique JS bundles:** `{len(js_items)}` (**{payload['totalScriptKiB']} KiB** reported; note `body-fallback` = uncompressed/decoded size when `content-length` is omitted)",
        f"- **Unique CSS bundles:** `{len(css_items)}` (**{payload['totalStylesheetKiB']} KiB**)",
        f"- **Bundles missing long-lived / `immutable` caching:** **`{len(weak_cache)}`**",
        "",
        "## Top 15 Largest Unique Bundles",
        "",
        "| URL | Type | Size (KiB) | Encoding | Cache-Control |",
        "| --- | --- | ---: | --- | --- |",
    ]
    for b in items[:15]:
        md_lines.append(
            f"| `{b['url']}` | `{b['type']}` | **{b['kib']}** | `{b['encoding']}` | `{b['cacheControl'] or 'missing'}` |"
        )
    md_lines.append("")
    if weak_cache:
        md_lines.append("## Weak Cache-Control Items")
        md_lines.append("")
        for b in weak_cache:
            md_lines.append(f"- `{b['url']}` — `{b['cacheControl'] or 'missing'}`")
        md_lines.append("")

    json_path = out_dir / "bundle-caching.json"
    md_path = out_dir / "bundle-caching.md"
    json_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    md_path.write_text("\n".join(md_lines) + "\n", encoding="utf-8")
    print(f"Saved {json_path} (js={len(js_items)}, css={len(css_items)}, weakCache={len(weak_cache)})")
    print(f"Saved {md_path}")


if __name__ == "__main__":
    main()
