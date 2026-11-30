"use strict";
const grid = document.getElementById("grid");
const detail = document.getElementById("detail");
const search = document.getElementById("search");
const count = document.getElementById("count");
let all = [];
let lane = "ALL";
let selectedKey = null;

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

fetch("data/matchups.json")
  .then(r => r.json())
  .then(d => {
    all = Object.entries(d.matchups).map(([key, m]) => ({ key, ...m }));
    all.sort((a, b) => a.champion.localeCompare(b.champion));
    render();
  })
  .catch(() => { detail.innerHTML = `<p class="empty">データを読み込めませんでした。ローカルサーバー経由で開いてください（README参照）。</p>`; });
