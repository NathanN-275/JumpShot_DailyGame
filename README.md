# Jumpshot

A responsive basketball trivia arcade game covering the NBA, men's and women's college basketball, and the WNBA. Everyone gets the same seven questions each day, with a new set at midnight Eastern. Players can retry until an answer is accepted or the 25-second clock expires. Accepted answers score 10, 25, 50, 100, or 200 points based on their assigned tier.

## Play locally

Open `dist/index.html` in a browser, or serve `dist/` with any static file server. The daily attempt and personal best are stored in that browser's local storage.

Run `python3 art/draw_sprites.py` to regenerate the original player and crowd artwork.

Each daily game opens with two NBA player-name prompts, followed by five randomly selected trivia questions. Each of the four leagues has an equal chance on each draw, and a question cannot repeat within a game. The daily question set is shared across players. Versus draws a fresh set for every match. Open the Sources tab for the main references or see [SOURCES.md](SOURCES.md) for detailed source notes.

Playable prompts with an explicit date or season accept at least 15 distinct answers. Recaps saved before this expansion still show the original questions and answer lists.

Run `node --test` to check answer matching, scoring, and daily question selection. The [full question list](docs/trivia-question-bank.md) shows every NBA, college, and WNBA prompt.

## Versus arcade

The [versus plan](docs/versus-plan.md) describes online matchmaking, bot fallback, steals, and mobile play. GitHub Pages still hosts `dist/`; a Cloudflare Worker and Durable Objects run the live matches.

For local development, run `npm install`, `npm run bank`, `npx wrangler dev --local --port 8787 --var FRONTEND_ORIGIN:http://localhost:8000`, and `python3 -m http.server 8000 --directory dist`. Open `http://localhost:8000/`. The versus page automatically uses the local Worker on localhost and the deployed Worker elsewhere.

The Worker endpoint is configured in `dist/versus-config.js`. To publish backend changes, run `npm run deploy:worker` while signed into Cloudflare. The Worker data is generated from the existing daily question bank; the daily game's public scripts still expose those answers to anyone inspecting the site, so versus is intended as casual play.
