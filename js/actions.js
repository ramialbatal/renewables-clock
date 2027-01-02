// @ts-check
/**
 * "What can I do?": three actions behind a button under the answer (data-story-kit wireActions). One for everyday life,
 * one close to home, one to ask of leaders. Each has a source; its words are the act.<key>.t / act.<key>.x keys in
 * js/i18n/*.js (every language). Keep claims to what the source says.
 */
/** @type {import("data-story-kit").Action[]} */
export default [
  { icon: "☀️", key: "power", source: "IRENA, Renewable Power Generation Costs in 2025", url: "https://www.irena.org/-/media/Files/IRENA/Agency/Publication/2026/Jul/IRENA_TEC_RPGC_in_2025_2026.pdf" },
  { icon: "💡", key: "efficiency", source: "IEA, Energy Efficiency 2023", url: "https://www.iea.org/reports/energy-efficiency-2023" },
  { icon: "🗳️", key: "grids", source: "IEA, Electricity Grids and Secure Energy Transitions (2023)", url: "https://www.iea.org/reports/electricity-grids-and-secure-energy-transitions" },
];
