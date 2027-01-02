# Notes for AI assistants working in this repository

- This is the Renewable Energy Tracker, called the Renewables Clock until January 2027, one of a series of open projects built on
  [clock-core](https://github.com/ramialbatal/clock-core). Read `CONTRIBUTING.md`, then the developer notes in
  clock-core's `docs/` (especially `lessons-learned.md` and `adding-a-clock.md`) before changing anything.
- Plain ES modules, no build step. Settings in `js/config.js`, pure calculations in `js/model.js` (add a test in
  `test/model.test.js` for every change), plain-language messages in `js/messages.js` (tested in
  `test/messages.test.js`), page code in `js/app.js`, the animated picture behind the header in `js/scene.js` (keep the
  title readable over it; check screenshots at laptop and phone width).
- Page design: answer first, in plain words with a colour (green, amber, red); one short sentence per point; every
  number, method or source behind "More" or "How we calculate this". No jargon in what a visitor sees first.
- Never copy clock-core helpers into this repo; change clock-core, release it, then bump the pin in three places:
  the two clock-core URLs in `index.html` and the `clock-core` dev dependency in `package.json`.
- Colour and verdict logic must compare values as displayed (`C.shown` / `C.shownSign`), never raw numbers.
- Escape any data text put into HTML with `escapeHtml`; update live numbers only with `setText` inside the ticker.
- Languages: English, French, Spanish, Arabic (right to left). Visible text in `index.html` carries `data-i18n` keys;
  words used by the code live in `js/i18n/en.js` and are read with `C.t()`. Any new or changed text needs all four
  languages (`test/i18n.test.js` fails otherwise). See clock-core's `docs/how-it-works.md`, "Languages".
- Writing style: no em dashes or en dashes anywhere (text, comments, images). Professional but approachable.
- Before finishing: `npm run check` and `npm run smoke` (use `CLOCK_CORE_DIR=../clock-core` to test against a local
  clock-core checkout).
- Every claim has a source: `js/sources.js` ("Where do these numbers come from?", also opened by a link ending in
  `#sources`), with its words in the `from.*` keys. A new claim needs an entry there, from the original source. When IRENA,
  the IEA or Ember bring out a new edition, check the figures in the `from.*` texts. Say "renewable", not "clean": clean
  power often includes nuclear.
