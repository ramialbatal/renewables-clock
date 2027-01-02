// @ts-check
/**
 * Renewable Energy Tracker: the story's picture. The same 100 light bulbs stand for all the world's electricity in every
 * step, and only their colours change: first a guess, then what lights them today, Brazil's bulbs, and the years to
 * come. One step shows only the bulbs that turned green since 2000, in two rows: slowly at first, then fast. The words are in index.html, the calculations in model.js; data-story-kit's
 * startStory says which step is being read. The canvas sleeps as soon as the bulbs have settled.
 */
import { fmt, isRtl, setText, signed, t } from "data-story-kit";

/** @typedef {[number, number, number]} RGB */
/** @typedef {"lit" | "green" | "other" | "coal" | "gas" | "oil" | "nuclear"} Kind */
/** @typedef {import("./model.js").Bulbs} Bulbs */

/**
 * @typedef {object} StoryData
 * @property {Bulbs} today                   the latest year's bulbs, by source
 * @property {{ from: number, to: number, years: number[] }[]} rows  the bulbs that turned green in each period, by year
 * @property {number} first                  first year of the replay
 * @property {number} last                   latest official year
 * @property {number} example                renewable bulbs in the example country
 */

/** @type {Record<Kind, RGB>} */
const COLOURS = {
  lit: [255, 214, 120], green: [61, 220, 132], other: [92, 84, 78],
  coal: [150, 104, 78], gas: [240, 140, 70], oil: [214, 84, 84], nuclear: [178, 145, 255]
};
const REPLAY_SECONDS = 6;    // from the first year to the latest
const AHEAD_SECONDS = 4;     // from the latest year until the last bulb
const LAST_YEAR = 2100;      // the look ahead stops here
const TALL = 1.35;           // a bulb's cell: height for a width of 1

/**
 * Cells for `n` bulbs in rows, as large as fits the box and centred in it. Full rows are easier to count, so they
 * win unless the bulbs would be much smaller.
 * @param {number} n @param {number} w @param {number} h
 * @returns {{ size: number, cells: { x: number, y: number }[] }}  size: a cell's width; x, y: its centre
 */
export function layoutBulbs(n, w, h) {
  let cols = 1, best = 0;
  const sizeFor = (/** @type {number} */ c) => Math.min(w / c, h / (Math.ceil(n / c) * TALL));
  for (let c = 1; c <= n; c++) {
    const score = sizeFor(c) * (n % c ? 0.8 : 1);
    if (score > best) { best = score; cols = c; }
  }
  const size = sizeFor(cols);
  const left = (w - cols * size) / 2, top = (h - Math.ceil(n / cols) * size * TALL) / 2;
  const cells = Array.from({ length: n }, (_, i) => ({ x: left + ((i % cols) + 0.5) * size, y: top + (Math.floor(i / cols) + 0.5) * size * TALL }));
  return { size, cells };
}

/** Draw the story's picture and return what the page can change in it.
 * @param {HTMLElement} picture  the .story-picture: a [data-pic-num], a [data-pic-note], a canvas and a .pic-key
 * @param {StoryData} data
 */
export function storyPicture(picture, { rows, today, first, last, example }) {
  const canvas = /** @type {HTMLCanvasElement} */ (picture.querySelector("canvas"));
  const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
  const key = /** @type {HTMLElement} */ (picture.querySelector(".pic-key"));
  const num = picture.querySelector("[data-pic-num]"), note = picture.querySelector("[data-pic-note]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /** @type {{ kind: Kind, wait: number, glow: number, c: RGB }[]} */
  const bulbs = Array.from({ length: 100 }, () => ({ kind: "lit", wait: 0, glow: 0, c: [...COLOURS.lit] }));
  let L = layoutBulbs(100, 1, 1);
  let step = "bulbs", guess = 50, answered = false, perYear = 0;
  let year = first, end = first, speed = 0;    // the replay, in years a second; it runs while year < end
  let w = 0, h = 0, dpr = 1, frame = 0, before = 0, after = 0;

  /** Renewable bulbs at the year reached in the look ahead. */
  const greenNow = () => Math.min(100, today.green + perYear * Math.floor(year - last));

  /** Every bulb's kind in the current step, and the words above and below the picture. */
  function aim() {
    /** @type {[Kind, number][]} */ let groups = [["lit", 100]];
    /** @type {[number, string]} */ let caption = [100, t("story.pic.all")];
    if (step === "guess" && !answered) {
      groups = [["green", guess], ["lit", 100 - guess]];
      caption = [guess, t("story.pic.guess")];
    } else if (step === "others") {
      groups = [["green", today.green], ["coal", today.coal], ["gas", today.gas], ["oil", today.oil], ["nuclear", today.nuclear]];
      caption = [100 - today.green, t("story.pic.others")];
    } else if (step === "years") {
      groups = [["green", 100]];   // only for the key: this step draws its own bulbs
      const n = signed(rows.flatMap((r) => r.years).filter((y) => y <= year).length);
      setText(num, isRtl() ? `\u2066${n}\u2069` : n);
      setText(note, t("story.pic.more", { year: first }));
      drawKey(groups);
      if (!frame) frame = requestAnimationFrame(tick);
      return;
    } else if (step !== "bulbs") {
      const n = step === "guess" ? today.green : step === "example" ? example : greenNow();
      groups = [["green", n], ["other", 100 - n]];
      caption = [n, step === "example" ? t("story.pic.example") : t("story.pic.year", { year: step === "guess" ? last : Math.floor(year) })];
    }
    setText(num, fmt[0].format(caption[0]));
    setText(note, caption[1]);
    drawKey(groups);
    const kinds = groups.flatMap(([k, n]) => /** @type {Kind[]} */ (Array(n).fill(k)));
    let changed = 0;
    for (const [i, b] of bulbs.entries()) {
      if (b.kind === kinds[i]) continue;
      b.kind = kinds[i];
      b.wait = reduce.matches ? 0 : Math.min(changed++ * 0.012, 0.8);    // one after the other, like a wave
      b.glow = b.kind === "green" && !reduce.matches ? 1 : 0;
    }
    if (!frame) frame = requestAnimationFrame(tick);
  }

  /** The colours in use, each with its name (and how many, when there are more than two). @param {[Kind, number][]} groups */
  function drawKey(groups) {
    const many = groups.length > 2;
    const id = groups.map(([k, n]) => k + (many ? n : "")).join();
    if (key.dataset.id === id) return;
    key.dataset.id = id;
    key.replaceChildren(...groups.filter(([k]) => k !== "lit").map(([k, n]) => {
      const el = document.createElement("span"), dot = document.createElement("i");
      dot.style.background = `rgb(${COLOURS[k].join()})`;
      el.append(dot, t(`story.key.${k}`) + (many ? ` ${n}` : ""));
      return el;
    }));
  }

  /** Play the years from `from` to `to`. @param {number} from @param {number} to @param {number} seconds */
  function play(from, to, seconds) {
    end = to;
    year = reduce.matches ? to : from;
    speed = (to - from) / seconds;
  }

  /** Look ahead: until the last bulb turns green, or the end of the century. */
  const playAhead = () => play(last, perYear > 0 ? Math.min(LAST_YEAR, last + Math.ceil((100 - today.green) / perYear)) : LAST_YEAR, AHEAD_SECONDS);

  /** @param {number} ts */
  function tick(ts) {
    const dt = before ? Math.min((ts - before) / 1000, 0.05) : 0;
    before = ts;
    frame = 0;
    if (!w || !h) { before = 0; return; }
    if ((step === "years" || step === "ahead") && year < end) {
      year = Math.min(end, year + dt * speed);
      aim();   // also asks for the next frame
    }
    if (step === "years") {
      after = year < end ? 0 : after + dt;
      paintRows();
      if (after < 1 && !reduce.matches && !frame) frame = requestAnimationFrame(tick);   // let the last glow fade
      if (!frame) before = 0;
      return;
    }
    const pull = reduce.matches ? 1 : 1 - Math.exp(-dt * 9);
    let moving = false;
    for (const b of bulbs) {
      const goal = COLOURS[b.kind];
      if (b.wait > 0) { b.wait -= dt; moving = true; continue; }
      b.glow = Math.max(0, b.glow - dt * 1.6);
      moving ||= b.glow > 0 || goal.some((g, k) => Math.abs(g - b.c[k]) > 1);
      for (const k of [0, 1, 2]) b.c[k] += (goal[k] - b.c[k]) * pull;
    }
    paint();
    if (moving && !frame) frame = requestAnimationFrame(tick);
    if (!frame) before = 0;   // asleep: the next change starts its own clock
  }

  /** One bulb. @param {number} x @param {number} y @param {number} s  its cell's width @param {string} rgb @param {number} glow  0 to 1 @param {boolean} on */
  function bulb(x, y, s, rgb, glow, on) {
    const r = s * 0.34;
    if (on) { ctx.fillStyle = `rgba(${rgb},${0.14 + glow * 0.4})`; ctx.beginPath(); ctx.arc(x, y, r * (1.35 + glow * 0.25), 0, Math.PI * 2); ctx.fill(); }
    // The glass: a circle that narrows into the neck
    ctx.fillStyle = `rgb(${rgb})`;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.8, Math.PI * 0.2);
    ctx.lineTo(x + r * 0.42, y + r * 1.25);
    ctx.lineTo(x - r * 0.42, y + r * 1.25);
    ctx.fill();
    // The screw cap
    ctx.fillStyle = "#8b9692";
    ctx.fillRect(x - r * 0.4, y + r * 1.36, r * 0.8, r * 0.2);
    ctx.fillRect(x - r * 0.28, y + r * 1.64, r * 0.56, r * 0.18);
  }

  function clear() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
  }

  /** The bulbs that turned green, a row for each period: each lights up when the replay reaches its year. */
  function paintRows() {
    clear();
    const text = 15, gap = 8, most = Math.max(1, ...rows.map((r) => r.years.length));
    const s = Math.min(w / most, (h / rows.length - text - gap) / TALL, 56), high = text + gap + s * TALL;
    let top = (h - high * rows.length) / 2;
    ctx.font = `600 ${text - 1}px ${getComputedStyle(canvas).fontFamily}`;
    ctx.textAlign = isRtl() ? "right" : "left";
    for (const r of rows) {
      const lit = r.years.filter((y) => y <= year).length;
      ctx.fillStyle = "#eaf2ef";
      ctx.fillText(t("story.pic.span", { from: r.from, to: r.to, n: isRtl() ? `\u2066${signed(lit)}\u2069` : signed(lit) }), isRtl() ? w : 0, top + text);
      for (const [i, y] of r.years.entries()) {
        const x = (i + 0.5) * s, on = y <= year;
        const since = (year - y) / speed + after;   // seconds since it lit up
        bulb(isRtl() ? w - x : x, top + text + gap + s * (TALL / 2 - 0.14), s, COLOURS[on ? "green" : "other"].join(), on && !reduce.matches ? Math.max(0, 1 - since * 1.6) : 0, on);
      }
      top += high;
    }
  }

  function paint() {
    if (step === "years") { paintRows(); return; }
    clear();
    const s = L.size;
    for (const [i, b] of bulbs.entries()) {
      const x = isRtl() ? w - L.cells[i].x : L.cells[i].x, y = L.cells[i].y - s * 0.14;
      bulb(x, y, s, b.c.map(Math.round).join(), b.glow, b.kind !== "other");
    }
  }

  new ResizeObserver(() => {
    w = canvas.clientWidth; h = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    if (!w || !h) return;   // the story is closed
    L = layoutBulbs(100, w, h);
    paint();   // at once: resizing a canvas clears it
    if (!frame) frame = requestAnimationFrame(tick);   // and carry on with any change still waiting
  }).observe(canvas);
  aim();

  return {
    /** @param {string} name */
    show(name) {
      step = name;
      if (name === "years") play(first, last, REPLAY_SECONDS);
      if (name === "ahead") playAhead();
      aim();
    },
    /** @param {number} n  bulbs guessed */
    setGuess(n) { guess = n; aim(); },
    /** Show the real number of renewable bulbs: the answer to the guess. */
    reveal() { answered = true; aim(); },
    /** @param {number} n  bulbs that turn green every year */
    setPace(n) { perYear = n; if (step === "ahead") playAhead(); aim(); }
  };
}
