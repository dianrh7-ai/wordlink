[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dianrh7-ai/wordlink/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dianrh7-ai/wordlink/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WordLink — The Last-Letter Chain Game

**Bounty:** "Build a Word Game People Want to Play" — https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
**Reward:** $100 total, only 10 places paid (1st $30, 2nd $22, 3rd $15, 4th $11, 5th $7, 6th $5, 7th $4, 8th $3, 9th $2, 10th $1). **Entry fee: NONE — free to enter. Do not pay anything.**
**Deadline: Monday 7 December 2026, 03:00 WIB (Sun Dec 6, 20:00 UTC).**
**Status: v1 submitted 2026-12-04 08:59 WIB (submission "Marine Axis", round 1: 2147/5671); v2 in this commit, pending resubmit before the round 2 cutoff (Sat 5 Dec 2026, 18:53 WIB).**

## What's new in v2

Round 1 landed mid-pack (2147 of 5671), so v2 makes the game visibly more
fun and more original — the things the head-to-head AI judge can see:

- **Themed levels:** every level has a word theme (Animals, Food, Space,
  Nature, Home, Travel, Music, Sport, then it repeats). Theme words pay
  **+15** and count toward a **Theme Quest**: 3 theme words complete it for
  **+50 points and +6 seconds**. The theme rotates on every level up.
- **A visible chain:** words now render as a connected path (APPLE →
  ELEPHANT → TIGER), the newest word pops, golden words wear a gold frame,
  theme words a teal frame, and a big **NEXT: T** tile shows the letter to
  play. A **STREAK ×N** badge pulses from chain 3, a **COMBO ×5/×10**
  banner fires at milestones, and a level progress bar shows the road to
  the next level.
- **Floating feedback:** every valid word floats **+4s** by the timer and
  **+N pts** by the score.
- **Synth sounds:** WebAudio effects (correct chime, wrong buzz, level-up
  arpeggio, quest sparkle) with a mute button — no audio files, no network.
- **A better ending:** the end screen shows the whole best chain as a path,
  a **New best chain!** badge, and a rank title (Word Rookie → Chain
  Builder → Word Wizard → Lexicon Legend).
- Screenshots re-staged to show all of it (quest complete, streak ×10,
  level 3, best-chain path).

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

- `main.ts` — hand-written entrypoint (rewritten by the agent; builds the
  dossier via `vendor/makefun-game.ts`), unchanged in v2. `vendor/makefun-game.ts` — kit library,
  unchanged (sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`).
- `game/index.html` + `game/src/*.js` + `game/src/style.css` — the game:
  `words.js` (dictionary), `game.js` (rules, scoring, timer), `mochi.js`
  (mascot drawing), `main.js` (UI + render loop), `shots.js` (screenshot
  staging), `random.js` (seeded RNG). No network references anywhere.
- `screenshots/` — 4 real renders of the game (seed 1, each < 256 KiB),
  re-staged for v2: 1-start (title + rules + Mochi, 94,135 bytes),
  2-play (chain 4, score 460, Animals quest 3/3 done, streak ×4, golden T,
  74,698 bytes), 3-combo (chain 10, level 3, multiplier x3, score 1280,
  streak ×10, Food quest done, 84,926 bytes), 4-end ("Purr-fect Victory!",
  1310 points, 11 words, best chain 11, 100% accuracy, Lexicon Legend,
  both "New best" badges, 53,708 bytes).
- `shots.json` — how the screenshots were staged (`?shot=...&seed=1`).
- `serve.ts` — local static server for testing (`node serve.ts`, then
  http://localhost:8080).

## Tested

- Chromium via Playwright: 4 screenshots from real renders, **no console or
  page errors**; interactive playtest — a real chain typed by hand (score and
  chain rose, a wrong word gave a clear reason and reset the chain with the
  last word as the new anchor, Hint revealed a valid word, Skip started a
  new word at −5s, the mute button toggled, the timer ticked down); a full
  round played to the end screen (see v2 notes below).
- `MAKEFUN_OUTPUT_DIR=/tmp/wordlink-v2-out node main.ts` → exit 0,
  `dossier.json` schema `makefun/dossier/v1`, 4 images, 486,554 bytes,
  no refusal.
- Grep: no `http(s)` / CDN references anywhere under `game/`.
- Fixes made during visual review: the play/combo screenshots first came out
  blank because the staging code called the screen "playing" while the section
  id is "play"; fixed, then the combo script broke on EAGLE (it ends in E,
  not L) — the chain is now scripted correctly and the combo shot shows a
  real 7-word chain at level 2.
- v2 fixes from visual review: theme/golden frames first evaluated the
  *current* theme and golden letter, so a word could lose the frame it
  earned (EARTH showed as a Space word after the theme moved on); the game
  now records per-word theme/golden flags at play time. The "New best
  score/chain" badges flashed and vanished because render() re-checked the
  stored best every frame right after storing it; they are now sticky flags
  for the round, reset when a new round starts.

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
