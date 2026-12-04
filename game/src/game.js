// WordLink game state: one timed last-letter chain round.
// Rules, all visible on screen: type a word that starts with the last
// letter of the previous word. 3+ letters, in the dictionary, never twice.
// Score = word length x 10 x chain multiplier; long words (7+) earn a bonus;
// a golden letter pays double. Every 5-word chain is a level up, and every
// valid word adds time, so a good chain keeps the round alive.
import { isWord, randomSeedWord, randomWordStartingWith, themeForLevel } from './words.js';
import { mulberry32 } from './random.js';

export const ROUND_SECONDS = 120;
export const TIME_PER_WORD = 4;
export const MIN_LEN = 3;
export const HINTS_PER_ROUND = 3;
export const HINT_COST = 20;
export const SKIP_COST_SECONDS = 5;

export const GOLDEN_LETTERS = 'aeinrstl';

// Theme quest constants (v2): a word matching the current level's theme
// pays a bonus and counts toward the quest; completing the quest pays a
// lump sum and bonus time.
export const THEME_BONUS = 15;
export const QUEST_TARGET = 3;
export const QUEST_POINTS = 50;
export const QUEST_SECONDS = 6;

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

    // Theme quest (v2): the level's word theme and the quest progress.
    theme: null,
    themeWords: null, // Set: dictionary words of the current theme
    themeHits: 0, // theme words played this level
    questTarget: QUEST_TARGET,
    questDone: false,
    questJustDone: false, // transient: true only on the completing submit
    chainWords: [], // words of the current chain, in order
    bestChainWords: [], // words of the best chain so far, in order
    themePlayed: null, // Set: chain words that were theme words when played
    goldenPlayed: null, // Set: chain words that were golden when played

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
      this.theme = themeForLevel(1);
      this.themeWords = new Set(this.theme.words);
      this.themeHits = 0;
      this.questTarget = QUEST_TARGET;
      this.questDone = false;
      this.questJustDone = false;
      this.chainWords = [];
      this.bestChainWords = [];
      this.themePlayed = new Set();
      this.goldenPlayed = new Set();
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
        this.chainWords = [];
        this.themePlayed.clear();
        this.goldenPlayed.clear();
        this.lastError = `Too short — ${MIN_LEN} letters minimum. Chain reset.`;
        this.lastGain = null;
        return { ok: false, message: this.lastError };
      }
      if (word[0] !== this.requiredLetter) {
        this.chain = 0;
        this.chainWords = [];
        this.themePlayed.clear();
        this.goldenPlayed.clear();
        this.lastError = `Must start with “${this.requiredLetter.toUpperCase()}”. Chain reset.`;
        this.lastGain = null;
        return { ok: false, message: this.lastError };
      }
      if (this.used.has(word)) {
        this.chain = 0;
        this.chainWords = [];
        this.themePlayed.clear();
        this.goldenPlayed.clear();
        this.lastError = `“${word.toUpperCase()}” was already played. Chain reset.`;
        this.lastGain = null;
        return { ok: false, message: this.lastError };
      }
      if (!isWord(word)) {
        this.chain = 0;
        this.chainWords = [];
        this.themePlayed.clear();
        this.goldenPlayed.clear();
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
      this.chainWords.push(word);
      if (this.chain > this.bestChain) {
        this.bestChain = this.chain;
        this.bestChainWords = this.chainWords.slice();
      }
      const isGolden = word[0] === this.golden;
      if (isGolden) this.goldenPlayed.add(word);
      const isTheme = this.themeWords.has(word);
      let points = word.length * 10 * this.multiplier();
      if (isGolden) points *= 2;
      let bonus = 0;
      if (word.length >= 7) bonus += 25;
      points += bonus;
      if (isTheme) {
        this.themePlayed.add(word);
        points += THEME_BONUS;
        this.themeHits += 1;
      }
      this.score += points;
      this.timeLeft = Math.min(ROUND_SECONDS, this.timeLeft + TIME_PER_WORD);
      // Theme quest: 3 theme words in a level complete it.
      this.questJustDone = false;
      if (isTheme && !this.questDone && this.themeHits >= this.questTarget) {
        this.questDone = true;
        this.questJustDone = true;
        this.score += QUEST_POINTS;
        this.timeLeft = Math.min(ROUND_SECONDS, this.timeLeft + QUEST_SECONDS);
      }
      this.requiredLetter = word[word.length - 1];
      this.lastWord = word;
      this.lastValidAt = performance.now();
      const levelBefore = this.level;
      this.level = 1 + Math.floor(this.chain / 5);
      if (this.level > levelBefore) {
        this.golden = this.pickGolden();
        // New level, new theme: the quest restarts for the new theme.
        this.theme = themeForLevel(this.level);
        this.themeWords = new Set(this.theme.words);
        this.themeHits = 0;
        this.questDone = false;
      }
      this.lastError = null;
      const parts = [`+${points}`];
      if (isGolden) parts.push('Golden letter x2!');
      if (bonus) parts.push('Long word +25');
      if (isTheme) parts.push('Theme +15');
      if (this.questJustDone) parts.push(`Quest complete! +${QUEST_POINTS}, +${QUEST_SECONDS}s`);
      if (this.level > levelBefore) parts.push(`Level ${this.level} — ${this.theme.name}!`);
      this.lastGain = { text: parts.join('  ·  '), points };
      return { ok: true, points, message: this.lastGain.text, leveledUp: this.level > levelBefore, isTheme, questDone: this.questJustDone };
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
      this.chainWords = [];
      this.themePlayed.clear();
      this.goldenPlayed.clear();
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
      if (!this.questDone && this.themeHits > 0) return `Meow! ${this.questTarget - this.themeHits} more ${this.theme.name} word${this.questTarget - this.themeHits === 1 ? '' : 's'} for the Theme Quest!`;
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
