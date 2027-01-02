// @ts-check
/**
 * English words used by the code (messages.js and app.js). The page's own text is written in English in index.html;
 * fr.js, es.js and ar.js translate both: every key here, plus every data-i18n key in index.html.
 * Placeholders like {pct} are filled by clock-core's t(); keep them, in any order, in every translation.
 * Energy sources' names live in config.js; translations give them as "src.<key>.label" (the button), "src.<key>.long"
 * and "src.<key>.inText" (the name inside a sentence, which each language shapes to fit its own sentences).
 */
export default {
  // Page title, per view
  "meta.title.all": "Live Renewable Energy Clock: World and Countries in Real Time",
  "meta.title.solar": "Live Solar Power Clock: World and Countries in Real Time",
  "meta.title.wind": "Live Wind Power Clock: World and Countries in Real Time",
  "meta.title.hydro": "Live Hydro Power Clock: World and Countries in Real Time",

  // A source as the subject of a message ("solar power is booming"); messages.js capitalises the first letter
  "msg.power.clean": "renewable power",
  "msg.power.all": "renewable power",
  "msg.power.solar": "solar power",
  "msg.power.wind": "wind power",
  "msg.power.hydro": "hydro power",

  // The answer at the top (messages.js)
  "msg.all.tripled.t": "Renewable power has tripled",
  "msg.all.tripled.x": "The world has already met its goal of tripling renewable power by {year}.",
  "msg.all.onTrack.t": "On track to triple",
  "msg.all.onTrack.x": "Solar, wind and other renewable power are growing fast enough to triple by {year}.",
  "msg.all.close.t": "Fast, but not fast enough",
  "msg.all.close.x": "To triple by {year}, the world would have to add about {times} times as much every year as it did in {last}.",
  "msg.all.offTrack.t": "Growing, but too slowly",
  "msg.all.offTrack.x": "Renewable power is growing, but far too slowly to triple by {year}.",
  "msg.all.backwards.t": "Renewable power is shrinking",
  "msg.all.backwards.x": "The world is moving away from its goal of tripling renewable power by {year}.",
  "msg.src.boom.t": "{power} is booming",
  "msg.src.boom.x": "It grew {pct} in the latest year. That helps the world need less coal and gas.",
  "msg.src.up.t": "{power} is growing",
  "msg.src.up.x": "It grew {pct} in the latest year, helping to meet the world's growing need for electricity.",
  "msg.src.flat.t": "{power} isn't growing",
  "msg.src.flat.x": "It stayed about the same in the latest year.",
  "msg.src.down.t": "{power} is falling",
  "msg.src.down.x": "It fell {pct} in the latest year. Dry years can cut hydropower, for example.",

  // Traffic lights (messages.js)
  "msg.goal.text": "In 2023, countries agreed to work together to triple renewable power by {year}. It grew {growth} in {last} and now needs {needed} every year.",
  "msg.goal.done": "In 2023, countries agreed to work together to triple renewable power by {year}. They already have.",
  "msg.goal.tripled": "Goal reached",
  "msg.goal.onTrack": "Fast enough",
  "msg.goal.close": "Not fast enough yet",
  "msg.goal.offTrack": "Too slow",
  "msg.goal.backwards": "Going backwards",
  "msg.share.t": "{pct} of the world's electricity",
  "msg.share.up": "Up from {pct} in {year}, a growing part of the world's power.",
  "msg.share.down": "Down from {pct} in {year}, a shrinking part of the world's power.",
  "msg.share.same": "The same as in {year}.",
  "msg.badge.up": "▲ Growing",
  "msg.badge.down": "▼ Shrinking",
  "msg.badge.flat": "● Steady",

  // The tripling goal (model.js and app.js)
  "goal.tripled": "Tripled",
  "a.goalLabel": "End of {year}: {pct} of the goal",
  "a.chartGoal": "Goal",
  "a.chartPace": "Same pace",
  "a.promise": "Are we on track for the goal?",
  "a.standing": "Where we stand",
  "a.ofGoal": "{pct} of the goal",
  "a.shareOf": "{power}'s share",
  "a.cardGoalTitle": "Installed renewable capacity toward 3× its {base} level by {year}",
  "a.cardGoal": "Capacity ×{multiple} vs {base} · goal ×3 by {year}",
  "a.cardGrowth": "Growth {pct} a year",
  "a.cardNeeds": ", needs {pct}",

  // Hero details (app.js): words that slot into the sentence in index.html
  "a.growing": "growing",
  "a.falling": "falling",
  "a.flat": "flat",
  "a.upFrom": "up from",
  "a.downFrom": "down from",
  "a.sameAs": "the same as",

  // Country cards (app.js)
  "a.rest": "Rest of world",
  "a.partOf": "part of {name}",
  "a.mwhIn": "MWh so far in {year}",
  "a.shareTitle": "{pct} of its electricity",
  "a.shareIs": "{pct} of its electricity is {name}",
  "a.shareWorld": "{pct} of the world's {name} power",
  "a.more": "More",
  "a.shareOfWorld": "Share of world {name}",
  "a.perSecond": "Per second",
  "a.change": "Change / yr",
  "a.official": "{year} official",
  "a.expected": "{year} expected",
  "a.since": "Since you opened this page",
  "a.new": "new",
  "a.spark": "{name}: annual generation {first} to {last}, {change}",
  "a.history": "Official annual generation, share of electricity, change",

  // The electricity mix in the help pop-up (app.js)
  "a.mix.solar": "Solar",
  "a.mix.wind": "Wind",
  "a.mix.hydro": "Hydro",
  "a.mix.bio": "Bioenergy & other",
  "a.mix.nuclear": "Nuclear",
  "a.mix.gas": "Gas",
  "a.mix.coal": "Coal",
  "a.mix.oil": "Oil",

  // "What can I do?" (js/actions.js)
  "act.power.t": "Choose renewable power",
  "act.power.x": "If you can, pick a renewable electricity plan, join a community solar project or put panels on a roof. In most countries, large solar and wind farms are now the cheapest way to make new electricity.",
  "act.efficiency.t": "Use energy wisely",
  "act.efficiency.x": "Efficient appliances, LED bulbs and good insulation cut the power we need, so renewable electricity covers more of it. Countries have agreed to double efficiency gains by 2030.",
  "act.grids.t": "Ask for faster connections",
  "act.grids.x": "Ask leaders to speed up permits and power lines: in 2023, at least 3,000 gigawatts of renewable projects were waiting in line to connect to the grid.",

  // The story in 100 light bulbs
  "msg.guess.close": "Very close!",
  "msg.guess.fewer": "It is fewer than that.",
  "msg.guess.more": "Good news: it is more than that!",
  "msg.pace.year": "All 100 green {when}",
  "msg.when.around": "around {year}",
  "msg.when.after": "after {year}",
  "msg.pace.never": "All 100 green: never",
  "msg.pace.today": "As in {last}. At the average pace since {first}: {when}.",
  "msg.pace.compare": "At the pace of {last}, it would be {when}.",
  "story.pic.all": "bulbs: all the world's electricity",
  "story.pic.guess": "green bulbs: your guess",
  "story.pic.others": "bulbs that are not renewable",
  "story.pic.year": "renewable bulbs in {year}",
  "story.pic.example": "renewable bulbs in Brazil",
  "story.pic.more": "more green bulbs than in {year}",
  "story.pic.span": "{from} to {to}: {n}",
  "story.key.green": "Renewable",
  "story.key.other": "Not renewable",
  "story.key.coal": "Coal",
  "story.key.gas": "Gas",
  "story.key.oil": "Oil",
  "story.key.nuclear": "Nuclear",
  "story.of100": "{n} out of 100",
  "story.said": "You said {n}.",
  "story.perYear": "+{n} every year",

  // "Where do these numbers come from?" (js/sources.js)
  "from.bulbs.t": "The 100 bulbs",
  "from.bulbs.x": "Real data, not a forecast: each country's electricity, by source, gathered from official statistics. We only round it to whole bulbs.",
  "from.live.t": "The live number",
  "from.live.x": "Our estimate. It assumes the latest yearly growth continues, spread evenly over the year. Tested on past years, one year ahead, it was usually within 2% and at worst 4% off. Early in the year it looks two years ahead, so it is less certain.",
  "from.goal.t": "The goal: triple by 2030",
  "from.goal.x": "At the COP28 summit, all countries called for this together. A separate pledge, signed by more than 130 countries, adds the number: at least 11,000 gigawatts. That is a little more than three times the 2022 level.",
  "from.track.t": "Are we going fast enough?",
  "from.track.x": "We compare the power plants really installed with the goal. The International Energy Agency reaches the same answer: it expects about 9,700 gigawatts by 2030, short of the goal. If every year adds as much as 2025 did, we reach about 8,600 gigawatts in 2030: that is the \"Same pace\" line in the picture.",
  "from.year.t": "The year all 100 turn green",
  "from.year.x": "Simple arithmetic, not a forecast: we add the same number of bulbs every year. A small change in pace moves the date by decades, so we round years that are far away.",
  "from.co2.t": "Electricity and CO₂",
  "from.co2.x": "Making electricity releases more CO₂ than any other activity, about a third of all CO₂ from energy. Coal releases about a tonne per megawatt-hour, and gas a bit less than half of that. Well established by UN climate scientists (IPCC).",
  "from.cost.t": "Cheaper solar and wind",
  "from.cost.x": "From 2010 to 2025, the cost of electricity from new large solar farms fell 89%, and from wind farms on land 71%. Rooftop panels cost more than large farms.",
  "from.home.t": "The European homes",
  "from.home.x": "An average home in the European Union uses about 3.7 megawatt-hours of electricity a year, rounded here to 4. It ranges from 1.8 in Romania to 8.7 in Sweden."
};
