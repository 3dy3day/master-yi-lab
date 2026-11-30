"use strict";
const grid = document.getElementById("grid");
const detail = document.getElementById("detail");
const search = document.getElementById("search");
const count = document.getElementById("count");
const techGrid = document.getElementById("tech-grid");
let DATA = { en: null, ja: null };
let lang = localStorage.getItem("myl-lang") || "en";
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

const STR = {
  en: {
    tagline: "Pre-game scouting for Master Yi, distilled from one-trick gameplay.",
    tabMatchups: "Matchups", tabDraft: "Draft", tabTech: "Yi Techniques",
    searchPh: "Search opponent (e.g. Darius)", all: "All",
    count: n => `${n} matchups`,
    trade: "How to trade", respect: "What to respect", early: "Early lane",
    wave: "The wave", items: "Items & runes", win: "Win condition",
    mistakes: "Mistakes to avoid", examples: "Trade examples", sources: "Sources",
    notInDeck: "Not in the deck.", kit: n => `Opponent's kit — ${n}`,
    noClip: "No preview clip", example: i => `Example ${i + 1}`,
    sourceGame: "source game (YouTube)", game: i => `Game ${i + 1}`,
    laneWord: l => `${l} lane`, emptySearch: "No matchup matches that search.",
    ratings: { "Very Easy": "Very Easy", "Easy": "Easy", "Mid": "Mid", "Hard": "Hard", "Very Hard": "Very Hard", "N/A": "N/A" },
    draftIntro: "Pick the five enemy champions by lane. You get the trading plan and win condition for each, plus the hardest matchup of the draft. Missing data is shown as missing.",
    enemy: l => `Enemy ${l}`, pick: "+ Pick", pickTitle: l => `Enemy ${l} — pick a champion`,
    none: "None",
    hardestNone: "Hardest matchup: nothing picked yet",
    hardestNoData: "Hardest matchup: no data for the picked champions",
    hardest: (c, l) => `Hardest matchup: <strong>vs ${c} (${l})</strong>`,
    hardestUnrated: "Hardest matchup: no rated data among the picks",
    dataFor: (a, b) => `Data for ${a} of ${b} picks`,
    draftEmpty: "Pick enemy champions above to build the draft sheet.",
    dcTrading: "Trading", dcWin: "Win condition", noData: "No data in the deck.",
    techIntro: "Master Yi mechanics and habits from the same one-trick knowledge base — the things that separate an OTP from a first-timer.",
    how: "How", when: "When", clipFrom: "From a source game — ",
    footer: `Data: Master Yi KB v1.8 — 856 games analysed across the Monster SSS and MonsterSSSLab channels, 800 notes used. Acknowledgements: a fan work built on the gameplay and commentary of <strong>Monster SSS</strong>. The author is a fan of his. Unofficial; not affiliated with or endorsed by him, Riot Games, or Cloud9.`,
    loadError: "Could not load the data. Serve the folder over HTTP (see README) instead of opening the file directly.",
  },
  ja: {
    tagline: "ワントリックの実戦から抽出した、試合前専用のマスター・イー対面スカウティング。",
    tabMatchups: "対面", tabDraft: "ドラフト", tabTech: "Yiの小技",
    searchPh: "相手を検索（例: ダリウス）", all: "全部",
    count: n => `${n}件の対面`,
    trade: "トレードの型", respect: "警戒すべき点", early: "序盤のレーン",
    wave: "ウェーブ管理", items: "アイテムとルーン", win: "勝ち筋",
    mistakes: "避けるべきミス", examples: "トレード例", sources: "出典",
    notInDeck: "デッキに記載なし。", kit: n => `相手のスキル — ${n}`,
    noClip: "プレビュークリップなし", example: i => `例${i + 1}`,
    sourceGame: "出典の試合（YouTube）", game: i => `試合${i + 1}`,
    laneWord: l => `${l}レーン`, emptySearch: "検索に一致する対面がありません。",
    ratings: { "Very Easy": "とても易しい", "Easy": "易しい", "Mid": "普通", "Hard": "難しい", "Very Hard": "とても難しい", "N/A": "評価なし" },
    draftIntro: "敵チームの5人をレーンごとに選ぶと、各対面のトレードの型と勝ち筋、それにドラフト全体で最も難しい対面がまとまります。データが無い対面は、無いと正直に表示します。",
    enemy: l => `敵 ${l}`, pick: "＋ 選択", pickTitle: l => `敵 ${l} — チャンピオンを選択`,
    none: "なし",
    hardestNone: "最も難しい対面: まだ選ばれていません",
    hardestNoData: "最も難しい対面: 選ばれたチャンピオンにデータがありません",
    hardest: (c, l) => `最も難しい対面: <strong>vs ${c}（${l}）</strong>`,
    hardestUnrated: "最も難しい対面: 評価のあるデータがありません",
    dataFor: (a, b) => `${b}件中${a}件にデータあり`,
    draftEmpty: "上の敵チャンピオンを選ぶとドラフトシートができます。",
    dcTrading: "トレード", dcWin: "勝ち筋", noData: "デッキにデータなし。",
    techIntro: "同じワントリックの知識ベースから、マスター・イーのメカニクスと習慣を。OTPと初心者を分けるのはこの部分です。",
    how: "やり方", when: "使う場面", clipFrom: "出典の試合 — ",
    footer: `データ: Master Yi KB v1.8 — Monster SSS と MonsterSSSLab の両チャンネル、856試合を分析し800件のノートを使用。謝辞: 本作は <strong>Monster SSS</strong> のプレイと解説をもとにしたファンワークです。作者は彼のファンです。非公式であり、彼・Riot Games・Cloud9 とは関係ありません。`,
    loadError: "データを読み込めませんでした。ファイルを直接開かず、HTTPで配信してください（README参照）。",
  },
};
const t = () => STR[lang];

const RATING_CLASS = { "Very Easy": "r-veasy", "Easy": "r-easy", "Mid": "r-mid", "Hard": "r-hard", "Very Hard": "r-vhard", "N/A": "r-na" };
const RATING_RANK = { "Very Hard": 5, "Hard": 4, "Mid": 3, "Easy": 2, "Very Easy": 1, "N/A": 0 };
function ratingHtml(r) {
  const rating = r || "N/A";
  return `<span class="rating ${RATING_CLASS[rating] || "r-na"}">${esc(t().ratings[rating] || rating)}</span>`;
}
let spriteSizes = {};
function champIcon(champion, size) {
  const a = (DATA.en?.abilities || {})[champion];
  if (!a || !a.sprite) return "";
  const wh = spriteSizes[a.sprite.sheet] || [480, 144];
  const k = size / 48;
  const style = `width:${size}px;height:${size}px;background-image:url('${esc(a.sprite.url)}');` +
    `background-size:${Math.round(wh[0] * k)}px ${Math.round(wh[1] * k)}px;` +
    `background-position:${-Math.round(a.sprite.x * k)}px ${-Math.round(a.sprite.y * k)}px`;
  return `<span class="champ-icon" style="${style}" role="img" aria-label="${esc(champion)}"></span>`;
}
function dispName(champion) {
  if (lang !== "ja") return champion;
  return champion.split(" + ").map(part => {
    const a = (DATA.ja?.abilities || {})[part];
    return (a && a.name_ja) || part;
  }).join(" + ");
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function filtered() {
  const q = search.value.trim().toLowerCase();
  return all.filter(m =>
    (lane === "ALL" || m.lane === lane) &&
    (!q || m.champion.toLowerCase().includes(q) || dispName(m.champion).toLowerCase().includes(q)));
}
function fieldHtml(label, text) {
  return `<section class="field"><h3 class="sec-label">${label}</h3>` +
    (text ? `<p>${esc(text)}</p>` : `<p class="notkb">${t().notInDeck}</p>`) + `</section>`;
}
function richFieldHtml(label, headline, points) {
  const pts = (points || []).filter(Boolean);
  if (!headline && !pts.length) return "";
  return `<section class="field"><h3 class="sec-label">${label}</h3>` +
    (headline ? `<p>${esc(headline)}</p>` : "") +
    (pts.length ? `<ul class="points">${pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : "") + `</section>`;
}
function tradeExamplesHtml(m) {
  const clips = (m.trade_clips || []).slice(0, 3);
  if (!clips.length) return "";
  const vids = clips.map((c, i) => `
    <figure class="trade-ex">
      <video src="${esc(c.path)}" autoplay muted loop playsinline preload="metadata"></video>
      <figcaption>${t().example(i)} — <a href="https://www.youtube.com/watch?v=${esc(c.video_id)}" target="_blank" rel="noopener">${t().sourceGame}</a></figcaption>
    </figure>`).join("");
  return `<section class="field field-clips"><h3 class="sec-label">${t().examples}</h3><div class="trade-examples">${vids}</div></section>`;
}
function sourcesHtml(m) {
  const ids = m.source_video_ids || [];
  if (!ids.length) return "";
  const links = ids.map((id, i) =>
    `<a href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">${t().game(i)}</a>`).join("");
  return `<section class="field"><h3 class="sec-label">${t().sources}</h3><p class="sources">${links}</p></section>`;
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
        : `<div class="no-clip">${t().noClip}</div>`}
    </div>`).join("");
  return `<details class="kit" open>
    <summary><span>${t().kit(dispName(champion))}</span><span class="chev"></span></summary>
    <div class="skills">${rows}</div>
  </details>`;
}
function render() {
  const list = filtered();
  count.textContent = t().count(list.length);
  grid.innerHTML = list.map(m => `
    <button class="card ${m.key === selectedKey ? "selected" : ""}" data-key="${esc(m.key)}">
      ${champIcon(m.champion, 36)}
      <span class="name">${esc(dispName(m.champion))}</span>
      <span class="meta">${esc(m.lane)}</span>
      ${ratingHtml(m.rating)}
    </button>`).join("");
  grid.querySelectorAll(".card").forEach(el =>
    el.addEventListener("click", () => { selectedKey = el.dataset.key; render(); }));
  const sel = all.find(m => m.key === selectedKey) || list[0];
  if (!sel) { detail.innerHTML = `<p class="empty">${t().emptySearch}</p>`; return; }
  selectedKey = sel.key;
  const waveText = [sel.wave_policy, sel.wave_policy_text].filter(Boolean).join(" — ");
  detail.innerHTML = `
    <h2>${champIcon(sel.champion, 44)} vs ${esc(dispName(sel.champion))}</h2>
    <div class="detail-meta"><span>${t().laneWord(sel.lane)}</span>${ratingHtml(sel.rating)}</div>
    <div class="fields">
    ${richFieldHtml(t().trade, sel.trading, sel.trading_points)}
    ${richFieldHtml(t().respect, sel.danger, sel.danger_points)}
    ${richFieldHtml(t().early, "", sel.early_lane)}
    ${fieldHtml(t().wave, waveText)}
    ${richFieldHtml(t().items, "", sel.items_runes)}
    ${richFieldHtml(t().win, sel.win_condition, sel.win_points)}
    ${richFieldHtml(t().mistakes, "", sel.mistakes)}
    ${sourcesHtml(sel)}
    ${tradeExamplesHtml(sel)}
    </div>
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
  techGrid.innerHTML = techniques.map(x => `
    <div class="tech">
      <span class="input">${esc(x.input)}</span>
      <h3>${esc(x.name)}</h3>
      <p class="summary">${esc(x.summary)}</p>
      ${x.clip ? `<video src="${esc(x.clip.path)}" autoplay muted loop playsinline preload="metadata"></video><p class="clip-cap">${t().clipFrom}<a href="https://www.youtube.com/watch?v=${esc(x.clip.video_id)}" target="_blank" rel="noopener">YouTube</a></p>` : ""}
      <p><span class="lbl">${t().how}</span>${esc(x.how)}</p>
      <p><span class="lbl">${t().when}</span>${esc(x.when)}</p>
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
      <span class="slot-lane">${t().enemy(l)}</span>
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
    <p class="picker-title">${t().pickTitle(pickerLane)}</p>
    <div class="picker-grid">
      <button class="pick none" data-champ="">${t().none}</button>
      ${champions.map(c => `
        <button class="pick ${draftPicks[pickerLane] === c ? "selected" : ""}" data-champ="${esc(c)}" title="${esc(dispName(c))}">
          ${champIcon(c, 40)}<span>${esc(dispName(c))}</span>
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
      ? `${champIcon(c, 34)}<span>${esc(dispName(c))}</span>`
      : `<span class="slot-empty">${t().pick}</span>`;
    b.classList.toggle("open", pickerLane === l);
  });
  renderPicker();
  const picks = DRAFT_LANES
    .filter(l => draftPicks[l])
    .map(l => ({ lane: l, champion: draftPicks[l], entry: byKey[`${draftPicks[l]}|${l}`] || null }));
  const withData = picks.filter(p => p.entry);
  let hardestHtml;
  if (!picks.length) {
    hardestHtml = t().hardestNone;
  } else if (!withData.length) {
    hardestHtml = t().hardestNoData;
  } else {
    const hardest = withData.reduce((a, b) =>
      (RATING_RANK[b.entry.rating] || 0) > (RATING_RANK[a.entry.rating] || 0) ? b : a);
    hardestHtml = (RATING_RANK[hardest.entry.rating] || 0) > 0
      ? `${t().hardest(dispName(hardest.champion), hardest.lane)} ${ratingHtml(hardest.entry.rating)}`
      : t().hardestUnrated;
  }
  draftSummary.innerHTML = `${hardestHtml}<span class="draft-count">${t().dataFor(withData.length, picks.length)}</span>`;
  if (!picks.length) {
    draftResults.innerHTML = `<p class="empty">${t().draftEmpty}</p>`;
    return;
  }
  draftResults.innerHTML = picks.map(p => {
    if (!p.entry) return `
      <div class="draft-card nodata">
        <div class="dc-head">${champIcon(p.champion, 36)}<span class="name">vs ${esc(dispName(p.champion))}</span><span class="meta">${esc(p.lane)}</span></div>
        <p class="nodata-text">${t().noData}</p>
      </div>`;
    return `
      <div class="draft-card">
        <div class="dc-head">${champIcon(p.champion, 36)}<span class="name">vs ${esc(dispName(p.champion))}</span>${ratingHtml(p.entry.rating)}</div>
        <h3>${t().dcTrading}</h3><p>${esc(p.entry.trading || t().notInDeck)}</p>
        <h3>${t().dcWin}</h3><p>${esc(p.entry.win_condition || t().notInDeck)}</p>
      </div>`;
  }).join("");
}

// ---- Language ----
function applyLang() {
  const d = DATA[lang];
  const en = DATA.en;
  all = Object.entries(en.matchupsRaw).map(([key, m]) => {
    if (lang === "en") return { key, ...m };
    const j = (d.matchupsRaw || {})[key] || {};
    return { key, ...m, ...j };
  });
  all.sort((a, b) => a.champion.localeCompare(b.champion));
  byKey = Object.fromEntries(all.map(m => [m.key, m]));
  abilities = d.abilities;
  const clipsById = Object.fromEntries((en.techniques || []).map(x => [x.id, x.clip]));
  techniques = (d.techniques || []).map(x => ({ ...x, clip: x.clip || clipsById[x.id] }));
  document.documentElement.lang = lang === "ja" ? "ja" : "en";
  document.getElementById("brand-sub").textContent = t().tagline;
  document.getElementById("mode-single").textContent = t().tabMatchups;
  document.getElementById("mode-draft").textContent = t().tabDraft;
  document.getElementById("mode-tech").textContent = t().tabTech;
  search.placeholder = t().searchPh;
  document.querySelector('.lane[data-lane="ALL"]').textContent = t().all;
  document.getElementById("draft-intro").textContent = t().draftIntro;
  document.getElementById("tech-intro").textContent = t().techIntro;
  document.getElementById("footer-text").innerHTML = t().footer;
  document.getElementById("lang-en").classList.toggle("active", lang === "en");
  document.getElementById("lang-ja").classList.toggle("active", lang === "ja");
  buildDraftSlots();
  render();
  renderDraft();
  if (mode === "tech") renderTech();
}
function setLang(next) {
  lang = next;
  localStorage.setItem("myl-lang", lang);
  applyLang();
}
document.getElementById("lang-en").addEventListener("click", () => setLang("en"));
document.getElementById("lang-ja").addEventListener("click", () => setLang("ja"));

function pack(matchupsJson, abilitiesJson, techJson) {
  return {
    matchupsRaw: matchupsJson.matchups,
    abilities: abilitiesJson.champions || {},
    techniques: techJson.techniques || [],
    sprites: abilitiesJson.sprites || {},
  };
}
Promise.all([
  fetch("data/matchups.json").then(r => r.json()),
  fetch("data/abilities.json").then(r => r.json()),
  fetch("data/techniques.json").then(r => r.json()),
  fetch("data/matchups_ja.json").then(r => r.json()).catch(() => ({ matchups: {} })),
  fetch("data/abilities_ja.json").then(r => r.json()).catch(() => ({ champions: {} })),
  fetch("data/techniques_ja.json").then(r => r.json()).catch(() => ({ techniques: [] })),
]).then(([mEn, aEn, tEn, mJa, aJa, tJa]) => {
  DATA.en = pack(mEn, aEn, tEn);
  DATA.ja = pack(mJa, aJa, tJa);
  spriteSizes = DATA.en.sprites;
  applyLang();
}).catch(() => {
  detail.innerHTML = `<p class="empty">${STR.en.loadError}</p>`;
});
