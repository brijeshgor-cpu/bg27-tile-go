# BG27 Tile Go

A four-colour connect-five tile game for the browser: you against up to three AI players.

- Each player has 15 tiles (pink, green, orange, blue).
- Lay one tile per turn, touching the side of a tile already down (not diagonal-only).
- First to five in a row wins the round (diagonals optional in Settings) and scores 10 points.
- First to 30 points wins the match (10, 20, 30 or 50 in Settings). A draw scores nothing; the start passes to the next player each round.
- The game opens on a main menu: Continue, New match, How to play, Settings.
- If all tiles are down with no winner, players move one of their own tiles per turn (board must stay connected); 20 rounds, then a draw.

Open `index.html` in any browser. No build step, no dependencies.

Settings (gear icon): light/dark/auto theme, AI speed (relaxed 3s, normal 2s, quick 1s per move), threat warnings,
and next-game options (your colour, 2–4 players, AI strength, who starts, diagonals, end-game rule).
Rules and an illustrated guide are under the ? icon.

## Help guide screenshots

The How to play guide uses real screenshots of the game (`help/*-light.webp` and `help/*-dark.webp`, swapped with the theme).
After changing the design, regenerate them with `node tools/help-shots.cjs` (Playwright + Chromium), which sets up each
position, captures it in both themes and updates `help/sizes.json`; copy the new sizes into `SHOT_SIZE` in `index.html`.

## Add to your Home Screen

Open https://brijeshgor-cpu.github.io/bg27-tile-go/ and:
- **iPhone / iPad (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** menu ⋮ → Add to Home screen (or Install app).

It opens full-screen like an app. On the first visit (online) everything is saved to the device, including the help screenshots and font, so it then plays fully offline: the AI runs on the device. The menu shows "Saved on this device: plays offline" once that's done. Icons are built by `node tools/make-icons.cjs`.
