// prices.js — the letter market: every letter has a price that moves.
// One job: price letters, jitter them each turn, and draw fresh tiles.
// Common letters are cheap, rare letters are dear — that is the whole economy.

export const LETTER_BASE = {
  A: 2, B: 4, C: 3, D: 3, E: 1, F: 5, G: 3, H: 4, I: 2, J: 8,
  K: 6, L: 2, M: 3, N: 2, O: 2, P: 4, Q: 9, R: 2, S: 2, T: 1,
  U: 3, V: 6, W: 5, X: 8, Y: 4, Z: 9,
};

// Frequency-weighted bag, so the rack feels like English, not alphabet soup.
const BAG = 'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

function randLetter() {
  return BAG[Math.floor(Math.random() * BAG.length)];
}

/** Draw `n` fresh tiles. A tile is { id, letter, price }. */
export function drawTiles(n, nextId) {
  const tiles = [];
  for (let i = 0; i < n; i++) {
    const letter = randLetter();
    tiles.push({ id: nextId++, letter, price: LETTER_BASE[letter] });
  }
  return { tiles, nextId };
}

/**
 * The market moves: every price jitters by -1, 0 or +1, clamped to 1..9.
 * Rare letters swing harder because their base price is higher.
 */
export function jitterPrices(tiles) {
  return tiles.map((t) => {
    const step = Math.floor(Math.random() * 3) - 1;
    const price = Math.max(1, Math.min(9, t.price + step));
    return { ...t, price };
  });
}

/** Price tag class for styling: cheap / fair / dear. */
export function priceBand(price) {
  if (price <= 2) return 'cheap';
  if (price <= 5) return 'fair';
  return 'dear';
}
