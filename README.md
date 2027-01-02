# Renewable Energy Tracker

![Preview](img/og-image.png)

**Live site: https://ramialbatal.github.io/renewable-energy-tracker/**

A live tracker estimating **renewable electricity** generated so far this year for the world and major economies.
A switch at the top changes source: all renewables, solar, wind or hydro. `#solar`, `#wind` or `#hydro` in the URL opens that view directly.
It is the companion to the [CO₂ Emissions Tracker](https://ramialbatal.github.io/co2-emissions-tracker/) and uses the same method.

**Languages:** English, French, Spanish and Arabic. The globe at the top switches language; `?lang=fr`, `?lang=es` or
`?lang=ar` opens one directly. Translations live in `js/i18n/`; corrections from native speakers are very welcome.

**What can I do?** A button under the answer opens three evidence-based actions, each with its source (`js/actions.js`).

**Privacy:** visits are counted anonymously with [GoatCounter](https://www.goatcounter.com/) (no cookies, no
personal data). The link-preview picture (`img/og-image.png`) is refreshed every Monday by a GitHub Action
(`npm run og-image`), so shared links show that week's answer and number.

**On your own website:** the "Put this on your website" button at the bottom gives a one-line code for a small
live widget (the answer and the counter), in the language and view you have open. The widget is the same page with
`?embed=1`.

## The story

The page opens as slides: a cover with the answer and the live number, the story, then "All the numbers" (goal, countries
and method). data-story-kit's `startDeck` and `startStory` run them.

The small picture on the cover compares two lines: the world's renewable capacity since 2015 (now estimated), and the
steady growth from 2022 that would triple it by 2030 (`capacity` in `js/config.js`).

"The story in 100 light bulbs" explains the *All* view in six short steps (`js/story.js`, one slide each). Each bulb is 1% of the world's electricity, and the same 100 bulbs stay in view while their colours change:
a quiz (how many are renewable?), what lights the others, the change since 2000, a country where most are already green,
and a slider to see when all 100 could be. The bulbs are whole numbers that always add up to 100 (`bulbs` in `js/model.js`).

## Data

On load, the page fetches yearly electricity generation by source from
[Our World in Data's grapher API](https://ourworldindata.org/renewable-energy) (chart `electricity-mix`, by source),
which combines Ember's yearly electricity data and the Energy Institute's Statistical Review of World Energy.
The full table is downloaded (about 150 KB compressed) because the filtered download drops years with any blank cell.

Sources, countries, the trend window, the growth cap and the capacity goal are configured in `js/config.js`.

## Goal: tripling renewables by 2030

A goal section tracks the COP28 pledge to triple renewable capacity to at least 11,000 GW by 2030 (from the 2022 level).
Installed capacity (IRENA, end-of-year GW, excluding pumped storage) comes from Our World in Data's indicator API
(`api.ourworldindata.org/v1/indicators/1305907`). The bar shows capacity now (latest year extended at its latest growth)
against the target, with a marker for where an even compound path from 2022 would be today. Each country card in the
*All* view applies the same test to tripling its own 2022 capacity, as a rough guide only.

## Method

The latest reported year is projected to the current year using each country's latest year-on-year change,
capped at 50% a year so tiny fast-growing bases don't run away. That total is spread evenly across the year,
so the counters show year-to-date generation ticking in real time. This is a model, not a live measurement.

## Run it and check it

```sh
npm run serve        # then open http://localhost:8000
npm install          # dev tools only: TypeScript checker, Playwright, data-story-kit (types and tests)
npm run check        # house style + types + unit tests
npx playwright install chromium   # once, for the smoke test
npm run smoke        # real browser, real data, desktop and phone
```

Settings live in `js/config.js`, calculations in `js/model.js` (unit tested), page code in `js/app.js`, the picture behind the header in `js/scene.js`, the story's picture in `js/story.js`. Shared helpers
and styles come from [data-story-kit](https://github.com/ramialbatal/data-story-kit), pinned to an exact commit in `index.html` and `package.json`.
How the clocks are built, lessons learned and rules for new code: [developer notes](https://github.com/ramialbatal/data-story-kit/tree/main/docs).

## Contributing

Ideas, fixes and new data sources are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Part of
[AI for things that matter](https://ramialbatal.github.io/), alongside the
[Emissions](https://github.com/ramialbatal/co2-emissions-tracker), [Renewables](https://github.com/ramialbatal/renewable-energy-tracker)
and [Unemployment](https://github.com/ramialbatal/unemployment-tracker).

## Licence

Code: [MIT](LICENSE). Data is fetched live from its publishers and stays under their licences:

| Source | Used for | Licence |
|---|---|---|
| Ember, Yearly electricity data | electricity generation by source | CC BY 4.0 |
| Energy Institute, Statistical Review of World Energy | combined with Ember by Our World in Data | see the source's terms |
| IRENA, Renewable Energy Statistics | installed renewable capacity | see the source's terms |
