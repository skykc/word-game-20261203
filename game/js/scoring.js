// scoring.js — what a word is worth on the Letter Market.
// One job: turn a word + its tiles + the active demand into coins.
// Revenue = 10 per letter + the letters' own prices (dear letters pay more)
//           + 25 demand bonus when the word matches the demand card.
// Cost     = the sum of the used tiles' prices (you buy the letters you spell).
// Profit   = revenue - cost. The score IS the coin purse.

import { matchesDemand } from './words.js';

export const DEMAND_BONUS = 25;
export const PER_LETTER = 10;

/** Coins earned for selling `word`, before paying for its letters. */
export function revenueFor(word, tilesUsed, demand) {
  let revenue = word.length * PER_LETTER;
  for (const t of tilesUsed) revenue += t.price;
  const demandHit = demand ? matchesDemand(word, demand) : false;
  if (demandHit) revenue += DEMAND_BONUS;
  return { revenue, demandHit };
}

/** Coins paid to buy the letters of the word. */
export function costFor(tilesUsed) {
  return tilesUsed.reduce((sum, t) => sum + t.price, 0);
}

/**
 * Full appraisal of a word. Returns { cost, revenue, profit, demandHit }.
 * A word is only worth selling when profit > 0 — short words of dear
 * letters can LOSE money, and that is a decision the player has to make.
 */
export function appraise(word, tilesUsed, demand) {
  const cost = costFor(tilesUsed);
  const { revenue, demandHit } = revenueFor(word, tilesUsed, demand);
  return { cost, revenue, profit: revenue - cost, demandHit };
}

/** Closing title for the final coin purse. */
export function closingTitle(coins) {
  if (coins >= 200) return 'MARKET MOGUL';
  if (coins >= 150) return 'SHARP TRADER';
  if (coins >= 100) return 'WORD BROKER';
  if (coins >= 60) return 'STREET HAWKER';
  return 'PENNY SPELLER';
}
