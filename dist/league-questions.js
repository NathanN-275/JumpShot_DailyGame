// Curated historical championship data used to build the expanded basketball bank.
// NCAA championship histories and WNBA official history/leader pages are listed in SOURCES.md.
const LEAGUE_SEASON_DATA = {
  "college-men": [
    [1939, "Oregon", "Ohio State", "Howard Hobson"], [1940, "Indiana", "Kansas", "Branch McCracken"],
    [1941, "Wisconsin", "Washington State", "Bud Foster"], [1942, "Stanford", "Dartmouth", "Everett Dean"],
    [1943, "Wyoming", "Georgetown", "Everett Shelton"], [1944, "Utah", "Dartmouth", "Vadal Peterson"],
    [1945, "Oklahoma State", "NYU", "Henry Iba"], [1946, "Oklahoma State", "North Carolina", "Henry Iba"],
    [1947, "Holy Cross", "Oklahoma", "Doggie Julian"], [1948, "Kentucky", "Baylor", "Adolph Rupp"],
    [1949, "Kentucky", "Oklahoma A&M", "Adolph Rupp"], [1950, "CCNY", "Bradley", "Nat Holman"],
    [1951, "Kentucky", "Kansas State", "Adolph Rupp"], [1952, "Kansas", "St. John's", "Phog Allen"],
    [1953, "Indiana", "Kansas", "Branch McCracken"], [1954, "La Salle", "Bradley", "Ken Loeffler"],
    [1955, "San Francisco", "La Salle", "Phil Woolpert"], [1956, "San Francisco", "Iowa", "Phil Woolpert"],
    [1957, "North Carolina", "Kansas", "Frank McGuire"], [1958, "Kentucky", "Seattle", "Adolph Rupp"],
    [1959, "California", "West Virginia", "Pete Newell"], [1960, "Ohio State", "California", "Fred Taylor"],
    [1961, "Cincinnati", "Ohio State", "Ed Jucker"], [1962, "Cincinnati", "Ohio State", "Ed Jucker"],
    [1963, "Loyola Chicago", "Cincinnati", "George Ireland"], [1964, "UCLA", "Duke", "John Wooden"],
    [1965, "UCLA", "Michigan", "John Wooden"], [1966, "UTEP", "Kentucky", "Don Haskins"],
    [1967, "UCLA", "Dayton", "John Wooden"], [1968, "UCLA", "North Carolina", "John Wooden"],
    [1969, "UCLA", "Purdue", "John Wooden"], [1970, "UCLA", "Jacksonville", "John Wooden"],
    [1971, "UCLA", "Villanova", "John Wooden"], [1972, "UCLA", "Florida State", "John Wooden"],
    [1973, "UCLA", "Memphis", "John Wooden"], [1974, "NC State", "Marquette", "Norm Sloan"],
    [1975, "UCLA", "Kentucky", "John Wooden"], [1976, "Indiana", "Michigan", "Bob Knight"],
    [1977, "Marquette", "North Carolina", "Al McGuire"], [1978, "Kentucky", "Duke", "Joe Hall"],
    [1979, "Michigan State", "Indiana State", "Jud Heathcote"], [1980, "Louisville", "UCLA", "Denny Crum"],
    [1981, "Indiana", "North Carolina", "Bob Knight"], [1982, "North Carolina", "Georgetown", "Dean Smith"],
    [1983, "NC State", "Houston", "Jim Valvano"], [1984, "Georgetown", "Houston", "John Thompson"],
    [1985, "Villanova", "Georgetown", "Rollie Massimino"], [1986, "Louisville", "Duke", "Denny Crum"],
    [1987, "Indiana", "Syracuse", "Bob Knight"], [1988, "Kansas", "Oklahoma", "Larry Brown"],
    [1989, "Michigan", "Seton Hall", "Steve Fisher"], [1990, "UNLV", "Duke", "Jerry Tarkanian"],
    [1991, "Duke", "Kansas", "Mike Krzyzewski"], [1992, "Duke", "Michigan", "Mike Krzyzewski"],
    [1993, "North Carolina", "Michigan", "Dean Smith"], [1994, "Arkansas", "Duke", "Nolan Richardson"],
    [1995, "UCLA", "Arkansas", "Jim Harrick"], [1996, "Kentucky", "Syracuse", "Rick Pitino"],
    [1997, "Arizona", "Kentucky", "Lute Olson"], [1998, "Kentucky", "Utah", "Tubby Smith"],
    [1999, "UConn", "Duke", "Jim Calhoun"], [2000, "Michigan State", "Florida", "Tom Izzo"],
    [2001, "Duke", "Arizona", "Mike Krzyzewski"], [2002, "Maryland", "Indiana", "Gary Williams"],
    [2003, "Syracuse", "Kansas", "Jim Boeheim"], [2004, "UConn", "Georgia Tech", "Jim Calhoun"],
    [2005, "North Carolina", "Illinois", "Roy Williams"], [2006, "Florida", "UCLA", "Billy Donovan"],
    [2007, "Florida", "Ohio State", "Billy Donovan"], [2008, "Kansas", "Memphis", "Bill Self"],
    [2009, "North Carolina", "Michigan State", "Roy Williams"], [2010, "Duke", "Butler", "Mike Krzyzewski"],
    [2011, "UConn", "Butler", "Jim Calhoun"], [2012, "Kentucky", "Kansas", "John Calipari"],
    [2013, "Louisville", "Michigan", "Rick Pitino"], [2014, "UConn", "Kentucky", "Kevin Ollie"],
    [2015, "Duke", "Wisconsin", "Mike Krzyzewski"], [2016, "Villanova", "North Carolina", "Jay Wright"],
    [2017, "North Carolina", "Gonzaga", "Roy Williams"], [2018, "Villanova", "Michigan", "Jay Wright"],
    [2019, "Virginia", "Texas Tech", "Tony Bennett"], [2021, "Baylor", "Gonzaga", "Scott Drew"],
    [2022, "Kansas", "North Carolina", "Bill Self"], [2023, "UConn", "San Diego State", "Dan Hurley"],
    [2024, "UConn", "Purdue", "Dan Hurley"], [2025, "Florida", "Houston", "Todd Golden"],
    [2026, "Michigan", "UConn", "Dusty May"],
  ],
  "college-women": [
    [1982, "Louisiana Tech", "Cheyney", "Sonja Hogg"], [1983, "USC", "Louisiana Tech", "Linda Sharp"],
    [1984, "USC", "Tennessee", "Linda Sharp"], [1985, "Old Dominion", "Georgia", "Marianne Stanley"],
    [1986, "Texas", "USC", "Jody Conradt"], [1987, "Tennessee", "Louisiana Tech", "Pat Summitt"],
    [1988, "Louisiana Tech", "Auburn", "Sonja Hogg"], [1989, "Tennessee", "Auburn", "Pat Summitt"],
    [1990, "Stanford", "Auburn", "Tara VanDerveer"], [1991, "Tennessee", "Virginia", "Pat Summitt"],
    [1992, "Stanford", "Western Kentucky", "Tara VanDerveer"], [1993, "Texas Tech", "Ohio State", "Marsha Sharp"],
    [1994, "North Carolina", "Louisiana Tech", "Sylvia Hatchell"], [1995, "UConn", "Tennessee", "Geno Auriemma"],
    [1996, "Tennessee", "Georgia", "Pat Summitt"], [1997, "Tennessee", "Old Dominion", "Pat Summitt"],
    [1998, "Tennessee", "Louisiana Tech", "Pat Summitt"], [1999, "Purdue", "Duke", "Carolyn Peck"],
    [2000, "UConn", "Tennessee", "Geno Auriemma"], [2001, "Notre Dame", "Purdue", "Muffet McGraw"],
    [2002, "UConn", "Oklahoma", "Geno Auriemma"], [2003, "UConn", "Tennessee", "Geno Auriemma"],
    [2004, "UConn", "Tennessee", "Geno Auriemma"], [2005, "Baylor", "Michigan State", "Kim Mulkey"],
    [2006, "Maryland", "Duke", "Brenda Frese"], [2007, "Tennessee", "Rutgers", "Pat Summitt"],
    [2008, "Tennessee", "Stanford", "Pat Summitt"], [2009, "UConn", "Louisville", "Geno Auriemma"],
    [2010, "UConn", "Stanford", "Geno Auriemma"], [2011, "Texas A&M", "Notre Dame", "Gary Blair"],
    [2012, "Baylor", "Notre Dame", "Kim Mulkey"], [2013, "UConn", "Louisville", "Geno Auriemma"],
    [2014, "UConn", "Notre Dame", "Geno Auriemma"], [2015, "UConn", "South Carolina", "Geno Auriemma"],
    [2016, "UConn", "Syracuse", "Geno Auriemma"], [2017, "South Carolina", "Mississippi State", "Dawn Staley"],
    [2018, "Notre Dame", "Mississippi State", "Muffet McGraw"], [2019, "Baylor", "Notre Dame", "Kim Mulkey"],
    [2021, "Stanford", "Arizona", "Tara VanDerveer"], [2022, "South Carolina", "UConn", "Dawn Staley"],
    [2023, "LSU", "Iowa", "Kim Mulkey"], [2024, "South Carolina", "Iowa", "Dawn Staley"],
    [2025, "UConn", "South Carolina", "Geno Auriemma"], [2026, "UCLA", "South Carolina", "Cori Close"],
  ],
  wnba: [
    [1997, "Houston Comets", "New York Liberty", "Cynthia Cooper", "Cynthia Cooper"],
    [1998, "Houston Comets", "Phoenix Mercury", "Cynthia Cooper", "Cynthia Cooper"],
    [1999, "Houston Comets", "New York Liberty", "Cynthia Cooper", "Yolanda Griffith"],
    [2000, "Houston Comets", "New York Liberty", "Cynthia Cooper", "Sheryl Swoopes"],
    [2001, "Los Angeles Sparks", "Charlotte Sting", "Lisa Leslie", "Lisa Leslie"],
    [2002, "Los Angeles Sparks", "New York Liberty", "Lisa Leslie", "Sheryl Swoopes"],
    [2003, "Detroit Shock", "Los Angeles Sparks", "Ruth Riley", "Lauren Jackson"],
    [2004, "Seattle Storm", "Connecticut Sun", "Betty Lennox", "Lisa Leslie"],
    [2005, "Sacramento Monarchs", "Connecticut Sun", "Yolanda Griffith", "Sheryl Swoopes"],
    [2006, "Detroit Shock", "Sacramento Monarchs", "Deanna Nolan", "Lisa Leslie"],
    [2007, "Phoenix Mercury", "Detroit Shock", "Cappie Pondexter", "Lauren Jackson"],
    [2008, "Detroit Shock", "San Antonio Silver Stars", "Katie Smith", "Candace Parker"],
    [2009, "Phoenix Mercury", "Indiana Fever", "Diana Taurasi", "Diana Taurasi"],
    [2010, "Seattle Storm", "Atlanta Dream", "Lauren Jackson", "Lauren Jackson"],
    [2011, "Minnesota Lynx", "Atlanta Dream", "Seimone Augustus", "Tamika Catchings"],
    [2012, "Indiana Fever", "Minnesota Lynx", "Tamika Catchings", "Tina Charles"],
    [2013, "Minnesota Lynx", "Atlanta Dream", "Maya Moore", "Candace Parker"],
    [2014, "Phoenix Mercury", "Chicago Sky", "Diana Taurasi", "Maya Moore"],
    [2015, "Minnesota Lynx", "Indiana Fever", "Sylvia Fowles", "Elena Delle Donne"],
    [2016, "Los Angeles Sparks", "Minnesota Lynx", "Candace Parker", "Nneka Ogwumike"],
    [2017, "Minnesota Lynx", "Los Angeles Sparks", "Sylvia Fowles", "Sylvia Fowles"],
    [2018, "Seattle Storm", "Washington Mystics", "Breanna Stewart", "Breanna Stewart"],
    [2019, "Washington Mystics", "Connecticut Sun", "Emma Meesseman", "Elena Delle Donne"],
    [2020, "Seattle Storm", "Las Vegas Aces", "Breanna Stewart", "A'ja Wilson"],
    [2021, "Chicago Sky", "Phoenix Mercury", "Kahleah Copper", "Jonquel Jones"],
    [2022, "Las Vegas Aces", "Connecticut Sun", "Chelsea Gray", "A'ja Wilson"],
    [2023, "Las Vegas Aces", "New York Liberty", "A'ja Wilson", "Breanna Stewart"],
    [2024, "New York Liberty", "Minnesota Lynx", "Jonquel Jones", "A'ja Wilson"],
    [2025, "Las Vegas Aces", "Phoenix Mercury", "A'ja Wilson", "A'ja Wilson"],
    [2026, "Golden State Valkyries", "Atlanta Dream", "Gabby Williams", "A'ja Wilson"],
  ],
};

const LEAGUE_QUESTION_SOURCES = {
  "college-men": "https://www.ncaa.com/history/basketball-men/d1",
  "college-women": "https://www.ncaa.com/news/basketball-women/article/2026-04-05/schools-most-di-womens-basketball-national-championships",
  wnba: "https://www.wnba.com/all-time-wnba-champions",
};
const WNBA_MVP_HISTORY = "https://www.wnba.com/history-mvp";

const TEAM_ANSWER_ALIASES = {
  "UConn": ["Connecticut"],
  "NC State": ["North Carolina State", "N.C. State"],
  "Loyola Chicago": ["Loyola (Ill.)", "Loyola University Chicago"],
  "UTEP": ["Texas Western"],
  "USC": ["Southern California"],
};

const PLAYER_ANSWER_ALIASES = {
  "A'ja Wilson": ["A’ja Wilson"],
};

function leagueQuestionWindows(league, rows, field, windows, label) {
  const column = { champion: 1, runnerUp: 2, coach: 3, finalsMvp: 3, seasonMvp: 4 }[field];
  const popularity = new Map();
  for (const row of rows) {
    if (row[column]) popularity.set(row[column], (popularity.get(row[column]) ?? 0) + 1);
  }
  return windows.map(([start, end, previousStart, previousEnd]) => {
    const names = [...new Set(rows.filter(row => row[0] >= start && row[0] <= end).map(row => row[column]).filter(Boolean))]
      .sort((left, right) => (popularity.get(right) ?? 0) - (popularity.get(left) ?? 0) || left.localeCompare(right));
    const tiers = ["dunk", "layup", "jumpshot", "three", "half"];
    const answers = names.map((name, index) => {
      const bucket = Math.min(tiers.length - 1, Math.floor(index * tiers.length / names.length));
      const aliases = TEAM_ANSWER_ALIASES[name] ?? PLAYER_ANSWER_ALIASES[name] ?? [];
      return [name, tiers[bucket], aliases];
    });
    const leagueName = league === "college-men" ? "NCAA men's basketball" : league === "college-women" ? "NCAA women's basketball" : "WNBA";
    const leagueArticle = league === "wnba" ? "a" : "an";
    const fieldName = field === "champion" ? "champion" : field === "runnerUp" ? "runner-up" : field === "coach" ? "championship-winning coach" : field === "finalsMvp" ? "Finals MVP" : "regular-season MVP";
    const promptFor = (firstYear, lastYear) => field === "coach"
      ? `Name a coach who won ${leagueArticle} ${leagueName} title from ${firstYear} through ${lastYear}.`
      : `Name ${leagueArticle} ${leagueName} ${fieldName} from ${firstYear} through ${lastYear}.`;
    return {
      league,
      category: `${league}-${field}-${start}-${end}`,
      prompt: promptFor(start, end),
      previousPrompt: previousStart && promptFor(previousStart, previousEnd),
      hint: `Historical ${label} from ${start} through ${end}.`,
      source: field === "seasonMvp" ? WNBA_MVP_HISTORY : LEAGUE_QUESTION_SOURCES[league],
      sources: field === "seasonMvp" && end >= 2025 ? [WNBA_MVP_HISTORY, "https://www.wnba.com/history"] : undefined,
      team: field === "champion" || field === "runnerUp",
      answers,
    };
  });
}

const MEN_DECADES = [[1939, 1949], [1950, 1959], [1960, 1969], [1970, 1979], [1980, 1989], [1990, 1999], [2000, 2009], [2010, 2019], [2020, 2026]];

// Optional third and fourth years identify the old wording in saved Daily games.
const WOMEN_CHAMPION_WINDOWS = [
  [1982, 1987, 1982, 1986], [1985, 1991, 1987, 1991], [1992, 1996],
  [1994, 2001, 1997, 2001], [2001, 2007, 2002, 2006], [2006, 2012, 2007, 2011],
  [2011, 2018, 2012, 2016], [2016, 2021, 2017, 2021], [2021, 2026, 2022, 2026],
];
const WOMEN_RUNNER_UP_WINDOWS = [
  [1982, 1986], [1986, 1992, 1987, 1991], [1992, 1996], [1997, 2001],
  [2001, 2006, 2002, 2006], [2006, 2011, 2007, 2011], [2012, 2017, 2012, 2016],
  [2016, 2022, 2017, 2021], [2019, 2026, 2022, 2026],
];
const WNBA_CHAMPION_WINDOWS = [
  [1997, 2005, 1997, 2001], [2002, 2007, 2002, 2006], [2007, 2012, 2007, 2011],
  [2010, 2016, 2012, 2016], [2016, 2021, 2017, 2021], [2020, 2026, 2022, 2026],
];
const WNBA_RUNNER_UP_WINDOWS = [
  [1997, 2004, 1997, 2001], [2001, 2006, 2002, 2006], [2006, 2011, 2007, 2011],
  [2012, 2017, 2012, 2016], [2017, 2021], [2022, 2026],
];
const WNBA_FINALS_MVP_WINDOWS = [
  [1997, 2005, 1997, 2001], [2002, 2006], [2007, 2011],
  [2012, 2016], [2016, 2021, 2017, 2021], [2021, 2026, 2022, 2026],
];
const WNBA_SEASON_MVP_WINDOWS = [[1997, 2003], [2004, 2010], [2011, 2017], [2017, 2026, 2018, 2026]];

const WNBA_LEADERS_2026 = [
  { category: "career-points", prompt: "Name a WNBA top-10 career scorer entering the 2026 season.", names: ["Diana Taurasi", "Tina Charles", "DeWanna Bonner", "Tina Thompson", "Tamika Catchings", "Nneka Ogwumike", "Candice Dupree", "Cappie Pondexter", "Sue Bird", "Candace Parker"] },
  { category: "career-rebounds", prompt: "Name a WNBA top-10 career rebounder entering the 2026 season.", names: ["Tina Charles", "Sylvia Fowles", "Candace Parker", "Rebekkah Brunson", "Tamika Catchings", "Lisa Leslie", "Nneka Ogwumike", "DeWanna Bonner", "Candice Dupree", "Tina Thompson"] },
  { category: "career-assists", prompt: "Name a WNBA top-10 career assist leader entering the 2026 season.", names: ["Sue Bird", "Courtney Vandersloot", "Ticha Penicheiro", "Diana Taurasi", "Lindsay Whalen", "Chelsea Gray", "Alyssa Thomas", "Skylar Diggins", "Natasha Cloud", "Becky Hammon"] },
];

const LEAGUE_HISTORY_QUESTIONS = [
  ...leagueQuestionWindows("college-men", LEAGUE_SEASON_DATA["college-men"], "champion", MEN_DECADES, "men's championship history"),
  ...leagueQuestionWindows("college-men", LEAGUE_SEASON_DATA["college-men"], "runnerUp", MEN_DECADES, "men's championship history"),
  ...leagueQuestionWindows("college-men", LEAGUE_SEASON_DATA["college-men"], "coach", MEN_DECADES.slice(1, 8), "men's championship history"),
  ...leagueQuestionWindows("college-women", LEAGUE_SEASON_DATA["college-women"], "champion", WOMEN_CHAMPION_WINDOWS, "women's championship history"),
  ...leagueQuestionWindows("college-women", LEAGUE_SEASON_DATA["college-women"], "runnerUp", WOMEN_RUNNER_UP_WINDOWS, "women's championship history"),
  ...leagueQuestionWindows("college-women", LEAGUE_SEASON_DATA["college-women"], "coach", WOMEN_CHAMPION_WINDOWS.slice(1, 8), "women's championship history"),
  ...leagueQuestionWindows("wnba", LEAGUE_SEASON_DATA.wnba, "champion", WNBA_CHAMPION_WINDOWS, "WNBA championship history"),
  ...leagueQuestionWindows("wnba", LEAGUE_SEASON_DATA.wnba, "runnerUp", WNBA_RUNNER_UP_WINDOWS, "WNBA championship history"),
  ...leagueQuestionWindows("wnba", LEAGUE_SEASON_DATA.wnba, "finalsMvp", WNBA_FINALS_MVP_WINDOWS, "WNBA Finals MVP history"),
  ...leagueQuestionWindows("wnba", LEAGUE_SEASON_DATA.wnba, "seasonMvp", WNBA_SEASON_MVP_WINDOWS, "WNBA regular-season MVP history"),
  ...WNBA_LEADERS_2026.map(({ category, prompt, names }) => ({
    league: "wnba", category: `wnba-${category}`, prompt,
    hint: "WNBA career leaders entering the 2026 season.",
    source: "https://www.wnba.com/webview/news/all-time-milestones-points-rebounds-assists",
    answers: names.map((name, index) => [name, ["dunk", "layup", "jumpshot", "three", "half"][Math.min(4, Math.floor(index / 2))], PLAYER_ANSWER_ALIASES[name] ?? []]),
  })),
];
