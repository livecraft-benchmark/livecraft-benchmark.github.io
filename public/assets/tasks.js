// Task gallery: screenshot cards filtered by kind, and a detail dialog with every model's score in every setting.
import { $, fmt, chrome, loadData, tooltips, segmented, reveal, icon, sicon, slot, item, trackSlot, catSlot, taskItem, taskHue, taskKind, catHue, thumb,
  CATEGORY, IFACE } from "./common.js";

chrome("Tasks");
tooltips();
const { models, settings, tasks, scores } = await loadData();
const score = (t, m, s) => scores[t.track]?.[m]?.[s]?.tasks?.[t.id] ?? scores.full?.[m]?.[s]?.tasks?.[t.id] ?? null;
const bestOf = (t, iface) => {
  const v = models.flatMap((m) => settings.filter((s) => s.iface === iface).map((s) => score(t, m.id, s.id)?.score)).filter((x) => x != null);
  return v.length ? Math.max(...v) : null;
};
for (const t of tasks) { t.bestBy = Object.fromEntries(Object.keys(IFACE).map((k) => [k, bestOf(t, k)])); t.best = Math.max(...Object.values(t.bestBy).map((v) => v ?? -1)); }
const state = { track: "suite", cat: "", q: "", sort: "default" };
const LITE = ["mainline", "longhorizon", "lite"];             // LiveCraft-Lite (29 tasks); LiveCraft-Full adds the other 50 maps
const inSet = (t, set) => set === "full" || LITE.includes(t.track);
const ofKind = (t, k) => !k || (k === "mainline" ? !t.category : t.category === k);
segmented($("#t-track"), [["suite", slot(icon("blocks"), "sm") + "LiveCraft-Lite", tasks.filter((t) => inSet(t, "suite")).length], ["full", slot(icon("earth"), "sm") + "LiveCraft-Full", tasks.length]],
  state.track, (id) => { state.track = id; render(); });
$("#t-sort").onchange = (e) => { state.sort = e.target.value; render(); };
$("#t-q").oninput = (e) => { state.q = e.target.value.toLowerCase(); render(); };

// Kinds of task as a row of inventory slots: every kind keeps the item and the hue it has in the paper's figures.
const KINDS = [["", "All kinds", slot(icon("grid-3x3")), ""], ["mainline", "Survival stages and mainline", trackSlot("mainline"), "green"],
  ...Object.entries(CATEGORY).map(([k, v]) => [k, v, catSlot(k), catHue(k)])];
function kinds() {
  const inside = tasks.filter((t) => inSet(t, state.track));
  $("#t-kinds").innerHTML = KINDS.map(([k, label, mark, hue]) =>
    `<button type="button" class="kind${hue ? " hue-" + hue : ""}" data-k="${k}" aria-pressed="${state.cat === k}">${mark}<span>${label}</span><small>${inside.filter((t) => ofKind(t, k)).length}</small></button>`).join("");
}
$("#t-kinds").addEventListener("click", (e) => { const b = e.target.closest(".kind"); if (b) { state.cat = b.dataset.k; render(); } });

// The item of a task on a slot, with the stage letter beside it, as on the paper's task gallery.
const tag = (t) => `<span class="tile-tag">${item(taskItem(t))}${t.track === "mainline" ? `<b>${t.id}</b>` : ""}</span>`;
const chip = (t) => `<span class="chip hue-${taskHue(t)}">${taskKind(t)}</span>`;
const limit = (t) => `${Math.round(t.budget_minutes / 60 * 10) / 10} h limit`;
const byline = (t) => (t.creator === "Unknown" ? "creator unknown" : "by " + t.creator);
const sub = (t) => (t.creator ? byline(t) : t.milestones ? "76 checkpoints" : `${t.checks.length} checks`);
const step = (v) => Math.min(6, Math.floor(v / 100 * 7));

function render() {
  kinds();
  let list = tasks.filter((t) => inSet(t, state.track) && ofKind(t, state.cat)
    && (!state.q || (t.title + " " + (t.creator ?? "") + " " + t.id).toLowerCase().includes(state.q)));
  if (state.sort !== "default") list = [...list].sort((a, b) => (state.sort === "hard" ? a.best - b.best : b.best - a.best));
  $("#t-count").textContent = `${list.length} of ${tasks.filter((t) => inSet(t, state.track)).length} tasks`;
  $("#grid").innerHTML = list.map((t, i) => `<button class="card task reveal" style="--d:${Math.min(i, 12) * 30}ms" data-id="${t.id}">
    <span class="shot"><img src="thumbs/${thumb(t)}.jpg" alt="" width="480" height="270" loading="lazy" decoding="async">${tag(t)}${state.track === "full" && LITE.includes(t.track) ? `<span class="lite">Lite</span>` : ""}</span>
    <span class="body">${chip(t)}<b>${t.title}</b><small>${sub(t)} · ${limit(t)}</small>
    <span class="mini">${Object.entries(IFACE).map(([k, f]) => `<span class="ms ${k}" data-tip="Best score of any system with the ${f.name} interface, under either clock">${sicon(k)}<b>${fmt(t.bestBy[k], 0)}</b><i style="--w:${t.bestBy[k] ?? 0}%"></i></span>`).join("")}</span></span></button>`).join("")
    || `<p class="muted">No task matches these filters.</p>`;
  reveal();
}

const dlg = $("#dlg");
function open(id) {
  const t = tasks.find((x) => x.id === id);
  if (!t) return;
  const cols = settings.filter((s) => models.some((m) => score(t, m.id, s.id)));
  const rows = models.filter((m) => cols.some((s) => score(t, m.id, s.id))).map((m) => `<tr><td>${m.name}</td>${cols.map((s) => { const c = score(t, m.id, s.id); return c
    ? `<td><span class="c s${step(c.score)} ramp-${s.iface}" data-tip="<b>${m.name} · ${s.name}</b>${c.minutes ?? "—"} min, ${c.end === "limit" ? "ran to the time limit" : "ended before the time limit"}<br>deaths ${c.deaths ?? "—"}${c.turns != null ? ` · ${c.turns} turns` : ""}${c.output_tokens != null ? ` · ${Math.round(c.output_tokens / 1e3)}K output tokens` : ""}${c.cost != null ? `<br>site only: cost $${c.cost.toFixed(2)}` : ""}">${fmt(c.score)}</span></td>`
    : `<td>${fmt(null)}</td>`; }).join("")}</tr>`).join("");
  $("#dlg-content").innerHTML = `<div class="dlg-img"><img class="bg" src="thumbs/${thumb(t)}.jpg" alt=""><img src="thumbs/${thumb(t)}.jpg" alt="" width="480" height="270">${tag(t)}</div>
    <button class="icon-btn dlg-x" aria-label="Close">✕</button>
    <div class="dlg-body">
      ${chip(t)}
      <h2>${t.title}</h2>
      <div class="muted meta">${t.creator ? `<span>${icon("users")}${t.creator === "Unknown" ? "Creator unknown" : "Map by " + t.creator}</span>` : `<span>${icon("diamond-gem")}Minecraft survival</span>`}<span>${icon("clock")}${limit(t)}</span>${t.source ? `<a href="${t.source}" target="_blank" rel="noopener">${icon("external-link")}original map page</a>` : ""}</div>
      <p>${t.brief}</p>
      ${t.checks ? `<h3 class="hue-green">${icon("check-double")}${t.milestones ? "Unscored milestones logged along the way" : "Scored checks"}</h3><div class="checks${t.milestones ? "" : " hue-green"}">${t.checks.map((c) => `<span class="chip plain">${c}</span>`).join("")}</div>` : ""}
      <h3>${icon("trophy")}Scores</h3>
      <div class="table-scroll"><table class="mt"><thead><tr><th>Model</th>${cols.map((s) => `<th>${sicon(s.iface)}${sicon(s.clock)}${s.name}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
    </div>`;
  dlg.showModal();
  history.replaceState(null, "", "#" + encodeURIComponent(id));
}
$("#grid").addEventListener("click", (e) => { const b = e.target.closest(".task"); if (b) open(b.dataset.id); });
dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest(".dlg-x")) dlg.close(); });
dlg.addEventListener("close", () => history.replaceState(null, "", location.pathname));

render();
if (location.hash) open(decodeURIComponent(location.hash.slice(1)));
