// Unit tests for the plain-language messages. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { addStrings, setLang } from "clock-core";
import { allHeadline, sourceHeadline, goalStatus, shareStatus, trendBadge, guessComment, paceResult } from "../js/messages.js";
import fr from "../js/i18n/fr.js";

test("allHeadline: one clear answer per tripling verdict, with a fallback before capacity data arrives", () => {
  assert.deepEqual([allHeadline("close", 0.086, 2030).tone, allHeadline("close", 0.086, 2030).title], ["warn", "Almost on track"]);
  assert.equal(allHeadline("onTrack", 0.1, 2030).tone, "ok");
  assert.equal(allHeadline("offTrack", 0.1, 2030).title, "Growing, but too slowly");
  assert.equal(allHeadline("backwards", -0.01, 2030).tone, "bad");
  assert.equal(allHeadline("tripled", 0.1, 2030).title, "Renewables have tripled");
  assert.equal(allHeadline(null, 0.086, 2030).title, "Clean power is growing");
});

test("sourceHeadline: booming, growing, flat or falling, as displayed", () => {
  assert.equal(sourceHeadline("solar", 0.297).title, "Solar power is booming");
  assert.equal(sourceHeadline("solar", 0.297).text, "It grew 29.7% in the latest year. Every unit of it means less coal and gas burned.");
  assert.equal(sourceHeadline("wind", 0.05).title, "Wind power is growing");
  assert.equal(sourceHeadline("hydro", 0.0003).tone, "warn");          // +0.03% shows as 0.0%
  assert.equal(sourceHeadline("hydro", -0.02).tone, "bad");
  assert.equal(sourceHeadline("hydro", -0.02).title, "Hydro power is falling");
});

test("goalStatus: the promise, and whether we go fast enough to keep it", () => {
  const m = goalStatus("close", 0.155, 0.164, 2030);
  assert.equal(m.tone, "warn");
  assert.equal(m.title, "A little too slow");
  assert.equal(m.text, "In 2023, countries promised to triple clean power by 2030. It is growing 15.5% a year and needs 16.4%.");
  assert.equal(goalStatus("tripled", 0.1, 0, 2030).title, "Goal reached");
  assert.equal(goalStatus("backwards", -0.01, 0.2, 2030).tone, "bad");
});

test("shareStatus compares the share as displayed with the first year", () => {
  assert.deepEqual([shareStatus(33.8, 23, 2015).tone, shareStatus(33.8, 23, 2015).title], ["ok", "34% of the world's electricity"]);
  assert.equal(shareStatus(14.0, 16.2, 2015).tone, "bad");
  assert.equal(shareStatus(14.04, 13.96, 2015).tone, "warn");             // both show as 14.0%
});

test("trendBadge: growing is good, shrinking is bad", () => {
  assert.deepEqual(trendBadge(0.1), { tone: "ok", label: "▲ Growing" });
  assert.deepEqual(trendBadge(-0.1), { tone: "bad", label: "▼ Shrinking" });
  assert.deepEqual(trendBadge(null), { tone: "", label: "" });
});

test("messages in another language: the source's name starts the sentence with a capital, numbers in local format", () => {
  addStrings("fr", fr);
  setLang("fr");
  try {
    assert.equal(sourceHeadline("solar", 0.297).title, "L’énergie solaire est en plein essor");
    assert.equal(sourceHeadline("wind", 0.05).text, "Elle a progressé de 5,0\u202f% sur la dernière année connue et remplace une partie du charbon et du gaz.");
    assert.equal(allHeadline("close", 0.1, 2030).tone, "warn");   // verdicts are keys, so they work in every language
  } finally { setLang("en"); }
});

test("guessComment: close, or fewer or more than the guess", () => {
  assert.equal(guessComment(36, 34), "Very close!");
  assert.match(guessComment(50, 34), /fewer/);
  assert.match(guessComment(10, 34), /more/);
});

test("paceResult: the year all bulbs are green, compared with today's pace", () => {
  const at = (/** @type {number} */ n) => paceResult(n, 2, 34, 2025);
  assert.deepEqual([at(2).tone, at(2).title, at(2).text], ["warn", "All 100 green around 2058", "That is today's pace. Can we go faster?"]);
  assert.deepEqual([at(4).tone, at(4).title, at(4).text], ["ok", "All 100 green around 2042", "At today's pace, it would be around 2058."]);
  assert.deepEqual([at(0).tone, at(0).title], ["bad", "All 100 green: never"]);
  assert.ok(!paceResult(1, 0, 34, 2025).text);   // no progress last year: nothing to compare with
});
