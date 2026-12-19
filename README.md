# Chess Themes

Userscript that gives chess.com full themes: site colors, board squares and highlights, piece sets, fonts, backgrounds, glass panels, background effects and custom sounds.

- Script: `chess-themes.user.js` (single file, no dependencies)
- Install: open the raw URL in Tampermonkey / Violentmonkey:
  `https://raw.githubusercontent.com/aalexmeup/chess-themes/main/chess-themes.user.js`
- Open the panel: 🎨 button bottom-right, or **Alt+T**

## Fair play (read before changing anything)
The script is **cosmetic only**: CSS + its own panel. It never reads the position, moves, clocks or opponent, never clicks or moves on the board, and never changes behaviour based on the game. Don't add anything that does (eval bars, threat highlights, our own sounds triggered by what happens in the game, auto-anything). Custom sounds are fine only because chess.com itself decides when to play them; we just swap the file. That is what gets accounts closed. Cosmetic restyling like this is the same thing popular theme extensions do.

## How it works
chess.com is built on CSS variables, so a theme mostly overrides them with `!important`:

| Part | How |
|---|---|
| Site colors | `--color-bg-*`, `--color-text-*`, `--color-border-*`, `--color-transparent-white-N` (dark-mode overlays → theme text color at N%), `--globalSiteBackground`, `--theme-background-color/-image`. Set on `html` **and** on nested `.dark-mode` / `.light-mode` wrappers (chess.com wraps player bars in their own `div.dark-mode`) |
| Accent | chess.com's green scale `--color-green-200/300/400` (primary buttons, brand). Win/success colors are pinned back to green |
| Board | `wc-chess-board.board` background → `repeating-conic-gradient(dark 0 25%, light 0 50%)` at `25% 25%` (a8 = light). Coordinates: `.coordinate-light` (label on a light square, uses the dark color) / `.coordinate-dark`. `.highlight` = last move/selected, `.hint` / `.capture-hint` = move dots |
| Pieces | `.piece.wp` … `.piece.bk` `background-image` (chess.com hard-codes these URLs, the `--theme-piece-set-*` vars alone don't work). Images hot-linked from jsDelivr, lila pinned to a commit (`PIECE_CDN`) |
| Fonts | Google Fonts `<link>`; text → `--font-family-system` + body, headings → `--font-family-heading` + `h1, h2, h3, [class*=cc-heading]` (sidebar `h2` links excluded). Icon font `--font-family-icons` is never touched |
| Effects | One `<canvas>` with `z-index:-1` as first child of `body`: it is painted **behind** the page content, so it shows only through the background and see-through panels, never over the board. ~30 fps, paused in hidden tabs, off with *reduce motion* |
| Sounds | chess.com reads `--theme-sound-set-<webm\|ogg\|mp3\|wav>-<event>` **once at page load** (`getComputedStyle(html)`), XHR-loads the first format that is set and decodes it with Web Audio. We set the mp3 slot and blank the other three. The board uses 12 events: `move-self move-opponent capture castle move-check promote premove illegal game-start game-end tenseconds notify`. chess.com still decides *when* to play them; we only pick the file. Lichess packs come from raw.githubusercontent (pinned commit; jsDelivr 403s a few files like `nes/Capture`). Own files: IndexedDB `chess-themes` → `files`, played via `blob:` URLs with `#.mp3` appended (chess.com ignores URLs that don't look like .mp3). Changes need a page reload, because chess.com only reads sounds at load |
| Panel | Shadow DOM (`#chess-themes-panel`), key events stopped so typing doesn't trigger chess.com shortcuts |

Storage (`localStorage` on chess.com): `chess-themes-settings` (`theme: off | p:<preset id> | m:<own id>`, `fx`, `button`, `soundPack: theme | site | <pack>`, `sounds: {<event>: pack | site | silent | lila:<pack>/<Name> | file:<id> | url:<https>}`), `chess-themes-mine` (own themes), `chess-themes-presets` (cached `themes.json`, refreshed at most every 10 min).

## Making themes
Easiest: 🎨 → **Create / edit** (starts from the current theme, previews live) → **Save as my theme**. Share with **Copy theme code** (`CTH1:` + base64 JSON); others paste it under Themes → *Add pasted theme*.

To ship a preset to every device: **Copy JSON for themes.json**, paste it into the `themes` list in `themes.json`, commit, push. Devices pick it up within ~10 minutes, no script update needed. A preset in `themes.json` with the same `id` as a built-in one replaces it.

| Field | Meaning |
|---|---|
| `id` | `a-z 0-9 _ -`, unique, don't change it later |
| `name` | Card title (max 30) |
| `base` | `dark` / `light`: how chess.com's dark-only overlays and shadows are mapped |
| `colors.bg / paper / text` | Page background / panels (alpha allowed: `#22100acc` = see-through) / text |
| `colors.accent / onAccent / link` | Replaces chess.com green / text on it / links |
| `board.light / dark` | Squares (omit both = keep the user's chess.com board) |
| `board.highlight / hint / glow` | Last-move highlight / move-dot color / glow around the board in the accent color |
| `board.image` | Optional https image for the whole board instead of flat squares |
| `pieces` | Lichess set name (see list in the script, `PIECE_SETS`) or omit for the user's chess.com pieces |
| `font / headFont` | Google Fonts family names |
| `bgImage` | CSS gradient(s) or an https image URL |
| `effect` | `none snow stars embers fireflies petals matrix bubbles` |
| `sounds` | Lichess sound pack used when Sounds → *Follow theme*: `standard piano nes sfx futuristic robot lisp woodland thud` |
| `glass` | Blur behind panels |

Everything from codes and `themes.json` goes through `normTheme()`: hex colors only, font names `[A-Za-z0-9 ]`, backgrounds must be gradients or https URLs. A theme can't inject CSS or HTML.

## Releasing
Bump `@version` and `VERSION` in the script, commit, push. Tampermonkey updates from `@updateURL`.

## Testing without your own browser
A headless Chromium with a throwaway profile, driven over the DevTools protocol, injects the script with `Page.addScriptToEvaluateOnNewDocument` and takes screenshots. chess.com's `/analysis`, `/` and `/puzzles` work logged out.

## Credits
Piece sets and sound packs are from [lichess.org](https://github.com/lichess-org/lila/blob/master/COPYING.md) and are hot-linked, not copied into this repo. Authors and licenses are listed in lila's `COPYING.md`. Many are CC BY-NC-SA or GPL, so this is for personal, non-commercial use. Built-in presets: Nothing, Ice, Synthwave, Forest, Ember, Sakura, Paper, Matrix.
