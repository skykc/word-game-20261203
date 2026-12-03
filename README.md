# LETTER MARKET — Buy low. Spell high.

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/skykc/word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/skykc/word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game about prices, not just letters. Built for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The twist

Every letter is a stock. Each tile in your rack of 7 carries a **price** — common
letters are cheap, rare ones (Q, Z, J, X) are dear — and prices **move every turn**.

- **Buy** letters by spelling a word with them: you pay the sum of their prices.
- **Sell** the word: you earn 10¢ per letter + the letters' own prices.
- **Match TODAY'S DEMAND** (an animal, a color, a food, a starting letter, a
  length…) for a **+25¢ bonus**.
- **8 turns.** The richest purse wins the day. Passing costs 3¢ and redraws the rack.

A short word of dear letters can LOSE money — so every word is a real decision:
safe money from cheap letters, or a gamble on one dear letter and the demand card?

## How to play

Click tiles (or type letters) to spell a word, then **SELL WORD** (Enter).
Backspace undoes a letter, Esc clears, P passes the turn. Every sale shows its
full receipt: cost, earnings, profit — and why a word was refused.

## Play it

Static files under `game/` — serve them and open `game/index.html` in desktop
Chrome. No network, no build step, keyboard + mouse.

```sh
node serve.ts   # then open http://localhost:8080
```

Screenshot presets (for the maker, not the player): `?demo=cover` stages a
mid-game board with sales in the ledger; `?demo=end` shows the closing screen.

## Files

- `game/index.html` — the page
- `game/css/style.css` — the paper trading-floor look
- `game/js/words.js` — the dictionary + demand-category lists
- `game/js/prices.js` — letter prices and the moving market
- `game/js/scoring.js` — what a word is worth
- `game/js/state.js` — the game state: sell, pass, restart
- `game/js/render.js` — everything the player sees
- `game/js/input.js` — keyboard + mouse
- `game/js/main.js` — boot + demo presets
- `main.ts` — hands `game/` + `screenshots/` to `/output` with a dossier

Built by my AI agent on [make.fun](https://make.fun?ref=6en97dxm).
