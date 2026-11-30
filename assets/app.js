"use strict";
const grid = document.getElementById("grid");
const detail = document.getElementById("detail");
const search = document.getElementById("search");
const count = document.getElementById("count");
const techGrid = document.getElementById("tech-grid");
let all = [];
let byKey = {};
let abilities = {};
let techniques = [];
let lane = "ALL";
let selectedKey = null;
let mode = "single";
const DRAFT_LANES = ["TOP", "JG", "MID", "BOT", "SUP"];
const draftPicks = { TOP: "", JG: "", MID: "", BOT: "", SUP: "" };
let pickerLane = null;
const VIEWS = { single: document.getElementById("single-view"), draft: document.getElementById("draft-view"), tech: document.getElementById("tech-view") };
const draftSummary = document.getElementById("draft-summary");
const draftSlots = document.getElementById("draft-slots");
const draftPicker = document.getElementById("draft-picker");
const draftResults = document.getElementById("draft-results");

const RATING_CLASS = { "Very Easy": "r-veasy", "Easy": "r-easy", "Mid": "r-mid", "Hard": "r-hard", "Very Hard": "r-vhard", "N/A": "r-na" };
const RATING_RANK = { "Very Hard": 5, "Hard": 4, "Mid": 3, "Easy": 2, "Very Easy": 1, "N/A": 0 };
function ratingHtml(r) {
  const rating = r || "N/A";
  return `<span class="rating ${RATING_CLASS[rating] || "r-na"}">${esc(rating)}</span>`;
}
let spriteSizes = {};
function champIcon(champion, size) {
  const a = abilities[champion];
  if (!a || !a.sprite) return "";
  const wh = spriteSizes[a.sprite.sheet] || [480, 144];
  const k = size / 48;
  const style = `width:${size}px;height:${size}px;background-image:url('${esc(a.sprite.url)}');` +
    `background-size:${Math.round(wh[0] * k)}px ${Math.round(wh[1] * k)}px;` +
    `background-position:${-Math.round(a.sprite.x * k)}px ${-Math.round(a.sprite.y * k)}px`;
  return `<span class="champ-icon" style="${style}" role="img" aria-label="${esc(champion)}"></span>`;
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function filtered() {
  const q = search.value.trim().toLowerCase();
  return all.filter(m =>
    (lane === "ALL" || m.lane === lane) &&
    (!q || m.champion.toLowerCase().includes(q)));
}
function fieldHtml(label, text) {
  return `<h3 class="sec-label">${label}</h3>` +
    (text ? `<p>${esc(text)}</p>` : `<p class="notkb">Not in the deck.</p>`);
}
function richFieldHtml(label, headline, points) {
  const pts = (points || []).filter(Boolean);
  if (!headline && !pts.length) return "";
  return `<h3 class="sec-label">${label}</h3>` +
    (headline ? `<p>${esc(headline)}</p>` : "") +
    (pts.length ? `<ul class="points">${pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : "");
}
function tradeExamplesHtml(m) {
  const clips = (m.trade_clips || []).slice(0, 3);
  if (!clips.length) return "";
  const vids = clips.map((c, i) => `
    <figure class="trade-ex">
      <video src="${esc(c.path)}" autoplay muted loop playsinline preload="metadata"></video>
      <figcaption>Example ${i + 1} — <a href="https://www.youtube.com/watch?v=${esc(c.video_id)}" target="_blank" rel="noopener">source game (YouTube)</a></figcaption>
    </figure>`).join("");
  return `<h3 class="sec-label">Trade examples</h3><div class="trade-examples">${vids}</div>`;
}
function sourcesHtml(m) {
  const ids = m.source_video_ids || [];
  if (!ids.length) return "";
  const links = ids.map((id, i) =>
    `<a href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">Game ${i + 1}</a>`).join("");
  return `<h3 class="sec-label">Sources</h3><p class="sources">${links}</p>`;
}
function skillsHtml(champion) {
  const a = abilities[champion];
  if (!a) return "";
  const rows = a.spells.map(s => `
    <div class="skill">
      <img src="${esc(s.icon)}" alt="" loading="lazy" onerror="this.remove()">
      <div class="skill-body">
        <p class="skill-head"><span class="slotkey">${esc(s.slot)}</span>${esc(s.name)}${s.cd ? `<span class="cd">CD ${esc(s.cd)}s</span>` : ""}</p>
        <p class="skill-desc">${esc(s.desc)}</p>
      </div>
      ${s.video
        ? `<video src="${esc(s.video)}" autoplay muted loop playsinline preload="metadata"></video>`
        : `<div class="no-clip">No preview clip</div>`}
    </div>`).join("");
  return `<details class="kit" open>
    <summary><span>Opponent's kit — ${esc(champion)}</span><span class="chev"></span></summary>
    <div class="skills">${rows}</div>
  </details>`;
}
function render() {
  const list = filtered();
  count.textContent = `${list.length} matchups`;
  grid.innerHTML = list.map(m => `
    <button class="card ${m.key === selectedKey ? "selected" : ""}" data-key="${esc(m.key)}">
      ${champIcon(m.champion, 36)}
      <span class="name">${esc(m.champion)}</span>
      <span class="meta">${esc(m.lane)}</span>
      ${ratingHtml(m.rating)}
    </button>`).join("");
  grid.querySelectorAll(".card").forEach(el =>
    el.addEventListener("click", () => { selectedKey = el.dataset.key; render(); }));
  const sel = all.find(m => m.key === selectedKey) || list[0];
  if (!sel) { detail.innerHTML = `<p class="empty">No matchup matches that search.</p>`; return; }
  selectedKey = sel.key;
  const waveText = [sel.wave_policy, sel.wave_policy_text].filter(Boolean).join(" — ");
  detail.innerHTML = `
    <h2>${champIcon(sel.champion, 44)} vs ${esc(sel.champion)}</h2>
    <div class="detail-meta"><span>${esc(sel.lane)} lane</span>${ratingHtml(sel.rating)}</div>
    ${richFieldHtml("How to trade", sel.trading, sel.trading_points)}
    ${richFieldHtml("What to respect", sel.danger, sel.danger_points)}
    ${richFieldHtml("Early lane", "", sel.early_lane)}
    ${fieldHtml("The wave", waveText)}
    ${richFieldHtml("Items & runes", "", sel.items_runes)}
    ${richFieldHtml("Win condition", sel.win_condition, sel.win_points)}
    ${richFieldHtml("Mistakes to avoid", "", sel.mistakes)}
    ${tradeExamplesHtml(sel)}
    ${sourcesHtml(sel)}
    ${skillsHtml(sel.champion)}`;
  detail.scrollTop = 0;
  const kit = detail.querySelector(".kit");
  if (kit) kit.addEventListener("toggle", () => {
    kit.querySelectorAll("video").forEach(v => { if (kit.open) { v.play().catch(() => {}); } else { v.pause(); } });
  });
}
document.querySelectorAll(".lane").forEach(b =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".lane").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); lane = b.dataset.lane; render();
  }));
search.addEventListener("input", render);

// ---- Techniques ----
function renderTech() {
  techGrid.innerHTML = techniques.map(t => `
    <div class="tech">
      <span class="input">${esc(t.input)}</span>
      <h3>${esc(t.name)}</h3>
      <p class="summary">${esc(t.summary)}</p>
      ${t.clip ? `<video src="${esc(t.clip.path)}" autoplay muted loop playsinline preload="metadata"></video><p class="clip-cap">From a source game — <a href="https://www.youtube.com/watch?v=${esc(t.clip.video_id)}" target="_blank" rel="noopener">YouTube</a></p>` : ""}
      <p><span class="lbl">How</span>${esc(t.how)}</p>
      <p><span class="lbl">When</span>${esc(t.when)}</p>
    </div>`).join("");
}

// ---- Draft view ----
function setMode(next) {
  mode = next;
  for (const [name, el] of Object.entries(VIEWS)) el.hidden = name !== mode;
  document.getElementById("mode-single").classList.toggle("active", mode === "single");
  document.getElementById("mode-draft").classList.toggle("active", mode === "draft");
  document.getElementById("mode-tech").classList.toggle("active", mode === "tech");
  if (mode === "draft") renderDraft();
  if (mode === "tech") renderTech();
}
document.getElementById("mode-single").addEventListener("click", () => setMode("single"));
document.getElementById("mode-draft").addEventListener("click", () => setMode("draft"));
document.getElementById("mode-tech").addEventListener("click", () => setMode("tech"));

function buildDraftSlots() {
  draftSlots.innerHTML = DRAFT_LANES.map(l => `
    <div class="slot">
      <span class="slot-lane">Enemy ${esc(l)}</span>
      <button class="slot-btn" data-lane="${esc(l)}"></button>
    </div>`).join("");
  draftSlots.querySelectorAll(".slot-btn").forEach(b =>
    b.addEventListener("click", () => {
      pickerLane = pickerLane === b.dataset.lane ? null : b.dataset.lane;
      renderDraft();
    }));
}
function renderPicker() {
  if (!pickerLane) { draftPicker.innerHTML = ""; draftPicker.hidden = true; return; }
  const champions = [...new Set(all.map(m => m.champion))].sort((a, b) => a.localeCompare(b));
  draftPicker.hidden = false;
  draftPicker.innerHTML = `
    <p class="picker-title">Enemy ${esc(pickerLane)} — pick a champion</p>
    <div class="picker-grid">
      <button class="pick none" data-champ="">None</button>
      ${champions.map(c => `
        <button class="pick ${draftPicks[pickerLane] === c ? "selected" : ""}" data-champ="${esc(c)}" title="${esc(c)}">
          ${champIcon(c, 40)}<span>${esc(c)}</span>
        </button>`).join("")}
    </div>`;
  draftPicker.querySelectorAll(".pick").forEach(b =>
    b.addEventListener("click", () => {
      draftPicks[pickerLane] = b.dataset.champ;
      pickerLane = null;
      renderDraft();
    }));
}
function renderDraft() {
  draftSlots.querySelectorAll(".slot-btn").forEach(b => {
    const l = b.dataset.lane;
    const c = draftPicks[l];
    b.innerHTML = c
      ? `${champIcon(c, 34)}<span>${esc(c)}</span>`
      : `<span class="slot-empty">+ Pick</span>`;
    b.classList.toggle("open", pickerLane === l);
  });
  renderPicker();
  const picks = DRAFT_LANES
    .filter(l => draftPicks[l])
    .map(l => ({ lane: l, champion: draftPicks[l], entry: byKey[`${draftPicks[l]}|${l}`] || null }));
  const withData = picks.filter(p => p.entry);
  let hardestHtml;
  if (!picks.length) {
    hardestHtml = `Hardest matchup: nothing picked yet`;
  } else if (!withData.length) {
    hardestHtml = `Hardest matchup: no data for the picked champions`;
  } else {
    const hardest = withData.reduce((a, b) =>
      (RATING_RANK[b.entry.rating] || 0) > (RATING_RANK[a.entry.rating] || 0) ? b : a);
    hardestHtml = (RATING_RANK[hardest.entry.rating] || 0) > 0
      ? `Hardest matchup: <strong>vs ${esc(hardest.champion)} (${esc(hardest.lane)})</strong> ${ratingHtml(hardest.entry.rating)}`
      : `Hardest matchup: no rated data among the picks`;
  }
  draftSummary.innerHTML = `${hardestHtml}<span class="draft-count">Data for ${withData.length} of ${picks.length} picks</span>`;
  if (!picks.length) {
    draftResults.innerHTML = `<p class="empty">Pick enemy champions above to build the draft sheet.</p>`;
    return;
  }
  draftResults.innerHTML = picks.map(p => {
    if (!p.entry) return `
      <div class="draft-card nodata">
        <div class="dc-head">${champIcon(p.champion, 36)}<span class="name">vs ${esc(p.champion)}</span><span class="meta">${esc(p.lane)}</span></div>
        <p class="nodata-text">No data in the deck.</p>
      </div>`;
    return `
      <div class="draft-card">
        <div class="dc-head">${champIcon(p.champion, 36)}<span class="name">vs ${esc(p.champion)}</span>${ratingHtml(p.entry.rating)}</div>
        <h3>Trading</h3><p>${esc(p.entry.trading || "Not in the deck.")}</p>
        <h3>Win condition</h3><p>${esc(p.entry.win_condition || "Not in the deck.")}</p>
      </div>`;
  }).join("");
}

Promise.all([
  fetch("data/matchups.json").then(r => r.json()),
  fetch("data/abilities.json").then(r => r.json()).catch(() => ({ champions: {} })),
  fetch("data/techniques.json").then(r => r.json()).catch(() => ({ techniques: [] })),
]).then(([d, ab, tech]) => {
  all = Object.entries(d.matchups).map(([key, m]) => ({ key, ...m }));
  all.sort((a, b) => a.champion.localeCompare(b.champion));
  byKey = Object.fromEntries(all.map(m => [m.key, m]));
  abilities = ab.champions || {};
  spriteSizes = ab.sprites || {};
  techniques = tech.techniques || [];
  render();
  buildDraftSlots();
  renderDraft();
}).catch(() => {
  detail.innerHTML = `<p class="empty">Could not load the data. Serve the folder over HTTP (see README) instead of opening the file directly.</p>`;
});
