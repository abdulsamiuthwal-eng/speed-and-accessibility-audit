"""Live Playwright WCAG 2.1 AA semantics, landmarks, and media audit for nexlevr.app."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urljoin, urlparse

from playwright.sync_api import sync_playwright

TARGET_URL = "https://www.nexlevr.app/"
OUT_DIR = Path("reports/day-03")


def audit_page(page, url: str) -> dict:
    page.goto(url, wait_until="networkidle", timeout=45000)
    page.wait_for_timeout(800)

    data = page.evaluate(
        """() => {
            const lang = document.documentElement.getAttribute('lang') || '';
            const title = document.title || '';
            const metaViewport = document.querySelector('meta[name="viewport"]')?.getAttribute('content') || '';

            const landmarks = {
                header: document.querySelectorAll('header, [role="banner"]').length,
                nav: document.querySelectorAll('nav, [role="navigation"]').length,
                main: document.querySelectorAll('main, [role="main"]').length,
                footer: document.querySelectorAll('footer, [role="contentinfo"]').length,
                aside: document.querySelectorAll('aside, [role="complementary"]').length,
            };

            const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((el) => ({
                level: Number(el.tagName[1]),
                text: (el.innerText || el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 100),
                visible: el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0,
            }));

            const headingSkips = [];
            let prev = 0;
            for (const h of headings.filter((x) => x.visible)) {
                if (prev > 0 && h.level > prev + 1) {
                    headingSkips.push({ from: prev, to: h.level, text: h.text });
                }
                prev = h.level;
            }

            const firstLinks = [...document.querySelectorAll('a[href]')].slice(0, 5).map((a) => ({
                text: (a.innerText || a.getAttribute('aria-label') || '').trim(),
                href: a.getAttribute('href'),
            }));
            const hasSkipLink = [...document.querySelectorAll('a[href^="#"]')].some((a) => {
                const t = (a.innerText || a.getAttribute('aria-label') || '').toLowerCase();
                return t.includes('skip') || t.includes('main content');
            });

            const images = [...document.querySelectorAll('img')].map((img) => ({
                src: img.currentSrc || img.getAttribute('src') || '',
                alt: img.getAttribute('alt'),
                hasAltAttr: img.hasAttribute('alt'),
                role: img.getAttribute('role'),
                ariaHidden: img.getAttribute('aria-hidden'),
                naturalWidth: img.naturalWidth,
                naturalHeight: img.naturalHeight,
            }));

            const videos = [...document.querySelectorAll('video')].map((v) => ({
                src: v.getAttribute('src') || v.currentSrc || '',
                poster: v.getAttribute('poster') || '',
                autoplay: v.hasAttribute('autoplay'),
                loop: v.hasAttribute('loop'),
                muted: v.muted || v.hasAttribute('muted'),
                controls: v.hasAttribute('controls'),
                preload: v.getAttribute('preload') || '',
                ariaLabel: v.getAttribute('aria-label') || '',
                ariaHidden: v.getAttribute('aria-hidden') || '',
                pausedAfterLoad: v.paused,
                hasTrack: v.querySelectorAll('track').length > 0,
            }));

            const svgsWithoutRole = [...document.querySelectorAll('svg')].filter((svg) => {
                const hidden = svg.getAttribute('aria-hidden') === 'true' || svg.closest('[aria-hidden="true"]');
                const hasName = svg.getAttribute('aria-label') || svg.getAttribute('aria-labelledby') || svg.querySelector('title');
                return !hidden && !hasName && svg.getBoundingClientRect().width >= 24;
            }).length;

            const controls = [...document.querySelectorAll('a[href], button, input, select, textarea, [role="button"], [role="link"]')];
            const unnamedControls = [];
            const genericLinkTexts = [];
            const badTexts = new Set(['click here', 'read more', 'learn more', 'more', 'here', 'link']);

            for (const el of controls) {
                const rect = el.getBoundingClientRect();
                if (rect.width === 0 || rect.height === 0) continue;
                const name = (
                    el.getAttribute('aria-label') ||
                    el.getAttribute('title') ||
                    el.innerText ||
                    el.textContent ||
                    el.querySelector('img')?.getAttribute('alt') ||
                    ''
                ).trim().replace(/\\s+/g, ' ');
                if (!name) {
                    unnamedControls.push({
                        tag: el.tagName.toLowerCase(),
                        href: el.getAttribute('href') || '',
                        className: (el.getAttribute('class') || '').slice(0, 60),
                    });
                } else if (el.tagName === 'A' && badTexts.has(name.toLowerCase())) {
                    genericLinkTexts.push({ text: name, href: el.getAttribute('href') || '' });
                }
            }

            const smallTargets = [];
            for (const el of controls) {
                const r = el.getBoundingClientRect();
                if (r.width === 0 || r.height === 0) continue;
                if (r.width < 24 || r.height < 24) {
                    smallTargets.push({
                        tag: el.tagName.toLowerCase(),
                        text: (el.getAttribute('aria-label') || el.innerText || '').trim().slice(0, 40),
                        width: Math.round(r.width),
                        height: Math.round(r.height),
                    });
                }
            }

            const internalLinks = [...new Set(
                [...document.querySelectorAll('a[href]')]
                    .map((a) => a.getAttribute('href') || '')
                    .filter((href) => href && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:') && !href.startsWith('javascript:'))
            )];

            const navAriaLabels = [...document.querySelectorAll('nav, [role="navigation"]')].map((n) => ({
                ariaLabel: n.getAttribute('aria-label') || '',
                ariaLabelledby: n.getAttribute('aria-labelledby') || '',
            }));

            const targetBlankNoRel = [...document.querySelectorAll('a[target="_blank"]')].filter((a) => {
                const rel = (a.getAttribute('rel') || '').toLowerCase();
                return !rel.includes('noopener') && !rel.includes('noreferrer');
            }).length;

            const cssReducedMotionMatches = [...document.styleSheets].reduce((count, sheet) => {
                try {
                    for (const rule of sheet.cssRules || []) {
                        if (rule.cssText && rule.cssText.includes('prefers-reduced-motion')) count += 1;
                    }
                } catch (_err) {
                    // Cross-origin stylesheet ignored
                }
                return count;
            }, 0);

            const canvases = [...document.querySelectorAll('canvas')].map((c) => ({
                ariaHidden: c.getAttribute('aria-hidden') || '',
                ariaLabel: c.getAttribute('aria-label') || '',
                role: c.getAttribute('role') || '',
                width: Math.round(c.getBoundingClientRect().width),
                height: Math.round(c.getBoundingClientRect().height),
            }));

            return {
                url: location.href,
                lang,
                title,
                metaViewport,
                zoomDisabled: /user-scalable\\s*=\\s*no|maximum-scale\\s*=\\s*1(\\.0)?\\b/i.test(metaViewport),
                landmarks,
                navAriaLabels,
                hasSkipLink,
                firstLinks,
                h1Count: headings.filter((h) => h.level === 1 && h.visible).length,
                headingsCount: headings.length,
                headings,
                headingSkips,
                imageCount: images.length,
                imagesMissingAlt: images.filter((img) => !img.hasAltAttr),
                videoCount: videos.length,
                videos,
                canvasCount: canvases.length,
                canvases,
                svgsWithoutRole,
                unnamedControls,
                genericLinkTexts,
                smallTargetsCount: smallTargets.length,
                smallTargets: smallTargets.slice(0, 15),
                targetBlankNoRel,
                cssReducedMotionRules: cssReducedMotionMatches,
                internalLinks,
            };
        }"""
    )

    resolved_internal = []
    base_host = urlparse(data["url"]).netloc
    for href in data["internalLinks"]:
        abs_url = urljoin(data["url"], href)
        parsed = urlparse(abs_url)
        clean_url = abs_url.split("#")[0]
        if parsed.netloc == base_host and clean_url.rstrip("/") != data["url"].rstrip("/") and clean_url not in resolved_internal:
            resolved_internal.append(clean_url)
    data["resolvedInternalLinks"] = resolved_internal
    return data


def format_markdown(results: list[dict]) -> str:
    lines = [
        "# Day 3 — Live DOM Semantics, Landmarks & Media Audit (`nexlevr.app`)",
        "",
        "Captured live using headless Chromium (`Playwright`) across `https://www.nexlevr.app/` and discovered internal routes.",
        "",
    ]
    for r in results:
        lines.append(f"## `{r['url']}`")
        lines.append("")
        lines.append(f"- **Title:** `{r['title']}` · **`lang`:** `{r['lang'] or 'MISSING'}` · **Viewport zoom disabled:** `{r['zoomDisabled']}`")
        lines.append(f"- **Landmarks:** header=`{r['landmarks']['header']}`, nav=`{r['landmarks']['nav']}`, main=`{r['landmarks']['main']}`, footer=`{r['landmarks']['footer']}`, aside=`{r['landmarks']['aside']}`")
        lines.append(f"- **Skip-to-content link:** `{r['hasSkipLink']}`")
        lines.append(f"- **Headings:** total=`{r['headingsCount']}`, visible `<h1>`=`{r['h1Count']}`, hierarchy skips=`{len(r['headingSkips'])}`")
        if r["headingSkips"]:
            for s in r["headingSkips"]:
                lines.append(f"  - Skip `h{s['from']}` -> `h{s['to']}`: `{s['text']}`")
        lines.append(f"- **Images missing `alt`:** `{len(r['imagesMissingAlt'])}` / `{r['imageCount']}`")
        lines.append(f"- **Videos:** `{r['videoCount']}` · **Canvases:** `{r['canvasCount']}` · **Unnamed SVGs (>=24px):** `{r['svgsWithoutRole']}`")
        for v in r["videos"]:
            lines.append(
                f"  - `<video src=\"{v['src']}\">` — autoplay=`{v['autoplay']}`, loop=`{v['loop']}`, muted=`{v['muted']}`, controls=`{v['controls']}`, preload=`{v['preload']}`, hasTrack=`{v['hasTrack']}`, pausedAfterLoad=`{v['pausedAfterLoad']}`"
            )
        lines.append(f"- **CSS `prefers-reduced-motion` rules in same-origin stylesheets:** `{r['cssReducedMotionRules']}`")
        lines.append(f"- **Unnamed visible controls:** `{len(r['unnamedControls'])}` · **Generic link texts:** `{len(r['genericLinkTexts'])}`")
        lines.append(f"- **Small targets (<24x24px, WCAG 2.5.8):** `{r['smallTargetsCount']}`")
        if r["smallTargets"]:
            for t in r["smallTargets"][:8]:
                lines.append(f"  - `{t['tag']}` `{t['text']}` ({t['width']}x{t['height']}px)")
        if r["navAriaLabels"]:
            unlabeled_navs = sum(1 for n in r["navAriaLabels"] if not n["ariaLabel"] and not n["ariaLabelledby"])
            lines.append(f"- **Unlabeled `<nav>` landmarks:** `{unlabeled_navs}` / `{len(r['navAriaLabels'])}`")
        lines.append(f"- **`target=\"_blank\"` links missing `noopener/noreferrer`:** `{r['targetBlankNoRel']}`")
        lines.append("")
    return "\n".join(lines) + "\n"


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    results: list[dict] = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        context = browser.new_context(viewport={"width": 1350, "height": 940})
        page = context.new_page()

        home = audit_page(page, TARGET_URL)
        results.append(home)

        # Sample up to 4 unique discovered internal routes on the same origin
        seen_urls = {home["url"].rstrip("/")}
        for sub_url in home["resolvedInternalLinks"]:
            if sub_url.rstrip("/") in seen_urls:
                continue
            seen_urls.add(sub_url.rstrip("/"))
            try:
                sub = audit_page(page, sub_url)
                if sub["url"].rstrip("/") not in {r["url"].rstrip("/") for r in results}:
                    results.append(sub)
            except Exception as exc:
                results.append({"url": sub_url, "error": str(exc)})
            if len(results) >= 5:
                break

        browser.close()

    valid_results = [r for r in results if "error" not in r]
    errors = [r for r in results if "error" in r]

    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "targetUrl": TARGET_URL,
        "pagesAudited": len(valid_results),
        "errors": errors,
        "results": valid_results,
    }
    json_path = OUT_DIR / "dom-semantics-audit.json"
    md_path = OUT_DIR / "dom-semantics-audit.md"
    json_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    md_path.write_text(format_markdown(valid_results), encoding="utf-8")
    print(f"Saved {json_path} ({len(valid_results)} page(s))")
    print(f"Saved {md_path}")


if __name__ == "__main__":
    main()
