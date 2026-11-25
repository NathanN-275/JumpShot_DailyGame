const nbaNews = (slug) => `https://www.nba.com/news/${slug}`;
const nbaGuide = 'https://cdn.nba.com/manage/2026/10/2026-27-NBA-Guide_v2.pdf';
const seasonTotals = 'https://github.com/sumitrodatta/bball-reference-datasets/blob/master/Data/Player%20Totals.csv';
const playerDirectory = 'https://github.com/swar/nba_api/blob/master/src/nba_api/stats/library/data.py';

const nbaCategoryReferences = {
  'shooting-records': 'https://www.nba.com/stats/alltime-leaders?StatCategory=FG3M',
  'season-mvp': nbaNews('history-mvp-award-winners'),
  defense: nbaNews('history-defensive-player-of-the-year-winners'),
  'finals-mvp': nbaNews('history-finals-mvp-winners'),
  rookie: nbaNews('history-rookie-of-the-year-winners'),
  'sixth-man': nbaNews('history-sixth-man-of-the-year-winners'),
  improved: nbaNews('history-most-improved-award-winners'),
  'dunk-contest': nbaNews('history-slam-dunk-contest'),
  shootout: nbaNews('history-3-point-contest'),
  champions: nbaNews('history-nba-champions'),
  'team-alignment': nbaNews('nba-rosters-set-for-2026-27-regular-season'),
  draft: nbaNews('history-draft'),
  'all-star-mvp': nbaNews('history-all-star-game-mvp'),
  'nba-cup': nbaNews('history-emirates-nba-cup-winners-index'),
  'skills-challenge': nbaNews('history-nba-skills-challenge'),
  'regular-season-pts': seasonTotals,
  'regular-season-trb': seasonTotals,
  'regular-season-ast': seasonTotals,
  'regular-season-stl': seasonTotals,
  'regular-season-blk': seasonTotals,
  'team-tenure': seasonTotals,
  'career-combinations': seasonTotals,
};

function questionSources({ category, league, prompt, source, sources }) {
  if (sources?.length) return sources;
  if (source) return [source];
  if (!category) return [playerDirectory];
  if (league === 'nba') {
    if (prompt.includes('in a Finals game')) return [nbaGuide];
    if (prompt.includes('in a playoff game')) return [nbaNews('most-points-scored-nba-playoff-game')];
    if (prompt.includes('with a quadruple-double')) {
      return [nbaNews('starting-5-oct-18-2023'), nbaNews('most-triple-doubles-in-nba-history')];
    }
    if (prompt.includes('8,000 rebounds') && category === 'career-combinations') {
      return [seasonTotals, 'https://www.statmuse.com/nba/ask/players-with-8000-rebounds-1000-3-pointers-in-nba-history'];
    }
    if (nbaCategoryReferences[category]) return [nbaCategoryReferences[category]];
  }
  throw new Error(`Add an answer reference for: ${prompt}`);
}

module.exports = { questionSources };
