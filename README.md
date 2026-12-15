# BG27 Tile Go

A four-colour connect-five tile game for the browser: you against up to three AI players.

- Each player has 15 tiles (pink, green, orange, blue).
- Lay one tile per turn, touching the side of a tile already down (not diagonal-only).
- First to five in a row wins (diagonals optional in Settings).
- If all tiles are down with no winner, players move one of their own tiles per turn (board must stay connected); 20 rounds, then a draw.

Open `index.html` in any browser. No build step, no dependencies.

Settings (gear icon): light/dark/auto theme, AI speed (relaxed 3s, normal 2s, quick 1s per move), threat warnings,
and next-game options (your colour, 2–4 players, AI strength, who starts, diagonals, end-game rule).
Rules and an illustrated guide are under the ? icon.

## Help guide screenshots

The How to play guide uses real screenshots of the game (`help/*-light.webp` and `help/*-dark.webp`, swapped with the theme).
After changing the design, regenerate them with `node tools/help-shots.cjs` (Playwright + Chromium), which sets up each
position, captures it in both themes and updates `help/sizes.json`; copy the new sizes into `SHOT_SIZE` in `index.html`.
