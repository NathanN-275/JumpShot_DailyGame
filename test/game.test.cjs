const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const element = {
  addEventListener() {},
  classList: { add() {}, remove() {} },
};
const game = vm.createContext({
  document: { querySelector: () => element, body: element },
  localStorage: { getItem: () => null },
  setInterval() {},
});
for (const script of ["players", "career-threes", "record-questions", "league-questions", "college-awards", "questions", "dated-nba-data", "dated-extra-data", "dated-trivia", "game"]) {
  const path = join(__dirname, "..", "dist", `${script}.js`);
  vm.runInContext(readFileSync(path, "utf8"), game, { filename: path });
}

function read(expression) {
  return JSON.parse(vm.runInContext(`JSON.stringify(${expression})`, game));
}

function answer(question, guess) {
  const result = read(`matchAnswer([...questionsByPrompt.values()].find(({ prompt }) =>
    prompt.includes(${JSON.stringify(question)})), ${JSON.stringify(guess)})`);
  if (result && !result.ambiguous) return [result.name, result.corrected];
  return result;
}

test("autocorrect accepts close guesses and preserves ambiguous or ineligible answers", () => {
  assert.deepEqual(answer("100+ career three-pointers", " sTePhEnCuRrY "), ["Stephen Curry", false]);
  assert.deepEqual(answer("100+ career three-pointers", "Curry"), ["Stephen Curry", false]);
  assert.deepEqual(answer("100+ career three-pointers", "Stcokton"), ["John Stockton", true]);
  assert.deepEqual(answer("100+ career three-pointers", "Cury"), { ambiguous: true });
  assert.deepEqual(answer("first name starts with M.", "Micheal Jordon"), ["Michael Jordan", true]);
  assert.deepEqual(answer("Pacific Division", "loSAngeleSClIpEPrS"), ["Los Angeles Clippers", true]);
  assert.deepEqual(answer("25,000 career points", "shaquille o neal"), ["Shaquille O'Neal", false]);
  assert.deepEqual(answer("200+ steals in one season", "Lafayette Lever"), ["Fat Lever", false]);
  assert.equal(answer("last name starts with B.", "Bam Adebayo"), null);
  assert.equal(answer("70+ points in a game", "LeBron James"), null);
  assert.equal(answer("Atlantic Division", "Los Angeles Lakers"), null);
});

test("daily decks are shared per date, randomized by date, and contain no duplicate prompts", () => {
  const days = Array.from({ length: 30 }, (_, offset) =>
    new Date(Date.UTC(2026, 10, 25 + offset)).toISOString().slice(0, 10),
  );
  const decks = read(`${JSON.stringify(days)}.map(day => dailyQuestions(day).map(({ prompt, category, league }) => [prompt, category, league]))`);
  assert.deepEqual(read(`dailyQuestions("2026-11-25").map(({ prompt }) => prompt)`), decks[0].map(([prompt]) => prompt));
  for (const deck of decks) {
    assert.equal(deck.length, 7);
    assert.equal(new Set(deck.map(([prompt]) => prompt)).size, 7);
    assert.deepEqual(deck.slice(0, 2).map(([, category]) => category), [null, null]);
    assert(deck.slice(2).every(([, category, league]) => category && ["nba", "college-men", "college-women", "wnba"].includes(league)));
  }
  assert.deepEqual(answer("500+ games for the Miami Heat", "Dwyane Wade"), ["Dwyane Wade", false]);
  assert.equal(answer("500+ games for the Miami Heat", "LeBron James"), null);
});

test("daily trivia draws give each league an equal chance", () => {
  const days = Array.from({ length: 400 }, (_, offset) =>
    new Date(Date.UTC(2027, 0, 1 + offset)).toISOString().slice(0, 10),
  );
  const counts = read(`${JSON.stringify(days)}.flatMap(day => dailyQuestions(day).slice(2).map(({ league }) => league)).reduce((total, league) => {
    total[league] = (total[league] ?? 0) + 1; return total;
  }, {})`);
  for (const league of ["nba", "college-men", "college-women", "wnba"]) {
    assert(counts[league] >= 450 && counts[league] <= 550, `${league} appeared ${counts[league]} times`);
  }
});

test("the college and WNBA question banks include sourced questions and valid tiers", () => {
  const counts = read(`Object.fromEntries(["college-men", "college-women", "wnba"].map(league =>
    [league, allHistoryQuestions.filter(question => question.league === league).length]))`);
  assert.deepEqual(counts, { "college-men": 34, "college-women": 34, wnba: 25 });
  const quality = read(`allHistoryQuestions.filter(question => question.league !== "nba").every(question =>
    typeof question.source === "string" && question.source.startsWith("https://") && question.answers.length > 0 &&
    question.answers.every(([, tier]) => Object.hasOwn(TIERS, tier)))`);
  assert.equal(quality, true);
});

test("Daily and Versus share the bank and meet the answer minimum for each prompt", () => {
  const daily = read(`[...allNameQuestions, ...allHistoryQuestions].map(({ prompt, answers }) => ({ prompt, answers }))`);
  const { names, history } = JSON.parse(readFileSync(join(__dirname, "..", "worker", "bank.json"), "utf8"));
  const versus = [...names, ...history].map(({ prompt, answers }) => ({ prompt, answers }));
  assert.deepEqual(versus, daily, "Regenerate the Versus bank with npm run bank after changing questions");

  const counts = read(`[...allNameQuestions, ...allHistoryQuestions].map(({ prompt, answers }) =>
    [prompt, new Set(answers.map(([name]) => answerKey(name))).size, /\\b(?:18|19|20|21)\\d{2}\\b/.test(prompt)])`);
  assert.equal(counts.filter(([, , dated]) => dated).length, 187);
  assert.deepEqual(counts.filter(([, count, dated]) => count < (dated ? 15 : 5)), []);
  assert.equal(new Set(counts.map(([prompt]) => prompt)).size, counts.length);
});

test("the expanded WNBA Finals prompt counts each franchise once and preserves the old Daily recap", () => {
  const prompt = "Name a franchise that reached the WNBA Finals from 1997 through 2026.";
  assert.deepEqual(answer(prompt, "San Antonio Silver Stars"), ["Las Vegas Aces", false]);
  assert.equal(read(`questionsByPrompt.get(${JSON.stringify(prompt)}).answers.length`), 16);
  const oldPrompt = "Name a WNBA champion from 2020 through 2026.";
  assert.equal(read(`questionsByPrompt.get(${JSON.stringify(oldPrompt)}).answers.length`), 5);
  assert.equal(read(`allHistoryQuestions.some(q => q.prompt === ${JSON.stringify(oldPrompt)})`), false);
});

test("NBA name prompts use Layup for the top third of their Jumpshot pool", () => {
  const questions = read(`allNameQuestions.map(({ prompt, answers }) => ({
    prompt,
    counts: answers.reduce((counts, [, tier]) => ({ ...counts, [tier]: (counts[tier] ?? 0) + 1 }), {}),
  }))`);
  for (const { prompt, counts } of questions) {
    assert.equal(counts.layup, Math.round((counts.layup + counts.jumpshot) / 3), prompt);
  }
  const screenshotPrompt = questions.find(({ prompt }) => prompt.includes("four-letter last name"));
  assert.deepEqual(screenshotPrompt.counts, { dunk: 4, layup: 64, jumpshot: 127, three: 191, half: 42 });
  assert.equal(read(`matchAnswer(questionsByPrompt.get(${JSON.stringify(screenshotPrompt.prompt)}), "Jason Kidd").tier`), "layup");
});

test("the widened WNBA prompts recognize the added teams and resolve from saved Daily wording", () => {
  for (const [oldPrompt, newPrompt, newAnswer] of [
    ["Name a WNBA champion from 2002 through 2006.", "Name a WNBA champion from 2002 through 2007.", "Phoenix Mercury"],
    ["Name a WNBA runner-up from 2012 through 2016.", "Name a WNBA runner-up from 2012 through 2017.", "Los Angeles Sparks"],
  ]) {
    assert.equal(read(`questionsByPrompt.get(${JSON.stringify(oldPrompt)}).prompt`), newPrompt);
    assert.deepEqual(answer(newPrompt, newAnswer), [newAnswer, false]);
  }
});

test("daily games share a deterministic seven-prompt draw without duplicate questions", () => {
  const decks = read(`[
    dailyQuestions("2026-11-25").map(question => question.prompt),
    dailyQuestions("2026-11-25").map(question => question.prompt),
    dailyQuestions("2026-11-26").map(question => question.prompt)
  ]`);
  assert.deepEqual(decks[0], decks[1]);
  assert.equal(decks[0].length, 7);
  assert.equal(new Set(decks[0]).size, 7);
  assert.notDeepEqual(decks[0], decks[2]);
});
