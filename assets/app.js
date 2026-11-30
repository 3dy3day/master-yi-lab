"use strict";
const grid = document.getElementById("grid");
const detail = document.getElementById("detail");
const search = document.getElementById("search");
const count = document.getElementById("count");
let all = [];
let byKey = {};
let abilities = {};
let lane = "ALL";
let selectedKey = null;
let mode = "single";
const DRAFT_LANES = ["TOP", "JG", "MID", "BOT", "SUP"];
const draftPicks = { TOP: "", JG: "", MID: "", BOT: "", SUP: "" };
let pickerLane = null;
const singleView = document.getElementById("single-view");
const draftView = document.getElementById("draft-view");
const draftSummary = document.getElementById("draft-summary");
const draftSlots = document.getElementById("draft-slots");
const draftPicker = document.getElementById("draft-picker");
const draftResults = document.getElementById("draft-results");

const RATING_CLASS = { "Very Easy": "veasy", "Easy": "easy", "Mid": "mid", "Hard": "hard", "Very Hard": "vhard", "N/A": "na" };
const RATING_RANK = { "Very Hard": 5, "Hard": 4, "Mid": 3, "Easy": 2, "Very Easy": 1, "N/A": 0 };
function ratingBadge(r) {
  const rating = r || "N/A";
  return `<span class="badge ${RATING_CLASS[rating] || "na"}">${esc(rating)}</span>`;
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
function samplePlayHtml(m) {
  const ids = (m.source_video_ids || []).slice(0, 2);
  if (!ids.length) return "";
  const items = ids.map(id => `
    <div class="sample">
      <button class="sample-thumb" data-yt="${esc(id)}" aria-label="サンプルプレイを再生">
        <img src="https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">
        <span class="play-mark">▶</span>
      </button>
      <a class="sample-link" href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">YouTubeで開く</a>
    </div>`).join("");
  return `<h3>サンプルプレイ（MonsterSSSLab本人のこの対面）</h3>
    <p class="sample-note">言葉だけでは伝わらない「どう動くか」は、本人のプレイで見るのが一番早いです。</p>
    <div class="samples">${items}</div>`;
}
function wireDetailClips() {
  detail.querySelectorAll(".clip-btn").forEach(b =>
    b.addEventListener("click", () => {
      const slot = b.nextElementSibling;
      if (slot.innerHTML) { slot.innerHTML = ""; b.textContent = "▶ スキルの動きをクリップで見る"; return; }
      slot.innerHTML = `<video src="${esc(b.dataset.video)}" controls autoplay muted loop playsinline></video>`;
      slot.querySelector("video").addEventListener("error", () => {
        slot.innerHTML = `<p class="clip-missing">クリップを読み込めませんでした。</p>`;
      }, { once: true });
      b.textContent = "✕ クリップを閉じる";
    }));
  detail.querySelectorAll(".sample-thumb").forEach(b =>
    b.addEventListener("click", () => {
      b.outerHTML = `<iframe class="sample-frame" src="https://www.youtube-nocookie.com/embed/${esc(b.dataset.yt)}?autoplay=1" title="サンプルプレイ" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    }));
}
function skillsHtml(champion) {
  const a = abilities[champion];
  if (!a) return "";
  const rows = a.spells.map(s => `
    <div class="skill">
      <img src="${esc(s.icon)}" alt="" loading="lazy" onerror="this.remove()">
      <div class="skill-body">
        <p class="skill-head"><span class="slot">${esc(s.slot)}</span> ${esc(s.name)}${s.cd ? ` <span class="cd">CD ${esc(s.cd)}s</span>` : ""}</p>
        <p class="skill-desc">${esc(s.desc)}</p>
        ${s.video ? `<button class="clip-btn" data-video="${esc(s.video)}">▶ スキルの動きをクリップで見る</button><div class="clip-slot"></div>` : ""}
      </div>
    </div>`).join("");
  return `<h3>相手のスキル（${esc(a.name_ja)}）</h3><div class="skills">${rows}</div>`;
}
function render() {
  const list = filtered();
  count.textContent = `対面 ${list.length} 件 — カードを押すと右に詳しく出ます`;
  grid.innerHTML = list.map(m => `
    <button class="card ${m.key === selectedKey ? "selected" : ""}" data-key="${esc(m.key)}">
      ${champIcon(m.champion, 40)}
      <span class="name">${esc(m.champion)}</span>
      <span class="meta">${esc(m.lane)}</span>
      ${ratingBadge(m.rating)}
    </button>`).join("");
  grid.querySelectorAll(".card").forEach(el =>
    el.addEventListener("click", () => { selectedKey = el.dataset.key; render(); }));
  const sel = all.find(m => m.key === selectedKey) || list[0];
  if (!sel) { detail.innerHTML = `<p class="empty">見つかりませんでした。検索語を変えてみてください。</p>`; return; }
  selectedKey = sel.key;
  const wave = sel.wave_policy_text && sel.wave_policy_text !== "KBに明記なし"
    ? `${esc(sel.wave_policy)} — ${esc(sel.wave_policy_text)}` : esc(sel.wave_policy || "KBに明記なし");
  const a = abilities[sel.champion];
  detail.innerHTML = `
    <h2>${champIcon(sel.champion, 44)} vs ${esc(sel.champion)} ${ratingBadge(sel.rating)}</h2>
    <p class="sub">${esc(sel.lane)}${a ? ` ・ ${esc(a.name_ja)}` : ""} ・ 難易度は本人の評価ベース（Very Easy 〜 Very Hard）</p>
    <h3>どうトレードするか</h3><p>${esc(sel.trading || "KBに明記なし")}</p>
    <h3>何に警戒するか</h3><p>${esc(sel.danger || "KBに明記なし")}</p>
    <h3>ウェーブはどうするか</h3><p>${wave}</p>
    <h3>どう勝つか</h3><p>${esc(sel.win_condition || "KBに明記なし")}</p>
    ${samplePlayHtml(sel)}
    ${skillsHtml(sel.champion)}`;
  wireDetailClips();
}
document.querySelectorAll(".lane").forEach(b =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".lane").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); lane = b.dataset.lane; render();
  }));
search.addEventListener("input", render);

// ---- Draft view ----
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
  draftSlots.innerHTML = DRAFT_LANES.map(l => `
    <div class="slot">
      <span class="slot-lane">敵 ${esc(l)}</span>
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
    <p class="picker-title">敵 ${esc(pickerLane)} を選んでください（画像を押すだけ）</p>
    <div class="picker-grid">
      <button class="pick none" data-champ="">なし</button>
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
      : `<span class="slot-empty">＋ 選ぶ</span>`;
    b.classList.toggle("open", pickerLane === l);
  });
  renderPicker();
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
      (RATING_RANK[b.entry.rating] || 0) > (RATING_RANK[a.entry.rating] || 0) ? b : a);
    hardestHtml = (RATING_RANK[hardest.entry.rating] || 0) > 0
      ? `一番難しい対面: <strong>vs ${esc(hardest.champion)}（${esc(hardest.lane)}）</strong> ${ratingBadge(hardest.entry.rating)}`
      : `一番難しい対面: 難易度評価のあるデータがありません`;
  }
  draftSummary.innerHTML = `${hardestHtml}<span class="draft-count">データあり ${withData.length} / ${picks.length} 件（5枠中 ${picks.length} 件選択）</span>`;
  if (!picks.length) {
    draftResults.innerHTML = `<p class="empty">上の枠から敵チャンピオンを選んでください。</p>`;
    return;
  }
  draftResults.innerHTML = picks.map(p => {
    if (!p.entry) return `
      <div class="draft-card nodata">
        ${champIcon(p.champion, 40)}
        <span class="name">vs ${esc(p.champion)}</span>
        <span class="meta">${esc(p.lane)}</span>
        <p class="nodata-text">データなし</p>
      </div>`;
    return `
      <div class="draft-card">
        ${champIcon(p.champion, 40)}
        <span class="name">vs ${esc(p.champion)}</span>
        <span class="meta">${esc(p.lane)}</span>
        ${ratingBadge(p.entry.rating)}
        <h3>トレード</h3><p class="oneline">${esc(p.entry.trading || "KBに明記なし")}</p>
        <h3>勝ち筋</h3><p class="oneline">${esc(p.entry.win_condition || "KBに明記なし")}</p>
      </div>`;
  }).join("");
}

Promise.all([
  fetch("data/matchups.json").then(r => r.json()),
  fetch("data/abilities.json").then(r => r.json()).catch(() => ({ champions: {} })),
]).then(([d, ab]) => {
  all = Object.entries(d.matchups).map(([key, m]) => ({ key, ...m }));
  all.sort((a, b) => a.champion.localeCompare(b.champion));
  byKey = Object.fromEntries(all.map(m => [m.key, m]));
  abilities = ab.champions || {};
  spriteSizes = ab.sprites || {};
  render();
  buildDraftSlots();
  renderDraft();
}).catch(() => {
  detail.innerHTML = `<p class="empty">データを読み込めませんでした。ローカルサーバー経由で開いてください（README参照）。</p>`;
});
