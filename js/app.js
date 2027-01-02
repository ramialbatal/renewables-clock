// @ts-check
/**
 * Renewable Energy Tracker: loads the data, renders the page and runs the live counters.
 * Calculations live in model.js (pure, tested); settings in config.js; the picture behind the header in scene.js.
 */
import * as C from "data-story-kit";
import CFG from "./config.js";
import actions from "./actions.js";
import sources from "./sources.js";
import { indexGeneration, indexCapacity, generationEntry, capacityModel, bulbs, newlyGreen } from "./model.js";
import { allHeadline, sourceHeadline, goalStatus, shareStatus, trendBadge, upFirst, guessComment, paceResult } from "./messages.js";
import { renewablesScene } from "./scene.js";
import { storyPicture } from "./story.js";

const { YEAR, fmt, pct, setText, escapeHtml, t } = C;
const MWH_PER_TWH = 1e6;
/** @param {string} id */
const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
/** @typedef {keyof typeof CFG.sources} SourceKey */

const codes = [CFG.world, ...CFG.countries.map((c) => c.code)];

// ---- Data ------------------------------------------------------------------------
// Generation: the "full" CSV (about 150 KB compressed), because OWID's "filtered" CSV
// drops years with any blank cell and loses countries such as Saudi Arabia.
const loadGeneration = C.once(async () => {
  const q = new URLSearchParams({ ...CFG.chartParams, v: "1", csvType: "full", useColumnShortNames: "true" });
  const rows = await C.fetchCsv(`${CFG.apiBase}${CFG.chart}.csv?${q}`);
  const data = indexGeneration(rows, codes, CFG);
  if (!data[CFG.world]) throw new Error("World total missing from response");
  const missing = CFG.countries.filter((c) => !data[c.code]).map((c) => c.code);
  if (missing.length) console.warn("No generation data for:", missing.join(", "));
  const long = indexGeneration(rows, [CFG.world], { ...CFG, historyFrom: CFG.storyFrom })[CFG.world];   // the story looks further back
  return { data, long, fetchedAt: new Date() };
});

// Capacity (for the COP28 goal) is optional: if it fails, the goal section stays hidden.
const loadCapacity = C.once(async () => {
  const base = `${CFG.capacity.apiBase}${CFG.capacity.indicator}`;
  const [d, meta] = await Promise.all([C.fetchJson(`${base}.data.json`), C.fetchJson(`${base}.metadata.json`)]);
  const cap = indexCapacity(d, meta, codes);
  if (!cap[CFG.world]) throw new Error("World capacity missing");
  return cap;
});

// ---- Rendering helpers ---------------------------------------------------------------
/** @param {number} annualTwh */
const perSecond = (annualTwh) => (annualTwh * MWH_PER_TWH) / C.SEC_PER_YEAR;

/** @param {number} twh */
function energy(twh) {
  if (Math.abs(twh) >= 100) return fmt[0].format(twh) + " TWh";
  if (Math.abs(twh) >= 1) return fmt[1].format(twh) + " TWh";
  return fmt[0].format(twh * 1000) + " GWh";
}

/** @param {ReturnType<typeof generationEntry>} e @param {string} name */
function sparkFor(e, name) {
  const vals = e.years.map((y) => e.series[y]);
  if (vals.every((v) => v === 0)) return "";            // e.g. hydro in Saudi Arabia: nothing to chart
  const first = e.years[0], last = e.years[e.years.length - 1];
  const change = vals[0] > 0 ? (vals[vals.length - 1] / vals[0] - 1) * 100 : null;
  const changeText = change == null ? t("a.new") : C.signedPct(change, 0);
  return C.sparkline(e.years, vals, {
    caption: `${first}-${String(last).slice(2)}`, change, changeText, good: "up",
    label: t("a.spark", { name, first, last, change: changeText })
  });
}

/** For renewables, up is good. @param {number} x @param {number} d decimals shown */
const goodBadClass = (x, d) => C.changeClass(x, d, "up");

/** Decimals for a live MWh counter so its last digit moves about once a second or faster. @param {number} mwhPerSec */
const counterDecimals = (mwhPerSec) => (mwhPerSec >= 1 ? 0 : mwhPerSec >= 0.1 ? 1 : mwhPerSec >= 0.01 ? 2 : 3);

/** @param {ReturnType<typeof generationEntry>} e */
function historyTable(e) {
  const rows = e.years.slice().reverse().map((y) => {
    const prev = e.series[y - 1];
    const ch = prev ? (e.series[y] / prev - 1) * 100 : null;
    return `<tr><th>${y}</th><td>${energy(e.series[y])}</td><td>${pct(e.shareSeries[y])}</td><td class="${
      ch == null ? "" : goodBadClass(ch, 1)}">${ch == null ? "" : C.signedPct(ch, 1)}</td></tr>`;
  }).join("");
  return `<div class="history" hidden><table><caption>${t("a.history")}</caption>${rows}</table></div>`;
}

/** @param {ReturnType<typeof capacityModel>} m */
function cardGoalHtml(m) {
  const { base, targetYear } = CFG.capacity;
  return `<div class="card-goal">
      <div class="goal-bar" title="${escapeHtml(t("a.cardGoalTitle", { base, year: targetYear }))}">
        <i style="width:${Math.min(m.multiple / 3, 1) * 100}%"></i><span class="cg-mark"></span></div>
      <p><span>${escapeHtml(t("a.cardGoal", { multiple: fmt[1].format(m.multiple), base, year: targetYear }))}</span>
        <span class="verdict ${m.verdict.cls}" title="${escapeHtml(t("a.cardGrowth", { pct: pct(m.p.growth * 100) }) +
          (m.verdict.key === "tripled" ? "" : t("a.cardNeeds", { pct: pct(m.needed * 100) })))}">${escapeHtml(m.verdict.text)}</span></p>
    </div>`;
}

// ---- World goal section ----------------------------------------------------------------
/** @param {Record<string, Record<number, number>>} cap */
function renderGoal(cap) {
  const K = CFG.capacity;
  if (!cap[CFG.world]?.[K.base]) throw new Error(`World capacity for ${K.base} missing`);
  const m = capacityModel(cap[CFG.world], K, K.target);
  C.fill("cap-base-year", K.base);
  C.fill("cap-target-year", K.targetYear);
  C.fill("cap-last-year", m.p.lastYear);
  $("cap-target").textContent = fmt[0].format(K.target);
  $("cap-base").textContent = fmt[0].format(m.baseVal);
  $("cap-last").textContent = fmt[0].format(m.p.lastValue);
  $("cap-growth").textContent = pct(m.p.growth * 100);
  $("cap-needed").textContent = pct(m.needed * 100);
  C.showVerdict($("cap-verdict"), { ...m.verdict, key: m.verdict.key === "tripled" ? "onTrack" : m.verdict.key });
  $("goal").hidden = false;
  worldCap = m;
  /** @param {number} ty  time in fractional years */
  return (ty) => {
    const now = m.now(ty);
    setText($("cap-now"), fmt[0].format(now * 1e6));    // kW: capacity grows about 25 kW a second, so MW would barely move
    setText($("cap-pct"), pct((now / K.target) * 100, 2));
    $("cap-bar").style.width = Math.min(now / K.target, 1) * 100 + "%";
    $("cap-mark").style.insetInlineStart = Math.min(m.path(ty) / K.target, 1) * 100 + "%";   // mirrors in right-to-left pages
    setText($("cap-path"), fmt[0].format(m.path(ty)));
  };
}

// ---- Page ------------------------------------------------------------------------------
const T0 = Date.now();                 // page-open time, shared by all sources
/** @type {((ty: number) => void) | null} */
let goalTick = null;                   // set once capacity data arrives
/** @type {ReturnType<typeof capacityModel> | null} */
let worldCap = null;                   // world tripling-goal model, once capacity data arrives

/**
 * The picture in the answer. All renewables: capacity, where last year's pace leads, and the goal. One source: the power it makes.
 * Only official years are drawn; capacity is counted at the end of each year.
 * @param {SourceKey} srcKey @param {ReturnType<typeof generationEntry>} world
 */
function answerChart(srcKey, world) {
  const K = CFG.capacity, from = CFG.chartFrom;
  if (srcKey === "all") {
    const m = worldCap;
    if (!m) return "";
    const real = m.history.filter(([y]) => y >= K.base);   // from the year the goal counts from: the gap is easier to see
    if (m.p.lastYear >= K.targetYear) return C.promiseChart({ from: K.base, to: m.p.lastYear, real });
    /** @type {[number, number]} */
    const today = [m.p.lastYear, m.p.lastValue];
    // On track means the yearly growth, kept up, gets there: then draw that, so the picture never contradicts the title
    const end = m.verdict.key === "onTrack" ? m.now(K.targetYear + 1) : m.samePace;
    // Both lines start today: what adding the same every year gives, and what the goal needs
    return C.promiseChart({ from: K.base, to: K.targetYear, now: m.p.lastYear, real,
      goal: t("a.chartGoal"), promise: [today, [K.targetYear, K.target]],
      pace: t("a.chartPace"), ahead: [today, [K.targetYear, end]] });
  }
  const years = world.years.filter((y) => y >= from);
  return C.promiseChart({ from, to: years[years.length - 1], real: years.map((y) => [y, world.series[y]]) });
}

/**
 * The answer at the top and the traffic-light cards, for the current view.
 * @param {SourceKey} srcKey @param {ReturnType<typeof generationEntry>} world
 */
function renderStanding(srcKey, world) {
  const K = CFG.capacity;
  C.showAnswer(srcKey === "all"
    ? allHeadline(worldCap?.verdict.key ?? null, world.growth, K.targetYear, worldCap ? { times: worldCap.times, last: worldCap.p.lastYear } : undefined)
    : sourceHeadline(srcKey, world.growth), answerChart(srcKey, world));
  const cards = [];
  if (worldCap) {
    const pctOfGoal = (worldCap.p.lastValue / K.target) * 100;
    cards.push(C.statusCard({ label: t("a.goalLabel", { year: worldCap.p.lastYear, pct: pct(pctOfGoal, 0) }), pct: pctOfGoal,
      barLabel: t("a.ofGoal", { pct: pct(pctOfGoal, 0) }),
      msg: goalStatus(worldCap.verdict.key, worldCap.p.growth, worldCap.needed, K.targetYear, worldCap.p.lastYear) }));
  }
  // In the "All" view the story already tells the share and the growth, so only the goal is left to say.
  const goalOnly = srcKey === "all" && !!worldCap;
  if (!goalOnly) {
    cards.push(C.statusCard({ label: upFirst(t("a.shareOf", { power: t(`msg.power.${srcKey}`) })), pct: world.share,
      msg: shareStatus(world.share, world.shareSeries[world.years[0]], world.years[0]) }));
  }
  $("standing-title").textContent = t(goalOnly ? "a.promise" : "a.standing");
  $("status-cards").innerHTML = cards.join("");
}

/**
 * @param {Record<string, import("./model.js").Entity>} data
 * @param {Record<string, Record<number, number>> | null} cap
 * @param {SourceKey} srcKey
 */
function render(data, cap, srcKey) {
  const src = CFG.sources[srcKey];
  const srcText = C.tOr(`src.${srcKey}.inText`, src.label.toLowerCase());   // the source's name inside a sentence
  const world = generationEntry(data[CFG.world], src.parts, CFG);
  const wRate = perSecond(world.annual);

  const entries = CFG.countries.filter((c) => data[c.code]).map((c) => {
    const e = generationEntry(data[c.code], src.parts, CFG);
    const cm = srcKey === "all" && cap?.[c.code]?.[CFG.capacity.base] ? capacityModel(cap[c.code], CFG.capacity) : null;
    return { ...c, ...e, name: C.regionName(C.flagRegion(c.flag), c.name || data[c.code].name), cm, rest: false };
  });
  const row = C.restOfWorld(world, entries);

  // Header and method fill-ins
  C.fill("latest", world.lastYear);
  C.fill("first", world.years[0]);
  C.fill("trend-from", world.trendFrom);
  $("world-rate").textContent = fmt[0].format(wRate);
  C.fill("homes", fmt[0].format(wRate / CFG.homeMwh));
  $("world-annual").textContent = fmt[0].format(world.annual);
  $("world-official").textContent = fmt[0].format(world.lastValue);
  const gSign = C.shownSign(world.growth * 100, 1);
  $("world-growth-word").textContent = t(gSign > 0 ? "a.growing" : gSign < 0 ? "a.falling" : "a.flat");
  $("world-growth").textContent = gSign ? pct(Math.abs(world.growth * 100)) : "";
  const shareFirst = world.shareSeries[world.years[0]];
  const sSign = Math.sign(C.shown(world.share, 1) - C.shown(shareFirst, 1));
  $("world-share-word").textContent = t(sSign > 0 ? "a.upFrom" : sSign < 0 ? "a.downFrom" : "a.sameAs");
  $("world-share").textContent = pct(world.share);
  $("world-share-first").textContent = pct(shareFirst);
  renderMix(data[CFG.world].years[world.lastYear]);
  renderStanding(srcKey, world);

  const grid = $("grid");
  grid.innerHTML = "";
  const all = [...entries, { code: "ROW", flag: "🌐", name: t("a.rest"), rest: true, partOf: undefined, ...row,
    growth: null, share: null, years: null, cm: null }];
  const cards = all.map((e) => {
    const shareOfWorld = (e.annual / world.annual) * 100;
    const g = e.growth;
    const el = document.createElement("article");
    el.className = "card" + (e.rest ? " rest" : "");
    const badge = trendBadge(g);
    el.innerHTML = `
      <header>
        <span class="flag" aria-hidden="true">${e.flag}</span>
        <h3>${escapeHtml(e.name)}</h3>
        ${e.partOf ? `<span class="tag">${escapeHtml(t("a.partOf", { name: C.regionName(e.partOf, e.partOf) }))}</span>` : ""}
        ${C.badge(badge.tone, badge.label)}
      </header>
      <div class="ytd"><span class="num">0</span> <small>${escapeHtml(t("a.mwhIn", { year: YEAR }))}</small></div>
      <div class="bar" title="${e.share != null ? escapeHtml(t("a.shareTitle", { pct: pct(e.share, 1) })) : ""}"><i style="width:${Math.min(e.share ?? 0, 100)}%"></i></div>
      <p class="share">${escapeHtml(e.share != null ? t("a.shareIs", { pct: pct(e.share, 0), name: srcText })
        : t("a.shareWorld", { pct: pct(shareOfWorld, 0), name: srcText }))}</p>
      <details class="more-info">
        <summary>${t("a.more")}</summary>
        ${"shareSeries" in e && e.years ? sparkFor(/** @type {any} */ (e), e.name) : ""}
        <dl>
          <div><dt>${escapeHtml(t("a.shareOfWorld", { name: srcText }))}</dt><dd>${pct(shareOfWorld)}</dd></div>
          <div><dt>${t("a.perSecond")}</dt><dd>${(perSecond(e.annual) < 10 ? fmt[1] : fmt[0]).format(perSecond(e.annual))} MWh</dd></div>
          <div><dt>${t("a.change")}</dt><dd class="${g == null ? "" : goodBadClass(g * 100, 1)}">${C.trendText(g)}</dd></div>
          <div><dt>${t("a.official", { year: e.lastYear })}</dt><dd>${energy(e.lastValue)}</dd></div>
          <div><dt>${t("a.expected", { year: YEAR })}</dt><dd>${energy(e.annual)}</dd></div>
          <div><dt>${t("a.since")}</dt><dd class="since">0 MWh</dd></div>
        </dl>
        ${e.cm ? cardGoalHtml(e.cm) : ""}
        ${"shareSeries" in e && e.years ? `<button type="button" class="more" aria-expanded="false">${t("core.yearly")} <span aria-hidden="true">▾</span></button>${historyTable(/** @type {any} */ (e))}` : ""}
      </details>`;
    C.wireHistory(el);
    grid.appendChild(el);
    const rate = perSecond(e.annual);
    return {
      e, el, rate, nf: fmt[counterDecimals(rate)],
      num: el.querySelector(".num"), since: el.querySelector(".since"),
      mark: /** @type {HTMLElement | null} */ (el.querySelector(".cg-mark"))
    };
  });

  // Sorting ("On track to triple" only in the All view, where cards carry the goal)
  const sortSel = /** @type {HTMLSelectElement} */ ($("sort"));
  const hasGoal = srcKey === "all" && !!cap;
  const goalOpt = /** @type {HTMLOptionElement} */ (sortSel.querySelector('option[value="goal"]'));
  goalOpt.hidden = goalOpt.disabled = !hasGoal;   // Safari ignores "hidden" on options, so also disable it
  if (sortSel.value === "goal" && !hasGoal) sortSel.value = "total";
  /** @type {Record<string, (c: typeof cards[number]) => number | string>} */
  const keys = {
    total: (c) => c.e.annual,
    share: (c) => c.e.share ?? NaN,
    growth: (c) => c.e.growth ?? NaN,
    goal: (c) => (c.e.cm ? c.e.cm.p.growth - c.e.cm.needed : NaN),
    name: (c) => c.e.name
  };
  const sortCards = () => C.sortInto(grid, cards, keys[sortSel.value]);
  sortSel.onchange = sortCards;
  sortCards();
  C.wireShowAll(grid, $("show-all"), cards.length);

  C.startTicker((now) => {
    const frac = C.yearFraction(now), ty = C.tYears(now), elapsed = (now - T0) / 1000;
    setText($("world-num"), C.digits(fmt[0].format(world.annual * MWH_PER_TWH * frac)), true);
    setText($("world-since"), fmt[0].format(wRate * elapsed));
    setText($("world-pct"), fmt[2].format(frac * 100));
    $("world-bar").style.width = frac * 100 + "%";
    for (const c of cards) {
      setText(c.num, c.nf.format(c.e.annual * MWH_PER_TWH * frac));
      setText(c.since, c.nf.format(c.rate * elapsed) + " MWh");
      if (c.mark && c.e.cm) c.mark.style.insetInlineStart = Math.min(c.e.cm.path(ty) / c.e.cm.goal, 1) * 100 + "%";
    }
    goalTick?.(ty);
  });
}

/** World electricity mix for the latest year, shown in the help pop-up. @param {import("./model.js").YearMix} v */
function renderMix(v) {
  /** @type {[string, number, string][]} */
  const rows = [
    [t("a.mix.solar"), v.solar, "#ffc53d"], [t("a.mix.wind"), v.wind, "#5ec8ff"], [t("a.mix.hydro"), v.hydro, "#4f8dff"],
    [t("a.mix.bio"), v.bio + v.otherRen, "#3ddc84"], [t("a.mix.nuclear"), v.nuclear, "#c9a2ff"],
    [t("a.mix.gas"), v.gas, "#8c9a95"], [t("a.mix.coal"), v.coal, "#5d6661"], [t("a.mix.oil"), v.oil, "#6f6a5e"]
  ];
  const max = Math.max(...rows.map((r) => r[1]));
  $("mix").innerHTML = rows.map(([name, x, color]) => `
    <div class="mix-row"><span>${escapeHtml(name)}</span>
      <div class="mix-bar"><i style="width:${(x / max) * 100}%;background:${color}"></i></div>
      <b>${pct((x / v.total) * 100)}</b></div>`).join("");
}

// ---- The story ----------------------------------------------------------------------------
/** The story, drawn once from the world's electricity by source; it only shows in the "All" view. */
const startStory = C.once(async () => {
  const { data, long } = await loadGeneration();
  const years = Object.keys(long.years).map(Number).sort((a, b) => a - b);
  const first = years[0], last = years[years.length - 1], middle = CFG.historyFrom;
  /** @type {Record<number, number>} */
  const green = Object.fromEntries(years.map((y) => [y, bulbs(long.years[y]).green]));
  const today = bulbs(long.years[last]), pace = Math.max(0, green[last] - green[last - 1]);
  const country = data[CFG.storyExample], mix = country.years[Math.max(...Object.keys(country.years).map(Number))];
  const example = bulbs(mix).green;
  const rows = [[first, middle], [middle, last]].map(([from, to]) => ({ from, to, years: newlyGreen(green, from, to) }));
  const share = (/** @type {number} */ y) => CFG.sources.all.parts.reduce((s, k) => s + long.years[y][k], 0) / long.years[y].total * 100;
  const average = (share(last) - share(middle)) / (last - middle);   // bulbs a year, not rounded

  C.fill("bulbs-green", today.green);
  C.fill("bulbs-fuel", today.coal + today.gas + today.oil);
  C.fill("bulbs-nuclear", today.nuclear);
  C.fill("bulbs-slow", rows[0].years.length);
  C.fill("bulbs-fast", rows[1].years.length);
  C.fill("years-slow", middle - first);
  C.fill("years-fast", last - middle);
  C.fill("bulbs-example", example);
  C.fill("bulbs-pace", pace);

  const box = $("story");
  const picture = storyPicture(/** @type {HTMLElement} */ (box.querySelector(".story-picture")), { rows, today, first, last, example });

  // The quiz
  const guess = /** @type {HTMLInputElement} */ ($("guess"));
  const showGuess = () => { $("guess-out").textContent = t("story.of100", { n: guess.value }); picture.setGuess(guess.valueAsNumber); };
  guess.addEventListener("input", showGuess);
  showGuess();
  const check = () => {
    $("guess-real").textContent = t("story.of100", { n: today.green });
    $("guess-comment").textContent = `${t("story.said", { n: guess.value })} ${guessComment(guess.valueAsNumber, today.green)}`;
    $("guess-ask").hidden = true;
    $("guess-answer").hidden = false;
    picture.reveal();
  };

  // The look ahead, starting at today's pace
  const speed = /** @type {HTMLInputElement} */ ($("pace"));
  speed.value = String(pace);
  const resultFor = (/** @type {number} */ n) => paceResult(n, { green: today.green, year: last, pace, average, since: middle });
  C.steadyCard($("pace-result"), Array.from({ length: Number(speed.max) + 1 }, (_, n) => resultFor(n)));
  const showPace = () => {
    const n = speed.valueAsNumber, result = resultFor(n);
    $("pace-out").textContent = t("story.perYear", { n });
    $("pace-result").dataset.tone = result.tone;
    $("pace-title").textContent = `${result.icon} ${result.title}`;
    $("pace-text").textContent = result.text ?? "";
    picture.setPace(n);
  };
  speed.addEventListener("input", showPace);
  showPace();

  return C.startStory(box, picture.show, { onCheck: check, onEnd: deck.numbers });
});

// ---- Boot and source switching -----------------------------------------------------------
/** @param {SourceKey} key */
function applyLabels(key) {
  const src = CFG.sources[key];
  document.body.dataset.src = key;
  deck.update();
  scene.redraw();
  document.title = t(`meta.title.${key}`);
  C.fill("src-label", C.tOr(`src.${key}.label`, src.label));
  C.fill("src-text", C.tOr(`src.${key}.inText`, src.label.toLowerCase()));   // the name inside a sentence (lower case in French)
  C.fill("src-long", C.tOr(`src.${key}.long`, src.long));
  document.querySelectorAll(".gas-switch button").forEach((b) =>
    b.setAttribute("aria-pressed", String(/** @type {HTMLElement} */ (b).dataset.src === key)));
}

// Capacity (for the COP28 goal) loads in the background: the clock renders without it, and the goal
// section and card bars appear when it arrives. "Try again" retries it if it failed.
/** @type {Record<string, Record<number, number>> | null} */
let cap = null;
function startCapacity() {
  if (cap) return;
  loadCapacity()
    .then((c) => {
      goalTick = renderGoal(c);
      cap = c;
      if (current && document.body.dataset.state === "ready") show(current);   // re-render cards with goal bars
    })
    .catch((err) => console.error("Capacity data unavailable:", err));
}

/** @type {SourceKey | null} */
let current = null;
/** @param {string} key */
async function show(key) {
  const k = /** @type {SourceKey} */ (Object.hasOwn(CFG.sources, key) ? key : CFG.defaultSource);
  current = k;
  applyLabels(k);
  try {
    const { data, fetchedAt } = await loadGeneration();
    if (current !== k) return;   // switched again while loading
    render(data, cap, k);
    $("fetched-at").textContent = fetchedAt.toLocaleString(C.locale());
    C.setState("ready");
    startStory().catch((err) => console.error("The story is unavailable:", err));   // the clock works without it
  } catch (err) {
    if (current !== k) return;
    console.error(err);
    C.stopTicker();
    C.setState("error", err instanceof Error ? err.message : String(err));
  }
}

const fromHash = () => location.hash.slice(1);
document.querySelectorAll(".gas-switch button").forEach((b) => b.addEventListener("click", () => {
  const src = /** @type {HTMLElement} */ (b).dataset.src ?? CFG.defaultSource;
  history.replaceState(history.state, "", location.pathname + location.search + (src === CFG.defaultSource ? "" : "#" + src));
  show(src);
}));
window.addEventListener("hashchange", () => show(fromHash()));

// Language first (the inline script in index.html chose it), so everything below is drawn in it.
await C.startLanguage((code) => import(`./i18n/${code}.js`), document.querySelector("header.top .wrap"));
C.startStats();
C.wireEmbed(document.querySelector("footer.foot"));
C.wireActions(actions);
const scene = C.startScene(document.querySelector("canvas.scene"), renewablesScene(() => document.body.dataset.src),
  { groundAt: document.querySelector("header.top") });
C.wireHelp();
C.wireSources(sources);
const deck = C.startDeck(() => document.body.dataset.src === "all" ? async () => (await startStory()).open() : null,
  $("countries-title"));
C.fill("year", YEAR);
C.fill("source", CFG.source);
C.fill("cap-source", CFG.capacity.source);
document.querySelectorAll("[data-source-url]").forEach((el) => { if (el instanceof HTMLAnchorElement) el.href = CFG.sourceUrl; });
startCapacity();
show(fromHash());
