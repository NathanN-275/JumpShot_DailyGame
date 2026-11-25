const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { questionSources } = require('./question-sources.cjs');
const root = join(__dirname, '..');
const element = { addEventListener() {}, classList: { add() {}, remove() {} } };
const context = vm.createContext({ document: { querySelector: () => element, body: element }, localStorage: { getItem: () => null }, setInterval() {} });
for (const name of ['players', 'career-threes', 'record-questions', 'league-questions', 'college-awards', 'questions', 'dated-nba-data', 'dated-extra-data', 'dated-trivia', 'game']) {
  vm.runInContext(readFileSync(join(root, 'dist', `${name}.js`), 'utf8'), context, { filename: name });
}
const data = JSON.parse(vm.runInContext(`JSON.stringify({
  names: allNameQuestions.map(({prompt, hint, answers, team}) => ({prompt, hint, answers, team: !!team})),
  history: allHistoryQuestions.map(({prompt, hint, answers, team, category, league, source, sources}) => ({prompt, hint, answers, team: !!team, category, league, source, sources})),
  legacyHistory: Object.fromEntries(previousHistoryQuestions.flatMap(({prompt, hint, answers, team}, index) =>
    previousHistoryQuestions[index] === allHistoryQuestions[index] ? [] : [[index, {prompt, hint, answers, team: !!team}]])),
  aliases: NAME_ALIASES
})`, context));
const sections = [
  ['NBA player-name prompts', data.names],
  ['NBA trivia', data.history.filter(({ league }) => league === 'nba')],
  ['Men’s college basketball', data.history.filter(({ league }) => league === 'college-men')],
  ['Women’s college basketball', data.history.filter(({ league }) => league === 'college-women')],
  ['WNBA', data.history.filter(({ league }) => league === 'wnba')],
];
const total = data.names.length + data.history.length;
const listings = sections.map(([title, questions]) => {
  const lines = questions.map((question) => {
    const links = questionSources(question).map((url, index) => `[Source${index ? ` ${index + 1}` : ''}](${url})`);
    return `- ${question.prompt} ${links.join(' · ')}`;
  });
  return [`## ${title} (${questions.length})`, '', ...lines].join('\n');
});

writeFileSync(join(root, 'worker', 'bank.json'), JSON.stringify(data));
writeFileSync(join(root, 'docs', 'trivia-question-bank.md'), [
  '# Complete Basketball Trivia Question List',
  `All ${total} playable prompts. Prompts with a calendar date accept at least 15 distinct answers, and other prompts accept at least five. Each prompt links to its documented answer source or category reference. See the [source notes](../SOURCES.md) for methods and cross-checks.`,
  ...listings,
].join('\n\n') + '\n');
console.log(`Exported ${total} versus prompts and their source links`);
