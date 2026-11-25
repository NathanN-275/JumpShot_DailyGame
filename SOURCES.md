# Basketball answer-bank sources

The [complete question list](docs/trivia-question-bank.md) links every playable prompt to its answer source. Older curated NBA lists that do not store a citation on each answer link to the reference documented for that category. The game assigns scoring tiers.

The answer bank uses these NBA history and statistics references:

- [NBA all-time three-point leaders](https://www.nba.com/stats/alltime-leaders?StatCategory=FG3M)
- [Historical player season totals](https://github.com/sumitrodatta/bball-reference-datasets/blob/master/Data/Player%20Totals.csv), compiled from Basketball Reference. Jumpshot uses only NBA regular-season data through 2025–26. League-wide totals and single-season records use the combined row for players who changed teams midseason. Team-tenure prompts count games from the rows for the named team.
- [NBA regular-season and Finals records, 2026–27 NBA Guide](https://cdn.nba.com/manage/2026/10/2026-27-NBA-Guide_v2.pdf)
- [Every player to score 70 or more in an NBA game](https://www.nba.com/news/every-70-point-game-in-nba-history)
- [NBA players to win at least 3 MVP awards](https://www.nba.com/news/nba-players-with-at-least-3-mvps)
- [NBA Defensive Player of the Year winners](https://www.nba.com/news/history-defensive-player-of-the-year-winners)
- [Top players with multiple NBA championships](https://www.nba.com/news/top-10-players-with-multiple-championships)
- [NBA players with multiple scoring titles](https://www.nba.com/news/nba-players-with-multiple-scoring-titles)
- [Most triple-doubles in NBA history](https://www.nba.com/news/most-triple-doubles-in-nba-history)
- [Players who averaged a triple-double for a season](https://www.nba.com/news/nuggets-nikola-jokic-averages-triple-double-for-season)
- [NBA Finals MVP winners](https://www.nba.com/news/history-finals-mvp-winners)
- [NBA Rookie of the Year winners](https://www.nba.com/news/history-rookie-of-the-year-winners)
- [NBA Sixth Man of the Year winners](https://www.nba.com/news/history-sixth-man-of-the-year-winners)
- [NBA Most Improved Player winners](https://www.nba.com/news/history-most-improved-award-winners)
- [NBA Slam Dunk Contest winners](https://www.nba.com/news/history-slam-dunk-contest)
- [NBA Three-Point Contest winners](https://www.nba.com/news/history-3-point-contest)
- [NBA champions by season](https://www.nba.com/news/history-nba-champions)
- [NBA team alignment for 2026–27](https://www.nba.com/news/nba-rosters-set-for-2026-27-regular-season)
- [NBA draft history](https://www.nba.com/news/history-draft)
- [NBA regular-season MVP winners](https://www.nba.com/news/history-mvp-award-winners)
- [NBA All-Star Game MVPs](https://www.nba.com/news/history-all-star-game-mvp)
- [NBA All-Star Skills Challenge winners](https://www.nba.com/news/history-nba-skills-challenge)
- [NBA Finals single-game records, 2026–27 NBA Guide](https://cdn.nba.com/manage/2026/10/2026-27-NBA-Guide_v2.pdf)
- [NBA single-game playoff scoring leaders](https://www.nba.com/news/most-points-scored-nba-playoff-game)
- [Recorded NBA quadruple-doubles](https://www.nba.com/news/starting-5-oct-18-2023)
- [NBA Cup championship games and All-NBA Cup teams](https://www.nba.com/news/history-emirates-nba-cup-winners-index)
- [Players with 8,000 rebounds and 1,000 made threes](https://www.statmuse.com/nba/ask/players-with-8000-rebounds-1000-3-pointers-in-nba-history), using the 2025–26 season cutoff.
- [Player directory snapshot from nba_api](https://github.com/swar/nba_api/blob/master/src/nba_api/stats/library/data.py), dated October 21, 2026. Jumpshot keeps names and active status for the letter prompts.

Tier choices are game values. Player-name prompts keep curated headliners at Dunk and cap Half Court at 10% of answers. The rest start in Jumpshot and 3 Pointer, ranked by familiarity, active status, career threes, and a stable tie break. The most familiar third of the Jumpshot group moves to Layup, rounded to the nearest whole answer. Historical prompts use curated lists or filter the career three-point totals. Year ranges for season awards and Finals refer to the calendar year the season ended.

## Men's and women's college basketball

- [NCAA Division I men's championship history](https://www.ncaa.com/history/basketball-men/d1) for champions, runners-up, and title-winning coaches through 2026.
- [NCAA Division I women's championship history and title counts](https://www.ncaa.com/news/basketball-women/article/2026-04-05/schools-most-di-womens-basketball-national-championships) for champions, runners-up, and title-winning coaches through 2026.
- [Naismith Trophy winners](https://naismithtrophy.com/winners/) for the men's and women's national player and coach awards.
- [Men's NCAA Division I records](https://s3.amazonaws.com/fs.ncaa.org/Docs/stats/m_basketball_RB/D1.pdf) and [women's NCAA Division I records](https://s3.amazonaws.com/fs.ncaa.org/Docs/stats/w_basketball_RB/D1.pdf) for season scoring and rebounding leaders. The [Florida State season summary](https://seminoles.com/news/2025/3/25/womens-basketball-latson-timpson-set-single-season-records-in-season-finale) confirms Ta’Niya Latson's name and scoring record.

### College basketball accolades

The [Sports Reference Awards and Honors Index](https://www.sports-reference.com/cbb/awards/) is the starting point for the award records below. Year ranges are inclusive and use the year the season ended. Repeat honorees count once per question, and co-winners count as separate answers.

| Accolade | Men's answer source | Women's answer source |
| --- | --- | --- |
| AP First Team All-America | [Sports Reference 2014–2019](https://www.sports-reference.com/cbb/awards/men/ap-all-america-2010-2019.html), [Sports Reference 2020–2026](https://www.sports-reference.com/cbb/awards/men/ap-all-america-2020-2029.html), [2012 AP First Team](https://www.latimes.com/sports/la-xpm-2012-mar-26-la-sp-0327-newswire-20120327-story.html), [2013 AP First Team](https://hokiesports.com/news/2013/04/1/green-named-third-team-ap-all-america) | [Sports Reference 2012–2019](https://www.sports-reference.com/cbb/awards/women/ap-all-america-2010-2019.html), [Sports Reference 2020–2026](https://www.sports-reference.com/cbb/awards/women/ap-all-america-2020-2029.html) |
| National AP Coach of the Year | [Sports Reference men's AP Coach of the Year](https://www.sports-reference.com/cbb/awards/men/ap-coy.html) | [Sports Reference women's AP Coach of the Year](https://www.sports-reference.com/cbb/awards/women/ap-coy.html) |
| NCAA Tournament Most Outstanding Player | [Sports Reference men's tournament MOP](https://www.sports-reference.com/cbb/awards/men/ncaa-mop.html) | [Sports Reference women's tournament MOP](https://www.sports-reference.com/cbb/awards/women/ncaa-mop.html) |

Additional checks for those answer tables:

- Women's AP First Team selections and the six-player 2022 team. [2020 AP report](https://www.spokesman.com/stories/2020/mar/19/sabrina-ionescu-headlines-ap-all-america-womens-ba/), [2021 AP report](https://www.mprnews.org/story/2021/03/17/uconn-frosh-paige-bueckers-leads-womens-ap-allamerica-team), [2022 AP report](https://abc17news.com/sports/ap-national-sports/2022/03/16/ap-all-america-team-includes-milestone-for-kentuckys-howard-2/), [Stanford's 2022 season review](https://gostanford.com/news/2022/04/18/2021-22-season-in-review-7), [2024 AP announcement](https://apnews.com/article/841e1167b81725b919e309ff1da2e988), [2026 AP announcement](https://apnews.com/article/8ea2e1062c77b55da2830d9ef7cc1997).
- Men's AP First Team selections in 2025. [AP announcement](https://apnews.com/article/881a4bca44508d878dc22b4ede7ad5d6).
- National AP coaching awards, including the 2011 women's and 2025 men's ties. [Drake Athletics on 2008 winner Keno Davis](https://godrakebulldogs.com/news/2026/1/17/mens-basketball-bulldogs-fall-to-flames-on-the-road-74-67.aspx), [Stanford Athletics on the 2011 tie](https://gostanford.com/news/2011/04/02/tara-vanderveer-one-of-three-named-associated-press-coach-of-the-year), [AP on the 2025 men's tie](https://apnews.com/article/1e4d079d3caaab71ad3d9d6848f6f7de), [AP on 2026 women's winner Shea Ralph](https://apnews.com/article/6b5dbbdc1e68ae4ac5fa9fb8c03dfb13), [Nebraska Athletics on 2026 men's winner Fred Hoiberg](https://huskers.com/news/2026/04/03/hoiberg-named-ap-national-coach-of-the-year).
- The 2026 men's NCAA Tournament Most Outstanding Player. [AP championship recap](https://apnews.com/article/806339fe73ae4e8d62d69e24c85dcc79).

## WNBA

- [All-time WNBA champions, runners-up, and Finals MVPs](https://www.wnba.com/all-time-wnba-champions).
- [WNBA regular-season MVP history](https://www.wnba.com/history-mvp), with [the league timeline](https://www.wnba.com/history) for 2025 and 2026.
- [WNBA Finals MVP history](https://www.wnba.com/history-wnba-finals-mvp).
- [WNBA career points, rebounds, and assists leaders entering 2026](https://www.wnba.com/webview/news/all-time-milestones-points-rebounds-assists).
- [WNBA draft history](https://www.wnba.com/draft/2026), [All-Rookie teams](https://www.wnba.com/history-all-rookie-teams), and [the W25 anniversary team](https://www.wnba.com/news/wnba-continues-celebration-of-landmark-25th-season-names-greatest-players-in-league-history-the-w25).
- The [question list](docs/trivia-question-bank.md#wnba-25) links the official WNBA award releases and the 2025 and 2026 All-Rookie team announcements alongside the corresponding prompts.
