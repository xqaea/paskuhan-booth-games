/* ---------- start / result ---------- */
let round = null;

function nextPlayer() {
  if (spinning) return;
  round = null;
  go('home');
}

function startGame(game) {
  if (spinning) return;
  round = null;
  go(game);
  Sound.sfx('start');
  if (game === 'love') memStart();
  else if (game === 'hope') catchReady();
  else quizStart();
}

function finish(game, score) {
  Sound.sfx('win');
  const target = CONFIG.spinThreshold[game];
  round = {game, score, posted: false, spinAvailable: score >= target};
  go('result');
  $('resTitle').textContent = GAME_INFO[game].name + ' · Round complete';
  $('resScore').textContent = score;
  $('resRank').textContent = '';
  $('resMsg').textContent = GAME_INFO[game].msg;
  $('scoreForm').reset();
  $('scoreForm').hidden = false;
  $('resBtns').innerHTML = (round.spinAvailable
    ? '<button class="btn" onclick="go(\'wheel\')">Spin the Prize Wheel</button>'
    : `<div class="sub" style="width:100%">Prize spin target: ${target} points</div>`) +
    '<button class="btn" onclick="nextPlayer()">Next Player</button>' +
    '<button class="btn sec" onclick="go(\'tree\')">Hang a Wish</button>';
}

$('scoreForm').addEventListener('submit', event => {
  event.preventDefault();
  const nickname = $('scoreNickname').value.trim();
  if (current !== 'result' || !round || round.posted || !nickname) return;
  const rank = saveScore(round.game, round.score, nickname);
  round.posted = true;
  $('scoreForm').hidden = true;
  $('resRank').textContent = rank
    ? `You're #${rank} on the leaderboard!`
    : 'Your score finished outside the top 10.';
});
