// WordLink UI: DOM wiring, render loop and Mochi's animation.
// The game logic lives in game.js; this file only shows it.
import { makeGame, ROUND_SECONDS } from './game.js';
import { drawMochi } from './mochi.js';
import { randomSeed } from './random.js';
import { stageShot } from './shots.js';

const $ = (id) => document.getElementById(id);

const game = makeGame(randomSeed());
let lastTick = performance.now();
let bestScore = 0;
try {
  bestScore = Number(localStorage.getItem('wordlink-best') || 0) || 0;
} catch (e) { /* storage unavailable: best score just stays in memory */ }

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
    // Chain history: newest last, max 12 chips.
    const chainEl = $('chain-list');
    const words = game.wordsPlayed.slice(-12);
    chainEl.innerHTML = '';
    if (game.seedWord) {
      const seed = document.createElement('span');
      seed.className = 'chip seed';
      seed.textContent = game.seedWord.toUpperCase();
      chainEl.appendChild(seed);
    }
    for (const w of words) {
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.textContent = w.toUpperCase();
      chainEl.appendChild(chip);
    }
    // End screen stats.
    if (game.screen === 'over') {
      $('final-score').textContent = game.score;
      $('final-words').textContent = game.wordsPlayed.length;
      $('final-chain').textContent = game.bestChain;
      $('final-longest').textContent = game.longestWord ? game.longestWord.toUpperCase() : '—';
      const acc = game.attempts ? Math.round((game.validAttempts / game.attempts) * 100) : 0;
      $('final-accuracy').textContent = `${acc}%`;
      $('final-title').textContent = game.score >= 500 ? 'Purr-fect Victory!' : "Time's Up!";
      if (game.score > bestScore) {
        bestScore = game.score;
        try { localStorage.setItem('wordlink-best', String(bestScore)); } catch (e) { /* ignore */ }
        $('new-best').style.display = 'block';
      } else {
        $('new-best').style.display = 'none';
      }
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
  }
}

$('start-btn').addEventListener('click', () => {
  game.startRound();
  show('play');
  $('word-input').focus();
});
$('again-btn').addEventListener('click', () => {
  game.startRound();
  show('play');
  $('word-input').focus();
});
$('submit-btn').addEventListener('click', submitCurrent);
$('word-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitCurrent();
});
$('hint-btn').addEventListener('click', () => {
  game.hint();
  $('word-input').focus();
});
$('skip-btn').addEventListener('click', () => {
  game.skip();
  $('word-input').focus();
});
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
