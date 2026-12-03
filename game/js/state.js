// state.js — the game state of LETTER MARKET and the rules that move it.
// One job: hold the whole game (purse, rack, turn, demand, log) and apply
// the three moves a player can make: SELL a word, PASS a turn, RESTART.
// A trading day lasts 8 turns. The score is the coin purse.

import { drawTiles, jitterPrices } from './prices.js';
import { isWord, matchesDemand } from './words.js';
import { appraise, closingTitle, DEMAND_BONUS } from './scoring.js';

export const TOTAL_TURNS = 8;
export const RACK_SIZE = 7;
export const START_COINS = 50;
export const PASS_FEE = 3;

// The demand deck: a new card every 2 turns, in shuffled order.
const DEMAND_DECK = [
  { kind: 'list', list: 'ANIMAL', label: 'ANIMAL', hint: 'Sell a word naming an animal' },
  { kind: 'list', list: 'COLOR', label: 'COLOR', hint: 'Sell a word naming a color' },
  { kind: 'list', list: 'FOOD', label: 'FOOD', hint: 'Sell a word naming a food' },
  { kind: 'starts', letter: 's', label: 'STARTS WITH S', hint: 'Sell a word starting with S' },
  { kind: 'starts', letter: 'b', label: 'STARTS WITH B', hint: 'Sell a word starting with B' },
  { kind: 'ends', letter: 'e', label: 'ENDS WITH E', hint: 'Sell a word ending in E' },
  { kind: 'length', min: 6, label: '6+ LETTERS', hint: 'Sell a word of 6 letters or more' },
  { kind: 'starts', letter: 't', label: 'STARTS WITH T', hint: 'Sell a word starting with T' },
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newGame() {
  const drawn = drawTiles(RACK_SIZE, 1);
  return {
    coins: START_COINS,
    turn: 1,
    rack: drawn.tiles,
    nextId: drawn.nextId,
    deck: shuffle(DEMAND_DECK),
    demandIndex: 0,
    current: [], // tile ids spelling the word in progress
    log: [], // sold words: { word, cost, revenue, profit, demandHit, turn }
    feedback: { kind: 'info', text: 'Buy letters, spell a word, sell it for profit. First word is yours — make it count.' },
    best: null, // { word, profit }
    totalProfit: 0,
    over: false,
  };
}

/** The demand card in force this turn (changes every 2 turns). */
export function currentDemand(state) {
  return state.deck[Math.min(state.demandIndex, state.deck.length - 1)];
}

/** The word the player has spelled so far, as a lowercase string. */
export function currentWord(state) {
  return state.current
    .map((id) => state.rack.find((t) => t.id === id))
    .filter(Boolean)
    .map((t) => t.letter.toLowerCase())
    .join('');
}

/** Tiles the player has picked, in order. */
export function currentTiles(state) {
  return state.current
    .map((id) => state.rack.find((t) => t.id === id))
    .filter(Boolean);
}

function endTurn(state) {
  // Prices move, the rack refills, the demand card may change.
  let rack = jitterPrices(state.rack);
  const usedIds = new Set(state.current);
  const kept = rack.filter((t) => !usedIds.has(t.id));
  const drawn = drawTiles(RACK_SIZE - kept.length, state.nextId);
  rack = kept.concat(drawn.tiles);
  state.rack = rack;
  state.nextId = drawn.nextId;
  state.current = [];
  state.turn += 1;
  if (state.turn > TOTAL_TURNS) {
    state.over = true;
    return;
  }
  if (state.turn % 2 === 1 && state.demandIndex < state.deck.length - 1) {
    state.demandIndex += 1;
  }
}

/**
 * SELL the word in progress. Returns true when the sale went through.
 * Feedback always says WHY: not a word, letters not in rack, or the sale.
 */
export function sellWord(state) {
  if (state.over) return false;
  const word = currentWord(state);
  if (word.length < 3) {
    state.feedback = { kind: 'bad', text: `"${word.toUpperCase() || '…'}" is too short — words need at least 3 letters.` };
    return false;
  }
  if (!isWord(word)) {
    state.feedback = { kind: 'bad', text: `"${word.toUpperCase()}" is not in the market dictionary — no buyer for it.` };
    return false;
  }
  const tiles = currentTiles(state);
  const demand = currentDemand(state);
  const { cost, revenue, profit, demandHit } = appraise(word, tiles, demand);
  state.coins += profit;
  state.totalProfit += profit;
  const sale = { word: word.toUpperCase(), cost, revenue, profit, demandHit, turn: state.turn };
  state.log.unshift(sale);
  if (!state.best || profit > state.best.profit) state.best = sale;
  const demandNote = demandHit ? ` + demand bonus ${DEMAND_BONUS} (${demand.label})` : '';
  state.feedback = profit >= 0
    ? { kind: 'good', text: `SOLD! ${sale.word} — cost ${cost} · earned ${revenue} · PROFIT +${profit}${demandNote}.` }
    : { kind: 'bad', text: `SOLD at a LOSS! ${sale.word} — cost ${cost} · earned ${revenue} · profit ${profit}. Dear letters, short word.` };
  endTurn(state);
  return true;
}

/** PASS the turn: pay the fee, redraw the whole rack, prices move. */
export function passTurn(state) {
  if (state.over) return false;
  state.coins -= PASS_FEE;
  state.feedback = { kind: 'info', text: `PASSED — paid ${PASS_FEE} coins, drew 7 fresh letters. Prices moved.` };
  state.current = [];
  endTurn(state);
  // passTurn redrew via endTurn already (used tiles = none, so all kept then
  // jittered); force a full redraw so a pass feels different from a sale.
  const drawn = drawTiles(RACK_SIZE, state.nextId);
  state.rack = drawn.tiles;
  state.nextId = drawn.nextId;
  return true;
}

/** Pick / unpick a rack tile by id. */
export function toggleTile(state, id) {
  if (state.over) return;
  const at = state.current.indexOf(id);
  if (at >= 0) state.current.splice(at, 1);
  else if (state.current.length < RACK_SIZE) state.current.push(id);
}

/** Clear the word in progress. */
export function clearWord(state) {
  state.current = [];
}

/** Remove the last picked letter. */
export function backspace(state) {
  state.current.pop();
}

/** Final tally once the day is over. */
export function finalTally(state) {
  return {
    coins: state.coins,
    wordsSold: state.log.length,
    totalProfit: state.totalProfit,
    best: state.best,
    title: closingTitle(state.coins),
  };
}
