// WordLink game state: one timed last-letter chain round.
// Rules, all visible on screen: type a word that starts with the last
// letter of the previous word. 3+ letters, in the dictionary, never twice.
// Score = word length x 10 x chain multiplier; long words (7+) earn a bonus;
// a golden letter pays double. Every 5-word chain is a level up, and every
// valid word adds time, so a good chain keeps the round alive.
import { isWord, randomSeedWord, randomWordStartingWith } from './words.js';
import { mulberry32 } from './random.js';

export const ROUND_SECONDS = 120;
export const TIME_PER_WORD = 4;
export const MIN_LEN = 3;
export const HINTS_PER_ROUND = 3;
export const HINT_COST = 20;
export const SKIP_COST_SECONDS = 5;

export const GOLDEN_LETTERS = 'aeinrstl';

export function makeGame(seed) {
  const rng = mulberry32(seed);
  const game = {
    seed,
    rng,
    screen: 'title', // title | playing | over
    timeLeft: ROUND_SECONDS,
    score: 0,
    chain: 0,
    bestChain: 0,
    level: 1,
    golden: null,
    seedWord: null,
    lastWord: null,
    requiredLetter: null,
    used: new Set(),
    wordsPlayed: [],
    attempts: 0,
    validAttempts: 0,
    longestWord: '',
    hintsLeft: HINTS_PER_ROUND,
    lastHint: null,
    lastGain: null, // { text, points } shown as floating feedback
    lastError: null,
    lastValidAt: 0, // ms timestamp, for Mochi's idle/sleepy mood
    startedAt: 0,
    elapsedMs: 0,
    frozen: false, // screenshots: stop the timer
    overReason: null,

    startRound(fixedSeedWord) {
      this.screen = 'playing';
      this.timeLeft = ROUND_SECONDS;
      this.score = 0;
      this.chain = 0;
      this.bestChain = 0;
      this.level = 1;
      this.used = new Set();
      this.wordsPlayed = [];
      this.attempts = 0;
      this.validAttempts = 0;
      this.longestWord = '';
      this.hintsLeft = HINTS_PER_ROUND;
      this.lastHint = null;
      this.lastGain = null;
      this.lastError = null;
      this.startedAt = performance.now();
      this.elapsedMs = 0;
      this.overReason = null;
      this.seedWord = fixedSeedWord || randomSeedWord(this.rng);
      this.used.add(this.seedWord);
      this.lastWord = this.seedWord;
      this.requiredLetter = this.seedWord[this.seedWord.length - 1];
      this.golden = this.pickGolden();
      this.lastValidAt = performance.now();
    },

    pickGolden() {
      return GOLDEN_LETTERS[Math.floor(this.rng() * GOLDEN_LETTERS.length)];
    },

    multiplier() {
      return 1 + Math.floor(this.chain / 5);
    },

    // One submitted word. Returns { ok, points, message }.
    submit(raw) {
      if (this.screen !== 'playing') return { ok: false, message: '' };
      const word = raw.trim().toLowerCase();
      this.attempts += 1;
      if (word.length < MIN_LEN) {
        this.chain = 0;
        this.lastError = `Too short — ${MIN_LEN} letters minimum. Chain reset.`;
        this.lastGain = null;
        return { ok: false, message: this.lastError };
      }
      if (word[0] !== this.requiredLetter) {
        this.chain = 0;
        this.lastError = `Must start with “${this.requiredLetter.toUpperCase()}”. Chain reset.`;
        this.lastGain = null;
        return { ok: false, message: this.lastError };
      }
      if (this.used.has(word)) {
        this.chain = 0;
        this.lastError = `“${word.toUpperCase()}” was already played. Chain reset.`;
        this.lastGain = null;
        return { ok: false, message: this.lastError };
      }
      if (!isWord(word)) {
        this.chain = 0;
        this.lastError = `“${word.toUpperCase()}” is not in the word list. Chain reset.`;
        this.lastGain = null;
        return { ok: false, message: this.lastError };
      }
      // Valid word.
      this.validAttempts += 1;
      this.used.add(word);
      this.wordsPlayed.push(word);
      if (word.length > this.longestWord.length) this.longestWord = word;
      this.chain += 1;
      if (this.chain > this.bestChain) this.bestChain = this.chain;
      const isGolden = word[0] === this.golden;
      let points = word.length * 10 * this.multiplier();
      if (isGolden) points *= 2;
      let bonus = 0;
      if (word.length >= 7) bonus += 25;
      points += bonus;
      this.score += points;
      this.timeLeft = Math.min(ROUND_SECONDS, this.timeLeft + TIME_PER_WORD);
      this.requiredLetter = word[word.length - 1];
      this.lastWord = word;
      this.lastValidAt = performance.now();
      const levelBefore = this.level;
      this.level = 1 + Math.floor(this.chain / 5);
      if (this.level > levelBefore) this.golden = this.pickGolden();
      this.lastError = null;
      const parts = [`+${points}`];
      if (isGolden) parts.push('Golden letter x2!');
      if (bonus) parts.push('Long word +25');
      if (this.level > levelBefore) parts.push(`Level ${this.level}!`);
      this.lastGain = { text: parts.join('  ·  '), points };
      return { ok: true, points, message: this.lastGain.text, leveledUp: this.level > levelBefore };
    },

    // Reveal one valid word for the required letter. Costs points, 3 per round.
    hint() {
      if (this.screen !== 'playing' || this.hintsLeft <= 0) return null;
      const word = randomWordStartingWith(this.requiredLetter, this.rng, this.used);
      if (!word) return null;
      this.hintsLeft -= 1;
      this.score = Math.max(0, this.score - HINT_COST);
      this.lastHint = word;
      this.lastError = null;
      return word;
    },

    // Give up on the current letter: a fresh seed word, chain resets, -5s.
    skip() {
      if (this.screen !== 'playing') return;
      this.chain = 0;
      this.timeLeft = Math.max(0, this.timeLeft - SKIP_COST_SECONDS);
      this.seedWord = randomSeedWord(this.rng);
      this.used.add(this.seedWord);
      this.lastWord = this.seedWord;
      this.requiredLetter = this.seedWord[this.seedWord.length - 1];
      this.lastHint = null;
      this.lastError = null;
      this.lastGain = { text: `New start: “${this.seedWord.toUpperCase()}” (−${SKIP_COST_SECONDS}s)`, points: 0 };
    },

    tick(dtSeconds) {
      if (this.screen !== 'playing' || this.frozen) return;
      this.timeLeft -= dtSeconds;
      this.elapsedMs = performance.now() - this.startedAt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.screen = 'over';
        this.overReason = "Time's up!";
      }
    },

    // Mochi's mood for the mascot panel.
    mood(now) {
      if (this.screen === 'over') return this.score >= 500 ? 'celebrate' : 'happy';
      if (this.screen === 'title') return 'idle';
      if (this.chain >= 5) return 'excited';
      if (now - this.lastValidAt > 12000) return 'sleepy';
      if (now - this.lastValidAt < 1500) return 'happy';
      return 'idle';
    },

    tip() {
      if (this.screen === 'title') return 'Meow! Type a word that starts with the last letter of the one before it.';
      if (this.screen === 'over') {
        return this.score >= 500
          ? 'Purr-fect Victory! That was a great round, human.'
          : 'Meow! Good round. One more? The chain is waiting.';
      }
      if (this.chain >= 10) return 'Meow! Unstoppable! Keep the chain going!';
      if (this.chain >= 5) return 'Purr-fect! Your chain is on fire!';
      if (this.lastGain) return 'Meow! Nice word. What starts with ' + this.requiredLetter.toUpperCase() + '?';
      if (nowIdle(this)) return 'Zzz... stuck? The Hint button knows a word. Meow.';
      return `Start with “${this.requiredLetter.toUpperCase()}” — any word in the list works.`;
    },
  };
  return game;
}

function nowIdle(game) {
  return performance.now() - game.lastValidAt > 12000;
}
