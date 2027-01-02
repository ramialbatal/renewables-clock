// @ts-check
/**
 * "Where do these numbers come from?" (data-story-kit wireSources): every claim on the page, with links to the original
 * sources. The words are the from.<key>.t / from.<key>.x keys in js/i18n/*.js (every language). Check the links and the
 * figures in those words when a source brings out a new edition.
 */
/** @type {import("data-story-kit").SourceNote[]} */
export default [
  { key: "bulbs", links: [
    { name: "Ember, Global Electricity Review 2026", url: "https://ember-energy.org/latest-insights/global-electricity-review-2026/2025-in-review/" },
    { name: "Our World in Data", url: "https://ourworldindata.org/grapher/electricity-mix" }] },
  { key: "live", links: [
    { name: "Our World in Data", url: "https://ourworldindata.org/renewable-energy" },
    { name: "Our calculation (GitHub)", url: "https://github.com/ramialbatal/renewable-energy-tracker/blob/main/js/model.js" }] },
  { key: "goal", links: [
    { name: "United Nations, COP28 decision, paragraph 28", url: "https://unfccc.int/sites/default/files/resource/cma2023_16a01E.pdf" },
    { name: "COP28, Global Renewables and Energy Efficiency Pledge", url: "https://www.cop28.com/en/global-renewables-and-energy-efficiency-pledge" }] },
  { key: "track", links: [
    { name: "IRENA capacity data, via Our World in Data", url: "https://ourworldindata.org/grapher/installed-global-renewable-energy-capacity-by-technology" },
    { name: "International Energy Agency, Renewables 2026", url: "https://www.iea.org/reports/renewables-2026/executive-summary" }] },
  { key: "year", links: [
    { name: "Our calculation (GitHub)", url: "https://github.com/ramialbatal/renewable-energy-tracker/blob/main/js/model.js" }] },
  { key: "co2", links: [
    { name: "IPCC 2022, chapter 6", url: "https://www.ipcc.ch/report/ar6/wg3/downloads/report/IPCC_AR6_WGIII_Chapter06.pdf" },
    { name: "US Energy Information Administration", url: "https://www.eia.gov/tools/faqs/faq.php?id=74" },
    { name: "IPCC 2014, annex III (whole life)", url: "https://www.ipcc.ch/site/assets/uploads/2018/02/ipcc_wg3_ar5_annex-iii.pdf" },
    { name: "Almeida et al. 2019 (dams)", url: "https://doi.org/10.1038/s41467-019-12179-5" }] },
  { key: "cost", links: [
    { name: "IRENA, Renewable Power Generation Costs in 2025", url: "https://www.irena.org/-/media/Files/IRENA/Agency/Publication/2026/Jul/IRENA_TEC_RPGC_in_2025_2026.pdf" }] },
  { key: "home", links: [
    { name: "Odyssee-Mure (EU project)", url: "https://www.odyssee-mure.eu/publications/efficiency-by-sector/households/electricity-consumption-dwelling.html" }] }
];
