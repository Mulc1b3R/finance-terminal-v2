# finance-terminal-v2
drop in the data and go - zero cors - simple txt file reproduction - using Newsquawk - https://www.newsquawk.com/daily


# PSICO Finance Terminal (v2.0 — Raw `.txt` Teletype Wire)

**Up-to-the-minute market squawk and financial wire data streamed directly from plain `.txt` files into a classic green-screen CRT teletype terminal—zero API keys, zero JSON converters, and zero bloat.**

![PSICO Finance Terminal](terminal.png)

# PSICO Finance & News Wire Terminal

A streamlined documentation outline for your repository covering the core Python harvester (`news_wire.py`), the HTML outlet directory (`news-providers.html`), and instructions for launching the plain-text teletype terminal.

## 🚀 Quick Start & Files
- **`news.py` & `news-providers.html`:** Harvester scripts to pull and organize RSS/Atom feeds into plain text.
- **Terminal Execution:** Run local or self-hosted views via `index.html` and `terminal.js`.
- **Wire Format:** Simple UTF-8 lines structured with optional category tags (e.g., `[MARKETS]`, `[TECH]`).

---


## ⚡ What's New in v2.0
- **Direct Plain-Text (`.txt`) Parsing:** Removed `data.json` and `txt2json.html` completely. Drop raw market squawks, news wires, or plain UTF-8 `.txt` dumps straight into `wire.txt` (or load any local `.txt` file off disk) with zero JSON formatting errors.
- **Live Teletype Ticker-Tape Output:** Headlines print across the green phosphor screen character-by-character with a live cursor block (`█`) and sequential UTC timestamps—just like an old-school Reuters / AP trading desk terminal.
- **Dual Hosted & Offline (`file://`) Support:**
  - **Self-Hosted:** Automatically polls `wire.txt` with cache-busting whenever hosted on a web server.
  - **100% Offline Desktop Mode:** Double-click `index.html` directly on Windows/Mac/Linux and click **LOAD LOCAL .TXT** to stream any local `.txt` wire file via the browser `FileReader` API.
- **Instant Live Filtering:** Filter active wire entries on the fly by keyword or `[CATEGORY]` badge (`FTSE`, `FOREX`, `CRYPTO`, `COMMODITIES`, `BREAKING`, etc.).

---

## 📂 Repository Files

| File | Description |
| :--- | :--- |
| `index.html` | Retro green-phosphor CRT terminal shell with scanlines, live UTC clock, and filter bar |
| `terminal.js` | Zero-dependency `.txt` parser, live character-by-character teletype renderer, auto-poller, and local `FileReader` loader |
| `wire.txt` | Sample plain-text market wire ready to edit or overwrite with your own feed |

---

## 🚀 Quick Start

### Option A: Run Directly From Your Desktop (Zero Setup)
1. Clone or download this repository and extract the files.
2. Open **`index.html`** in any modern web browser.
3. Click **`LOAD LOCAL .TXT`** in the top bar and select **`wire.txt`** (or your own market squawk `.txt` file).

### Option B: Self-Host Live on Your Web Server
1. Upload **`index.html`**, **`terminal.js`**, and **`wire.txt`** to your web server directory.
2. Visit the URL in your browser—the terminal automatically fetches and streams **`wire.txt`** and polls for updates.
3. Update **`wire.txt`** anytime via script, cron job, or text editor to push fresh headlines live to connected terminals.

---

## 📝 Plain-Text Wire Format (`wire.txt`)

No brackets, commas, or escaping required—just plain UTF-8 lines:

```text
# Lines starting with # are ignored as comments
# Optional [CATEGORY] tags are automatically highlighted on the terminal

[FTSE] FTSE 100 opens firmer in early London trade as energy and industrial majors lead gains.
[FOREX] GBP/USD holds steady ahead of Bank of England commentary.
[BREAKING] Major central bank policy decision due at 12:00 UTC.
Un-tagged plain lines from raw squawk dumps are automatically assigned a [WIRE] badge.
```

---

## 📜 License

Released under the **Apache License 2.0** — free to inspect, fork, self-host, and modify.

**MADE IN YORKSHIRE** • Copyright © 2023–2026 Psico Communications.

