// input.js — keyboard + mouse for LETTER MARKET.
// One job: turn key presses and clicks into state moves, then re-render.
// Type a letter to pick its cheapest matching tile; Enter sells.

import { backspace, clearWord, passTurn, sellWord, toggleTile } from './state.js';

/** Pick the cheapest unpicked rack tile showing `letter`. */
function pickLetter(state, letter) {
  const upper = letter.toUpperCase();
  const candidates = state.rack
    .filter((t) => t.letter === upper && !state.current.includes(t.id))
    .sort((a, b) => a.price - b.price);
  if (candidates.length > 0) toggleTile(state, candidates[0].id);
}

/** Wire keyboard + buttons. `rerender` is called after every move. */
export function bindInput(state, root, rerender) {
  function after() {
    rerender();
    window.__shotReady = true;
  }

  root.addEventListener('click', (ev) => {
    const tile = ev.target.closest('[data-tile-id]');
    if (tile) {
      toggleTile(state, Number(tile.dataset.tileId));
      after();
      return;
    }
    if (ev.target.closest('#sell-btn')) {
      sellWord(state);
      after();
      return;
    }
    if (ev.target.closest('#pass-btn')) {
      passTurn(state);
      after();
      return;
    }
    if (ev.target.closest('#clear-btn')) {
      clearWord(state);
      after();
      return;
    }
    if (ev.target.closest('#again-btn')) {
      window.location.reload();
    }
  });

  document.addEventListener('keydown', (ev) => {
    if (state.over) {
      if (ev.key === 'Enter') window.location.reload();
      return;
    }
    if (/^[a-zA-Z]$/.test(ev.key)) {
      pickLetter(state, ev.key);
      after();
    } else if (ev.key === 'Enter') {
      sellWord(state);
      after();
    } else if (ev.key === 'Backspace') {
      backspace(state);
      after();
      ev.preventDefault();
    } else if (ev.key === 'Escape') {
      clearWord(state);
      after();
    } else if (ev.key === 'p' || ev.key === 'P') {
      passTurn(state);
      after();
    }
  });
}
