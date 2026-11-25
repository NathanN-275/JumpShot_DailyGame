// AP postseason first teams, keyed by the calendar year the season ended.
const AP_FIRST_TEAMS = {
  men: {
    2012: ["Anthony Davis", "Draymond Green", "Jared Sullinger", "Thomas Robinson", "Doug McDermott"],
    2013: ["Trey Burke", "Otto Porter Jr.", "Victor Oladipo", "Doug McDermott", "Kelly Olynyk"],
    2014: ["Jabari Parker", "Russ Smith", "Sean Kilpatrick", "Shabazz Napier", "Doug McDermott"],
    2015: ["Frank Kaminsky", "Willie Cauley-Stein", "Jerian Grant", "Jahlil Okafor", "D'Angelo Russell"],
    2016: ["Tyler Ulis", "Malcolm Brogdon", "Denzel Valentine", "Buddy Hield", "Brice Johnson"],
    2017: ["Caleb Swanigan", "Lonzo Ball", "Justin Jackson", "Josh Hart", "Frank Mason III"],
    2018: ["Deandre Ayton", "Devonte' Graham", "Jalen Brunson", "Marvin Bagley III", "Trae Young"],
    2019: ["Cassius Winston", "Grant Williams", "RJ Barrett", "Ja Morant", "Zion Williamson"],
    2020: ["Luka Garza", "Markus Howard", "Myles Powell", "Obi Toppin", "Payton Pritchard"],
    2021: ["Ayo Dosunmu", "Cade Cunningham", "Corey Kispert", "Jared Butler", "Luka Garza"],
    2022: ["JD Notae", "Johnny Davis", "Keegan Murray", "Kofi Cockburn", "Ochai Agbaji"],
    2023: ["Brandon Miller", "Jalen Wilson", "Marcus Sasser", "Trayce Jackson-Davis", "Zach Edey"],
    2024: ["Dalton Knecht", "Jamal Shead", "RJ Davis", "Tristen Newton", "Zach Edey"],
    2025: ["Braden Smith", "Cooper Flagg", "Johni Broome", "Mark Sears", "Walter Clayton Jr."],
    2026: ["AJ Dybantsa", "Cameron Boozer", "Darius Acuff Jr.", "JT Toppin", "Yaxel Lendeborg"],
  },
  women: {
    2012: ["Alyssa Thomas", "Brittney Griner", "Elena Delle Donne", "Nneka Ogwumike", "Skylar Diggins-Smith"],
    2013: ["Brittney Griner", "Chiney Ogwumike", "Elena Delle Donne", "Odyssey Sims", "Skylar Diggins-Smith"],
    2014: ["Alyssa Thomas", "Breanna Stewart", "Chiney Ogwumike", "Kayla McBride", "Odyssey Sims"],
    2015: ["Amanda Zahui B.", "Breanna Stewart", "Jewell Loyd", "Nina Davis", "Tiffany Mitchell"],
    2016: ["A'ja Wilson", "Breanna Stewart", "Kelsey Mitchell", "Moriah Jefferson", "Rachel Banham"],
    2017: ["A'ja Wilson", "Brionna Jones", "Katie Lou Samuelson", "Kelsey Plum", "Napheesa Collier"],
    2018: ["A'ja Wilson", "Asia Durr", "Katie Lou Samuelson", "Sabrina Ionescu", "Victoria Vivians"],
    2019: ["Asia Durr", "Megan Gustafson", "Napheesa Collier", "Sabrina Ionescu", "Teaira McCowan"],
    2020: ["Sabrina Ionescu", "Ruthy Hebard", "Lauren Cox", "Rhyne Howard", "Megan Walker"],
    2021: ["Paige Bueckers", "Aliyah Boston", "Dana Evans", "Rhyne Howard", "NaLyssa Smith"],
    2022: ["Aliyah Boston", "Caitlin Clark", "Haley Jones", "Naz Hillmon", "NaLyssa Smith", "Rhyne Howard"],
    2023: ["Aliyah Boston", "Angel Reese", "Caitlin Clark", "MacKenzie Holmes", "Maddy Siegrist"],
    2024: ["Caitlin Clark", "Cameron Brink", "Hannah Hidalgo", "JuJu Watkins", "Paige Bueckers"],
    2025: ["Hannah Hidalgo", "JuJu Watkins", "Lauren Betts", "Madison Booker", "Paige Bueckers"],
    2026: ["Azzi Fudd", "Lauren Betts", "Madison Booker", "Mikayla Blakes", "Sarah Strong"],
  },
};

const AP_FIRST_TEAM_HEADLINERS = {
  men: ["Anthony Davis", "Draymond Green", "Victor Oladipo", "Buddy Hield", "D'Angelo Russell",
    "Zion Williamson", "Ja Morant", "Jalen Brunson", "Trae Young", "Cade Cunningham", "Lonzo Ball",
    "Cooper Flagg", "AJ Dybantsa", "Cameron Boozer", "Zach Edey", "Brandon Miller", "Keegan Murray"],
  women: ["A'ja Wilson", "Breanna Stewart", "Brittney Griner", "Elena Delle Donne", "Skylar Diggins-Smith",
    "Sabrina Ionescu", "Paige Bueckers", "Kelsey Plum", "Napheesa Collier", "Aliyah Boston",
    "Caitlin Clark", "Angel Reese", "JuJu Watkins", "Cameron Brink", "Sarah Strong"],
};

const AP_FIRST_TEAM_WINDOWS = [[2012, 2016], [2017, 2021], [2022, 2026]];
const PREVIOUS_AP_FIRST_TEAM_WINDOWS = [[2021, 2022], [2023, 2024], [2025, 2026]];

const COLLEGE_AWARDS = {
  "ap-coach-of-the-year": {
    path: "ap-coy.html",
    prompt: (division) => `Name a coach who won national AP Coach of the Year in ${division} college basketball`,
    hint: "Co-winners count. Use the year the season ended.",
    men: [
      [2001, 2009, ["Roy Williams", "Bill Self", "Tony Bennett", "Tubby Smith", "Bruce Weber",
        "Ben Howland", "Phil Martelli", "Matt Doherty", "Keno Davis"]],
      [2010, 2019, ["John Calipari", "Jim Boeheim", "Bill Self", "Mark Few", "Tony Bennett", "Jim Larrañaga",
        "Chris Beard", "Mike Brey", "Gregg Marshall", "Frank Haith"]],
      [2020, 2026, ["Rick Pitino", "Bruce Pearl", "Juwan Howard", "Kelvin Sampson", "Shaka Smart",
        "Fred Hoiberg", "Tommy Lloyd", "Anthony Grant"]],
    ],
    women: [
      [2001, 2009, ["Geno Auriemma", "Muffet McGraw", "Brenda Frese", "Sylvia Hatchell", "Gail Goestenkors",
        "Joanne Palombo-McCallie", "Joe Curl"]],
      [2010, 2019, ["Geno Auriemma", "Kim Mulkey", "Muffet McGraw", "Tara VanDerveer", "Sue Semrau",
        "Katie Meier", "Connie Yori"]],
      [2020, 2026, ["Dawn Staley", "Kim Mulkey", "Cori Close", "Brenda Frese", "Shea Ralph", "Teri Moren"]],
    ],
  },
  "ncaa-tournament-mop": {
    path: "ncaa-mop.html",
    prompt: (division) => `Name a Most Outstanding Player from the ${division} NCAA basketball tournament`,
    hint: "Use the national Final Four award. Regional awards do not count.",
    men: [
      [2000, 2009, ["Carmelo Anthony", "Joakim Noah", "Shane Battier", "Mario Chalmers", "Emeka Okafor",
        "Mateen Cleaves", "Corey Brewer", "Juan Dixon", "Sean May", "Wayne Ellington"]],
      [2010, 2019, ["Anthony Davis", "Kemba Walker", "Donte DiVincenzo", "Tyus Jones", "Shabazz Napier",
        "Kyle Singler", "Kyle Guy", "Ryan Arcidiacono", "Joel Berry II", "Luke Hancock"]],
      [2021, 2026, ["Walter Clayton Jr.", "Ochai Agbaji", "Jared Butler", "Tristen Newton", "Adama Sanogo", "Elliot Cadeau"]],
    ],
    women: [
      [2000, 2009, ["Diana Taurasi", "Candace Parker", "Swin Cash", "Tina Charles", "Ruth Riley", "Shea Ralph",
        "Sophia Young-Malcolm", "Laura Harper"]],
      [2010, 2019, ["Breanna Stewart", "A'ja Wilson", "Maya Moore", "Brittney Griner", "Arike Ogunbowale",
        "Chloe Jackson", "Danielle Adams"]],
      [2021, 2026, ["Angel Reese", "Aliyah Boston", "Kamilla Cardoso", "Azzi Fudd", "Lauren Betts", "Haley Jones"]],
    ],
  },
};

const COLLEGE_AWARD_ALIASES = {
  "Asia Durr": ["AD Durr", "A.D. Durr"],
  "Darius Acuff Jr.": ["Darius Acuff", "Acuff"],
  "Frank Mason III": ["Frank Mason", "Mason"],
  "Joel Berry II": ["Joel Berry", "Berry"],
  "Joanne Palombo-McCallie": ["Joanne McCallie", "Joanne P. McCallie", "McCallie"],
  "Otto Porter Jr.": ["Otto Porter", "Porter"],
  "Skylar Diggins-Smith": ["Skylar Diggins", "Diggins"],
  "Sophia Young-Malcolm": ["Sophia Young", "Young"],
  "Walter Clayton Jr.": ["Walter Clayton", "Clayton"],
};

const COLLEGE_AWARD_TIERS = ["dunk", "layup", "jumpshot", "three", "half"];
const COLLEGE_AWARD_SOURCE_ROOT = "https://www.sports-reference.com/cbb/awards";

function collegeAwardAnswers(names) {
  return names.map((name, index) => [
    name,
    COLLEGE_AWARD_TIERS[Math.floor(index * COLLEGE_AWARD_TIERS.length / names.length)],
    COLLEGE_AWARD_ALIASES[name] ?? [],
  ]);
}

function apFirstTeamQuestion(division, start, end) {
  const honors = new Map();
  for (let year = start; year <= end; year++) {
    for (const name of AP_FIRST_TEAMS[division][year]) {
      honors.set(name, (honors.get(name) ?? 0) + 1);
    }
  }
  const headliners = new Set(AP_FIRST_TEAM_HEADLINERS[division]);
  const names = [...honors.keys()].sort((a, b) =>
    Number(headliners.has(b)) - Number(headliners.has(a)) || honors.get(b) - honors.get(a) || a.localeCompare(b));

  const sourceRoot = `${COLLEGE_AWARD_SOURCE_ROOT}/${division}/ap-all-america`;
  const sources = [];
  if (start < 2020) sources.push(`${sourceRoot}-2010-2019.html`);
  if (end >= 2020) sources.push(`${sourceRoot}-2020-2029.html`);
  if (division === "men" && start <= 2013) {
    sources.push("https://www.latimes.com/sports/la-xpm-2012-mar-26-la-sp-0327-newswire-20120327-story.html");
    sources.push("https://hokiesports.com/news/2013/04/1/green-named-third-team-ap-all-america");
  }
  if (division === "women" && start <= 2022 && end >= 2022) {
    sources.push("https://abc17news.com/sports/ap-national-sports/2022/03/16/ap-all-america-team-includes-milestone-for-kentuckys-howard-2/");
  }

  return {
    league: `college-${division}`,
    category: `college-${division}-ap-all-america-${start}-${end}`,
    prompt: `Name an AP First Team All-American in ${division}'s college basketball from ${start} through ${end}.`,
    hint: "Use the AP's postseason First Team. Years refer to the end of each season.",
    source: sources[0],
    sources,
    answers: collegeAwardAnswers(names),
  };
}

const PREVIOUS_AP_FIRST_TEAM_QUESTIONS = ["men", "women"].flatMap((division) =>
  PREVIOUS_AP_FIRST_TEAM_WINDOWS.map(([start, end]) => apFirstTeamQuestion(division, start, end)),
);

// Each answer list contains the distinct honorees in its inclusive date range.
// Names are ordered roughly from most familiar to least familiar for scoring.
const COLLEGE_AWARD_QUESTIONS = ["men", "women"].flatMap((division) => {
  const league = `college-${division}`;
  const divisionName = `${division}'s`;
  return [
    ...AP_FIRST_TEAM_WINDOWS.map(([start, end]) => apFirstTeamQuestion(division, start, end)),
    ...Object.entries(COLLEGE_AWARDS).flatMap(([award, record]) => record[division].map(([start, end, names]) => ({
      league,
      category: `${league}-${award}-${start}-${end}`,
      prompt: `${record.prompt(divisionName)} from ${start} through ${end}.`,
      hint: record.hint,
      source: `${COLLEGE_AWARD_SOURCE_ROOT}/${division}/${record.path}`,
      answers: collegeAwardAnswers(names),
    }))),
  ];
});
