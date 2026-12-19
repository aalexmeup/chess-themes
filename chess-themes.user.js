// ==UserScript==
// @name         Chess Themes
// @namespace    chess-themes
// @version      1.1.0
// @description  Full themes for chess.com: site colors, board, pieces, fonts, backgrounds and effects. Cosmetic only — never reads or touches the game.
// @match        https://www.chess.com/*
// @run-at       document-start
// @inject-into  page
// @grant        none
// @homepageURL  https://github.com/aalexmeup/chess-themes
// @updateURL    https://raw.githubusercontent.com/aalexmeup/chess-themes/main/chess-themes.user.js
// @downloadURL  https://raw.githubusercontent.com/aalexmeup/chess-themes/main/chess-themes.user.js
// ==/UserScript==

/*
 * FAIR-PLAY RULE for anyone editing this file: this script is CSS + its own panel only.
 * It must never read the position, moves, clocks or the opponent, never click or move
 * anything on the board, and never change behaviour based on the game. Keep it that way.
 */
(function () {
  'use strict';
  if (window.__chessThemes) return;
  window.__chessThemes = true;

  const VERSION = '1.1.0';
  const REPO_RAW = 'https://raw.githubusercontent.com/aalexmeup/chess-themes/main/';
  const PIECE_CDN = 'https://cdn.jsdelivr.net/gh/lichess-org/lila@3780969d3963b849001e09d28c403aa509d0464c/public/piece/';

  // ---------- 0. Storage ----------
  const K = { set: 'chess-themes-settings', mine: 'chess-themes-mine', presets: 'chess-themes-presets' };
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* no storage: works until reload */ } };
  // theme: off | p:<id> (preset) | m:<id> (own); fx: on | off; button: on | off
  // soundPack: theme | site | <lichess pack>; sounds: { <event>: pack | site | silent | lila:<pack>/<Name> | file:<id> | url:<https> }
  const SET = Object.assign({ theme: 'p:nothing', fx: 'on', button: 'on', soundPack: 'theme', sounds: {} }, lsGet(K.set, {}));
  if (!SET.sounds || typeof SET.sounds !== 'object') SET.sounds = {};
  const saveSet = () => lsSet(K.set, SET);

  // ---------- 1. Piece sets (lichess open-source sets, hot-linked from jsDelivr) ----------
  const PIECE_SETS = ['alpha', 'anarcandy', 'caliente', 'california', 'cardinal', 'cburnett', 'celtic', 'chess7',
    'chessboart', 'chessnut', 'companion', 'cooke', 'disguised', 'dubrovny', 'fantasy', 'firi', 'fresca', 'gioco',
    'governor', 'horsey', 'icpieces', 'kiwen-suwi', 'kosal', 'leipzig', 'letter', 'maestro', 'merida',
    'minimal-warmth', 'monarchy', 'mpchess', 'papercut', 'pirouetti', 'pixel', 'reillycraig', 'rhosgfx',
    'riohacha', 'shahi-ivory-brown', 'shapes', 'spatial', 'staunty', 'tatiana', 'totoy'];
  const PIECE_EXT = { monarchy: 'webp' };
  const pieceUrl = (set, code) => `${PIECE_CDN}${set}/${code[0]}${code[1].toUpperCase()}.${PIECE_EXT[set] || 'svg'}`;
  const EFFECTS = ['none', 'snow', 'stars', 'embers', 'fireflies', 'petals', 'matrix', 'bubbles'];

  // ---------- 1b. Sounds ----------
  // chess.com reads --theme-sound-set-<format>-<event> once when the page loads and plays them itself, when IT
  // decides to. We only change which file it loads, the same way we change piece images. The board uses these 12.
  const SOUND_CDN = 'https://raw.githubusercontent.com/lichess-org/lila/3780969d3963b849001e09d28c403aa509d0464c/public/sound/'; // jsDelivr 403s a few of these files
  const SOUND_EVENTS = [['move-self', 'Your move'], ['move-opponent', 'Opponent move'], ['capture', 'Capture'], ['castle', 'Castling'],
    ['move-check', 'Check'], ['promote', 'Promotion'], ['premove', 'Premove'], ['illegal', 'Illegal move'],
    ['game-start', 'Game start'], ['game-end', 'Game end'], ['tenseconds', 'Low time'], ['notify', 'Notification']];
  const SOUND_PACKS = ['standard', 'piano', 'nes', 'sfx', 'futuristic', 'robot', 'lisp', 'woodland', 'thud'];
  const LILA_SOUNDS = ['Move', 'Capture', 'Check', 'Castles', 'Checkmate', 'Confirmation', 'Select', 'Error', 'OutOfBound',
    'GenericNotify', 'NewChallenge', 'LowTime', 'Victory', 'Defeat', 'Draw', 'Explosion', 'Berserk'];
  const OTHER_SOUNDS = ['energy3', 'failure2', 'gewonnen', 'guitar', 'no-go', 'ping', 'yeet']; // lila public/sound/other
  const lilaHas = (pack, n) => n === 'Castles' ? pack === 'lisp' : n === 'Select' ? pack === 'standard' :
    n === 'OutOfBound' ? !['thud', 'woodland'].includes(pack) : true;
  const PACK_MAP = { 'move-self': ['Move'], 'move-opponent': ['Move'], capture: ['Capture'], castle: ['Castles', 'Move'],
    'move-check': ['Check', 'Move'], promote: ['Move'], premove: ['Select', 'Move'], illegal: ['OutOfBound', 'Error'],
    'game-start': ['GenericNotify'], 'game-end': ['GenericNotify'], tenseconds: ['LowTime'], notify: ['GenericNotify'] };
  const lilaUrl = (pack, n) => `${SOUND_CDN}${pack}/${n}.mp3`;
  const lilaNames = pack => pack === 'other' ? OTHER_SOUNDS : LILA_SOUNDS.filter(n => lilaHas(pack, n));

  // ---------- 2. Built-in presets (themes.json on GitHub adds/overrides these) ----------
  const BUILTIN = [
    { id: 'nothing', name: 'Nothing', base: 'dark',
      colors: { bg: '#000000', paper: '#111111', text: '#f2f2f2', accent: '#d71921', onAccent: '#ffffff', link: '#ff4d55' },
      board: { light: '#e3e3e3', dark: '#3a3a3a', highlight: '#d71921', hint: '#000000', glow: false },
      pieces: 'pixel', font: 'Space Grotesk', headFont: 'Doto', sounds: 'sfx', effect: 'none', bgImage: 'radial-gradient(circle, #1c1c1c 1px, transparent 1.5px) 0 0 / 14px 14px' },
    { id: 'ice', name: 'Ice', base: 'dark',
      colors: { bg: '#0b1622', paper: '#12263acc', text: '#e3f3ff', accent: '#4fb8f0', onAccent: '#04121d', link: '#8fdcff' },
      board: { light: '#dceaf5', dark: '#6f93b0', highlight: '#7fd4ff', hint: '#0b1622', glow: true },
      pieces: 'cburnett', font: 'Nunito', headFont: 'Unbounded', effect: 'snow', glass: true,
      bgImage: 'radial-gradient(circle at 15% 0%, #1f5a80 0%, transparent 45%), radial-gradient(circle at 90% 100%, #183f63 0%, transparent 50%), linear-gradient(180deg, #0d1c2b, #0a1520)' },
    { id: 'synthwave', name: 'Synthwave', base: 'dark',
      colors: { bg: '#0d0221', paper: '#1a0b3acc', text: '#f6e9ff', accent: '#ff2a6d', onAccent: '#ffffff', link: '#05d9e8' },
      board: { light: '#7597de', dark: '#2b1055', highlight: '#ff2a6d', hint: '#05d9e8', glow: true },
      pieces: 'spatial', font: 'Outfit', headFont: 'Orbitron', sounds: 'futuristic', effect: 'stars', glass: true,
      bgImage: 'linear-gradient(180deg, #0d0221 0%, #261447 55%, #6a1b6e 100%)' },
    { id: 'forest', name: 'Forest', base: 'dark',
      colors: { bg: '#0f1a12', paper: '#18261bdd', text: '#e8f0e0', accent: '#8fbf5a', onAccent: '#0f1a12', link: '#c9e59a' },
      board: { light: '#f0d9b5', dark: '#b58863', highlight: '#cdd26a', hint: '#000000', glow: false },
      pieces: 'staunty', font: 'Lora', headFont: 'Cinzel', sounds: 'woodland', effect: 'fireflies', glass: true,
      bgImage: 'radial-gradient(ellipse at 50% 120%, #2a4a2a 0%, transparent 60%), linear-gradient(180deg, #0a120c, #132017)' },
    { id: 'ember', name: 'Ember', base: 'dark',
      colors: { bg: '#140804', paper: '#22100acc', text: '#ffeede', accent: '#ff7a1a', onAccent: '#1a0800', link: '#ffb36b' },
      board: { light: '#ecc9a0', dark: '#8a3b12', highlight: '#ffb000', hint: '#2a0c00', glow: true },
      pieces: 'cardinal', font: 'Rubik', headFont: 'Bebas Neue', effect: 'embers', glass: true,
      bgImage: 'radial-gradient(ellipse at 50% 110%, #5a1a04 0%, transparent 60%), #140804' },
    { id: 'sakura', name: 'Sakura', base: 'light',
      colors: { bg: '#fdf0f3', paper: '#fffafbdd', text: '#3a2230', accent: '#e05a8a', onAccent: '#ffffff', link: '#c2386d' },
      board: { light: '#fff4f6', dark: '#e8a5b8', highlight: '#ffd166', hint: '#3a2230', glow: false },
      pieces: 'california', font: 'Quicksand', headFont: 'Fredoka', sounds: 'piano', effect: 'petals', glass: true,
      bgImage: 'radial-gradient(circle at 80% 10%, #ffd6e2 0%, transparent 40%), linear-gradient(180deg, #fff5f8, #fbe3ea)' },
    { id: 'paper', name: 'Paper', base: 'light',
      colors: { bg: '#f3efe6', paper: '#fffdf8', text: '#24221f', accent: '#3b6ea5', onAccent: '#ffffff', link: '#2f5d8f' },
      board: { light: '#f1ece1', dark: '#9db4c0', highlight: '#f5d76e', hint: '#24221f', glow: false },
      pieces: 'merida', font: 'IBM Plex Sans', headFont: 'IBM Plex Serif', effect: 'none' },
    { id: 'matrix', name: 'Matrix', base: 'dark',
      colors: { bg: '#000a00', paper: '#021402dd', text: '#b8ffb8', accent: '#00ff41', onAccent: '#001a00', link: '#7dff9a' },
      board: { light: '#0f3d0f', dark: '#031a03', highlight: '#00ff41', hint: '#00ff41', glow: true },
      pieces: 'letter', font: 'JetBrains Mono', headFont: 'VT323', sounds: 'robot', effect: 'matrix', glass: true },
  ];

  // ---------- 3. Validation (theme codes and themes.json can never inject CSS) ----------
  const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
  const FONT = /^[A-Za-z0-9 ]{1,40}$/;
  const SAFE_BG = s => typeof s === 'string' && s.length < 1200 && !/[;{}<>\\"`]|url\(|expression|@import/i.test(s) &&
    /^((repeating-)?(linear|radial|conic)-gradient\(|#[0-9a-f]{3,8}\b|transparent|\s|,|[\w.%#()-]+|\/)+$/i.test(s);
  const SAFE_URL = s => typeof s === 'string' && /^https:\/\/[\w.-]+\/[\w./%~+-]*(\?[\w=&.%-]*)?$/i.test(s) && s.length < 500;
  const COLOR_KEYS = ['bg', 'paper', 'text', 'accent', 'onAccent', 'link'];
  const BOARD_KEYS = ['light', 'dark', 'highlight', 'hint'];

  function normTheme(t) {
    if (!t || typeof t !== 'object') return null;
    const id = String(t.id || '').toLowerCase();
    if (!/^[a-z0-9_-]{1,40}$/.test(id)) return null;
    const c = t.colors || {}, b = t.board || {};
    const out = { id, name: String(t.name || id).slice(0, 30), base: t.base === 'light' ? 'light' : 'dark', colors: {}, board: {} };
    for (const k of COLOR_KEYS) if (HEX.test(c[k] || '')) out.colors[k] = c[k];
    if (!out.colors.bg || !out.colors.text) return null;
    out.colors.paper = out.colors.paper || out.colors.bg;
    out.colors.accent = out.colors.accent || (out.base === 'dark' ? '#81b64c' : '#5d9948');
    for (const k of BOARD_KEYS) if (HEX.test(b[k] || '')) out.board[k] = b[k];
    out.board.glow = !!b.glow;
    if (SAFE_URL(b.image)) out.board.image = b.image;
    out.pieces = PIECE_SETS.includes(t.pieces) ? t.pieces : 'site';
    if (FONT.test(t.font || '')) out.font = t.font;
    if (FONT.test(t.headFont || '')) out.headFont = t.headFont;
    if (SAFE_URL(t.bgImage)) out.bgImage = t.bgImage; else if (SAFE_BG(t.bgImage)) out.bgImage = t.bgImage;
    out.effect = EFFECTS.includes(t.effect) ? t.effect : 'none';
    out.glass = !!t.glass;
    if (SOUND_PACKS.includes(t.sounds)) out.sounds = t.sounds;
    return out;
  }

  // ---------- 4. Theme list ----------
  let PRESETS = mergePresets(lsGet(K.presets, {}).themes);
  let MINE = (lsGet(K.mine, []) || []).map(normTheme).filter(Boolean);
  function mergePresets(remote) {
    const map = new Map(BUILTIN.map(t => [t.id, normTheme(t)]));
    if (Array.isArray(remote)) for (const r of remote) { const t = normTheme(r); if (t) map.set(t.id, t); }
    return [...map.values()];
  }
  function fetchPresets() {
    const cache = lsGet(K.presets, {});
    if (cache.at && Date.now() - cache.at < 10 * 60e3) return;
    fetch(REPO_RAW + 'themes.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !Array.isArray(j.themes)) return;
      lsSet(K.presets, { at: Date.now(), themes: j.themes });
      PRESETS = mergePresets(j.themes);
      apply(); if (panelOpen()) renderPanel();
    }).catch(() => {});
  }
  const findTheme = key => {
    if (!key || key === 'off') return null;
    const [kind, id] = [key.slice(0, 2), key.slice(2)];
    return (kind === 'm:' ? MINE : PRESETS).find(t => t.id === id) || null;
  };
  let DRAFT = null; // theme being edited: previewed live
  const curTheme = () => (DRAFT && normTheme(DRAFT)) || findTheme(SET.theme);

  // ---------- 5. CSS generation ----------
  const mix = (c, pct, other = 'transparent') => `color-mix(in srgb, ${c} ${pct}%, ${other})`;
  const hexA = h => h.length === 9 ? parseInt(h.slice(7), 16) / 255 : 1;
  const opaque = h => h.length === 9 ? h.slice(0, 7) : h;

  function themeCss(t) {
    const c = t.colors, b = t.board, dark = t.base === 'dark', I = ' !important';
    const text = c.text, paper = c.paper, bg = c.bg, acc = c.accent;
    const onAcc = c.onAccent || (dark ? '#000000' : '#ffffff');
    const link = c.link || acc;
    const shade = dark ? '#000000' : text; // what "darker" means on this theme
    const v = {
      '--theme-background-color': bg, '--globalSiteBackground': bg,
      '--theme-background-image': t.bgImage ? (SAFE_URL(t.bgImage) ? `url("${t.bgImage}")` : t.bgImage) : 'none',
      '--color-bg-primary': paper, '--color-bg-surface': paper,
      '--color-bg-opaque': mix(opaque(bg), 70, opaque(paper)), '--color-bg-opaque-lighter': opaque(paper),
      '--globalOverlayBackground': opaque(paper), '--color-bg-toaster': mix(opaque(paper), 85, text),
      '--color-bg-panel': mix(opaque(paper), 75), '--color-bg-overlay-board': mix(opaque(paper), 65),
      '--color-bg-gradient-modal': `linear-gradient(180deg, ${opaque(paper)} 0%, ${opaque(bg)} 100%)`,
      '--color-bg-secondary': mix(shade, dark ? 20 : 6), '--color-bg-secondary-alt': mix(shade, dark ? 20 : 6),
      '--color-bg-tertiary': mix(shade, dark ? 14 : 4), '--color-bg-quaternary': mix(shade, dark ? 18 : 5),
      '--color-bg-container-dark': mix(shade, dark ? 20 : 6), '--color-bg-item-hovered': mix(shade, dark ? 20 : 7),
      '--color-bg-subtle': mix(text, 10), '--color-bg-subtler': mix(text, 5), '--color-bg-subtlest': mix(text, 2),
      '--color-bg-input': mix(text, 8), '--color-bg-container-light': mix(text, 8),
      '--color-bg-subtle-hovered': mix(text, 14), '--color-bg-selected': mix(text, 40),
      '--color-bg-item-highlighted': mix(acc, 18), '--color-bg-neutral': mix(text, 72),
      '--globalAccentBackground': mix(text, 14), '--globalSecondaryAccentBackground': mix(text, 5),
      '--subtleButtonBackground': mix(text, 16),
      '--color-text-boldest': text, '--color-text-bolder': mix(text, 88), '--color-text-default': mix(text, 76),
      '--color-text-default-hovered': mix(text, 88), '--color-text-subtle': mix(text, 55),
      '--color-text-placeholder': mix(text, 42), '--color-text-inverse': opaque(bg), '--color-text-draw': mix(text, 72),
      '--globalColorThemeBlueToWhite': text, '--globalColorThemeBlueToMid': mix(text, 76),
      '--globalColorThemeBlueToMidHover': mix(text, 88), '--globalColorThemeBlueToHigh': mix(text, 88),
      '--globalColorThemeBlueToHighHover': text,
      '--color-border-bold': mix(text, 72), '--color-border-subtle': mix(text, 50), '--color-border-subtler': mix(text, 25),
      '--color-border-subtlest': mix(text, 5), '--color-border-default': mix(text, 10),
      '--color-border-default-hovered': mix(text, 25), '--color-border-active': mix(text, 40),
      '--color-border-opaque': mix(text, 22, opaque(paper)),
      '--color-text-link': link, '--color-text-link-hovered': mix(link, 70, '#ffffff'), '--color-text-info': link,
      '--color-green-200': mix(acc, 70, '#ffffff'), '--color-green-300': acc, '--color-green-400': mix(acc, 80, '#000000'),
      '--color-text-brand': acc, '--color-icon-brand': acc, '--color-border-selected': acc,
      // results keep their meaning whatever the accent is
      '--color-bg-win': '#81B64C', '--color-text-win': '#81B64C', '--color-border-win': '#81B64C',
      '--color-bg-success': '#81B64C', '--color-text-success': '#81B64C', '--color-border-success': '#81B64C',
      '--color-bg-progress-completed': '#81B64C',
    };
    for (const n of [2, 5, 8, 10, 14, 25, 40, 50, 65, 72, 85, 95]) v['--color-transparent-white-' + n] = mix(text, n);
    if (!dark) for (const n of [2, 5, 10, 14, 18, 20, 30]) v['--color-transparent-black-' + n] = mix(text, Math.round(n / 3));
    if (t.font) v['--font-family-system'] = `"${t.font}", -apple-system, "Segoe UI", system-ui, sans-serif`;
    if (t.headFont) v['--font-family-heading'] = `"${t.headFont}", "Chess Sans", sans-serif`;
    if (b.light && b.dark) {
      v['--theme-board-style-coordinate-color-light'] = b.light;
      v['--theme-board-style-coordinate-color-dark'] = b.dark;
    }
    if (b.highlight) {
      v['--theme-board-style-highlight-color'] = b.highlight;
      v['--color-board-square-selected'] = mix(b.highlight, 50);
    }

    let css = 'html, html.dark-mode, html.light-mode, html:root, html .dark-mode, html .light-mode {' + Object.entries(v).map(([k, x]) => `${k}: ${x}${I};`).join('') + '}\n';
    css += `html body.theme-background { background-color: ${bg}${I}; background-image: var(--theme-background-image)${I}; background-attachment: fixed${I}; }\n`;
    css += `html, body { color-scheme: ${dark ? 'dark' : 'light'}; }\n`;
    css += `[class*="cc-button-primary"] { color: ${onAcc}${I}; text-shadow: none${I}; --cc-text-color: ${onAcc}${I}; }\n`;
    if (!dark) css += `.sidebar-logo-image, .mobile-toolbar-logo { filter: invert(1) hue-rotate(180deg) brightness(.85)${I}; }\n`;
    css += `::selection { background: ${mix(acc, 45)}; }\n`;
    if (t.font) css += `body, input, textarea, select, button { font-family: var(--font-family-system)${I}; }\n`;
    if (t.headFont) css += `h1, h2:not([class*="sidebar"]), h3, [class*="cc-heading"] { font-family: var(--font-family-heading)${I}; }\n`;

    // Board
    if (b.image) css += `wc-chess-board.board { background-image: url("${b.image}")${I}; background-size: 100% 100%${I}; }\n`;
    else if (b.light && b.dark) css += `wc-chess-board.board { background-image: repeating-conic-gradient(${b.dark} 0 25%, ${b.light} 0 50%)${I}; background-size: 25% 25%${I}; background-repeat: repeat${I}; }\n`;
    if (b.light && b.dark) css += `wc-chess-board .coordinate-light { fill: ${b.dark}${I}; } wc-chess-board .coordinate-dark { fill: ${b.light}${I}; }\n`;
    if (b.highlight) css += `wc-chess-board .highlight { background-color: ${b.highlight}${I}; }\n`;
    if (b.hint) css += `wc-chess-board .hint { background: radial-gradient(${mix(b.hint, 35)} 19%, transparent 20%)${I}; } wc-chess-board .capture-hint { border-color: ${mix(b.hint, 35)}${I}; }\n`;
    if (b.glow) css += `wc-chess-board.board { box-shadow: 0 0 0 2px ${mix(acc, 55)}, 0 0 28px ${mix(acc, 45)}, 0 10px 40px rgba(0,0,0,.45)${I}; }\n`;
    // Pieces
    if (t.pieces !== 'site') {
      for (const col of 'wb') for (const p of 'pnbrqk') {
        const u = pieceUrl(t.pieces, col + p);
        css += `.piece.${col}${p}, .promotion-piece.${col}${p}, .captured-pieces-${col}${p}, [data-piece="${col}${p}"] { background-image: url("${u}")${I}; }\n`;
      }
      css += `wc-chess-board .piece { background-size: 100% 100%${I}; }\n`;
    }
    // Glass: translucent panels blur what is behind them
    if (t.glass || hexA(paper) < 1) css += `#sidebar-main-menu, .board-layout-sidebar > *, .cc-section, .cc-container, [class*="cc-container_"], .layout-column-two > *, .v5-section, .cc-popover { backdrop-filter: blur(14px) saturate(1.2); -webkit-backdrop-filter: blur(14px) saturate(1.2); }\n`;
    return css;
  }

  // ---------- 5b. Sound files and CSS ----------
  let FILES = []; const FILE_URLS = {}; // own uploads live in IndexedDB, played through blob: URLs
  let dbP = null;
  const idb = () => dbP || (dbP = new Promise((res, rej) => {
    const r = indexedDB.open('chess-themes', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const idbDo = (mode, fn) => idb().then(db => new Promise((res, rej) => {
    const tx = db.transaction('files', mode), r = fn(tx.objectStore('files'));
    tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error);
  }));
  function loadFiles() {
    return idbDo('readonly', st => st.getAll()).then(list => {
      list = list || [];
      FILES = list.map(f => ({ id: f.id, name: f.name }));
      for (const f of list) if (!FILE_URLS[f.id]) FILE_URLS[f.id] = URL.createObjectURL(f.blob);
      apply(); if (panelOpen() && tab === 'sounds') renderPanel();
    }).catch(() => {});
  }
  function effPack() {
    if (SET.soundPack === 'site') return null;
    if (SET.soundPack === 'theme') { const t = curTheme(); return (t && t.sounds) || null; }
    return SOUND_PACKS.includes(SET.soundPack) ? SET.soundPack : null;
  }
  function soundUrl(ev) {
    const v = String(SET.sounds[ev] || 'pack');
    if (v === 'site') return null;
    if (v === 'silent') return SOUND_CDN + 'Silence.mp3';
    if (v.startsWith('lila:')) {
      const [p, n] = v.slice(5).split('/');
      return (SOUND_PACKS.includes(p) && lilaNames(p).includes(n)) || (p === 'other' && OTHER_SOUNDS.includes(n)) ? lilaUrl(p, n) : null;
    }
    if (v.startsWith('file:')) { const u = FILE_URLS[v.slice(5)]; return u ? u + '#.mp3' : null; } // chess.com only loads URLs that look like .mp3
    if (v.startsWith('url:')) return SAFE_URL(v.slice(4)) ? v.slice(4) : null;
    const p = effPack(); if (!p) return null;
    return lilaUrl(p, PACK_MAP[ev].find(n => lilaHas(p, n)));
  }
  function soundCss() {
    let v = '';
    for (const [ev] of SOUND_EVENTS) {
      const u = soundUrl(ev); if (!u) continue;
      v += `--theme-sound-set-mp3-${ev}: url("${u}") !important;`;
      for (const f of ['webm', 'ogg', 'wav']) v += `--theme-sound-set-${f}-${ev}: url('') !important;`; // chess.com prefers webm/ogg if set
    }
    return v ? `html, html:root { ${v} }\n` : '';
  }
  let soundsDirty = false; // changed since the page loaded: chess.com only reads sounds at load
  let previewAudio = null;
  function previewSound(ev) {
    let u = soundUrl(ev);
    if (!u) u = (getComputedStyle(document.documentElement).getPropertyValue('--theme-sound-set-mp3-' + ev).match(/url\(\s*['"]?([^'")]+)/) || [])[1];
    if (!u) return msg('No sound for this one');
    if (previewAudio) previewAudio.pause();
    previewAudio = new Audio(u.replace(/#\.mp3$/, '')); previewAudio.volume = .7;
    previewAudio.play().catch(e => { if (e && e.name !== 'AbortError') msg('Could not play this file'); }); // AbortError = next ▶ stopped it
  }

  // ---------- 6. Apply ----------
  let styleEl = null, fontEl = null;
  function ensureStyle() {
    if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'chess-themes-style'; }
    const parent = document.head || document.documentElement;
    if (!parent) return;
    if (styleEl.parentNode !== parent || parent.lastElementChild !== styleEl) parent.appendChild(styleEl);
  }
  function loadFonts(t) {
    const fams = [t && t.font, t && t.headFont].filter(Boolean);
    const href = fams.length ? 'https://fonts.googleapis.com/css2?' + fams.map(f => 'family=' + encodeURIComponent(f).replace(/%20/g, '+') + ':wght@400;500;600;700;800').join('&') + '&display=swap' : '';
    if (!href) { if (fontEl) fontEl.remove(); fontEl = null; return; }
    if (fontEl && fontEl.getAttribute('href') === href) return;
    if (!fontEl) { fontEl = document.createElement('link'); fontEl.rel = 'stylesheet'; fontEl.id = 'chess-themes-fonts'; }
    fontEl.href = href;
    fontEl.onerror = () => { // some families don't have all weights: retry plain
      const plain = 'https://fonts.googleapis.com/css2?' + fams.map(f => 'family=' + encodeURIComponent(f).replace(/%20/g, '+')).join('&') + '&display=swap';
      if (fontEl.href !== plain) fontEl.href = plain;
    };
    const fp = document.head || document.documentElement; if (fp) fp.appendChild(fontEl);
  }
  function apply() {
    const t = curTheme();
    ensureStyle();
    styleEl.textContent = (t ? themeCss(t) : '') + soundCss();
    loadFonts(t);
    updateFx();
    if (btn) btn.style.display = SET.button === 'off' ? 'none' : '';
  }

  // ---------- 7. Background effects (canvas behind the page content, never over the board) ----------
  let fxCanvas = null, fxKind = 'none', fxParts = [], fxRaf = 0, fxLast = 0;
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function updateFx() {
    const t = curTheme();
    const kind = (!t || SET.fx === 'off' || reduceMotion()) ? 'none' : t.effect;
    if (kind === fxKind && (kind === 'none' || fxCanvas)) return;
    fxKind = kind; fxParts = [];
    cancelAnimationFrame(fxRaf);
    if (kind === 'none') { if (fxCanvas) fxCanvas.remove(); fxCanvas = null; return; }
    if (!document.body) { document.addEventListener('DOMContentLoaded', () => { fxKind = 'none'; updateFx(); }, { once: true }); return; }
    if (!fxCanvas) {
      fxCanvas = document.createElement('canvas'); fxCanvas.id = 'chess-themes-fx';
      fxCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none';
    }
    document.body.prepend(fxCanvas);
    fxRaf = requestAnimationFrame(fxFrame);
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function fxSpawn(w, h, kind, anywhere) {
    const y = anywhere ? rnd(0, h) : null;
    switch (kind) {
      case 'snow': return { x: rnd(0, w), y: y ?? -10, r: rnd(1, 3.2), vy: rnd(18, 50), sw: rnd(0, 6.28), a: rnd(.35, .9) };
      case 'stars': return { x: rnd(0, w), y: rnd(0, h), r: rnd(.4, 1.6), ph: rnd(0, 6.28), sp: rnd(.6, 2.2) };
      case 'embers': return { x: rnd(0, w), y: y ?? h + 10, r: rnd(.8, 2.6), vy: -rnd(25, 70), sw: rnd(0, 6.28), life: rnd(.4, 1) };
      case 'fireflies': return { x: rnd(0, w), y: rnd(h * .3, h), vx: rnd(-12, 12), vy: rnd(-12, 12), ph: rnd(0, 6.28), r: rnd(1.2, 2.4) };
      case 'petals': return { x: rnd(-50, w), y: y ?? -20, s: rnd(5, 10), vx: rnd(10, 35), vy: rnd(20, 45), rot: rnd(0, 6.28), vr: rnd(-1.5, 1.5) };
      case 'matrix': return { x: Math.floor(rnd(0, w / 16)) * 16, y: y ?? -rnd(0, h), vy: rnd(60, 180), len: Math.floor(rnd(6, 22)) };
      case 'bubbles': return { x: rnd(0, w), y: y ?? h + 20, r: rnd(3, 12), vy: -rnd(15, 45), sw: rnd(0, 6.28) };
    }
  }
  const FX_COUNT = { snow: 110, stars: 160, embers: 70, fireflies: 40, petals: 35, matrix: 70, bubbles: 40 };
  function fxFrame(now) {
    fxRaf = requestAnimationFrame(fxFrame);
    if (now - fxLast < 33 || document.hidden || !fxCanvas) return; // ~30 fps is plenty for a background
    const dt = Math.min(.1, (now - fxLast) / 1000); fxLast = now;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    if (fxCanvas.width !== Math.round(w * dpr) || fxCanvas.height !== Math.round(h * dpr)) { fxCanvas.width = Math.round(w * dpr); fxCanvas.height = Math.round(h * dpr); }
    const g = fxCanvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const t = curTheme(); if (!t) return;
    const acc = opaque(t.colors.accent), txt = opaque(t.colors.text), kind = fxKind;
    const want = Math.round(FX_COUNT[kind] * Math.min(1.4, (w * h) / (1400 * 900)));
    while (fxParts.length < want) fxParts.push(fxSpawn(w, h, kind, fxParts.length < want / 2)); // first half starts spread over the screen
    const T = now / 1000;
    g.globalCompositeOperation = 'source-over';
    for (let i = fxParts.length - 1; i >= 0; i--) {
      const p = fxParts[i]; let dead = false;
      if (kind === 'snow') {
        p.y += p.vy * dt; p.x += Math.sin(T + p.sw) * 12 * dt;
        g.globalAlpha = p.a; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill(); dead = p.y > h + 10;
      } else if (kind === 'stars') {
        g.globalAlpha = .25 + .75 * Math.abs(Math.sin(T * p.sp + p.ph)); g.fillStyle = p.r > 1.3 ? acc : txt;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill();
      } else if (kind === 'embers') {
        p.y += p.vy * dt; p.x += Math.sin(T * 2 + p.sw) * 18 * dt; const k = Math.max(0, Math.min(1, p.y / h));
        g.globalAlpha = k * p.life; g.fillStyle = acc; g.shadowColor = acc; g.shadowBlur = 8;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill(); g.shadowBlur = 0; dead = p.y < -10;
      } else if (kind === 'fireflies') {
        p.vx += rnd(-20, 20) * dt; p.vy += rnd(-20, 20) * dt; p.vx *= .98; p.vy *= .98; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        g.globalAlpha = Math.max(0, Math.sin(T * 1.3 + p.ph)) * .9; g.fillStyle = acc; g.shadowColor = acc; g.shadowBlur = 12;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill(); g.shadowBlur = 0;
      } else if (kind === 'petals') {
        p.x += p.vx * dt + Math.sin(T + p.rot) * 10 * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = .75; g.fillStyle = acc;
        g.beginPath(); g.ellipse(0, 0, p.s, p.s * .55, 0, 0, 6.29); g.fill(); g.restore(); dead = p.y > h + 20 || p.x > w + 50;
      } else if (kind === 'matrix') {
        p.y += p.vy * dt; g.font = '14px monospace';
        for (let j = 0; j < p.len; j++) {
          g.globalAlpha = j === 0 ? .9 : .5 * (1 - j / p.len); g.fillStyle = j === 0 ? txt : acc;
          g.fillText(String.fromCharCode(0x30A0 + ((p.x * 7 + j * 13 + Math.floor(T * 8)) % 96)), p.x, p.y - j * 16);
        }
        dead = p.y - p.len * 16 > h;
      } else if (kind === 'bubbles') {
        p.y += p.vy * dt; p.x += Math.sin(T + p.sw) * 10 * dt;
        g.globalAlpha = .35; g.strokeStyle = acc; g.lineWidth = 1.2; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.stroke(); dead = p.y < -20;
      }
      if (dead) fxParts[i] = fxSpawn(w, h, kind, false);
    }
    g.globalAlpha = 1;
  }

  // ---------- 8. Panel (Shadow DOM, own styles, nothing leaks into the site) ----------
  let btn = null, host = null, root = null, tab = 'themes';
  const panelOpen = () => !!(host && host.isConnected && host.style.display !== 'none');
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const PANEL_CSS = `
    :host { all: initial; }
    .wrap { position: fixed; right: 16px; bottom: 72px; width: 380px; max-width: calc(100vw - 32px); max-height: calc(100vh - 100px);
      display: flex; flex-direction: column; z-index: 2147483000; background: var(--p-bg); color: var(--p-tx);
      border: 1px solid var(--p-bd); border-radius: 14px; box-shadow: 0 18px 50px rgba(0,0,0,.45);
      font: 14px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; overflow: hidden; }
    .top { display: flex; align-items: center; gap: 6px; padding: 12px 12px 0; }
    .top b { flex: 1; font-size: 15px; }
    .x { background: none; border: 0; color: inherit; font-size: 20px; cursor: pointer; opacity: .7; }
    .tabs { display: flex; gap: 4px; padding: 10px 12px; border-bottom: 1px solid var(--p-bd); }
    .tabs button { flex: 1; padding: 7px; border-radius: 8px; border: 0; cursor: pointer; background: transparent; color: inherit; font: inherit; opacity: .75; }
    .tabs button.on { background: var(--p-ac); color: var(--p-on); opacity: 1; font-weight: 600; }
    .body { overflow: auto; padding: 12px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .card { border: 2px solid transparent; border-radius: 12px; padding: 8px; cursor: pointer; background: var(--p-sub); position: relative; }
    .card.on { border-color: var(--p-ac); }
    .card .nm { font-weight: 600; margin-top: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .card .tag { font-size: 11px; opacity: .6; }
    .prev { height: 64px; border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; overflow: hidden; }
    .mini { width: 44px; height: 44px; border-radius: 4px; background-size: 50% 50%; position: relative; }
    .mini i { position: absolute; inset: 4px; background-size: contain; background-repeat: no-repeat; background-position: center; }
    .sw { display: flex; flex-direction: column; gap: 3px; }
    .sw span { width: 26px; height: 8px; border-radius: 4px; }
    .row { display: flex; align-items: center; gap: 8px; margin: 8px 0; }
    .row > label { flex: 1; }
    .row input[type=color] { width: 44px; height: 28px; border: 0; padding: 0; background: none; cursor: pointer; }
    input[type=text], select, textarea { background: var(--p-sub); color: inherit; border: 1px solid var(--p-bd); border-radius: 8px; padding: 6px 8px; font: inherit; min-width: 0; }
    .row input[type=text], .row select { width: 170px; }
    textarea { width: 100%; box-sizing: border-box; height: 64px; font: 12px monospace; }
    h4 { margin: 14px 0 4px; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; opacity: .6; }
    .btns { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .b { padding: 8px 12px; border-radius: 8px; border: 1px solid var(--p-bd); background: var(--p-sub); color: inherit; cursor: pointer; font: inherit; }
    .b.pri { background: var(--p-ac); color: var(--p-on); border-color: transparent; font-weight: 600; }
    .b.del { color: #ff6b6b; }
    .seg { display: flex; border: 1px solid var(--p-bd); border-radius: 8px; overflow: hidden; }
    .seg button { border: 0; background: transparent; color: inherit; padding: 6px 10px; cursor: pointer; font: inherit; }
    .seg button.on { background: var(--p-ac); color: var(--p-on); }
    .note { font-size: 12px; opacity: .65; margin-top: 10px; }
    .msg { font-size: 12px; color: var(--p-ac); min-height: 16px; margin-top: 6px; }
    .srow { display: flex; align-items: center; gap: 6px; margin: 6px 0; }
    .srow > label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .srow select { width: 150px; }
    .ic { width: 30px; height: 30px; flex: none; border-radius: 8px; border: 1px solid var(--p-bd); background: var(--p-sub); color: inherit; cursor: pointer; font-size: 13px; padding: 0; }
    .surl { width: 100%; box-sizing: border-box; margin: 0 0 6px; }
    .ed { position: absolute; top: 6px; right: 6px; font-size: 11px; background: rgba(0,0,0,.45); color: #fff; border-radius: 6px; padding: 1px 6px; }
  `;
  function panelVars() {
    const t = curTheme();
    const c = t ? t.colors : { bg: '#262421', paper: '#312e2b', text: '#ffffff', accent: '#81b64c', onAccent: '#ffffff' };
    return `--p-bg:${opaque(c.paper)};--p-tx:${opaque(c.text)};--p-ac:${opaque(c.accent)};--p-on:${opaque(c.onAccent || '#ffffff')};` +
      `--p-sub:${mix(opaque(c.text), 7)};--p-bd:${mix(opaque(c.text), 15)};`;
  }
  function makeButton() {
    if (btn || !document.body) return;
    btn = document.createElement('button');
    btn.id = 'chess-themes-btn'; btn.title = 'Chess Themes (Alt+T)'; btn.textContent = '🎨';
    btn.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483000;width:44px;height:44px;border-radius:50%;border:0;' +
      'cursor:pointer;font-size:20px;background:var(--color-green-300,#81b64c);box-shadow:0 4px 14px rgba(0,0,0,.4);opacity:.85';
    btn.onmouseenter = () => btn.style.opacity = '1'; btn.onmouseleave = () => btn.style.opacity = '.85';
    btn.onclick = togglePanel;
    if (SET.button === 'off') btn.style.display = 'none';
    document.body.appendChild(btn);
  }
  function togglePanel() {
    if (panelOpen()) { host.style.display = 'none'; if (DRAFT) { DRAFT = null; apply(); } return; }
    if (!host) {
      host = document.createElement('div'); host.id = 'chess-themes-panel';
      root = host.attachShadow({ mode: 'open' });
      root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('change', onInput);
      // keep typing inside the panel from reaching chess.com's keyboard shortcuts
      for (const ev of ['keydown', 'keyup', 'keypress']) host.addEventListener(ev, e => e.stopPropagation());
    }
    host.style.display = '';
    document.body.appendChild(host);
    renderPanel();
  }

  function previewHtml(t) {
    const b = t.board, set = t.pieces;
    const sq = b.light && b.dark ? `background-image:repeating-conic-gradient(${b.dark} 0 25%, ${b.light} 0 50%)` : 'background:#769656';
    const pc = c => set !== 'site' ? `<i style="background-image:url('${pieceUrl(set, c)}')"></i>` : '';
    return `<div class="prev" style="background:${esc(t.colors.bg)}${t.bgImage && !SAFE_URL(t.bgImage) ? ';background:' + esc(t.bgImage) : ''}">
      <div class="mini" style="${sq}">${pc('wn')}</div><div class="mini" style="${sq}">${pc('bq')}</div>
      <div class="sw"><span style="background:${esc(opaque(t.colors.accent))}"></span><span style="background:${esc(opaque(t.colors.text))}"></span><span style="background:${esc(opaque(t.colors.paper))}"></span></div></div>`;
  }
  function card(key, t, own) {
    return `<div class="card ${SET.theme === key ? 'on' : ''}" data-pick="${esc(key)}">${previewHtml(t)}
      ${own ? `<span class="ed" data-edit="${esc(t.id)}">edit</span>` : ''}
      <div class="nm">${esc(t.name)}</div><div class="tag">${esc(t.pieces === 'site' ? 'site pieces' : t.pieces)} · ${esc(t.effect)}</div></div>`;
  }
  function renderPanel() {
    if (!root) return;
    let body = '';
    if (tab === 'themes') {
      body = `<div class="grid">
        <div class="card ${SET.theme === 'off' ? 'on' : ''}" data-pick="off"><div class="prev" style="background:#302e2b;color:#fff;font-size:12px">chess.com default</div><div class="nm">Off</div><div class="tag">no theme</div></div>
        ${PRESETS.map(t => card('p:' + t.id, t, false)).join('')}
        ${MINE.map(t => card('m:' + t.id, t, true)).join('')}
      </div>
      <h4>Theme code</h4><textarea id="code" placeholder="Paste a theme code (CTH1:…) or JSON here"></textarea>
      <div class="btns"><button class="b" data-act="import">Add pasted theme</button></div><div class="msg" id="msg"></div>`;
    } else if (tab === 'editor') {
      if (!DRAFT) DRAFT = JSON.parse(JSON.stringify(findTheme(SET.theme) || PRESETS[0]));
      const t = DRAFT, colorRow = (path, label, val) => `<div class="row"><label>${label}</label><input type="color" data-k="${path}" value="${esc(opaque(val || '#000000'))}"></div>`;
      body = `<div class="row"><label>Name</label><input type="text" data-k="name" value="${esc(t.name)}" maxlength="30"></div>
        <div class="row"><label>Base</label><div class="seg">${['dark', 'light'].map(x => `<button data-k="base" data-v="${x}" class="${t.base === x ? 'on' : ''}">${x}</button>`).join('')}</div></div>
        <h4>Site</h4>
        ${colorRow('colors.bg', 'Page background', t.colors.bg)}${colorRow('colors.paper', 'Panels', t.colors.paper)}
        <div class="row"><label>Panel see-through</label><input type="range" min="40" max="100" data-k="alpha" value="${Math.round(hexA(t.colors.paper) * 100)}"></div>
        ${colorRow('colors.text', 'Text', t.colors.text)}${colorRow('colors.accent', 'Accent (buttons)', t.colors.accent)}
        ${colorRow('colors.onAccent', 'Text on accent', t.colors.onAccent || '#ffffff')}${colorRow('colors.link', 'Links', t.colors.link || t.colors.accent)}
        <div class="row"><label>Glass blur</label><div class="seg">${[['on', true], ['off', false]].map(([l, v]) => `<button data-k="glass" data-v="${l}" class="${!!t.glass === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <div class="row"><label>Background<br><span class="note">gradient or https image URL</span></label><input type="text" data-k="bgImage" value="${esc(t.bgImage || '')}"></div>
        <h4>Board</h4>
        ${colorRow('board.light', 'Light squares', t.board.light)}${colorRow('board.dark', 'Dark squares', t.board.dark)}
        ${colorRow('board.highlight', 'Last move highlight', t.board.highlight || '#ffff33')}${colorRow('board.hint', 'Move dots', t.board.hint || '#000000')}
        <div class="row"><label>Glow</label><div class="seg">${[['on', true], ['off', false]].map(([l, v]) => `<button data-k="board.glow" data-v="${l}" class="${!!t.board.glow === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <div class="row"><label>Pieces</label><select data-k="pieces"><option value="site"${t.pieces === 'site' ? ' selected' : ''}>chess.com (your setting)</option>${PIECE_SETS.map(s => `<option${t.pieces === s ? ' selected' : ''}>${s}</option>`).join('')}</select></div>
        <h4>Fonts & effects</h4>
        <div class="row"><label>Text font<br><span class="note">any Google Fonts name</span></label><input type="text" data-k="font" value="${esc(t.font || '')}" placeholder="site font"></div>
        <div class="row"><label>Heading font</label><input type="text" data-k="headFont" value="${esc(t.headFont || '')}" placeholder="Chess Sans"></div>
        <div class="row"><label>Sound pack</label><select data-k="sounds"><option value=""${!t.sounds ? ' selected' : ''}>none (keep sounds)</option>${SOUND_PACKS.map(p => `<option${t.sounds === p ? ' selected' : ''}>${p}</option>`).join('')}</select></div>
        <div class="row"><label>Effect</label><select data-k="effect">${EFFECTS.map(e => `<option${t.effect === e ? ' selected' : ''}>${e}</option>`).join('')}</select></div>
        <div class="btns"><button class="b pri" data-act="save">Save as my theme</button><button class="b" data-act="code">Copy theme code</button>
          <button class="b" data-act="json">Copy JSON for themes.json</button><button class="b" data-act="cancel">Cancel</button>
          ${MINE.some(m => m.id === t.id) ? '<button class="b del" data-act="delete">Delete</button>' : ''}</div>
        <div class="msg" id="msg"></div><div class="note">Changes preview live. Starts from the theme that is on now.</div>`;
    } else if (tab === 'sounds') {
      const tp = (curTheme() || {}).sounds;
      const packSel = `<select data-sset="soundPack">${[['theme', 'Follow theme' + (tp ? ' (' + tp + ')' : ' (none)')], ['site', 'chess.com (your setting)'], ...SOUND_PACKS.map(p => [p, p])]
        .map(([v, l]) => `<option value="${v}"${SET.soundPack === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
      const evRow = ([ev, label]) => {
        const v = String(SET.sounds[ev] || 'pack'), o = (val, l, on) => `<option value="${esc(val)}"${on ?? v === val ? ' selected' : ''}>${esc(l)}</option>`;
        let opts = o('pack', 'Pack sound') + o('site', 'chess.com') + o('silent', 'Silent') + o('url:', 'Link (URL)…', v.startsWith('url:'));
        if (FILES.length) opts += `<optgroup label="My files">${FILES.map(f => o('file:' + f.id, f.name)).join('')}</optgroup>`;
        for (const p of [...SOUND_PACKS, 'other']) opts += `<optgroup label="${p}">${lilaNames(p).map(n => o(`lila:${p}/${n}`, `${p} · ${n}`)).join('')}</optgroup>`;
        return `<div class="srow"><label>${label}</label><select data-snd="${ev}">${opts}</select>
          <button class="ic" data-play="${ev}" title="Play">▶</button><button class="ic" data-up="${ev}" title="Use my own file">📁</button></div>` +
          (v.startsWith('url:') ? `<input type="text" class="surl" data-sndurl="${ev}" placeholder="https://…/sound.mp3" value="${esc(v.slice(4))}">` : '');
      };
      body = `<div class="row"><label>Sound pack</label>${packSel}</div>
        <h4>Each sound</h4>${SOUND_EVENTS.map(evRow).join('')}
        ${FILES.length ? `<h4>My files</h4>${FILES.map(f => `<div class="srow"><label>${esc(f.name)}</label><button class="ic" data-delfile="${esc(f.id)}" title="Delete file">✕</button></div>`).join('')}` : ''}
        <input type="file" id="upfile" accept="audio/*" hidden>
        <div class="msg" id="msg"></div>
        ${soundsDirty ? '<div class="btns"><button class="b pri" data-act="reload">Reload page to hear it in games</button></div>' : ''}
        <div class="note">chess.com loads its sounds when a page opens, so changes play in games after a reload. ▶ plays them right away. Volume is chess.com's own setting. Your files stay in this browser (max 2 MB each).</div>`;
    } else {
      const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-set="${key}" data-v="${v}" class="${SET[key] === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
      body = `<div class="row"><label>Background effects</label>${seg('fx', [['on', 'On'], ['off', 'Off']])}</div>
        <div class="row"><label>🎨 button</label>${seg('button', [['on', 'Show'], ['off', 'Hide']])}</div>
        <div class="note">Alt+T opens this panel even with the button hidden.<br><br>
        Chess Themes ${VERSION} is cosmetic only: it changes colors, fonts, pieces, backgrounds and which sound files chess.com plays. It never reads the position or moves and never clicks for you.<br><br>
        Pieces: open-source sets from lichess.org (see README for authors and licenses).</div>`;
    }
    root.innerHTML = `<style>${PANEL_CSS}</style><div class="wrap" style="${panelVars()}">
      <div class="top"><b>Chess Themes</b><button class="x" data-act="close" title="Close">×</button></div>
      <div class="tabs">${[['themes', 'Themes'], ['editor', DRAFT && tab === 'editor' ? 'Editor •' : 'Editor'], ['sounds', 'Sounds'], ['settings', 'Settings']].map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="body">${body}</div></div>`;
  }
  const msg = s => { const m = root && root.getElementById('msg'); if (m) m.textContent = s; };
  const copy = s => (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => msg('Copied ✓'), () => { const ta = root.getElementById('code'); msg('Copy failed — select it by hand'); if (ta) ta.value = s; });
  const toCode = t => 'CTH1:' + btoa(unescape(encodeURIComponent(JSON.stringify(t))));
  const fromCode = s => {
    s = s.trim();
    if (s.startsWith('CTH1:')) s = decodeURIComponent(escape(atob(s.slice(5))));
    return JSON.parse(s);
  };
  const exportable = t => { const o = JSON.parse(JSON.stringify(t)); if (o.pieces === 'site') delete o.pieces; return o; };
  const uniqueId = name => { let base = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'theme', id = base, n = 2; while (MINE.some(m => m.id === id) || PRESETS.some(m => m.id === id)) id = base + '-' + n++; return id; };

  function onClick(e) {
    const el = e.target.closest('[data-tab],[data-pick],[data-act],[data-set],[data-k][data-v],[data-edit],[data-play],[data-up],[data-delfile]');
    if (!el) return;
    if (el.dataset.play) return previewSound(el.dataset.play);
    if (el.dataset.up) { upEvent = el.dataset.up; root.getElementById('upfile').click(); return; }
    if (el.dataset.delfile) {
      const id = el.dataset.delfile;
      idbDo('readwrite', st => st.delete(id)).then(() => {
        for (const [ev, v] of Object.entries(SET.sounds)) if (v === 'file:' + id) delete SET.sounds[ev];
        saveSet(); if (FILE_URLS[id]) URL.revokeObjectURL(FILE_URLS[id]); delete FILE_URLS[id];
        FILES = FILES.filter(f => f.id !== id); soundsDirty = true; apply(); renderPanel();
      });
      return;
    }
    if (el.dataset.edit) { e.stopPropagation(); SET.theme = 'm:' + el.dataset.edit; saveSet(); DRAFT = JSON.parse(JSON.stringify(findTheme(SET.theme))); tab = 'editor'; apply(); renderPanel(); return; }
    if (el.dataset.tab) { if (el.dataset.tab !== 'editor' && DRAFT) { DRAFT = null; apply(); } tab = el.dataset.tab; renderPanel(); return; }
    if (el.dataset.pick) { SET.theme = el.dataset.pick; saveSet(); apply(); renderPanel(); return; }
    if (el.dataset.set) { SET[el.dataset.set] = el.dataset.v; saveSet(); apply(); renderPanel(); return; }
    if (el.dataset.k && el.dataset.v) { setPath(DRAFT, el.dataset.k, el.dataset.v === 'on' ? true : el.dataset.v === 'off' ? false : el.dataset.v); DRAFT = normTheme(DRAFT) || DRAFT; apply(); renderPanel(); return; }
    const act = el.dataset.act;
    if (act === 'close') return togglePanel();
    if (act === 'reload') return location.reload();
    if (act === 'cancel') { DRAFT = null; tab = 'themes'; apply(); renderPanel(); return; }
    if (act === 'save') {
      const t = normTheme(DRAFT); if (!t) return msg('Theme needs a background and a text color');
      const i = MINE.findIndex(m => m.id === t.id);
      if (i < 0 || !SET.theme.startsWith('m:')) {
        const preset = PRESETS.find(p => p.id === t.id);
        if (preset && t.name === preset.name) t.name = ('My ' + t.name).slice(0, 30);
        t.id = uniqueId(t.name); MINE.push(t);
      }
      else MINE[i] = t;
      lsSet(K.mine, MINE); SET.theme = 'm:' + t.id; saveSet(); DRAFT = null; tab = 'themes'; apply(); renderPanel(); return;
    }
    if (act === 'delete') { MINE = MINE.filter(m => m.id !== DRAFT.id); lsSet(K.mine, MINE); SET.theme = 'p:' + PRESETS[0].id; saveSet(); DRAFT = null; tab = 'themes'; apply(); renderPanel(); return; }
    if (act === 'code') return copy(toCode(exportable(normTheme(DRAFT))));
    if (act === 'json') return copy(JSON.stringify(exportable(normTheme(DRAFT)), null, 2));
    if (act === 'import') {
      try {
        const t = normTheme(fromCode(root.getElementById('code').value));
        if (!t) throw 0;
        if (MINE.some(m => m.id === t.id) || PRESETS.some(p => p.id === t.id)) t.id = uniqueId(t.name);
        MINE.push(t); lsSet(K.mine, MINE); SET.theme = 'm:' + t.id; saveSet(); apply(); renderPanel(); msg('Added “' + t.name + '” ✓');
      } catch (err) { msg('That is not a valid theme code'); }
    }
  }
  function setPath(o, path, val) { const p = path.split('.'); let x = o; while (p.length > 1) { const k = p.shift(); x = x[k] = x[k] || {}; } x[p[0]] = val; }
  let inputTimer = 0;
  let upEvent = null;
  function onSoundInput(e) {
    const el = e.target;
    if (el.id === 'upfile') {
      if (e.type !== 'change') return;
      const f = el.files && el.files[0], ev = upEvent; el.value = '';
      if (!f || !ev) return;
      if (f.size > 2 * 1024 * 1024) return msg('That file is over 2 MB — use a shorter clip');
      if (!/^audio\//.test(f.type) && !/\.(mp3|ogg|wav|m4a|aac|flac|webm|opus)$/i.test(f.name)) return msg('That is not an audio file');
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name = f.name.slice(0, 60);
      idbDo('readwrite', st => st.put({ id, name, blob: f })).then(() => {
        FILE_URLS[id] = URL.createObjectURL(f); FILES.push({ id, name });
        SET.sounds[ev] = 'file:' + id; saveSet(); soundsDirty = true; apply(); renderPanel(); previewSound(ev);
      }, () => msg('Could not save the file (browser storage full or blocked)'));
      return;
    }
    if (el.dataset.sset && e.type === 'change') { SET[el.dataset.sset] = el.value; saveSet(); soundsDirty = true; apply(); renderPanel(); return; }
    if (el.dataset.snd && e.type === 'change') {
      const prev = String(SET.sounds[el.dataset.snd] || '');
      SET.sounds[el.dataset.snd] = el.value === 'url:' && prev.startsWith('url:') ? prev : el.value;
      if (el.value === 'pack') delete SET.sounds[el.dataset.snd];
      saveSet(); soundsDirty = true; apply(); renderPanel(); return;
    }
    if (el.dataset.sndurl) {
      SET.sounds[el.dataset.sndurl] = 'url:' + el.value.trim(); saveSet(); soundsDirty = true; apply();
      if (e.type === 'change') { if (!SAFE_URL(el.value.trim())) msg('Needs a full https:// link to an audio file'); else renderPanel(); }
    }
  }
  function onInput(e) {
    const el = e.target;
    if (el.id === 'upfile' || (el.dataset && (el.dataset.snd || el.dataset.sndurl || el.dataset.sset))) return onSoundInput(e);
    if (!el.dataset || !el.dataset.k || !DRAFT) return;
    const k = el.dataset.k;
    if (k === 'alpha') {
      const a = Math.round(+el.value / 100 * 255).toString(16).padStart(2, '0');
      DRAFT.colors.paper = opaque(DRAFT.colors.paper) + (a === 'ff' ? '' : a);
      if (+el.value < 100) DRAFT.glass = true;
    } else if (k === 'colors.paper') {
      const a = DRAFT.colors.paper.length === 9 ? DRAFT.colors.paper.slice(7) : ''; DRAFT.colors.paper = el.value + a;
    } else setPath(DRAFT, k, el.value.trim());
    clearTimeout(inputTimer);
    inputTimer = setTimeout(() => {
      apply();
      const w = root.querySelector('.wrap'); if (w) w.setAttribute('style', panelVars());
    }, 60);
  }

  // ---------- 9. Start ----------
  function start() {
    apply();
    fetchPresets();
    if (window.indexedDB) loadFiles();
    window.addEventListener('keydown', e => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyT') { e.preventDefault(); if (!btn) makeButton(); togglePanel(); }
    }, true);
    const boot = () => { makeButton(); apply(); watchHead(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
    // chess.com swaps parts of the page: keep the button and the effect canvas present
    new MutationObserver(() => {
      if (document.body && btn && !btn.isConnected) document.body.appendChild(btn);
      if (fxCanvas && !fxCanvas.isConnected && document.body) document.body.prepend(fxCanvas);
      if (styleEl && !styleEl.isConnected) ensureStyle();
    }).observe(document.documentElement, { childList: true });
  }
  // chess.com adds its own theme stylesheet late: keep ours the last one in <head>
  function watchHead() {
    if (!document.head || watchHead.done) return; watchHead.done = true;
    ensureStyle();
    new MutationObserver(() => { if (document.head.lastElementChild !== styleEl) ensureStyle(); }).observe(document.head, { childList: true });
  }
  if (document.documentElement) start();
  else new MutationObserver((m, o) => { if (document.documentElement) { o.disconnect(); start(); } }).observe(document, { childList: true });
})();
