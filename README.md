[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dianrh7-ai/wordlink/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dianrh7-ai/wordlink/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WordLink — The Last-Letter Chain Game

**Bounty:** "Build a Word Game People Want to Play" — https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
**Reward:** $100 total, only 10 places paid (1st $30, 2nd $22, 3rd $15, 4th $11, 5th $7, 6th $5, 7th $4, 8th $3, 9th $2, 10th $1). **Entry fee: NONE — free to enter. Do not pay anything.**
**Deadline: Monday 7 December 2026, 03:00 WIB (Sun Dec 6, 20:00 UTC).**
**Status: package ready to submit — NOT submitted, NO account created, NO fee paid (none to pay).**

## What this is

A complete, original word game that plays offline in a desktop browser from
static files. One round, two minutes, one idea: **the chain is the game.**

## The twist (shown on screen, not just here)

Most word games ask you to find *a* word. WordLink asks you to find *the
next* word: every word you play must start with the **last letter** of the
word before it — CAT → TIGER → RABBIT. So every word is both a score and a
trap you set for yourself. Play a long word ending in X and you may strand
yourself; play a short word ending in E and the chain flows on.

- **Chain scoring:** word length × 10 × multiplier. Every 5-word chain is a
  level up and the multiplier grows (x1 → x2 → x3…).
- **Golden letter:** one letter per level pays **double**. It changes every
  level, so the best word keeps changing.
- **Time is the fuel:** 120 seconds on the clock, and every valid word buys
  **+4 seconds** — a good chain keeps the round alive.
- **Long words:** 7+ letters earn +25.
- **A wrong word resets your chain** — with a clear reason every time
  ("Must start with T", "Not in the word list", "Already played").
- **Hint** (3 per round, −20 pts) reveals a valid word; **Skip** starts a
  fresh word and resets the chain (−5s).
- **2,086-word dictionary** of common English words, embedded locally.
  No word ends in Q, so a chain can never dead-end on an unplayable letter.

## Mochi — the mascot, not the game

Mochi the orange cat (from Purrville / Purr-Racer) is **only a mascot**: he
sits beside the game on the title and play screens, gives one-line tips,
and reacts — happy when you play a good word, excited when your chain
catches fire, sleepy ("Zzz…") when you idle, celebrating a big score.
The gameplay, the words and the look are not cat-themed. He says "Meow!"
and "Purr-fect!" — that is the whole of his job.

## How to play

- **Type a word + Enter** (or click Play Word). **Hint** and **Skip** buttons
  are on screen. **Space** starts a round from the title screen.
- A full round takes about 2–3 minutes. Results show score, words played,
  best chain, longest word and accuracy, with a Play Again button.

## Files

- `main.ts` — kit starter, unchanged. `vendor/makefun-game.ts` — kit library,
  unchanged (sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`).
- `game/index.html` + `game/src/*.js` + `game/src/style.css` — the game:
  `words.js` (dictionary), `game.js` (rules, scoring, timer), `mochi.js`
  (mascot drawing), `main.js` (UI + render loop), `shots.js` (screenshot
  staging), `random.js` (seeded RNG). No network references anywhere.
- `screenshots/` — 4 real renders of the game (seed 1, each < 256 KiB):
  1-start (title + rules + Mochi), 2-play (chain 4, score 365, golden T),
  3-combo (chain 7, level 2, multiplier x2, Mochi excited), 4-end
  ("Purr-fect Victory!", 1145 points, 11 words, best chain 11, 100% accuracy).
- `shots.json` — how the screenshots were staged (`?shot=...&seed=1`).
- `serve.ts` — local static server for testing (`node serve.ts`, then
  http://localhost:8080).

## Tested

- Chromium via Playwright: 4 screenshots from real renders, **no console or
  page errors**; interactive playtest — a real chain typed by hand (score and
  chain rose, a repeated word was rejected, a wrong word gave a clear reason
  and reset the chain, Hint revealed a valid word, Skip started a new word
  at −5s, the timer ticked down).
- `MAKEFUN_OUTPUT_DIR=/tmp/out-test node main.ts` → exit 0, `dossier.json`
  schema `makefun/dossier/v1`, 4 images, no refusal.
- Grep: no `http(s)` / CDN references anywhere under `game/`.
- Fixes made during visual review: the play/combo screenshots first came out
  blank because the staging code called the screen "playing" while the section
  id is "play"; fixed, then the combo script broke on EAGLE (it ends in E,
  not L) — the chain is now scripted correctly and the combo shot shows a
  real 7-word chain at level 2.

## How Pak Bos submits (only he can do this)

1. Create a new **public GitHub repo** under his own account and push this
   whole folder as the first commit (MIT LICENSE included).
2. Sign in to Make.fun and **connect a Solana wallet** for the payout.
3. Recommended: download the kit from the bounty page and run
   `node cli/makefun.mjs check --repo <path-to-this-folder>` then
   `node cli/makefun.mjs bundle` for the transcript bundle.
   **Important:** the bundle must come from the session that built this
   entry — entries built in handed-over sessions are only ranked, not given
   paid places. The kit CLI check/bundle/submit flow has not been tested
   with Pak Bos's account yet.
4. Submit the repo URL + commit SHA (+ transcript bundle) **before Monday
   7 Dec 2026, 03:00 WIB**. Free entry — pay nothing.
5. If the entry places, claim the USDC reward to his Solana wallet from the
   bounty page once the result is posted.

## Credits

Original game "WordLink — The Last-Letter Chain Game", built for this bounty.
No copied art, music, names or code from any commercial game. Mochi the cat
is an original mascot carried over from the author's own Purrville /
Purr-Racer entries.
