"use strict";
const $ = (id) => document.getElementById(id),
  names = {
    mean_control: "Mean-first",
    minimax: "Minimax",
    mean_only: "Mean-only",
  };
let evidence = null,
  state = {
    pool: 9,
    policy: "mean_control",
    design: null,
    pair: [0, 1],
    position: -1,
  },
  note = "",
  timer = null;
let renderedPool = null;
const ratio = (s) =>
    s
      .split("/")
      .map(Number)
      .reduce((a, b) => a / b),
  percent = (s) => (ratio(s) * 100).toFixed(1) + "%";
const tabValues = new Map();
const storage = {
  get(key) {
    if (tabValues.has(key)) return tabValues.get(key);
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
      tabValues.delete(key);
      return true;
    } catch {
      tabValues.set(key, value);
      return false;
    }
  },
};
function current() {
  const c = evidence.cases[state.pool],
    index = state.design === null ? c.selections[state.policy] : state.design,
    d = c.designs[index];
  return { c, index, d, strings: d.indices.map((i) => c.pool[i]) };
}
function worstPair(d) {
  for (let i = 0; i < d.matrix.length; i++)
    for (let j = i + 1; j < d.matrix.length; j++)
      if (d.matrix[i][j] === d.worst) return [i, j];
  return [0, 1];
}
function selectDesign(resetPair = true) {
  if (resetPair) {
    state.pair = worstPair(current().d);
    state.position = -1;
  }
  draw();
}
function pairView() {
  const { d, strings } = current(),
    [a, b] = state.pair,
    matches = d.matrix[a][b];
  $("pair-title").textContent = `String ${a + 1} × string ${b + 1}`;
  $("pair-description").textContent =
    `${matches} of 4 positions match${matches === d.worst ? " · a worst pair in this codebook" : ""}. Shading marks exact symbol matches.`;
  $("alignment").innerHTML =
    `<div class="alignment"><span></span>${[1, 2, 3, 4].map((i) => `<span class="position">${i}</span>`).join("")}${[a, b].map((i) => `<span class="label">S${i + 1}</span>${strings[i].map((v, k) => `<span class="symbol ${strings[a][k] === strings[b][k] ? "match" : ""} ${k === state.position ? "active" : ""}">${v}</span>`).join("")}`).join("")}</div><p class="strings-label">S${a + 1}: ${strings[a].join(" ")}<br>S${b + 1}: ${strings[b].join(" ")}</p>`;
}
function plot() {
  const { c, index } = current(),
    unique = [...new Set(c.designs.map((d) => d.pair_sum + "," + d.worst))].map(
      (s) => s.split(",").map(Number),
    ),
    den = ((c.select * (c.select - 1)) / 2) * 4,
    x = (v) => 75 + (v / den) * 655,
    y = (v) => 275 - (v / 4) * 230;
  let dots = unique
    .map(
      ([sum, worst]) =>
        `<circle cx="${x(sum)}" cy="${y(worst)}" r="4" fill="var(--line)"/>`,
    )
    .join("");
  const frontier = c.frontier.map(([s, w]) => `${x(s)},${y(w)}`).join(" ");
  for (const [policy, di] of Object.entries(c.selections)) {
    const d = c.designs[di];
    dots += `<circle cx="${x(d.pair_sum)}" cy="${y(d.worst)}" r="${policy === "minimax" ? 9 : 6}" fill="none" stroke="${policy === "minimax" ? "var(--warm)" : "var(--accent)"}" stroke-width="2"/>`;
  }
  const selected = c.designs[index];
  $("pareto").innerHTML =
    `<div class="scatter"><div class="scatter-scroll" role="region" tabindex="0" aria-label="Mean and worst overlap frontier; scroll to inspect the full chart"><svg viewBox="0 0 850 350" role="img" aria-label="All unique mean/worst overlap points for ${c.id}; frontier ${c.frontier.map((p) => "pair sum " + p[0] + " worst " + p[1]).join("; ")}; current design mean ${selected.mean_fraction}, worst ${selected.worst_fraction}"><path d="M75 35V275H760" fill="none" stroke="var(--line)"/>${[0, 0.25, 0.5, 0.75, 1].map((t) => `<text x="${x(t * den)}" y="300" text-anchor="middle" fill="var(--muted)" font-size="16">${t}</text><text x="60" y="${y(t * 4) + 5}" text-anchor="end" fill="var(--muted)" font-size="16">${t}</text>`).join("")}<polyline points="${frontier}" fill="none" stroke="var(--accent)" stroke-width="2"/>${dots}<path d="M${x(selected.pair_sum) - 9} ${y(selected.worst) - 9}l18 18m-18 0l18-18" stroke="var(--ink)" stroke-width="2"/><text x="405" y="335" text-anchor="middle" fill="var(--muted)" font-size="17">Mean overlap fraction →</text><text x="75" y="20" fill="var(--muted)" font-size="17">Worst pair fraction ↑</text></svg></div><p>Lower and left is better. Cobalt line: nondominated frontier. Cobalt rings: mean controls; rust ring: minimax. Cross: inspected design. Coincident designs can share a marker. Each point may represent multiple codebooks; select a design above for exact values.</p></div>`;
}
function draw() {
  if (!evidence) return;
  const focusedPair = document.activeElement?.dataset?.pair;
  const { c, d, index } = current();
  $("pool").value = state.pool;
  document
    .querySelectorAll("[data-policy]")
    .forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String(state.design === null && b.dataset.policy === state.policy),
      ),
    );
  $("scores").innerHTML = [
    [
      "Worst pair overlap",
      d.worst_fraction,
      `${d.worst} of 4 shared positions`,
    ],
    [
      "Average overlap",
      d.mean_fraction,
      percent(d.mean_fraction) + " of positions per pair",
    ],
    [
      "Source mean bound",
      c.source_mean_lower_bound,
      "Unrestricted assignments; not a worst-pair bound",
    ],
  ]
    .map(
      ([label, v, sub]) =>
        `<div class="score"><p>${label}</p><strong>${v}</strong><span>${sub}</span></div>`,
    )
    .join("");
  $("matrix-caption").textContent =
    `${c.id} · ${c.alphabet} symbols · ${c.select} selected strings · ${state.design === null ? names[state.policy] : "Inspected design " + (index + 1)}`;
  $("matrix").innerHTML =
    `<table class="matrix"><caption class="small">Overlap counts</caption><thead><tr><th scope="col">Pair</th>${d.indices.map((_, i) => `<th scope="col">S${i + 1}</th>`).join("")}</tr></thead><tbody>${d.matrix.map((row, i) => `<tr><th scope="row">S${i + 1}</th>${row.map((v, j) => (i === j ? '<td class="diagonal">—</td>' : `<td><button data-pair="${i},${j}" aria-label="Inspect string ${i + 1} and string ${j + 1}: ${v} matching positions" aria-pressed="${state.pair[0] === Math.min(i, j) && state.pair[1] === Math.max(i, j)}">${v}</button></td>`)).join("")}</tr>`).join("")}</tbody></table>`;
  document.querySelectorAll("[data-pair]").forEach(
    (b) =>
      (b.onclick = () => {
        stop();
        state.pair = b.dataset.pair
          .split(",")
          .map(Number)
          .sort((a, b) => a - b);
        state.position = -1;
        draw();
      }),
  );
  pairView();
  const a = c.designs[c.selections.mean_control],
    b = c.designs[c.selections.minimax];
  $("comparison").innerHTML =
    `<strong>Mean-first → minimax</strong><p>Worst: ${a.worst_fraction} → ${b.worst_fraction}<br>Average: ${a.mean_fraction} → ${b.mean_fraction}</p><p>${a.worst === b.worst ? "Both selections have the same worst overlap in this pool." : "Lower worst overlap costs a higher average in this pool."} These are exact optima for different objectives. The comparison shows the trade-off within this pool, not a general accuracy gain.</p>`;
  if (renderedPool !== c.id) {
    $("design").innerHTML = c.designs
      .map(
        (r, i) =>
          `<option value="${i}">#${i + 1} · mean ${r.mean_fraction} · worst ${r.worst_fraction}${Object.entries(
            c.selections,
          )
            .filter(([_, di]) => di === i)
            .map(([p]) => " · " + names[p])
            .join("")}</option>`,
      )
      .join("");
    renderedPool = c.id;
  }
  $("design").value = index;
  plot();
  if (focusedPair !== undefined)
    document
      .querySelector(`[data-pair="${focusedPair}"]`)
      ?.focus({ preventScroll: true });
}
function stop(message = "Static alignment") {
  if (timer) clearInterval(timer);
  timer = null;
  $("play").disabled = !evidence;
  $("play").hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
  $("stop").disabled = true;
  $("motion-status").textContent = message;
}
function next() {
  if (!evidence) return;
  state.position = (state.position + 1) % 4;
  pairView();
  $("motion-status").textContent = `Position ${state.position + 1} highlighted`;
}
async function load() {
  stop("Loading saved designs");
  availability(false);
  evidence = null;
  renderedPool = null;
  $("results-table").replaceChildren();
  $("loading").hidden = false;
  $("failure").hidden = true;
  $("loaded").hidden = true;
  try {
    const r = await fetch("data.json", { cache: "no-cache" });
    if (!r.ok) throw Error("No evidence");
    const data = await r.json();
    if (
      data.schema !== 1 ||
      data.cases.length !== 24 ||
      data.cases.some((c) => c.designs.length !== 210)
    )
      throw Error("Unexpected evidence shape");
    evidence = data;
    $("pool").innerHTML = data.cases
      .map(
        (c, i) =>
          `<option value="${i}">${c.id} · alphabet ${c.alphabet} · choose ${c.select}${i === 9 ? " · example" : ""}</option>`,
      )
      .join("");
    $("policies").innerHTML = ["mean_control", "minimax", "mean_only"]
      .map(
        (p) =>
          `<button data-policy="${p}" aria-pressed="false">${names[p]}${p === "mean_control" ? " · strong control" : ""}</button>`,
      )
      .join("");
    document.querySelectorAll("[data-policy]").forEach(
      (b) =>
        (b.onclick = () => {
          stop();
          state.policy = b.dataset.policy;
          state.design = null;
          selectDesign();
        }),
    );
    $("results-table").innerHTML =
      "<table><caption>All three primary trade-offs; fractions are overlap fractions.</caption><thead><tr><th>Pool</th><th>Mean-first worst / mean</th><th>Minimax worst / mean</th></tr></thead><tbody>" +
      data.cases
        .filter(
          (c) =>
            c.designs[c.selections.mean_control].worst !==
            c.designs[c.selections.minimax].worst,
        )
        .map((c) => {
          const a = c.designs[c.selections.mean_control],
            b = c.designs[c.selections.minimax];
          return `<tr><th scope="row">${c.id}</th><td>${a.worst_fraction} / ${a.mean_fraction}</td><td>${b.worst_fraction} / ${b.mean_fraction}</td></tr>`;
        })
        .join("") +
      "</tbody></table>";
    selectDesign();
    $("loaded").hidden = false;
    availability(true);
    stop();
  } catch (e) {
    evidence = null;
    availability(false);
    stop("Saved designs unavailable");
    $("results-table").replaceChildren();
    $("failure").hidden = false;
  } finally {
    $("loading").hidden = true;
  }
}
$("pool").onchange = (e) => {
  stop();
  state.pool = Number(e.target.value);
  state.design = null;
  selectDesign();
};
$("design").onchange = (e) => {
  stop();
  state.design = Number(e.target.value);
  selectDesign();
};
$("reset").onclick = () => {
  stop();
  state = {
    pool: 9,
    policy: "mean_control",
    design: null,
    pair: [0, 1],
    position: -1,
  };
  if (evidence) selectDesign();
};
$("retry").onclick = load;
$("next").onclick = () => {
  stop();
  next();
};
$("play").onclick = () => {
  stop();
  if (!evidence) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $("motion-status").textContent = "Reduced motion: use Next position.";
    return;
  }
  state.position = -1;
  let steps = 0;
  $("play").disabled = true;
  $("stop").disabled = false;
  $("motion-status").textContent = "Replaying four aligned positions";
  timer = setInterval(() => {
    next();
    if (++steps === 4) stop("Replay complete");
  }, 1300);
};
$("stop").onclick = () => stop("Replay stopped");
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop("Paused while hidden");
});
new IntersectionObserver(
  (entries) => {
    if (!entries[0].isIntersecting && timer) stop("Paused outside the bench");
  },
  { threshold: 0 },
).observe($("bench"));
matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
  "change",
  (e) => {
    stop(e.matches ? "Reduced motion: use Next position." : "Static alignment");
  },
);
try {
  note = storage.get("pairwise-note") || "";
} catch {}
function preview() {
  $("note-preview").textContent = note || "No saved note.";
}
preview();
$("edit").onclick = () => {
  stop();
  $("note").value = note;
  $("editor").hidden = false;
  $("edit").hidden = true;
  $("note").focus();
};
$("cancel").onclick = () => {
  stop();
  $("editor").hidden = true;
  $("edit").hidden = false;
  $("edit").focus();
};
$("save").onclick = () => {
  stop();
  note = $("note").value;
  try {
    if (!storage.set("pairwise-note", note)) throw Error("Storage unavailable");
    $("note-status").textContent = "Note saved in this browser.";
  } catch {
    $("note-status").textContent =
      "Storage unavailable. Export to keep this note.";
  }
  preview();
  $("cancel").click();
};
$("export").onclick = () => {
  stop();
  if (!evidence) return;
  const { c, d, index, strings } = current(),
    receipt = {
      application: "Pairwise",
      scope:
        "Authored finite candidate pool; aligned overlap only, not molecular yield",
      protocol_sha256: evidence.protocol_sha256,
      freeze_commit: evidence.freeze_commit,
      collections: evidence.collections,
      pool_id: c.id,
      alphabet: c.alphabet,
      length: c.length,
      selected_count: c.select,
      design_index: index,
      selection_policy:
        state.design === null ? state.policy : "manual_inspection",
      source_pool_indices: d.indices,
      strings,
      overlap_matrix: d.matrix,
      mean_overlap_fraction: d.mean_fraction,
      worst_overlap_fraction: d.worst_fraction,
      source_mean_bound: c.source_mean_lower_bound,
      selected_pair: state.pair,
      pair_overlap: d.matrix[state.pair[0]][state.pair[1]],
      note,
    };
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(receipt, null, 2) + "\n"], {
        type: "application/json",
      }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = `pairwise-${c.id}-design${index + 1}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  $("note-status").textContent =
    "Your browser should download a JSON file with this design and your saved note.";
};
function preferences() {
  const dark = storage.get("pairwise-theme") === "dark";
  const large = storage.get("pairwise-font") === "large";
  document.body.classList.toggle("dark", dark);
  document.body.classList.toggle("larger", large);
  $("theme").setAttribute(
    "aria-label",
    `Switch to ${dark ? "light" : "dark"} appearance`,
  );
  $("theme").setAttribute("aria-pressed", String(dark));
  $("font").textContent = large ? "Standard text" : "Larger text";
  $("font").setAttribute("aria-pressed", String(large));
}
$("theme").onclick = () => {
  storage.set(
    "pairwise-theme",
    document.body.classList.contains("dark") ? "light" : "dark",
  );
  preferences();
};
$("font").onclick = () => {
  storage.set(
    "pairwise-font",
    document.body.classList.contains("larger") ? "standard" : "large",
  );
  preferences();
};
function availability(ready) {
  for (const control of document.querySelectorAll(
    "#loaded button,#loaded select,#loaded textarea,#reset",
  ))
    control.disabled = !ready;
}
preferences();
load();
