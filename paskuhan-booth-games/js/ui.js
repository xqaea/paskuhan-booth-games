/* ---------- decorations ---------- */
(()=>{ const c=['#ff5252','#ffd740','#69f0ae','#40c4ff','#ff80ab']; let h='';
  for(let i=0;i<40;i++) h+=`<span style="color:${c[i%5]};background:${c[i%5]};animation-delay:${(i%5)*.25}s"></span>`; $('lights').innerHTML=h; })();
(()=>{ const cv=$('snow'), cx=cv.getContext('2d'); let fl=[];
  function rs(){ cv.width=innerWidth; cv.height=innerHeight; fl=Array.from({length:Math.min(120,innerWidth/10)},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*2.5+1,s:Math.random()*.8+.3,w:Math.random()*Math.PI*2})); }
  addEventListener('resize',rs); rs();
  (function loop(){ cx.clearRect(0,0,cv.width,cv.height); cx.fillStyle='rgba(255,255,255,.8)';
    for(const f of fl){ f.y+=f.s; f.w+=.02; f.x+=Math.sin(f.w)*.4; if(f.y>cv.height){f.y=-5;f.x=Math.random()*cv.width;}
      cx.beginPath(); cx.arc(f.x,f.y,f.r,0,7); cx.fill(); }
    requestAnimationFrame(loop); })();
})();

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
  $('resTitle').textContent = GAME_INFO[game].name + ' – Finished! 🎉';
  $('resScore').textContent = score;
  $('resRank').textContent = '';
  $('resMsg').textContent = GAME_INFO[game].msg;
  $('scoreForm').reset();
  $('scoreForm').hidden = false;
  $('resBtns').innerHTML = (round.spinAvailable
    ? '<button class="btn" onclick="go(\'wheel\')">🎡 Spin the Prize Wheel!</button>'
    : `<div class="sub" style="width:100%">Prize spin target: ${target} points</div>`) +
    '<button class="btn" onclick="nextPlayer()">Next Player</button>' +
    '<button class="btn sec" onclick="go(\'tree\')">🎄 Hang a Wish</button>';
}

$('scoreForm').addEventListener('submit', event => {
  event.preventDefault();
  const nickname = $('scoreNickname').value.trim();
  if (current !== 'result' || !round || round.posted || !nickname) return;
  const rank = saveScore(round.game, round.score, nickname);
  round.posted = true;
  $('scoreForm').hidden = true;
  $('resRank').textContent = rank
    ? `🏆 You're #${rank} on the leaderboard!`
    : 'Your score finished outside the top 10.';
});
