// main.js — boot for LETTER MARKET.
// One job: build the state, render it, bind input, and offer demo presets
// so screenshots can show a game in progress instead of an empty board.
//   ?demo=cover  — mid-game: turn 4, three sales in the ledger, a SOLD banner
//   ?demo=end    — the closing screen after 8 turns
//   (no param)   — a fresh trading day with the how-to panel visible

import { newGame, sellWord, currentDemand, RACK_SIZE } from './state.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { drawTiles, LETTER_BASE } from './prices.js';

const root = document.getElementById('app');
const state = newGame();

function rerender() {
  render(state, root);
}

function seedWord(word) {
  // Pick tiles spelling `word` from the rack (used only by demo presets).
  state.current = [];
  for (const ch of word.toLowerCase()) {
    const tile = state.rack.find(
      (t) => t.letter.toLowerCase() === ch && !state.current.includes(t.id),
    );
    if (tile) state.current.push(tile.id);
  }
}

function stageRack(word, filler) {
  // Build the rack deterministically from the word's letters plus filler
  // letters (demo only): the word is always spellable, no re-draw lottery.
  const letters = (word + filler).slice(0, RACK_SIZE).split('');
  state.rack = letters.map((ch) => ({
    id: state.nextId++,
    letter: ch.toUpperCase(),
    price: LETTER_BASE[ch.toUpperCase()],
  }));
  state.current = [];
}

function applyDemo(kind) {
  if (kind === 'cover') {
    // Play three believable turns so the ledger, best sale and demand bonus
    // are all on screen, then stage a fourth word ready to sell.
    // The rack is staged deterministically per word (no re-draw lottery),
    // and the banner is the real feedback from the last sale, not hardcode.
    const script = ['tiger', 'green', 'bread'];
    for (const word of script) {
      stageRack(word, 'aeiou');
      seedWord(word);
      sellWord(state);
    }
    // Stage the next word in the rack for the cover frame.
    stageRack('stone', 'aeiou');
    seedWord('stone');
  } else if (kind === 'end') {
    state.turn = 9;
    state.over = true;
    state.coins = 187;
    state.totalProfit = 137;
    state.log = [
      { word: 'TIGER', cost: 14, revenue: 79, profit: 65, demandHit: true, turn: 2 },
      { word: 'GREEN', cost: 11, revenue: 61, profit: 50, demandHit: true, turn: 4 },
      { word: 'BREAD', cost: 11, revenue: 56, profit: 45, demandHit: true, turn: 6 },
      { word: 'STONE', cost: 9, revenue: 59, profit: 50, demandHit: false, turn: 8 },
    ];
    state.best = state.log[0];
  }
}

const demo = new URLSearchParams(window.location.search).get('demo');
if (demo) applyDemo(demo);

render(state, root);
bindInput(state, root, rerender);
window.__shotReady = true;
// Exposed for screenshots and debugging: the live state, read-only-ish.
window.__letterMarket = { state, demand: () => currentDemand(state) };
