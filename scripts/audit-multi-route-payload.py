"""Multi-route network payload & resource breakdown crawler for Day 4."""

from __future__ import annotations

import json
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

CONFIG_PATH = Path("config/routes.day04.json")


def to_kib(num_bytes: int) -> float:
    return round(num_bytes / 1024.0, 1)


def classify_type(resource_type: str, content_type: str, url: str) -> str:
    ct = (content_type or "").lower()
    path = urlparse(url).path.lower()
    if resource_type == "media" or "video/" in ct or path.endswith((".mp4", ".webm")):
        return "media"
    if resource_type == "font" or "font" in ct or path.endswith((".woff2", ".woff", ".ttf", ".otf")):
        return "font"
    if resource_type == "image" or "image/" in ct or path.endswith((".png", ".jpg", ".jpeg", ".webp", ".avif", ".svg", ".ico")):
        return "image"
    if resource_type == "script" or "javascript" in ct or path.endswith(".js"):
        return "script"
    if resource_type == "stylesheet" or "text/css" in ct or path.endswith(".css"):
        return "stylesheet"
    if resource_type == "document" or "text/html" in ct:
        return "document"
    return "other"


def crawl_route(context, target: dict, active_host: str) -> dict:
    page = context.new_page()
    entries: list[dict] = []

    def on_response(response) -> None:
        try:
            headers = {k.lower(): v for k, v in response.headers.items()}
            cl_raw = headers.get("content-length")
            size_bytes = int(cl_raw) if (cl_raw and cl_raw.isdigit()) else 0
            # Fallback to response body length only when header is missing and not streaming video
            rt = response.request.resource_type
            ct = headers.get("content-type", "")
            if size_bytes == 0 and rt != "media" and response.status == 200:
                try:
                    body = response.body()
                    size_bytes = len(body)
                except Exception:
                    size_bytes = 0

            kind = classify_type(rt, ct, response.url)
            host = urlparse(response.url).netloc
            entries.append(
                {
                    "url": response.url,
                    "status": response.status,
                    "resourceType": kind,
                    "contentType": ct.split(";")[0].strip(),
                    "contentEncoding": headers.get("content-encoding", "none"),
                    "cacheControl": headers.get("cache-control", ""),
                    "sizeBytes": size_bytes,
                    "isThirdParty": bool(host and host != active_host),
                    "sizeSource": "content-length" if (cl_raw and cl_raw.isdigit()) else "body-fallback",
                }
            )
        except Exception:
            pass

    page.on("response", on_response)
    page.goto(target["url"], wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(1200)
    # Trigger lazy-loaded sections via smooth scroll-to-bottom check
    page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
    page.wait_for_timeout(1200)
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(300)
    final_url = page.url
    page.close()

    by_type: dict[str, dict] = defaultdict(lambda: {"requests": 0, "bytes": 0})
    total_bytes = 0
    third_party_bytes = 0
    third_party_reqs = 0

    for e in entries:
        t = e["resourceType"]
        by_type[t]["requests"] += 1
        by_type[t]["bytes"] += e["sizeBytes"]
        total_bytes += e["sizeBytes"]
        if e["isThirdParty"]:
            third_party_reqs += 1
            third_party_bytes += e["sizeBytes"]

    type_rows = [
        {
            "type": k,
            "requests": v["requests"],
            "bytes": v["bytes"],
            "kib": to_kib(v["bytes"]),
            "sharePercent": round((v["bytes"] / total_bytes) * 100, 1) if total_bytes else 0.0,
        }
        for k, v in sorted(by_type.items(), key=lambda kv: kv[1]["bytes"], reverse=True)
    ]

    top_assets = sorted(entries, key=lambda x: x["sizeBytes"], reverse=True)[:10]

    return {
        "id": target["id"],
        "label": target["label"],
        "requestedUrl": target["url"],
        "finalUrl": final_url,
        "requestCount": len(entries),
        "totalBytes": total_bytes,
        "totalKiB": to_kib(total_bytes),
        "thirdPartyRequests": third_party_reqs,
        "thirdPartyKiB": to_kib(third_party_bytes),
        "byType": type_rows,
        "topAssets": [
            {
                "url": a["url"],
                "type": a["resourceType"],
                "status": a["status"],
                "encoding": a["contentEncoding"],
                "kib": to_kib(a["sizeBytes"]),
                "bytes": a["sizeBytes"],
                "sizeSource": a["sizeSource"],
            }
            for a in top_assets
        ],
    }


def format_markdown(results: list[dict], active_origin: str) -> str:
    lines = [
        "# Day 4 — Multi-Route Network Payload Breakdown",
        "",
        f"Live Playwright crawl captured against `{active_origin}` (including post-scroll lazy loads). Note: `body-fallback` sizes represent decoded bytes when servers omit `content-length` on chunked/brotli responses.",
        "",
        "## Route Comparison",
        "",
        "| Route | Requests | Reported Size (KiB) | Third-Party Req | Top Resource Type |",
        "| --- | ---: | ---: | ---: | --- |",
    ]
    for r in results:
        top = r["byType"][0] if r["byType"] else {"type": "n/a", "kib": 0}
        lines.append(
            f"| `{r['requestedUrl'].replace(active_origin, '') or '/'}` ({r['label']}) | {r['requestCount']} | **{r['totalKiB']}** | {r['thirdPartyRequests']} ({r['thirdPartyKiB']} KiB) | `{top['type']}` ({top['kib']} KiB) |"
        )

    lines.append("")
    for r in results:
        lines.append(f"## {r['label']} — `{r['finalUrl']}` ({r['totalKiB']} KiB, {r['requestCount']} req)")
        lines.append("")
        lines.append("| Type | Requests | Size (KiB) | Share (%) |")
        lines.append("| --- | ---: | ---: | ---: |")
        for row in r["byType"]:
            lines.append(f"| `{row['type']}` | {row['requests']} | {row['kib']} | {row['sharePercent']}% |")
        lines.append("")
        lines.append("### Largest 5 Assets")
        lines.append("")
        for a in r["topAssets"][:5]:
            lines.append(f"- `{a['url']}` — **{a['kib']} KiB** (`{a['type']}`, HTTP {a['status']}, `{a['encoding']}`, `{a['sizeSource']}`)")
        lines.append("")

    return "\n".join(lines) + "\n"


def main() -> None:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    out_dir = Path(cfg["reportDir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    active_host = urlparse(cfg["activeOrigin"]).netloc

    results = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1350, "height": 940})
        for target in cfg["targets"]:
            results.append(crawl_route(context, target, active_host))
        context.close()
        browser.close()

    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "activeOrigin": cfg["activeOrigin"],
        "routesAudited": len(results),
        "results": results,
    }
    json_path = out_dir / "multi-route-payload.json"
    md_path = out_dir / "multi-route-payload.md"
    json_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    md_path.write_text(format_markdown(results, cfg["activeOrigin"]), encoding="utf-8")
    print(f"Saved {json_path} ({len(results)} routes)")
    print(f"Saved {md_path}")


if __name__ == "__main__":
    main()
