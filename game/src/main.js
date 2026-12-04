// WordLink UI: DOM wiring, render loop and Mochi's animation.
// The game logic lives in game.js; this file only shows it.
import { makeGame, ROUND_SECONDS } from './game.js';
import { drawMochi } from './mochi.js';
import { randomSeed } from './random.js';
import { stageShot } from './shots.js';
import { sound } from './sound.js';

const $ = (id) => document.getElementById(id);

const game = makeGame(randomSeed());
let lastTick = performance.now();
let bestScore = 0;
try {
  bestScore = Number(localStorage.getItem('wordlink-best') || 0) || 0;
} catch (e) { /* storage unavailable: best score just stays in memory */ }
let bestChain = 0;
try {
  bestChain = Number(localStorage.getItem('wordlink-best-chain') || 0) || 0;
} catch (e) { /* storage unavailable: best chain just stays in memory */ }

// Whether this round broke the stored records. Flags, not a re-check:
// render runs every frame and the stored best updates on the first frame,
// so re-comparing each frame would hide the badge again immediately.
let brokeScoreRecord = false;
let brokeChainRecord = false;

// A floating "+4s" / "+120 pts" chip that rises and fades (CSS animation).
function showFloat(anchorId, text, kind) {
  const host = $(anchorId);
  if (!host) return;
  const chip = document.createElement('span');
  chip.className = `float-chip ${kind || ''}`;
  chip.textContent = text;
  host.appendChild(chip);
  window.setTimeout(() => chip.remove(), 1000);
}

function showCombo(chain) {
  const banner = $('combo-banner');
  if (!banner) return;
  banner.textContent = `COMBO ×${chain}!`;
  banner.classList.remove('show');
  void banner.offsetWidth;
  banner.classList.add('show');
  window.setTimeout(() => banner.classList.remove('show'), 1400);
}
let comboShownFor = 0;

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
}

function show(screen) {
  for (const name of ['title', 'play', 'over']) {
    $(`screen-${name}`).classList.toggle('active', name === screen);
  }
}

function render() {
  const now = performance.now();
  // Timer.
  game.tick((now - lastTick) / 1000);
  lastTick = now;
  if (game.screen === 'over') show('over');
  if (game.screen !== 'title') {
    $('time-num').textContent = fmtTime(Math.max(0, game.timeLeft));
    $('time-bar').style.width = `${(game.timeLeft / ROUND_SECONDS) * 100}%`;
    $('time-bar').classList.toggle('low', game.timeLeft <= 20);
    $('score-num').textContent = game.score;
    $('chain-num').textContent = game.chain;
    $('mult-num').textContent = `x${game.multiplier()}`;
    $('level-num').textContent = game.level;
    $('golden-num').textContent = game.golden ? game.golden.toUpperCase() : '—';
    $('best-num').textContent = Math.max(bestScore, game.score);
    $('hint-btn').textContent = `Hint (${game.hintsLeft} left, −20)`;
    $('hint-btn').disabled = game.hintsLeft <= 0;
    $('req-letter').textContent = game.requiredLetter ? game.requiredLetter.toUpperCase() : '—';
    $('last-word').textContent = game.lastWord ? game.lastWord.toUpperCase() : '';
    $('feedback').textContent = game.lastGain ? game.lastGain.text : (game.lastError || '');
    $('feedback').className = game.lastGain ? 'feedback good' : 'feedback bad';
    $('hint-line').textContent = game.lastHint ? `Hint: try “${game.lastHint.toUpperCase()}”` : '';
    // Theme banner + quest progress (v2).
    if (game.theme) {
      $('theme-name').textContent = `${game.theme.icon} LEVEL ${game.level} — ${game.theme.name.toUpperCase()}`;
      $('quest-progress').textContent = game.questDone
        ? `Theme quest: ${game.questTarget}/${game.questTarget} ✓ Done! +50, +6s`
        : `Theme quest: ${game.themeHits}/${game.questTarget} ${game.theme.name} words (+15 each)`;
      $('theme-banner').classList.toggle('done', game.questDone);
    }
    // Streak badge (chain of 3+).
    const streakEl = $('streak-badge');
    if (game.chain >= 3) {
      streakEl.style.display = '';
      streakEl.textContent = `🔥 STREAK ×${game.chain}`;
      streakEl.classList.toggle('hot', game.chain >= 5);
    } else {
      streakEl.style.display = 'none';
    }
    // Level progress: words into the current level (5 per level).
    const intoLevel = game.chain % 5;
    $('level-progress-text').textContent = `Level ${game.level} — ${intoLevel}/5 words to Level ${game.level + 1}`;
    $('level-bar').style.width = `${(intoLevel / 5) * 100}%`;
    // Chain history as a connected path: seed + current chain, joined by
    // arrows. The newest chip pops; golden words wear a gold frame; theme
    // words wear a teal frame.
    const chainEl = $('chain-list');
    const words = game.chainWords.slice(-12);
    chainEl.innerHTML = '';
    const addChip = (text, cls) => {
      const chip = document.createElement('span');
      chip.className = cls;
      chip.textContent = text;
      chainEl.appendChild(chip);
    };
    const addArrow = () => {
      const a = document.createElement('span');
      a.className = 'chain-arrow';
      a.textContent = '→';
      chainEl.appendChild(a);
    };
    if (game.seedWord) {
      // The anchor chip is where the chain restarts from: the seed word at
      // the start, the last word after a reset (a wrong word breaks the
      // chain but the next word still continues from the last word).
      const anchor = game.chainWords.length === 0 && game.lastWord ? game.lastWord : game.seedWord;
      addChip(anchor.toUpperCase(), 'chip seed');
    }
    words.forEach((w, i) => {
      addArrow();
      const classes = ['chip'];
      // Frames record what the word was when it was played (a word keeps
      // its theme/golden frame even after the theme or golden letter moves on).
      if (game.themePlayed && game.themePlayed.has(w)) classes.push('theme');
      if (game.goldenPlayed && game.goldenPlayed.has(w)) classes.push('golden');
      if (i === words.length - 1) classes.push('latest');
      addChip(w.toUpperCase(), classes.join(' '));
    });
    // The big next-letter tile at the end of the chain.
    $('next-tile').textContent = game.requiredLetter ? `NEXT: ${game.requiredLetter.toUpperCase()}` : 'NEXT: —';
    // End screen stats.
    if (game.screen === 'over') {
      $('final-score').textContent = game.score;
      $('final-words').textContent = game.wordsPlayed.length;
      $('final-chain').textContent = game.bestChain;
      $('final-longest').textContent = game.longestWord ? game.longestWord.toUpperCase() : '—';
      const acc = game.attempts ? Math.round((game.validAttempts / game.attempts) * 100) : 0;
      $('final-accuracy').textContent = `${acc}%`;
      $('final-title').textContent = game.score >= 500 ? 'Purr-fect Victory!' : "Time's Up!";
      const rank = game.score >= 1000 ? 'Lexicon Legend' : game.score >= 600 ? 'Word Wizard' : game.score >= 300 ? 'Chain Builder' : 'Word Rookie';
      $('final-rank').textContent = `Rank: ${rank}`;
      // Best chain as a connected path.
      const pathEl = $('final-chain-path');
      pathEl.innerHTML = '';
      game.bestChainWords.forEach((w, i) => {
        if (i > 0) {
          const a = document.createElement('span');
          a.className = 'chain-arrow';
          a.textContent = '→';
          pathEl.appendChild(a);
        }
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.textContent = w.toUpperCase();
        pathEl.appendChild(chip);
      });
      if (game.score > bestScore) {
        bestScore = game.score;
        brokeScoreRecord = true;
        try { localStorage.setItem('wordlink-best', String(bestScore)); } catch (e) { /* ignore */ }
      }
      $('new-best').style.display = brokeScoreRecord ? 'block' : 'none';
      if (game.bestChain > bestChain) {
        bestChain = game.bestChain;
        brokeChainRecord = true;
        try { localStorage.setItem('wordlink-best-chain', String(bestChain)); } catch (e) { /* ignore */ }
      }
      $('new-best-chain').style.display = brokeChainRecord ? 'block' : 'none';
    }
  }
  $('best-title').textContent = bestScore > 0 ? `Best score: ${bestScore}` : '';
  // Mochi (title screen and play sidebar both carry him).
  const mood = game.mood(now);
  const tip = game.tip();
  for (const [canvasId, tipId] of [['mochi', 'mochi-tip'], ['mochi-play', 'mochi-tip-play']]) {
    const canvas = $(canvasId);
    if (!canvas) continue;
    drawMochi(canvas.getContext('2d'), canvas.width, canvas.height, mood, now);
    const tipEl = $(tipId);
    if (tipEl) tipEl.textContent = tip;
  }
  requestAnimationFrame(render);
}

function submitCurrent() {
  const input = $('word-input');
  const res = game.submit(input.value);
  input.value = '';
  input.focus();
  if (res.ok && game.screen === 'playing') {
    // A small pop on the score when a word lands.
    $('score-num').classList.remove('pop');
    void $('score-num').offsetWidth;
    $('score-num').classList.add('pop');
    showFloat('timer-box', '+4s', 'time');
    showFloat('score-stat', `+${res.points}`, 'pts');
    sound.correct();
    if (res.questDone) sound.quest();
    if (res.leveledUp) sound.levelUp();
    if (game.chain > 0 && game.chain % 5 === 0 && game.chain !== comboShownFor) {
      comboShownFor = game.chain;
      showCombo(game.chain);
    }
  } else if (!res.ok && res.message) {
    sound.wrong();
  }
  if (game.chain < 5) comboShownFor = 0;
}

$('start-btn').addEventListener('click', () => {
  sound.unlock();
  sound.blip();
  brokeScoreRecord = false;
  brokeChainRecord = false;
  game.startRound();
  show('play');
  $('word-input').focus();
});
$('again-btn').addEventListener('click', () => {
  sound.unlock();
  sound.blip();
  brokeScoreRecord = false;
  brokeChainRecord = false;
  game.startRound();
  show('play');
  $('word-input').focus();
});
$('submit-btn').addEventListener('click', submitCurrent);
$('word-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitCurrent();
});
$('hint-btn').addEventListener('click', () => {
  sound.blip();
  game.hint();
  $('word-input').focus();
});
$('skip-btn').addEventListener('click', () => {
  sound.blip();
  game.skip();
  $('word-input').focus();
});
$('mute-btn').addEventListener('click', () => {
  sound.toggle();
  $('mute-btn').textContent = sound.muted ? '🔇' : '🔊';
});
$('mute-btn').textContent = sound.muted ? '🔇' : '🔊';
$('how-btn').addEventListener('click', () => {
  $('how-panel').classList.toggle('open');
});
document.addEventListener('keydown', (e) => {
  if (e.key === ' ' && game.screen === 'title') {
    e.preventDefault();
    $('start-btn').click();
  }
});

// Screenshot staging (?shot=start|play|combo|end&seed=1): a real round,
// played forward with fixed words, so the frame is what a real player sees.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 1);
if (shot) {
  stageShot(shot, game, seed);
  // game.screen is 'playing'; the section id is 'play'.
  show(game.screen === 'playing' ? 'play' : game.screen);
  if (game.screen === 'playing') game.frozen = true;
}
if (game.screen === 'title') show('title');
requestAnimationFrame(render);
