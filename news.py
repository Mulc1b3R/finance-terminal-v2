import html
import os
import random
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

PROVIDERS_HTML = "news-providers.html"
OUTPUT_WIRE = "wire.txt"
TARGET_HEADLINES = 400      # Total lines to output into wire.txt
PER_OUTLET_LIMIT = 9       # Max headlines per site so one outlet doesn't hog the wire
SHUFFLE_OUTLETS = True     # True = fresh mix of global sources on every run


def fetch_url(url, timeout=8):
    req = urllib.request.Request(
        url.strip(),
        headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Section23Wire/2.0"}
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def parse_providers(html_path):
    with open(html_path, "r", encoding="utf-8", errors="ignore") as f:
        raw = f.read()
    links = re.findall(r'<a\s+href="\s*([^"]+?)\s*"[^>]*>\s*([^<]+?)\s*</a>', raw, re.I)
    providers = []
    seen = set()
    for href, name in links:
        clean_url = href.strip()
        if clean_url.startswith("http") and clean_url not in seen:
            seen.add(clean_url)
            providers.append((name.strip(), clean_url))
    return providers


def discover_rss(site_url):
    try:
        page = fetch_url(site_url, timeout=7)
        m = re.search(
            r'<link[^>]+rel=["\']alternate["\'][^>]+type=["\']application/(?:rss|atom)\+xml["\'][^>]+href=["\']([^"\']+)["\']',
            page,
            re.I
        )
        if not m:
            m = re.search(
                r'<link[^>]+href=["\']([^"\']+)["\'][^>]+type=["\']application/(?:rss|atom)\+xml["\']',
                page,
                re.I
            )
        if m:
            return urllib.parse.urljoin(site_url, m.group(1).strip())
    except Exception:
        pass
    return ""


def read_headlines(rss_url, limit=5):
    headlines = []
    try:
        xml_text = fetch_url(rss_url, timeout=8)
        root = ET.fromstring(xml_text)
        entries = root.findall(".//item") or root.findall(".//{http://w3.org}entry")
        for entry in entries[:limit]:
            title = (
                entry.findtext("title")
                or entry.findtext("{http://w3.org}title")
                or ""
            ).strip()
            title = html.unescape(re.sub(r"\s+", " ", title))
            if title and len(title) > 12:
                headlines.append(title)
    except Exception:
        pass
    return headlines


def quick_tag(source, headline):
    text = f"{source} {headline}".upper()
    if any(k in text for k in ("FTSE", "STOCK", "MARKET", "BANK", "FINANC", "ECONOM", "OIL", "GOLD", "CRYPTO", "BITCOIN", "FOREX", "BLOOMBERG", "BARRON", "WSJ")):
        return "MARKETS"
    if any(k in text for k in ("TECH", "AI ", "SOFTWARE", "CYBER", "WIRED", "MIT ", "DATA SCIENCE", "COMPUTER")):
        return "TECH"
    if any(k in text for k in ("SCIENCE", "SPACE", "CHEM", "GEOGRAPHIC", "CLIMATE", "HEALTH", "MEDSCAPE")):
        return "SCIENCE"
    return "NEWS"


def main():
    if not os.path.exists(PROVIDERS_HTML):
        raise SystemExit(f"Put '{PROVIDERS_HTML}' in this folder first!")

    providers = parse_providers(PROVIDERS_HTML)
    if SHUFFLE_OUTLETS:
        random.shuffle(providers)

    print(f"Loaded {len(providers)} outlets from {PROVIDERS_HTML}. Pulling live wire...")

    wire_lines = [
        "# SECTION 23 LIVE NEWS WIRE // AUTO-BUILT FROM news-providers.html",
        "# Load directly into PSICO Finance Terminal v2.0",
        ""
    ]

    total = 0
    for name, url in providers:
        rss = discover_rss(url)
        if not rss:
            continue
        titles = read_headlines(rss, limit=PER_OUTLET_LIMIT)
        if not titles:
            continue

        print(f"  + {name}: {len(titles)} headlines")
        for t in titles:
            tag = quick_tag(name, t)
            wire_lines.append(f"[{tag}] {name}: {t}")
            total += 1
            if total >= TARGET_HEADLINES:
                break

        if total >= TARGET_HEADLINES:
            break

    with open(OUTPUT_WIRE, "w", encoding="utf-8") as f:
        f.write("\n".join(wire_lines) + "\n")

    print(f"\nDone! Saved {total} live headlines to '{OUTPUT_WIRE}'.")


if __name__ == "__main__":
    main()

