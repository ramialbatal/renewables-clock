// @ts-check
/**
 * Renewable Energy Tracker settings: data sources, columns, energy sources, countries and the COP28 goal.
 * Change things here first; the code reads everything from this object.
 *
 * Data is fetched live in the browser from Our World in Data, which sends
 * `Access-Control-Allow-Origin: *`, so no server is needed:
 *  - generation by source (TWh/year): Ember and the Energy Institute Statistical Review,
 *    chart "electricity-mix" (full CSV, filtered in the browser; see docs/lessons-learned in data-story-kit)
 *  - installed renewable capacity (GW, end of year): IRENA, via the OWID indicator API
 *
 * To add a country, add { code, flag } to `countries` (ISO 3166-1 alpha-3 code; OWID uses OWID_* for aggregates;
 * the name comes from the data, or set `name`), then add it to the country list in llms.txt.
 */

/**
 * @typedef {"solar" | "wind" | "hydro" | "bio" | "otherRen" | "nuclear" | "gas" | "oil" | "coal"} Column
 * @typedef {{ label: string, long: string, parts: Column[] }} Source
 * @typedef {{ code: string, flag: string, name?: string, partOf?: string }} Country
 * @typedef {{ indicator: number, apiBase: string, base: number, target: number, targetYear: number, source: string }} CapacityGoal
 * @typedef {{
 *   apiBase: string, chart: string, chartParams: Record<string, string>,
 *   columns: Record<Column, string>, sources: Record<"all" | "solar" | "wind" | "hydro", Source>,
 *   capacity: CapacityGoal, defaultSource: "all" | "solar" | "wind" | "hydro",
 *   source: string, sourceUrl: string, historyFrom: number, trendYears: number, maxGrowth: number,
 *   chartFrom: number, storyFrom: number, storyExample: string, homeMwh: number,
 *   world: string, countries: Country[]
 * }} Config
 */

/** @type {Config} */
export default {
  apiBase: "https://ourworldindata.org/grapher/",
  // "electricity-prod-source-stacked" now redirects here, and the redirect has no CORS header,
  // so the final address is used directly.
  chart: "electricity-mix",
  chartParams: { frequency: "annual", metric: "by_source", source: "total" },
  // Columns of that chart. Renewables = solar + wind + hydro + bioenergy + other renewables.
  columns: {
    solar: "solar_generation__twh",
    wind: "wind_generation__twh",
    hydro: "hydro_generation__twh",
    bio: "bioenergy_stacked_generation__twh",
    otherRen: "other_renewables_generation__twh",
    nuclear: "nuclear_generation__twh",
    gas: "gas_generation__twh",
    oil: "oil_generation__twh",
    coal: "coal_generation__twh"
  },
  sources: {
    all:   { label: "Renewable", long: "renewable electricity (solar, wind, hydro, bioenergy and other renewables)",
             parts: ["solar", "wind", "hydro", "bio", "otherRen"] },
    solar: { label: "Solar", long: "solar electricity", parts: ["solar"] },
    wind:  { label: "Wind", long: "wind electricity", parts: ["wind"] },
    hydro: { label: "Hydro", long: "hydroelectricity", parts: ["hydro"] }
  },
  chartFrom: 2015,   // first year of the small picture in the answer, for one source (all renewables: from capacity.base)
  // COP28 goal: triple renewable capacity to at least 11,000 GW by 2030 (from the 2022 level).
  // Installed capacity comes from IRENA via Our World in Data's indicator API (values are end-of-year GW).
  capacity: {
    indicator: 1305907,   // IRENA "Total renewable capacity" (excludes pumped storage)
    apiBase: "https://api.ourworldindata.org/v1/indicators/",
    base: 2022,           // pledge baseline year
    target: 11000,        // GW, world, by end of targetYear
    targetYear: 2030,
    source: "IRENA, Renewable Energy Statistics"
  },
  defaultSource: "all",
  source: "Ember and Energy Institute, Statistical Review of World Energy",
  sourceUrl: "https://ourworldindata.org/renewable-energy",
  historyFrom: 2015,   // first year fetched
  trendYears: 1,       // growth trend = average annual change over the last N years (1 = latest year-on-year change)
  maxGrowth: 0.5,      // cap on the yearly growth used for projecting (50%), so tiny fast-growing bases don't run away
  storyFrom: 2000,     // first year of the story's 100 bulbs
  storyExample: "BRA", // the story's country with mostly renewable electricity (its text names it: index.html, s5.*)
  homeMwh: 4,          // electricity an average European home uses in a year, rounded (a MWh is about three months)
  world: "OWID_WRL",
  // Same countries as the CO₂ Emissions Tracker, so the two pages can be compared.
  countries: [
    { code: "CHN", flag: "🇨🇳" },
    { code: "USA", flag: "🇺🇸" },
    { code: "IND", flag: "🇮🇳" },
    { code: "OWID_EU27", flag: "🇪🇺", name: "European Union" },
    { code: "RUS", flag: "🇷🇺" },
    { code: "JPN", flag: "🇯🇵" },
    { code: "IRN", flag: "🇮🇷" },
    { code: "IDN", flag: "🇮🇩" },
    { code: "SAU", flag: "🇸🇦" },
    { code: "KOR", flag: "🇰🇷" },
    { code: "DEU", flag: "🇩🇪", partOf: "EU" },
    { code: "CAN", flag: "🇨🇦" },
    { code: "MEX", flag: "🇲🇽" },
    { code: "BRA", flag: "🇧🇷" },
    { code: "TUR", flag: "🇹🇷" },
    { code: "ZAF", flag: "🇿🇦" },
    { code: "AUS", flag: "🇦🇺" },
    { code: "GBR", flag: "🇬🇧" }
  ]
};
