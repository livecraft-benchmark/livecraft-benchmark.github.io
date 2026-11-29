// Home page = the leaderboard: hero, table / Pareto views (LiveCraft-Lite first), findings, per-task matrix, news.
import { $, $$, fmt, money, chrome, loadData, countUp, tooltips, segmented, brand, icon, sicon, item, trackSlot, catSlot, reduced, cellStats,
  CATEGORY, CAT_ITEM, STAGE_ITEM, catHue, taskKind, IFACE, CLOCK, TRACK, SITE } from "./common.js";

chrome("Leaderboard");
tooltips();
$("#code").href = SITE.github; $("#dataset").href = SITE.dataset;
if (SITE.paper) { const p = $("#paper"); p.href = SITE.paper; p.removeAttribute("aria-disabled"); p.lastChild.textContent = " Paper"; }

// ---- hero mosaic ----
// One tile per LiveCraft-Lite task on a 10 x 5 grid of 16:9 cells: seven tasks on 2 x 2 cells and 22 on one cell. The
// large tiles are the ones whose play is most distinctive on screen (the dragon fight, the Nether, a parkour course over
// lava, a dropper, a maze, a combat map, a one-block survival map); the continuous mainline and the minigames are small.
// Narrow screens use a 5 x 10 grid. Every tile plays a looping recording of about 30 seconds of an evaluated agent run
// over its screenshot (CLIPS; public/clips/, origins in public/clips/SOURCES.json).
// [task id, column, row, column and row on narrow screens, 1 for a 2 x 2 tile]
const MOSAIC = [
  ["A", 3, 1, 3, 1], ["B", 4, 1, 4, 1], ["C", 7, 1, 5, 1], ["D", 8, 1, 3, 2], ["E", 3, 3, 4, 5, 1], ["F", 3, 2, 4, 2], ["G", 4, 2, 5, 2],
  ["H", 1, 1, 1, 1, 1], ["LH", 8, 2, 2, 3],
  ["parkour/easy-parkour-smaximum", 5, 1, 4, 3, 1], ["parkour/hielke-parkour-paradise", 7, 2, 1, 3],
  ["dropper/the-drop-2", 9, 1, 1, 5, 1], ["dropper/the-easiest-dropper", 1, 3, 3, 3],
  ["maze/safari-maze", 2, 3, 1, 4], ["maze/amazeing", 1, 4, 1, 9, 1],
  ["find-the-button/leandrov-find-the-button", 6, 3, 3, 4], ["find-the-button/ftb-overworld", 6, 5, 5, 8],
  ["escape/escape-rooms-4-2", 9, 3, 3, 5], ["escape/just-another-escape-house", 10, 3, 3, 6],
  ["puzzle/evergrowth", 5, 4, 1, 7], ["puzzle/variety", 6, 4, 4, 7],
  ["ctm/mapwreck-7", 3, 5, 5, 7], ["ctm/mansion-finders", 4, 5, 1, 8],
  ["pve-arena/apocalyptic-wave-survival", 7, 3, 2, 7, 1], ["pve-arena/chunk-defense", 5, 5, 4, 8],
  ["survival-challenge/oneblock-reborn", 9, 4, 4, 9, 1], ["survival-challenge/oneblock-crepi", 7, 5, 3, 9],
  ["minigame/build-boat-diamonds", 5, 3, 2, 4], ["minigame/cornered", 8, 5, 3, 10],
];
const CLIPS = new Set(["ctm--mansion-finders", "ctm--mapwreck-7", "dropper--the-drop-2", "dropper--the-easiest-dropper", "escape--escape-rooms-4-2", "escape--just-another-escape-house", "find-the-button--ftb-overworld", "find-the-button--leandrov-find-the-button", "mainline--A", "mainline--B", "mainline--C", "mainline--D", "mainline--E", "mainline--F", "mainline--G", "mainline--H", "mainline--LH", "maze--amazeing", "maze--safari-maze", "minigame--build-boat-diamonds", "minigame--cornered", "parkour--easy-parkour-smaximum", "parkour--hielke-parkour-paradise", "puzzle--evergrowth", "puzzle--variety", "pve-arena--apocalyptic-wave-survival", "pve-arena--chunk-defense", "survival-challenge--oneblock-crepi", "survival-challenge--oneblock-reborn"]);
$("#mosaic").innerHTML = MOSAIC.map(([id, c, r, mc, mr, big]) => {
  const cat = id.includes("/") ? id.split("/")[0] : null, stage = STAGE_ITEM[id] ? id : null;
  const slug = cat ? id.replace("/", "--") : "mainline--" + id;
  const src = big ? `src="thumbs/${slug}.jpg" srcset="thumbs/m/${slug}.webp 256w, thumbs/${slug}.jpg 480w" sizes="(max-width: 720px) 40vw, 20vw"` : `src="thumbs/m/${slug}.webp"`;
  return `<a class="tile${big ? " big" : ""} hue-${catHue(cat)}" href="tasks.html#${encodeURIComponent(id)}" data-id="${id}" style="--c:${c};--r:${r};--mc:${mc};--mr:${mr}">
    <img ${src} alt="" width="${big ? 480 : 256}" height="${big ? 270 : 144}" decoding="async">${CLIPS.has(slug) ? `<video muted loop playsinline preload="none" data-src="clips/${slug}.mp4" aria-hidden="true" tabindex="-1"></video>` : ""}
    <span class="tile-tag">${item(cat ? CAT_ITEM[cat] : stage ? STAGE_ITEM[id] : TRACK.longhorizon.item, "", true)}${stage ? `<b>${stage}</b>` : ""}</span>${big ? `<span class="tile-name"></span>` : ""}</a>`;
}).join("");
// The clips load after the page has loaded and play only while the mosaic is on screen. Reduced motion or a data-saving
// connection keeps the screenshots. A clip fades in over its screenshot once it plays.
if (!reduced && !navigator.connection?.saveData) {
  const vids = $$("#mosaic video");
  let loaded = false, visible = false;
  const play = () => {
    if (loaded) return vids.forEach((v) => v.src && v.play().catch(() => {}));
    loaded = true;
    vids.forEach((v, i) => setTimeout(() => {
      v.addEventListener("playing", () => v.classList.add("on"), { once: true });
      v.src = v.dataset.src;
      v.play().catch(() => {});
    }, i * 140));
  };
  const stop = () => vids.forEach((v) => v.pause());
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !document.hidden) play(); else stop(); }, { threshold: 0.05 });
  const go = () => io.observe($("#mosaic"));
  if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (visible) play(); });
}
// The world keeps running: a tick counter at the game's nominal 20 ticks per second since the page was opened.
if (!reduced) { const t0 = performance.now(), node = $("[data-tick]"); setInterval(() => { if (!document.hidden) node.textContent = Math.floor((performance.now() - t0) / 50).toLocaleString("en-US"); }, 50); }

const data = await loadData();
const { models, settings, tasks, scores } = data;
const tokens = (v) => (v == null ? "—" : v >= 1e9 ? (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : Math.round(v / 1e3) + "K");
const hours = (ticks) => (ticks == null ? "—" : (ticks / 72000).toFixed(1) + " h");
const r1 = (v) => Math.floor(v * 10 + 0.5 + 1e-9) / 10;

// LiveCraft-Lite (29 tasks): the 8 survival stages, the 20 Lite maps and the continuous mainline. As in the paper, its
// score is the mean task score over all 29 tasks, each task weighted equally (not a mean of the collection means).
const PARTS = ["mainline", "lite", "longhorizon"];
const nSuite = tasks.filter((t) => PARTS.includes(t.track)).length;
scores.suite = {};
for (const m of models) for (const s of settings) {
  const parts = PARTS.map((t) => scores[t]?.[m.id]?.[s.id]).filter(Boolean);
  if (!parts.length) continue;
  const runs = Object.assign({}, ...parts.map((p) => p.tasks));
  (scores.suite[m.id] ??= {})[s.id] = { ...cellStats(Object.values(runs)), total: nSuite, tasks: runs };
}
const UNIT = { mainline: "stages", lite: "maps", full: "maps" };
const tracks = [{ id: "suite", name: TRACK.suite.name }, ...["mainline", "lite", "longhorizon", "full"].map((id) => data.tracks.find((t) => t.id === id)).filter(Boolean)];
const TRACK_NAME = Object.fromEntries(tracks.map((t) => [t.id, t.name]));
const S = Object.fromEntries(settings.map((s) => [s.id, s]));
const state = { track: "suite", sort: "screen-rt", view: "table", open: null, mset: "screen-rt" };
const get = (track, m, s) => scores[track]?.[m]?.[s] ?? null;
const avail = (track) => settings.filter((s) => models.some((m) => get(track, m.id, s.id)));
const settingTip = (s) => `${IFACE[s.iface].tip} · ${CLOCK[s.clock].name}: ${CLOCK[s.clock].tip}`;
const step = (v) => Math.min(6, Math.floor(v / 100 * 7));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const stageTitle = (t) => t.title.replace(/^Stage (\w): /, "$1 · ");

// ---- hero ----
$("#updated").textContent = `updated ${data.generated}`;
// Scored runs: distinct (system, setting, task) runs in the data. The Full-maps tab reuses the Screen-RT Lite-map runs.
const runIds = new Set(["mainline", "lite", "longhorizon", "full"].flatMap((t) => Object.entries(scores[t] ?? {}).flatMap(([m, per]) =>
  Object.entries(per).flatMap(([s, c]) => Object.keys(c.tasks).map((id) => `${m}|${s}|${id}`)))));
const stat = { suite: nSuite, tasks: tasks.length, settings: settings.length, runs: runIds.size, cats: new Set(tasks.map((t) => t.category).filter(Boolean)).size };
$$("#stats b").forEach((b) => countUp(b, stat[b.dataset.k]));
for (const a of $$("#mosaic .tile")) {                // names of the mosaic tiles, once the task list is there
  const t = tasks.find((x) => x.id === a.dataset.id);
  if (!t) continue;
  const name = t.track === "longhorizon" ? TRACK.longhorizon.name : t.title;
  a.setAttribute("aria-label", name);
  a.dataset.tip = `<b>${name}</b>${t.track === "longhorizon" ? t.title : taskKind(t)}${t.creator && t.creator !== "Unknown" ? " · by " + t.creator : ""}`;
  const pill = $(".tile-name", a);
  if (pill) pill.textContent = name;
}

// ---- controls ----
segmented($("#track"), tracks.map((t) => [t.id, trackSlot(t.id, "sm") + t.name, t.id === "suite" ? `${nSuite} tasks` : t.n === 1 ? "1 run" : `${t.n} ${UNIT[t.id]}`]), state.track, (id) => {
  state.track = id;
  const ok = avail(id).map((s) => s.id);
  if (!ok.includes(state.sort)) state.sort = ok[0];
  if (!ok.includes(state.mset)) state.mset = ok[0];
  renderAll();
});
segmented($("#view"), [["table", icon("list-box") + "Table"], ["pareto", icon("chart-line") + "Pareto"]], state.view, (id) => {
  state.view = id;
  $("#table-view").hidden = id !== "table";
  $("#pareto").hidden = id !== "pareto";
  caption();
});
fetch("data/news.json").then((r) => r.json()).then((news) => {
  $("#news-list").innerHTML = news.map((n) => `<li><time>${n.date}</time><div><b>${n.title}</b><p>${n.text}</p></div></li>`).join("");
});

// Models of the collection in score order. A system is listed in a collection when it has at least one run there, and it
// gets a rank only when the ranked setting covers every task of the collection: the two systems that the paper does not
// report (paper: false in the data) ran the stages and the Lite maps, so on LiveCraft-Lite their score covers 28 of the 29
// tasks and carries no rank. Reference entries (ranked: false in the data, e.g. frame-to-action policies or baselines)
// keep their place by score, get no rank and are shown faded.
const whole = (c) => !!c && c.n === c.total;
const shown = (track = state.track) => models.filter((m) => settings.some((s) => get(track, m.id, s.id)));
function ranked() {
  const key = (m) => get(state.track, m.id, state.sort)?.mean ?? -1;
  let n = 0;
  return shown().sort((a, b) => key(b) - key(a)).map((m) => ({ ...m, rank: m.ranked === false || !whole(get(state.track, m.id, state.sort)) ? null : ++n }));
}

// Rows of a breakdown: collections for LiveCraft-Lite, stages for the survival stages, categories for the maps.
function groups(track) {
  if (track === "suite")
    return PARTS.map((p) => ({ label: TRACK_NAME[p], mark: trackSlot(p, "sm"), ids: tasks.filter((t) => t.track === p).map((t) => t.id) }));
  if (track === "mainline" || track === "longhorizon")
    return tasks.filter((t) => t.track === track).map((t) => ({ label: stageTitle(t), mark: item(STAGE_ITEM[t.id] ?? TRACK[track].item, "sm"), ids: [t.id] }));
  const inTrack = tasks.filter((t) => t.track === "lite" || (track === "full" && t.track === "full"));
  return Object.keys(CATEGORY).map((c) => ({ label: `${CATEGORY[c]} · ${inTrack.filter((t) => t.category === c).length}`, mark: catSlot(c, "sm"), ids: inTrack.filter((t) => t.category === c).map((t) => t.id) })).filter((g) => g.ids.length);
}

function detail(m) {
  const cols = avail(state.track).filter((s) => get(state.track, m.id, s.id));
  let html = `<div></div>` + cols.map((s) => `<div class="h">${s.name}</div>`).join("");
  for (const g of groups(state.track)) {
    html += `<div class="r">${g.mark}${g.label}</div>`;
    for (const s of cols) {
      const per = get(state.track, m.id, s.id).tasks;
      const vals = g.ids.map((id) => per[id]?.score).filter((v) => v != null);
      if (!vals.length) { html += `<div class="c s0 muted">—</div>`; continue; }
      const v = mean(vals);
      html += `<div class="c s${step(v)} ramp-${s.iface}" data-tip="<b>${g.label}</b>${m.name} · ${s.name}<br><span class='n'>${fmt(v)}</span>${vals.length > 1 ? ` mean of ${vals.length} tasks` : ""}">${fmt(v, 0)}</div>`;
    }
  }
  const extra = [["trophy", "Solved", (c) => c.solved], ["skull", "Deaths per run", (c) => fmt(c.dpr)], ["message-text", "Turns per run", (c) => fmt(c.turns, 0)],
    ["heart", "Score per death", (c) => fmt(c.spd)], ["coins", "Tokens (site only)", (c) => tokens(c.tokens)], ["hourglass", "Game time (site only)", (c) => hours(c.ticks)],
    ["dollar", "Cost (site only)", (c) => money(c.cost)]];
  for (const [ico, label, f] of extra)
    html += `<div class="r t">${icon(ico)}${label}</div>` + cols.map((s) => `<div class="t mono">${f(get(state.track, m.id, s.id))}</div>`).join("");
  const what = state.track === "suite" ? "score per collection" : state.track === "mainline" ? "score per stage" : state.track === "longhorizon" ? "continuous mainline" : "score per category";
  return `<tr class="detail"><td colspan="${settings.length + 8}"><h4>${m.name} · ${what}</h4>
    <div class="heat" style="grid-template-columns:minmax(210px,2.2fr) repeat(${cols.length},minmax(70px,1fr))">${html}</div></td></tr>`;
}

function renderTable() {
  const cols = settings;
  const best = Object.fromEntries(cols.map((s) => [s.id, Math.max(...models.filter((m) => m.ranked !== false && whole(get(state.track, m.id, s.id))).map((m) => get(state.track, m.id, s.id).mean), -1)]));
  const metric = (ico, label, tip, hue = "") => `<th class="r${hue ? " hue-" + hue : ""}" data-tip="${tip}">${icon(ico)}${label}</th>`;
  $("#lb thead").innerHTML = `<tr class="groups"><th colspan="3"></th>${Object.entries(IFACE).map(([g, f]) =>
      `<th class="grp ${g}" colspan="${cols.filter((s) => s.iface === g).length}" data-tip="<b>${f.name}</b>${f.tip}"><span>${sicon(g)}${f.name}</span></th>`).join("")}<th colspan="5" class="for r">in ${S[state.sort].name}</th></tr>
    <tr><th>#</th><th>Model</th><th>Harness</th>${cols.map((s) =>
      `<th class="sortable${s.id === state.sort ? " sorted" : ""}" data-s="${s.id}" data-tip="<b>${s.name}</b>${settingTip(s)}">${sicon(s.clock)}${s.name}</th>`).join("")}${
      metric("trophy", "Solved", "Runs that reach the full score of 100", "green")}${metric("skull", "Deaths", "Mean deaths per run", "coral")}${
      metric("message-text", "Turns", "Mean model responses per run, counted over the whole run")}${
      metric("heart", "Per death", "Summed task scores divided by summed deaths: points earned per death")}${metric("dollar", "Cost", "Site only, not reported in the paper: API cost of those runs at list prices; — unless every run of the cell has a cost record")}</tr>`;
  const body = $("#lb tbody");
  const old = new Map($$("tr.row", body).map((tr) => [tr.dataset.m, tr.getBoundingClientRect().top]));
  body.innerHTML = ranked().map((m) => {
    const base = get(state.track, m.id, "screen-rt");
    const tds = cols.map((s) => {
      const c = get(state.track, m.id, s.id);
      if (!c) return `<td class="cell none"><div class="v">—</div></td>`;
      const over = `mean task score over ${c.n} ${c.n === 1 ? "task" : "tasks"}${c.n < c.total ? ` (${c.n}/${c.total})` : ""}`;
      const tip = `<b>${m.name} · ${s.name}</b><span class='n'>${fmt(c.mean)}</span> ${over}<br>solved <span class='n'>${c.solved}</span> · deaths per run <span class='n'>${fmt(c.dpr)}</span> · turns <span class='n'>${fmt(c.turns, 0)}</span><br>site only: game time <span class='n'>${hours(c.ticks)}</span> · tokens <span class='n'>${tokens(c.tokens)}</span> · cost <span class='n'>${money(c.cost)}</span>`;
      const d = base && s.id !== "screen-rt" ? r1(r1(c.mean) - r1(base.mean)) : 0;       // change from the same system's Screen-RT score
      const delta = d ? `<small class="d ${d > 0 ? "up" : "down"}">${d > 0 ? "↑" : "↓"}${Math.abs(d).toFixed(1)}</small>` : "";
      return `<td class="cell ${s.iface} ${s.clock}" data-tip="${tip}"><div class="v${m.ranked !== false && whole(c) && c.mean === best[s.id] ? " best" : ""}">${fmt(c.mean)}${whole(c) ? "" : `<small class="part">${c.n}/${c.total}</small>`}</div><div class="b"><div class="bar"><i data-w="${c.mean}"></i></div>${delta}</div></td>`;
    }).join("");
    const cur = get(state.track, m.id, state.sort);
    const open = state.open === m.id;
    const nums = cur ? [`${cur.solved}<small>/${Object.keys(cur.tasks).length}</small>`, fmt(cur.dpr), fmt(cur.turns, 0), fmt(cur.spd), money(cur.cost)] : ["—", "—", "—", "—", "—"];
    return `<tr class="row${open ? " open" : ""}${m.ranked === false ? " ref" : ""}" data-m="${m.id}" data-rank="${m.rank ?? ""}">
      <td class="rank">${m.rank ? String(m.rank).padStart(2, "0") : "–"}<span class="chev">▶</span></td>
      <td><div class="model"><div class="logo">${brand(m.org)}</div><div><b>${m.name}</b><span>${m.org} · ${m.effort} effort</span></div></div></td>
      <td class="harness">${m.harness}<br><span class="tag">${m.type ?? "LLM agent"}</span>${m.paper === false ? ` <span class="tag" data-tip="Run by the authors under the same protocol; the paper does not report this system">not in the paper</span>` : ""}</td>${tds}${nums.map((n) => `<td class="num">${n}</td>`).join("")}</tr>${open ? detail(m) : ""}`;
  }).join("");
  if (!reduced) $$("tr.row", body).forEach((tr) => {          // FLIP: rows glide to their new rank
    const before = old.get(tr.dataset.m);
    if (before == null) return;
    const dy = before - tr.getBoundingClientRect().top;
    if (dy) tr.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" });
  });
  requestAnimationFrame(() => requestAnimationFrame(() => $$(".bar i", body).forEach((b) => (b.style.width = b.dataset.w + "%"))));
  caption();
}
function caption() {
  const t = tracks.find((x) => x.id === state.track);
  $("#lb-sub").textContent = state.track === "suite"
    ? `${shown().length} agent systems · LiveCraft-Lite score = mean task score over all ${nSuite} tasks (8 survival stages, 20 Lite maps, the continuous mainline) · higher is better. Click a row for its breakdown.`
    : `${shown().length} agent systems · ${t.name} · mean task score, higher is better. Click a row for its breakdown.`;
  // The systems that the paper does not report, when the collection lists them.
  const others = shown().filter((m) => m.paper === false).map((m) => m.name);
  const extra = !others.length ? "" : ` ${others.join(" and ")} ${others.length === 1 ? "is an additional system" : "are additional systems"} that the paper does not report, run under the same protocol.`;
  const scope = state.track === "full" ? " The Full maps are the 20 Lite maps and the other 50 maps, run under Screen-RT, the setting in which the paper evaluates all 70 maps for all four systems." : "";
  $("#lb-caption").innerHTML = state.view === "table"
    ? `Mean task score (0–100) on <b>${t.name}</b>, ranked by <b>${S[state.sort].name}</b>; click a setting to re-rank. Arrows give the change from the same system's Screen-RT score. Solved, deaths, turns and score per death, as in the paper, are those of the ranked setting. Cost is a site-only figure that the paper does not report, shown only when every run of the cell has a cost record. One run per task and setting, medium reasoning effort, 200K context. ● best of a column · — not run or not available.${extra}${scope}`
    : `Site-only view, not part of the paper: each point is one agent system in one setting on <b>${t.name}</b>, mean task score against the total API cost of the collection (log scale). Cells without a cost record for every run are left out. Up and to the left is better; the dashed line is the efficient frontier.`;
}
$("#lb thead").addEventListener("click", (e) => {
  const th = e.target.closest("th.sortable");
  if (!th || !models.some((m) => get(state.track, m.id, th.dataset.s))) return;
  state.sort = th.dataset.s;
  renderAll();
});
$("#lb tbody").addEventListener("click", (e) => {
  const tr = e.target.closest("tr.row");
  if (!tr) return;
  state.open = state.open === tr.dataset.m ? null : tr.dataset.m;
  renderTable();
});

// ---- per-task matrix ----
function matrix() {
  const options = avail(state.track);
  $("#m-setting").innerHTML = options.map((s) => `<option value="${s.id}"${s.id === state.mset ? " selected" : ""}>${s.name}</option>`).join("");
  const order = ranked(), tk = state.track;
  const list = tasks.filter((t) => (tk === "suite" ? PARTS.includes(t.track) : tk === "full" ? t.track === "lite" || t.track === "full" : t.track === tk));
  const node = $("#matrix"), ramp = `ramp-${S[state.mset].iface}`;        // the heat ramp takes the hue of the setting's interface
  node.className = `heat matrix ${ramp}`;
  $("#heat-scale").className = `heat-scale ${ramp}`;
  node.style.gridTemplateColumns = `minmax(220px, 2.6fr) repeat(${order.length}, minmax(84px, 1fr))`;
  let html = `<div class="h"></div>` + order.map((m) => `<div class="h">${m.name}</div>`).join("");
  const cats = Object.keys(CATEGORY).map((c) => [CATEGORY[c], catSlot(c, "sm"), list.filter((t) => t.category === c)]).filter(([, , l]) => l.length);
  const part = (id) => [TRACK_NAME[id], trackSlot(id, "sm"), list.filter((t) => t.track === id)];
  const sections = tk === "suite" ? [part("mainline"), part("longhorizon"), ...cats] : tk === "lite" || tk === "full" ? cats : [part(tk)];
  for (const [name, mark, rows] of sections) {
    html += `<div class="g">${mark}${name} · ${rows.length}</div>`;
    for (const t of rows) {
      html += `<a class="r" href="tasks.html#${encodeURIComponent(t.id)}" title="${t.title}">${t.track === "mainline" ? item(STAGE_ITEM[t.id], "xs") : ""}${stageTitle(t)}</a>`;
      for (const m of order) {
        const c = get(tk, m.id, state.mset)?.tasks?.[t.id];
        html += c ? `<div class="c s${step(c.score)}" data-tip="<b>${t.title}</b>${m.name} · ${S[state.mset].name}<br><span class='n'>${fmt(c.score)}</span> · ${c.minutes ?? "—"} min, ${c.end === "limit" ? "ran to the time limit" : "ended before the time limit"}<br>deaths <span class='n'>${c.deaths ?? "—"}</span> · turns <span class='n'>${c.turns ?? "—"}</span> · output tokens <span class='n'>${tokens(c.output_tokens)}</span>">${fmt(c.score, 0)}</div>`
          : `<div class="c s0 muted">—</div>`;
      }
    }
  }
  node.innerHTML = html;
}
$("#m-setting").onchange = (e) => { state.mset = e.target.value; matrix(); };

// ---- Pareto view ----
const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" role="img">${inner}</svg>`;
const dot = (x, y, s, tip, m, r = 6) => {
  const c = `var(--series-${s.iface})`, ring = s.clock === "tb";
  return `<circle class="dot" data-m="${m}" cx="${x}" cy="${y}" r="${r}" fill="${ring ? "var(--surface-1)" : c}" stroke="${ring ? c : "var(--surface-1)"}" stroke-width="2" data-tip="${tip}"/>`;
};

function scatter() {
  const W = 1080, H = 400, L = 40, R = 16, T = 16, B = 34;
  const pts = models.flatMap((m) => avail(state.track).map((s) => ({ m, s, c: get(state.track, m.id, s.id) }))).filter((p) => p.c?.cost);
  if (!pts.length) return ($("#scatter").innerHTML = "");
  const lo = Math.floor(Math.log10(Math.min(...pts.map((p) => p.c.cost)))), hi = Math.ceil(Math.log10(Math.max(...pts.map((p) => p.c.cost))));
  const top = Math.min(100, Math.ceil(Math.max(...pts.map((p) => p.c.mean)) * 1.15 / 20) * 20);   // zoom to the data, in steps of 20
  const x = (v) => L + (W - L - R) * (Math.log10(v) - lo) / (hi - lo), y = (v) => T + (H - T - B) * (1 - v / top);
  let g = "";
  for (let e = lo; e <= hi; e++) g += `<line class="grid" x1="${x(10 ** e)}" x2="${x(10 ** e)}" y1="${T}" y2="${H - B}"/><text x="${x(10 ** e)}" y="${H - B + 16}" text-anchor="middle">$${10 ** e >= 1 ? (10 ** e).toLocaleString("en-US") : 10 ** e}</text>`;
  for (let v = 0; v <= top; v += top / 4) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  g += `<text x="${W - R}" y="${H - 2}" text-anchor="end">total cost of the collection, log scale →</text><text x="${L}" y="${T - 4}">↑ score</text>`;
  const frontier = [...pts].sort((a, b) => a.c.cost - b.c.cost).reduce((acc, p) => (acc.length && acc.at(-1).c.mean >= p.c.mean ? acc : [...acc, p]), []);
  g += `<polyline fill="none" stroke="var(--text-muted)" stroke-width="1" stroke-dasharray="3 4" points="${frontier.map((p) => `${x(p.c.cost)},${y(p.c.mean)}`).join(" ")}"/>`;
  g += pts.map((p) => dot(x(p.c.cost), y(p.c.mean), p.s, `<b>${p.m.name}</b>${p.s.name}<br>score <span class='n'>${fmt(p.c.mean)}</span> · cost <span class='n'>${money(p.c.cost)}</span>`, p.m.id)).join("");
  // Direct labels on the two ends of the frontier only: the cheapest point and the best score.
  const ends = [...new Set([frontier[0], frontier.at(-1)])];
  g += ends.map((p, i) => { const px = x(p.c.cost), end = i === 1 || px > L + 220; return `<text class="lbl" x="${px + (end ? -12 : 12)}" y="${y(p.c.mean) + (i === 1 ? -10 : 4)}" text-anchor="${end ? "end" : "start"}">${p.m.name} · ${p.s.name}</text>`; }).join("");
  $("#scatter").innerHTML = svg(W, H, g);
}
for (const id of ["scatter"]) {                     // hovering a point highlights the same model's other settings
  $("#" + id).addEventListener("pointerover", (e) => { const m = e.target.dataset?.m; if (m) $$(".dot").forEach((d) => d.classList.toggle("dim", d.dataset.m !== m)); });
  $("#" + id).addEventListener("pointerleave", () => $$(".dot").forEach((d) => d.classList.remove("dim")));
}

function renderAll() { renderTable(); scatter(); matrix(); }
renderAll();
