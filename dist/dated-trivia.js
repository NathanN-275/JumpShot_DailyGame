const DATED_ANSWER_MINIMUM = 15;
const hasExplicitDate = (prompt) => /\b(?:18|19|20|21)\d{2}\b/.test(prompt);
const distinctAnswers = (question) => new Set(question.answers.map(([name]) => answerKey(name))).size;
const needsDatedReplacement = (question) => hasExplicitDate(question.prompt) && distinctAnswers(question) < DATED_ANSWER_MINIMUM;

const DATED_TIERS = ["dunk", "layup", "jumpshot", "three", "half"];
const DATED_NAME_ALIASES = {
  "Erin Perperoglou": ["Erin Buescher"], "Skylar Diggins": ["Skylar Diggins-Smith"],
  "Imani Boyette": ["Imani McGee-Stafford"], "Armintie Price": ["Armintie Herrington"],
  "Betnijah Laney-Hamilton": ["Betnijah Laney"], "Cynthia Cooper": ["Cynthia Cooper-Dyke"],
  "Katie Feenstra": ["Katie Mattera"], "Sophia Young": ["Sophia Young-Malcolm"],
  "J.R. Rider": ["Isaiah Rider", "Isiah Rider"], "Hakeem Olajuwon": ["Akeem Olajuwon"],
  "Fat Lever": ["Lafayette Lever"], "Bob Knight": ["Bobby Knight"], "Joe Hall": ["Joe B. Hall"],
};

function datedQuestion(league, category, prompt, names, sources, { team = false, aliases = DATED_NAME_ALIASES, hint = "Any qualifying answer in the years shown counts." } = {}) {
  const unique = [...new Map(names.map(name => [answerKey(name), name])).values()];
  return {
    league, category, prompt, team, hint, source: sources[0], sources,
    answers: unique.map((name, index) => [name, DATED_TIERS[Math.floor(index * DATED_TIERS.length / unique.length)], aliases[name] ?? []]),
  };
}

// Rows can cover a single year or a documented award window.
function awardWindows(league, category, wording, rows, windows, sources, options) {
  return windows.map(([start, end]) => {
    const frequency = new Map();
    for (const row of rows) {
      const [first, last, ...names] = row;
      if (first < start || last > end) continue;
      for (const name of names) frequency.set(name, (frequency.get(name) ?? 0) + 1);
    }
    const names = [...frequency.keys()].sort((a, b) => frequency.get(b) - frequency.get(a) || a.localeCompare(b));
    return datedQuestion(league, category, `${wording} from ${start} through ${end}.`, names, sources, options);
  });
}

const yearlyAwards = (rows) => rows.map(([year, ...names]) => [year, year, ...names]);

const NBA_DATED_ARCHIVES = {
  "finals-mvp": ["finals", "history-finals-mvp-winners", [[1976, 1999], [2000, 2023], [2005, 2025], [1985, 2009]]],
  "season-mvp": ["mvp", "history-mvp-award-winners", [[1956, 1987], [1959, 1988], [1968, 1995], [1980, 2005], [1990, 2011], [1999, 2019], [2003, 2026]]],
  "all-star-mvp": ["allstar", "history-all-star-game-mvp", [[1951, 1971], [1990, 2010], [2000, 2022], [2009, 2026]]],
  defense: ["defense", "history-defensive-player-of-the-year-winners", [[1983, 2008], [1986, 2009], [2000, 2022], [2006, 2026]]],
  "sixth-man": ["sixth", "history-sixth-man-of-the-year-winners", [[2008, 2026], [1983, 2000]]],
  improved: ["improved", "history-most-improved-award-winners", [[1986, 2000]]],
  "dunk-contest": ["dunk", "history-slam-dunk-contest", [[2008, 2026], [1984, 2004]]],
  shootout: ["shootout", "history-3-point-contest", [[1988, 2009], [2009, 2026], [1986, 2010]]],
};

const NBA_FRANCHISE_NAMES = {
  "Minneapolis Lakers": "Los Angeles Lakers", "Philadelphia Warriors": "Golden State Warriors",
  "San Francisco Warriors": "Golden State Warriors", "St. Louis Hawks": "Atlanta Hawks",
  "Ft. Wayne Pistons": "Detroit Pistons", "New Jersey Nets": "Brooklyn Nets",
  "Seattle SuperSonics": "Oklahoma City Thunder", "Syracuse Nationals": "Philadelphia 76ers",
  "Rochester Royals": "Sacramento Kings", "Washington Bullets": "Washington Wizards",
};

function franchiseAliases(renames, aliases) {
  const result = { ...aliases };
  for (const [oldName, currentName] of Object.entries(renames)) {
    result[currentName] = [...(result[currentName] ?? []), oldName];
  }
  return result;
}

function dateTeamQuestions(league, category, wording, rows, columns, windows, sources, renames, baseAliases, hint) {
  const eventRows = rows.map(row => [row[0], ...columns.map(column => renames[row[column]] ?? row[column])]);
  const aliases = franchiseAliases(renames, baseAliases);
  return awardWindows(league, category, wording, yearlyAwards(eventRows), windows, sources, { team: true, aliases, hint });
}

function nbaFinalsQuestions() {
  const sources = ["https://www.nba.com/news/history-nba-champions"];
  const group = (wording, columns, windows) => dateTeamQuestions("nba", "champions", wording, NBA_DATED_RECORDS.champions,
    columns, windows, sources, NBA_FRANCHISE_NAMES, TEAM_ALIASES, "Use the season-ending year. Current and historical franchise names count.");
  return [
    ...group("Name a franchise that won the BAA or NBA title", [1], [[1947, 2003], [1956, 2011], [1965, 2019], [1980, 2026], [1990, 2026]]),
    ...group("Name a franchise that reached the BAA or NBA Finals", [1, 2], [[1947, 1987], [1956, 1995], [1965, 1995], [1975, 2005]]),
    ...group("Name a franchise that lost in the NBA Finals", [2], [[1980, 2012], [1990, 2026]]),
  ];
}

function nbaAlignmentQuestions() {
  const sources = ["https://www.nba.com/news/nba-rosters-set-for-2026-27-regular-season"];
  const teams = Object.values(NBA_DIVISIONS).flat(2);
  const group = (prompt, names) => datedQuestion("nba", "team-alignment", prompt, names, sources, {
    team: true, aliases: TEAM_ALIASES, hint: "Full team names and nicknames count.",
  });
  const outside = (names) => teams.filter(team => !names.includes(team));
  const byNickname = pattern => teams.filter(team => pattern.test(TEAM_ALIASES[team][0]));
  return [
    ...Object.entries(NBA_DIVISIONS).map(([division, groups]) => group(`Name an NBA team outside the ${division} Division as of 2026–27.`, outside(groups.flat()))),
    group("Name an NBA team based in a U.S. state with only one NBA team as of 2026–27.", outside([
      "Los Angeles Lakers", "Los Angeles Clippers", "Golden State Warriors", "Sacramento Kings",
      "San Antonio Spurs", "Dallas Mavericks", "Houston Rockets", "Miami Heat", "Orlando Magic",
      "New York Knicks", "Brooklyn Nets", "Toronto Raptors", "Washington Wizards",
    ])),
    group("Name an NBA team based outside Texas and Florida as of 2026–27.", outside([
      "San Antonio Spurs", "Dallas Mavericks", "Houston Rockets", "Miami Heat", "Orlando Magic",
    ])),
    group("Name a 2026–27 NBA team with an A or E in its nickname.", byNickname(/[ae]/i)),
    group("Name a 2026–27 NBA team with an O or I in its nickname.", byNickname(/[oi]/i)),
  ];
}

const NBA_GUIDE = "https://cdn.nba.com/manage/2026/10/2026-27-NBA-Guide_v2.pdf";
function nbaRecordQuestions() {
  const record = (category, prompt, names, sources, options) => datedQuestion("nba", category, prompt, names, sources, options);
  return {
    "single-game-scoring": [
      record("single-game-scoring", "Name an NBA player who scored 64+ points in a regular-season game through 2025–26.", [
        "Wilt Chamberlain", "Bam Adebayo", "Kobe Bryant", "Luka Dončić", "David Thompson", "Damian Lillard", "Donovan Mitchell",
        "David Robinson", "Elgin Baylor", "Devin Booker", "Joel Embiid", "Michael Jordan", "Pete Maravich", "Rick Barry", "Giannis Antetokounmpo",
      ], [`${NBA_GUIDE}#page=128`], { hint: "The total must come from one regular-season game." }),
      record("single-game-scoring", "Name an NBA player who scored 43+ points in a Finals game through 2026.", [
        "Elgin Baylor", "Rick Barry", "Michael Jordan", "Jerry West", "LeBron James", "Bob Pettit", "Giannis Antetokounmpo", "Allen Iverson",
        "Stephen Curry", "Wilt Chamberlain", "Jalen Brunson", "Shaquille O'Neal", "John Havlicek", "Isiah Thomas", "Dwyane Wade", "Russell Westbrook", "Kevin Durant",
      ], [`${NBA_GUIDE}#page=181`], { hint: "The total must come from a single NBA Finals game." }),
      record("single-game-scoring", "Name an NBA player who scored 51+ points in a playoff game through 2026.", [
        "Michael Jordan", "Elgin Baylor", "Donovan Mitchell", "Wilt Chamberlain", "Charles Barkley", "Jimmy Butler", "Rick Barry", "Allen Iverson", "Damian Lillard",
        "John Havlicek", "Jerry West", "Isaiah Thomas", "Nikola Jokić", "Sam Jones", "Sleepy Floyd", "Ray Allen", "Russell Westbrook", "LeBron James", "Jayson Tatum",
      ], [`${NBA_GUIDE}#page=171`], { hint: "The total must come from one game in any playoff round." }),
    ],
    "triple-doubles": [
      record("triple-doubles", "Name an NBA player with at least 33 career regular-season triple-doubles through 2025–26.", [
        "Russell Westbrook", "Nikola Jokić", "Oscar Robertson", "Magic Johnson", "LeBron James", "Jason Kidd", "Luka Dončić", "James Harden",
        "Wilt Chamberlain", "Domantas Sabonis", "Larry Bird", "Giannis Antetokounmpo", "Fat Lever", "Ben Simmons", "Draymond Green", "Bob Cousy",
      ], ["https://www.statmuse.com/nba/ask/nba-player-most-career-triple-doubles", "https://www.nba.com/news/most-triple-doubles-in-nba-history"], { hint: "Count career NBA regular-season totals." }),
      record("triple-doubles", "Name an NBA player with a quadruple-double or 5+ career playoff triple-doubles through 2025–26.", [
        "Magic Johnson", "LeBron James", "Nikola Jokić", "Russell Westbrook", "Jason Kidd", "Luka Dončić", "Draymond Green", "Rajon Rondo", "Larry Bird",
        "Wilt Chamberlain", "Oscar Robertson", "John Havlicek", "Nate Thurmond", "Alvin Robertson", "Hakeem Olajuwon", "David Robinson",
      ], ["https://www.nba.com/news/starting-5-oct-18-2023", "https://www.statmuse.com/nba/ask/most-playoff-triple-doubles"], { hint: "Either one official NBA quadruple-double or at least five NBA playoff triple-doubles qualifies." }),
    ],
    "season-mvp": [record("season-mvp", "Name an NBA player with two or more regular-season MVP awards through 2025–26.", [
      "Michael Jordan", "LeBron James", "Kareem Abdul-Jabbar", "Bill Russell", "Wilt Chamberlain", "Stephen Curry", "Magic Johnson", "Larry Bird",
      "Tim Duncan", "Giannis Antetokounmpo", "Nikola Jokić", "Shai Gilgeous-Alexander", "Steve Nash", "Karl Malone", "Moses Malone", "Bob Pettit",
    ], ["https://www.nba.com/news/history-mvp-award-winners"], { hint: "Count NBA regular-season MVP awards." })],
    "nba-cup": [
      record("nba-cup", "Name a team that reached the NBA Cup quarterfinals from 2023 through 2025.", [
        "Los Angeles Lakers", "Milwaukee Bucks", "New York Knicks", "San Antonio Spurs", "Indiana Pacers", "Oklahoma City Thunder",
        "Boston Celtics", "Golden State Warriors", "Phoenix Suns", "Dallas Mavericks", "Miami Heat", "Houston Rockets", "Toronto Raptors",
        "Orlando Magic", "Atlanta Hawks", "Sacramento Kings", "New Orleans Pelicans",
      ], ["https://www.nba.com/news/2023-nba-in-season-tournament-tracker", "https://www.nba.com/news/emirates-nba-cup-2024-clinching-elimination-scenarios", "https://www.nba.com/news/starting-5-dec-9-2025"], { team: true, aliases: TEAM_ALIASES }),
      record("nba-cup", "Name a player who scored 40+ points in an NBA Cup game from 2023 through 2025.", [
        "Stephen Curry", "Giannis Antetokounmpo", "Luka Dončić", "Shai Gilgeous-Alexander", "Anthony Davis", "Jalen Brunson", "Devin Booker",
        "Anthony Edwards", "Cade Cunningham", "Donovan Mitchell", "James Harden", "De'Aaron Fox", "Julius Randle", "Tyler Herro", "C.J. McCollum", "Cam Thomas",
      ], [`${NBA_GUIDE}#page=149`], { hint: "The total must come from one NBA Cup game." }),
    ],
  };
}

function collegeDatedQuestions(division) {
  const league = `college-${division}`;
  const group = `${division}'s`;
  const schoolRenames = { "Oklahoma A&M": "Oklahoma State" };
  const rows = LEAGUE_SEASON_DATA[league];
  const titleRows = division === "men" ? rows.filter(([year]) => year !== 2013) : rows;
  const source = [LEAGUE_QUESTION_SOURCES[league]];
  const team = (id, text, events, columns, windows) => dateTeamQuestions(league, id, text, events, columns, windows, source, schoolRenames, TEAM_ANSWER_ALIASES,
    "Use the year the tournament ended. School names and listed aliases count.");
  const series = (id, text, records, windows, sources) => awardWindows(league, id, text, yearlyAwards(records), windows, sources);
  const collegeAwards = (id, windows) => {
    const record = COLLEGE_AWARDS[id];
    const awardRows = record[division].map(([start, end, names]) => [start, end, ...names]);
    return awardWindows(league, `${league}-${id}`, record.prompt(group), awardRows, windows,
      [`${COLLEGE_AWARD_SOURCE_ROOT}/${division}/${record.path}`], { hint: record.hint });
  };
  const coach = (windows) => series(`${league}-title-coach`, `Name a coach who won an NCAA Division I ${group} basketball title`,
    titleRows.map(([year, , , name]) => [year, name]), windows, source);
  const naismith = (type, windows) => series(`${league}-naismith-${type.toLowerCase()}`,
    `Name a Naismith ${type} of the Year in ${group} college basketball`, OTHER_DATED_RECORDS[`${division}Naismith${type}`], windows, ["https://naismithtrophy.com/winners/"]);
  const leaders = (activity, windows, page) => series(`${league}-${activity.toLowerCase()}-leader`,
    `Name a player who led NCAA Division I ${group} basketball in ${activity === "Scoring" ? "points" : "rebounds"} per game in a season`,
    OTHER_DATED_RECORDS[`${division}${activity}`], windows, [
      `https://s3.amazonaws.com/fs.ncaa.org/Docs/stats/${division === "men" ? "m" : "w"}_basketball_RB/D1.pdf#page=${page}`,
      ...(division === "women" && activity === "Scoring" ? ["https://seminoles.com/news/2025/3/25/womens-basketball-latson-timpson-set-single-season-records-in-season-finale"] : []),
    ]);
  const champion = (windows) => team(`${league}-championship-winner`, `Name an NCAA Division I ${group} basketball champion`, titleRows, [1], windows);
  const runner = (windows) => team(`${league}-championship-runner-up`, `Name a team that lost the NCAA Division I ${group} basketball title game`, rows, [2], windows);
  const finalist = (windows) => team(`${league}-championship-finalist`, `Name a team that reached the NCAA Division I ${group} basketball title game`, rows, [1, 2], windows);

  if (division === "men") return [
    ...champion([[1939, 1960], [1945, 1977], [1950, 1979], [1975, 1999], [1985, 2008], [1995, 2026]]),
    ...runner([[1939, 1962], [1950, 1970], [1960, 1980], [1970, 1990], [1980, 2003], [1990, 2010], [2000, 2026]]),
    ...finalist([[1966, 1979], [1995, 2005], [2010, 2026]]),
    ...coach([[1939, 1960], [1945, 1977], [1960, 1985], [1975, 1999], [1990, 2015], [2000, 2026]]),
    ...collegeAwards("ap-coach-of-the-year", [[2001, 2019], [2010, 2026]]),
    ...collegeAwards("ncaa-tournament-mop", [[2000, 2019], [2010, 2026]]),
    ...naismith("Player", [[1990, 2005], [2010, 2026]]),
    ...leaders("Scoring", [[1982, 2004], [2006, 2026]], 40),
    ...leaders("Rebounds", [[2007, 2026]], 44),
  ];

  return [
    ...champion([[1982, 2024], [1985, 2026]]),
    ...runner([[1985, 2008], [1982, 2009], [1989, 2019], [2001, 2026]]),
    ...finalist([[1982, 1996], [1988, 2003], [1994, 2008], [2000, 2016], [2007, 2026]]),
    ...coach([[1982, 2025], [1985, 2026]]),
    ...collegeAwards("ap-coach-of-the-year", [[2001, 2026]]),
    ...collegeAwards("ncaa-tournament-mop", [[2000, 2019], [2000, 2026]]),
    ...naismith("Player", [[1990, 2009], [1995, 2018], [1998, 2021], [2007, 2026]]),
    ...naismith("Coach", [[1990, 2018], [2003, 2026]]),
    ...leaders("Scoring", [[1982, 2004], [1991, 2011], [1998, 2021], [2007, 2026]], 27),
    ...leaders("Rebounds", [[1982, 2004], [1990, 2009], [1995, 2018], [2000, 2021], [2007, 2026]], 29),
  ];
}

function wnbaDatedQuestions() {
  const wnba = (id, prompt, names, source) => datedQuestion("wnba", `wnba-${id}`, prompt, names, [source]);
  const series = (id, text, rows, windows, sources) => awardWindows("wnba", `wnba-${id}`, text, yearlyAwards(rows), windows, sources);
  const finals = LEAGUE_SEASON_DATA.wnba;
  const champions = "https://www.wnba.com/all-time-wnba-champions";
  return [
    ...dateTeamQuestions("wnba", "wnba-finals-franchise", "Name a franchise that reached the WNBA Finals", finals, [1, 2],
      [[1997, 2026]], [champions], { "San Antonio Silver Stars": "Las Vegas Aces" }, {}, "A franchise counts once. Current and historical names count."),
    ...series("finals-mvp", "Name a WNBA Finals MVP", finals.map(([year, , , name]) => [year, name]),
      [[2002, 2020], [2008, 2026], [1997, 2026]], [champions]),
    ...series("regular-season-mvp", "Name a WNBA regular-season MVP", finals.map(([year, , , , name]) => [year, name]),
      [[1997, 2023], [1999, 2026]], [WNBA_MVP_HISTORY, "https://www.wnba.com/history"]),
    ...series("rookie", "Name a WNBA Rookie of the Year", OTHER_DATED_RECORDS.wnbaRookie,
      [[1998, 2012], [2005, 2020], [2012, 2026]], ["https://www.wnba.com/news/miles-named-2026-rookie-of-the-year"]),
    ...series("improved", "Name a WNBA Most Improved Player", OTHER_DATED_RECORDS.wnbaImproved,
      [[2000, 2014], [2005, 2020], [2011, 2026]], ["https://www.wnba.com/webview/news/shepard-named-2026-most-improved-player"]),
    ...series("draft", "Name a No. 1 WNBA draft pick", OTHER_DATED_RECORDS.wnbaDraft,
      [[1997, 2011], [2012, 2026]], ["https://www.wnba.com/draft/2026", "https://www.wnba.com/news/college-draft-pick-history-2026"]),
    ...series("all-rookie", "Name a player selected to the WNBA All-Rookie Team", OTHER_DATED_RECORDS.wnbaAllRookie,
      [[2005, 2007], [2008, 2010], [2011, 2013], [2014, 2016], [2017, 2019], [2020, 2022]], ["https://www.wnba.com/history-all-rookie-teams"]),
    ...series("all-rookie", "Name a player selected to the WNBA All-Rookie Team", OTHER_DATED_RECORDS.wnbaAllRookie,
      [[2023, 2026]], ["https://www.wnba.com/history-all-rookie-teams", "https://storm.wnba.com/news/dominique-malonga-named-to-2025-wnba-all-rookie-ream", "https://storm.wnba.com/news/flaujae-johnson-named-to-2026-wnba-all-rookie-team"]),
    wnba("defense", "Name a WNBA Defensive Player of the Year from 1997 through 2026.", [
      "Tamika Catchings", "A'ja Wilson", "Sheryl Swoopes", "Brittney Griner", "Sylvia Fowles", "Lisa Leslie", "Candace Parker", "Angel Reese",
      "Napheesa Collier", "Lauren Jackson", "Teresa Weatherspoon", "Yolanda Griffith", "Alana Beard", "Natasha Howard", "Debbie Black", "Alanna Smith",
    ], "https://www.wnba.com/news/reese-named-2026-defensive-player-of-the-year"),
    wnba("sixth-player", "Name a WNBA Sixth Player of the Year from 2007 through 2026.", [
      "Jonquel Jones", "Kelsey Plum", "Dearica Hamby", "DeWanna Bonner", "Tiffany Hayes", "Allie Quigley", "Renee Montgomery", "Candice Wiggins",
      "Alysha Clark", "Brionna Jones", "Plenette Pierson", "Jantel Lavender", "Riquna Williams", "Sugar Rodgers", "Naz Hillmon", "Janelle Salaün",
    ], "https://www.wnba.com/webview/news/janelle-salaun-named-sixth-player-of-the-year"),
    wnba("coach", "Name a WNBA Coach of the Year from 1997 through 2026.", [
      "Cheryl Reeve", "Becky Hammon", "Bill Laimbeer", "Michael Cooper", "Van Chancellor", "Sandy Brondello", "Stephanie White", "Mike Thibault",
      "Brian Agler", "Dan Hughes", "Curt Miller", "James Wade", "Nicki Collen", "Marianne Stanley", "Natalie Nakase", "Carol Ross", "John Whisenant",
      "Marynell Meadors", "Suzie McConnell-Serio",
    ], "https://www.wnba.com/webview/news/reeve-named-2026-coach-of-the-year"),
    wnba("anniversary", "Name a player the WNBA selected to its W25 anniversary team in 2021.", [
      "Diana Taurasi", "Sue Bird", "Lisa Leslie", "Candace Parker", "Breanna Stewart", "Maya Moore", "Sheryl Swoopes", "Brittney Griner",
      "Cynthia Cooper", "Tamika Catchings", "Nneka Ogwumike", "Tina Charles", "Elena Delle Donne", "Becky Hammon", "Lauren Jackson", "Sylvia Fowles",
      "Tina Thompson", "Lindsay Whalen", "Katie Smith", "Seimone Augustus", "Yolanda Griffith", "Angel McCoughtry", "Swin Cash", "Cappie Pondexter", "Ticha Penicheiro",
    ], "https://www.wnba.com/news/wnba-continues-celebration-of-landmark-25th-season-names-greatest-players-in-league-history-the-w25"),
  ];
}

function expandDatedTrivia(previousHistory) {
  const nba = nbaRecordQuestions();
  nba.champions = nbaFinalsQuestions();
  nba["team-alignment"] = nbaAlignmentQuestions();
  const leagueReplacements = { "college-men": collegeDatedQuestions("men"), "college-women": collegeDatedQuestions("women"), wnba: wnbaDatedQuestions() };

  for (const [category, [dataKey, slug, windows]] of Object.entries(NBA_DATED_ARCHIVES)) {
    const example = previousHistory.find(question => question.league === "nba" && question.category === category && question.prompt.includes(" from "));
    const text = example.prompt.split(" from ")[0];
    const newWindows = awardWindows("nba", category, text, yearlyAwards(NBA_DATED_RECORDS[dataKey]), windows, [`https://www.nba.com/news/${slug}`]);
    nba[category] = [...newWindows, ...(nba[category] ?? [])];
  }

  const history = previousHistory.map(question => {
    if (!needsDatedReplacement(question)) return question;
    const questions = question.league === "nba" ? nba[question.category] : leagueReplacements[question.league];
    const next = questions?.shift();
    if (!next) throw new Error(`Missing replacement for ${question.prompt}`);
    return next;
  });
  if ([...Object.values(nba), ...Object.values(leagueReplacements)].some(questions => questions.length)) {
    throw new Error("Unused dated question replacements");
  }
  const short = history.find(needsDatedReplacement);
  if (short) throw new Error(`Fewer than ${DATED_ANSWER_MINIMUM} dated answers: ${short.prompt}`);
  if (new Set(history.map(question => question.prompt)).size !== history.length) throw new Error("Duplicate trivia prompts");
  return history;
}
