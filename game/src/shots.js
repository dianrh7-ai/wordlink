// Screenshot scenes behind ?shot=start|play|combo|end&seed=1.
// Each stages a real round: the same submit() a player uses, fed with
// fixed valid words, so the frame is what real play looks like and the
// same seed always gives the same frame.
export function stageShot(name, game, seed) {
  void seed; // scenes are scripted, so the frame is identical every run.
  if (name === 'start') {
    game.screen = 'title';
    return;
  }
  // Fixed scripted chains (all valid last-letter chains from the seed word).
  // Careful: EAGLE ends in E, so the word after it must start with E.
  const scripts = {
    play: ['elephant', 'tiger', 'rabbit', 'table'],
    combo: ['elephant', 'tiger', 'rabbit', 'table', 'eagle', 'earth', 'hat'],
    end: ['elephant', 'tiger', 'rabbit', 'table', 'eagle', 'earth', 'hat', 'train', 'nail', 'lamp', 'pear'],
  };
  const words = scripts[name] || scripts.play;
  game.startRound('apple');
  // Force a fixed golden letter so the combo shot reads clearly.
  game.golden = 't';
  for (const w of words) game.submit(w);
  if (name === 'end') {
    game.timeLeft = 0;
    game.screen = 'over';
    game.overReason = "Time's up!";
  } else {
    // A lively mid-round moment: plenty of time left, Mochi mid-cheer.
    game.timeLeft = name === 'combo' ? 86 : 104;
    game.lastValidAt = performance.now();
  }
}
