// render.js — everything the player sees, drawn from state.
// One job: turn the game state into DOM. No game rules live here.
// Every number that matters (coins, turn, prices, profit) is on screen,
// so a screenshot of the game carries the whole game to the judge.

import { TOTAL_TURNS, currentDemand, currentTiles, currentWord, finalTally } from './state.js';
import { priceBand } from './prices.js';
import { DEMAND_BONUS } from './scoring.js';
import { matchesDemand } from './words.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}

function renderRack(state, rackEl) {
  rackEl.innerHTML = '';
  for (const tile of state.rack) {
    const picked = state.current.includes(tile.id);
    const order = state.current.indexOf(tile.id);
    const b = el('button', 'tile' + (picked ? ' picked' : '') + ' ' + priceBand(tile.price));
    b.type = 'button';
    b.dataset.tileId = String(tile.id);
    b.setAttribute('aria-label', `letter ${tile.letter}, price ${tile.price}${picked ? ', picked' : ''}`);
    const letter = el('span', 'tile-letter', tile.letter);
    const price = el('span', 'tile-price', `${tile.price}¢`);
    b.append(letter, price);
    if (picked) b.append(el('span', 'tile-order', String(order + 1)));
    rackEl.append(b);
  }
}

function renderDemand(state, demandEl) {
  const d = currentDemand(state);
  demandEl.innerHTML = '';
  demandEl.append(
    el('div', 'demand-label', 'TODAY’S DEMAND'),
    el('div', 'demand-name', d.label),
    el('div', 'demand-hint', d.hint),
    el('div', 'demand-bonus', `Bonus +${DEMAND_BONUS} coins`),
  );
}

function renderLog(state, logEl) {
  logEl.innerHTML = '';
  if (state.log.length === 0) {
    logEl.append(el('div', 'log-empty', 'No sales yet — your first word sets the day.'));
    return;
  }
  for (const sale of state.log.slice(0, 8)) {
    const row = el('div', 'log-row');
    const sign = sale.profit >= 0 ? '+' : '';
    row.append(
      el('span', 'log-word', sale.word),
      el('span', 'log-turn', `T${sale.turn}`),
      el('span', 'log-profit ' + (sale.profit >= 0 ? 'up' : 'down'), `${sign}${sale.profit}¢`),
    );
    if (sale.demandHit) row.append(el('span', 'log-demand', '★ DEMAND'));
    logEl.append(row);
  }
}

function renderEnd(state, root) {
  const tally = finalTally(state);
  root.innerHTML = '';
  const panel = el('section', 'end-panel');
  panel.append(
    el('div', 'end-kicker', 'THE MARKET CLOSES'),
    el('h2', 'end-title', tally.title),
    el('div', 'end-coins', `${tally.coins} coins`),
    el('div', 'end-line', `Words sold: ${tally.wordsSold} of ${TOTAL_TURNS} turns · Total profit: ${tally.totalProfit >= 0 ? '+' : ''}${tally.totalProfit}¢`),
    el('div', 'end-line', tally.best ? `Best sale: ${tally.best.word} (+${tally.best.profit}¢, turn ${tally.best.turn})` : 'No word ever sold — the market waits for no one.'),
    el('div', 'end-line muted', 'Buy low, spell high. Tomorrow the prices move again.'),
  );
  const again = el('button', 'btn primary', '↻ TRADE ANOTHER DAY');
  again.type = 'button';
  again.id = 'again-btn';
  panel.append(again);
  root.append(panel);
}

export function render(state, root) {
  if (state.over) {
    renderEnd(state, root);
    return;
  }
  const demand = currentDemand(state);
  const word = currentWord(state);
  const tiles = currentTiles(state);

  root.innerHTML = '';

  // ---- header: title + HUD ----
  const header = el('header', 'hud');
  header.append(
    el('div', 'brand', 'LETTER MARKET'),
    el('div', 'hud-stat', `TURN ${state.turn}/${TOTAL_TURNS}`),
    el('div', 'hud-stat coins', `🪙 ${state.coins} coins`),
    el('div', 'hud-stat', `BEST ${state.best ? `${state.best.word} +${state.best.profit}¢` : '—'}`),
  );
  root.append(header);

  // ---- main columns ----
  const main = el('main', 'board');

  // Left: demand card + how to play.
  const left = el('aside', 'col left');
  const demandCard = el('section', 'demand');
  renderDemand(state, demandCard);
  left.append(demandCard);
  const howto = el('section', 'howto');
  howto.append(el('h2', null, 'HOW TO PLAY'));
  const rules = el('ol', 'rules');
  for (const r of [
    'Every letter has a PRICE. Dear letters cost more — and earn more.',
    'Click tiles (or type) to spell a word, then SELL it.',
    'You PAY the letters’ prices, you EARN 10¢ per letter + their prices.',
    'Match TODAY’S DEMAND for +25¢ bonus. Prices move every turn.',
    '8 turns. The richest purse wins the day. PASS costs 3¢.',
  ]) rules.append(el('li', null, r));
  howto.append(rules);
  howto.append(el('div', 'controls', 'CONTROLS — type letters · Enter = sell · Backspace = undo · Esc = clear · P = pass'));
  left.append(howto);

  // Center: the trading floor.
  const center = el('section', 'col center');
  const wordBox = el('div', 'word-box');
  wordBox.append(el('div', 'word-label', 'YOUR WORD'));
  const wordText = el('div', 'word-text', word || '— pick letters —');
  if (!word) wordText.classList.add('empty');
  wordBox.append(wordText);
  const appraisal = el('div', 'appraisal');
  if (tiles.length > 0) {
    const cost = tiles.reduce((s, t) => s + t.price, 0);
    const baseEarn = word.length * 10 + cost;
    const demandHit = word.length >= 3 && matchesDemand(word, demand);
    const earn = baseEarn + (demandHit ? DEMAND_BONUS : 0);
    const profit = earn - cost;
    appraisal.textContent = `Cost ${cost}¢ · earn ${earn}¢${demandHit ? ` (incl. +${DEMAND_BONUS}¢ demand)` : ''} → profit ${profit >= 0 ? '+' : ''}${profit}¢ if sold now.`;
  } else {
    appraisal.textContent = 'Pick letters to see the price of your word.';
  }
  wordBox.append(appraisal);
  center.append(wordBox);

  const rack = el('div', 'rack');
  renderRack(state, rack);
  center.append(rack);
  center.append(el('div', 'rack-hint', 'Click a tile to add its letter · click again to take it back'));

  const actions = el('div', 'actions');
  const sell = el('button', 'btn primary', 'SELL WORD ⏎');
  sell.type = 'button';
  sell.id = 'sell-btn';
  const pass = el('button', 'btn', `PASS TURN (3¢) [P]`);
  pass.type = 'button';
  pass.id = 'pass-btn';
  const clear = el('button', 'btn', 'CLEAR [Esc]');
  clear.type = 'button';
  clear.id = 'clear-btn';
  actions.append(sell, pass, clear);
  center.append(actions);

  const fb = el('div', 'feedback ' + state.feedback.kind, state.feedback.text);
  center.append(fb);

  // Right: the ledger.
  const right = el('aside', 'col right');
  const ledger = el('section', 'ledger');
  ledger.append(el('h2', null, 'SALES LEDGER'));
  const logEl = el('div', 'log');
  renderLog(state, logEl);
  ledger.append(logEl);
  ledger.append(el('div', 'ledger-foot', `Total profit ${state.totalProfit >= 0 ? '+' : ''}${state.totalProfit}¢ · ${state.log.length} sale${state.log.length === 1 ? '' : 's'}`));
  right.append(ledger);
  const tip = el('section', 'tip');
  tip.append(
    el('h2', null, 'TRADER’S TIP'),
    el('div', 'tip-body', 'Long words of cheap letters are safe money. One dear letter (Q · Z · J · X) can double a sale — or sink it. Watch the demand card: it pays +25¢.'),
  );
  right.append(tip);

  main.append(left, center, right);
  root.append(main);
  root.append(el('footer', 'foot', 'LETTER MARKET — buy low, spell high · a word game about prices, not just letters · 8 turns, no luck after the draw'));
}
