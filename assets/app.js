"use strict";
const grid = document.getElementById("grid");
const detail = document.getElementById("detail");
const search = document.getElementById("search");
const count = document.getElementById("count");
let all = [];
let byKey = {};
let lane = "ALL";
let selectedKey = null;
let mode = "single";
const DRAFT_LANES = ["TOP", "JG", "MID", "BOT", "SUP"];
const draftPicks = { TOP: "", JG: "", MID: "", BOT: "", SUP: "" };
const singleView = document.getElementById("single-view");
const draftView = document.getElementById("draft-view");
const draftSummary = document.getElementById("draft-summary");
const draftSlots = document.getElementById("draft-slots");
const draftResults = document.getElementById("draft-results");

function difficultyClass(d) {
  if (!d) return "unknown";
  if (d.startsWith("難しい")) return "hard";
  if (d.startsWith("簡単")) return "easy";
  if (d.startsWith("評価が分かれる")) return "mixed";
  return "unknown";
}
function difficultyShort(d) {
  if (!d) return "評価なし";
  return d.split("（")[0];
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
function render() {
  const list = filtered();
  count.textContent = `対面 ${list.length} 件（全96件） — カードを押すと右に詳しく出ます`;
  grid.innerHTML = list.map(m => `
    <button class="card ${m.key === selectedKey ? "selected" : ""}" data-key="${esc(m.key)}">
      <span class="name">${esc(m.champion)}</span>
      <span class="meta">${esc(m.lane)} ・ 動画${m.videos}本</span>
      <span class="badge ${difficultyClass(m.difficulty)}">${esc(difficultyShort(m.difficulty))}</span>
    </button>`).join("");
  grid.querySelectorAll(".card").forEach(el =>
    el.addEventListener("click", () => { selectedKey = el.dataset.key; render(); }));
  const sel = all.find(m => m.key === selectedKey) || list[0];
  if (!sel) { detail.innerHTML = `<p class="empty">見つかりませんでした。検索語を変えてみてください。</p>`; return; }
  selectedKey = sel.key;
  const wave = sel.wave_policy_text && sel.wave_policy_text !== "KBに明記なし"
    ? `${esc(sel.wave_policy)} — ${esc(sel.wave_policy_text)}` : esc(sel.wave_policy || "KBに明記なし");
  detail.innerHTML = `
    <h2>vs ${esc(sel.champion)} <span class="badge ${difficultyClass(sel.difficulty)}">${esc(difficultyShort(sel.difficulty))}</span></h2>
    <p class="sub">${esc(sel.lane)} ・ 根拠動画 ${sel.videos} 本 ・ 難易度: ${esc(sel.difficulty || "評価なし")}</p>
    <h3>どうトレードするか</h3><p>${esc(sel.trading || "KBに明記なし")}</p>
    <h3>何に警戒するか</h3><p>${esc(sel.danger || "KBに明記なし")}</p>
    <h3>ウェーブはどうするか</h3><p>${wave}</p>
    <h3>どう勝つか</h3><p>${esc(sel.win_condition || "KBに明記なし")}</p>`;
}
document.querySelectorAll(".lane").forEach(b =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".lane").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); lane = b.dataset.lane; render();
  }));
search.addEventListener("input", render);

// ---- Draft view ----
function difficultyRank(d) {
  if (!d) return 0;
  if (d.startsWith("難しい")) return 3;
  if (d.startsWith("評価が分かれる")) return 2;
  if (d.startsWith("簡単")) return 1;
  return 0;
}
function setMode(next) {
  mode = next;
  document.getElementById("mode-single").classList.toggle("active", mode === "single");
  document.getElementById("mode-draft").classList.toggle("active", mode === "draft");
  singleView.hidden = mode !== "single";
  draftView.hidden = mode !== "draft";
  if (mode === "draft") renderDraft();
}
document.getElementById("mode-single").addEventListener("click", () => setMode("single"));
document.getElementById("mode-draft").addEventListener("click", () => setMode("draft"));

function buildDraftSlots() {
  const champions = [...new Set(all.map(m => m.champion))].sort((a, b) => a.localeCompare(b));
  draftSlots.innerHTML = DRAFT_LANES.map(l => `
    <label class="slot">
      <span class="slot-lane">敵 ${esc(l)}</span>
      <select id="draft-${esc(l)}" data-lane="${esc(l)}">
        <option value="">— 選んでください —</option>
        ${champions.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}
      </select>
    </label>`).join("");
  draftSlots.querySelectorAll("select").forEach(sel =>
    sel.addEventListener("change", () => { draftPicks[sel.dataset.lane] = sel.value; renderDraft(); }));
}
function renderDraft() {
  const picks = DRAFT_LANES
    .filter(l => draftPicks[l])
    .map(l => ({ lane: l, champion: draftPicks[l], entry: byKey[`${draftPicks[l]}|${l}`] || null }));
  const withData = picks.filter(p => p.entry);
  let hardestHtml;
  if (!picks.length) {
    hardestHtml = `一番難しい対面: まだ選ばれていません`;
  } else if (!withData.length) {
    hardestHtml = `一番難しい対面: データのある対面がありません`;
  } else {
    const hardest = withData.reduce((a, b) =>
      (difficultyRank(b.entry.difficulty) > difficultyRank(a.entry.difficulty) ||
       (difficultyRank(b.entry.difficulty) === difficultyRank(a.entry.difficulty) && b.entry.videos > a.entry.videos)) ? b : a);
    hardestHtml = difficultyRank(hardest.entry.difficulty) > 0
      ? `一番難しい対面: <strong>vs ${esc(hardest.champion)}（${esc(hardest.lane)}）</strong> <span class="badge ${difficultyClass(hardest.entry.difficulty)}">${esc(difficultyShort(hardest.entry.difficulty))}</span>`
      : `一番難しい対面: 難易度評価のあるデータがありません`;
  }
  draftSummary.innerHTML = `${hardestHtml}<span class="draft-count">データあり ${withData.length} / ${picks.length} 件（5枠中 ${picks.length} 件選択）</span>`;
  if (!picks.length) {
    draftResults.innerHTML = `<p class="empty">上のセレクトから敵チャンピオンを選んでください。</p>`;
    return;
  }
  draftResults.innerHTML = picks.map(p => {
    if (!p.entry) return `
      <div class="draft-card nodata">
        <span class="name">vs ${esc(p.champion)}</span>
        <span class="meta">${esc(p.lane)}</span>
        <p class="nodata-text">データなし</p>
      </div>`;
    return `
      <div class="draft-card">
        <span class="name">vs ${esc(p.champion)}</span>
        <span class="meta">${esc(p.lane)} ・ 動画${p.entry.videos}本</span>
        <span class="badge ${difficultyClass(p.entry.difficulty)}">${esc(difficultyShort(p.entry.difficulty))}</span>
        <h3>トレード</h3><p class="oneline">${esc(p.entry.trading || "KBに明記なし")}</p>
        <h3>勝ち筋</h3><p class="oneline">${esc(p.entry.win_condition || "KBに明記なし")}</p>
      </div>`;
  }).join("");
}

fetch("data/matchups.json")
  .then(r => r.json())
  .then(d => {
    all = Object.entries(d.matchups).map(([key, m]) => ({ key, ...m }));
    all.sort((a, b) => a.champion.localeCompare(b.champion));
    byKey = Object.fromEntries(all.map(m => [m.key, m]));
    render();
    buildDraftSlots();
    renderDraft();
  })
  .catch(() => {
    detail.innerHTML = `<p class="empty">データを読み込めませんでした。ローカルサーバー経由で開いてください（README参照）。</p>`;
    draftResults.innerHTML = `<p class="empty">データを読み込めませんでした。ローカルサーバー経由で開いてください（README参照）。</p>`;
  });
