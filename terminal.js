const WIRE_URL = "wire.txt";
const CHAR_SPEED_MS = 18;      // Speed per character (lower = faster teletype)
const LINE_PAUSE_MS = 380;     // Pause between headlines like a real ticker
const POLL_INTERVAL_MS = 20000;

let pollTimer = null;
let tickerTimer = null;
let allEntries = [];
let isLocalFileMode = false;
let isPaused = false;

const screenEl = document.getElementById("terminalScreen");
const statusEl = document.getElementById("statusText");
const searchEl = document.getElementById("searchBox");
const btnStart = document.getElementById("btnStart");
const btnStop = document.getElementById("btnStop");

function parseTxtWire(rawText) {
  const lines = rawText.split(/\r?\n/);
  const parsed = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;

    const match = line.match(/^\[([^\]]+)\]\s*(.+)$/);
    if (match) {
      parsed.push({
        category: match[1].trim().toUpperCase(),
        text: match[2].trim()
      });
    } else {
      parsed.push({
        category: "WIRE",
        text: line
      });
    }
  }
  return parsed;
}

function stopTickerAnimation() {
  if (tickerTimer) {
    clearTimeout(tickerTimer);
    tickerTimer = null;
  }
}

function renderFiltered() {
  stopTickerAnimation();
  const query = searchEl.value.trim().toLowerCase();

  const visible = allEntries.filter(item =>
    !query ||
    item.category.toLowerCase().includes(query) ||
    item.text.toLowerCase().includes(query)
  );

  screenEl.innerHTML = "";

  if (!visible.length) {
    screenEl.innerHTML = `<div class="feed-line"><span class="msg">&gt; NO MATCHING WIRE ENTRIES FOUND.</span></div>`;
    return;
  }

  let entryIdx = 0;

  function printNextEntry() {
    if (isPaused || entryIdx >= visible.length) return;

    const item = visible[entryIdx];
    const nowStr = new Date().toTimeString().slice(0, 8);
    const seq = String(entryIdx + 1).padStart(2, "0");
    const isBreaking = item.category.includes("BREAKING") || item.category.includes("ALERT");

    // Create row container
    const row = document.createElement("div");
    row.className = "feed-line";

    const tsSpan = document.createElement("span");
    tsSpan.className = "ts";
    tsSpan.textContent = `[${nowStr} #${seq}]`;

    const tagSpan = document.createElement("span");
    tagSpan.className = isBreaking ? "tag breaking" : "tag";
    tagSpan.textContent = item.category;

    const msgSpan = document.createElement("span");
    msgSpan.className = "msg";

    row.appendChild(tsSpan);
    row.appendChild(tagSpan);
    row.appendChild(msgSpan);
    screenEl.appendChild(row);

    // Character-by-character ticker-tape printout with live block cursor
    let charIdx = 0;
    const fullText = item.text;

    function typeNextChar() {
      if (isPaused) return;
      if (charIdx < fullText.length) {
        charIdx++;
        msgSpan.textContent = fullText.slice(0, charIdx) + " █";
        tickerTimer = setTimeout(typeNextChar, CHAR_SPEED_MS);
      } else {
        // Strip cursor when line finishes and advance to next headline
        msgSpan.textContent = fullText;
        entryIdx++;
        tickerTimer = setTimeout(printNextEntry, LINE_PAUSE_MS);
      }
    }

    typeNextChar();
  }

  printNextEntry();
}

async function fetchWire() {
  if (isLocalFileMode || isPaused) return;
  try {
    const res = await fetch(`${WIRE_URL}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const fresh = parseTxtWire(text);
    // Only re-type if feed changed or screen is empty
    if (JSON.stringify(fresh) !== JSON.stringify(allEntries) || !screenEl.children.length) {
      allEntries = fresh;
      statusEl.textContent = `STATUS: LIVE TELETYPE ACTIVE (${allEntries.length} ENTRIES)`;
      renderFiltered();
    }
  } catch (err) {
    statusEl.textContent = "STATUS: LOCAL FILE:// MODE — CLICK 'LOAD LOCAL .TXT' TO OPEN wire.txt";
    if (!allEntries.length) {
      screenEl.innerHTML = `
        <div class="feed-line">
          <span class="msg">&gt; CLICK [LOAD LOCAL .TXT] ABOVE TO STREAM wire.txt DIRECTLY OFF DISK.</span>
        </div>`;
    }
  }
}

function startWire() {
  isPaused = false;
  btnStart.classList.add("active");
  btnStop.classList.remove("active");
  if (isLocalFileMode && allEntries.length) {
    statusEl.textContent = `STATUS: TELETYPE RUNNING (${allEntries.length} ENTRIES)`;
    renderFiltered();
    return;
  }
  fetchWire();
  clearInterval(pollTimer);
  pollTimer = setInterval(fetchWire, POLL_INTERVAL_MS);
}

function stopWire() {
  isPaused = true;
  stopTickerAnimation();
  clearInterval(pollTimer);
  pollTimer = null;
  btnStop.classList.add("active");
  btnStart.classList.remove("active");
  statusEl.textContent = "STATUS: TELETYPE PAUSED";
}

document.getElementById("localTxtInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  clearInterval(pollTimer);
  pollTimer = null;
  isLocalFileMode = true;
  isPaused = false;
  btnStart.classList.add("active");
  btnStop.classList.remove("active");

  const reader = new FileReader();
  reader.onload = (ev) => {
    allEntries = parseTxtWire(ev.target.result);
    statusEl.textContent = `STATUS: STREAMING '${file.name}' (${allEntries.length} ENTRIES)`;
    renderFiltered();
  };
  reader.readAsText(file);
});

setInterval(() => {
  document.getElementById("clockDisplay").textContent = "UTC " + new Date().toUTCString().slice(17, 25);
}, 1000);

startWire();
