/* ---------- ATTRACT MODE (shown when the screen is idle) ---------- */
let idleT=null, attIv=null, attI=0, attOn=false;
const ATT_TREE_SVG = TREE_SVG.replace(/\btg\b/g,'atg').replace(/\bsg\b/g,'asg');
function treeSlide(all){
  const list=all.slice(-SLOTS.length), total=all.length;
  const orns=list.map((o,i)=>`<div class="orn ring-${o.v}" style="left:${SLOTS[i].x}%;top:${SLOTS[i].y}%">${ornHTML(o.d)}</div>`).join('');
  return `<div class="att-h att-h-sm">🎄 Christmas Tree of Wishes</div><div class="att-tree">${ATT_TREE_SVG}${orns}</div><div class="att-p">${total?`✨ ${total} wish${total>1?'es':''} hanging on our tree! Hang yours too! 🎁`:'Be the first to hang an ornament on our tree! 🎁'}</div>`;
}
function attractSlides(){
  const lb = loadLB();
  const savedWishes = treeList();
  const allWishes = Array.isArray(savedWishes) ? savedWishes.filter(wish =>
    wish && ORNAMENTS.includes(wish.d) && Object.hasOwn(VAL_NAME, wish.v)
  ) : [];
  const wishes = shuffle(allWishes).slice(0, 3), T = CONFIG.spinThreshold;
  const games=[
    ['💞','LOVE','var(--love)','Heart of Christmas',`Match the Christmas pairs in ${CONFIG.memorySeconds} seconds!`,T.love],
    ['🎶','JOY','var(--joy)','Joy Quiz Bee',`${CONFIG.quizQuestions} Christmas trivia questions. Answer fast for bonus points!`,T.joy],
  ].map(g=>`<span class="att-tag" style="background:${g[2]}">${g[1]}</span><div class="att-big">${g[0]}</div><div class="att-h">${g[3]}</div><div class="att-p">${g[4]}<br><b style="color:#ffe082">Score ${g[5]}+ to spin the Prize Wheel! 🎡</b></div>`);
  const wish=o=>`<div class="att-orn">${ornHTML(o.d)}</div><div class="att-wish">“${esc(o.m)}”<b>– ${esc(o.n)} <span class="vt" style="background:${VAL_COLOR[o.v]};color:#fff;padding:2px 10px;border-radius:99px;font-size:.7em">${VAL_NAME[o.v]}</span></b></div><div class="att-p">🎄 Hang your own wish on our Christmas Tree!</div>`;
  const meta={love:['💞 Love','var(--love)'],hope:['🌟 Hope','var(--hope)'],joy:['🎶 Joy','var(--joy)']};
  const topScores = Object.fromEntries(Object.keys(meta).map(game => [
    game, lb[game].filter(entry => entry && Number.isFinite(entry.s)).slice(0, 3),
  ]));
  const hasLB = Object.values(topScores).some(scores => scores.length);
  const demo = `<div class="att-h">Catch a Star</div>
    <div class="att-demo" aria-hidden="true">
      <span class="demo-parol">🌟</span>
      <span class="demo-star">⭐</span>
      <span class="demo-storm">⛈️</span>
      <span class="demo-basket">🧺</span>
    </div>
    <div class="att-p">Catch stars. Dodge storms. Light up the parol!</div>`;
  const s=[
    demo,
    `<div class="att-big">🎄</div><div class="att-h">Paskuhan Booth Games</div><div class="att-p">One PHINMA: <b style="color:#ff80ab">Love</b>, <b style="color:#ffd54f">Hope</b> &amp; <b style="color:#69f0ae">Joy</b><br>Play, win prizes, and share the Christmas spirit! 🎁</div>`,
    games[0], games[1],
    `<div class="att-big" aria-hidden="true">📝</div><div class="att-h">Make a Wish. Make Someone’s Christmas.</div><div class="att-p">Grab a memo pad and write a wish, a thank-you, or a Christmas message. Post your note on the <b>ACS and CHTM Christmas Wish Board</b> for everyone to read!</div>`,
    treeSlide(allWishes),
  ];
  if(wishes[0]) s.push(wish(wishes[0]));
  s.push(hasLB
    ? `<div class="att-h">🏆 Top Players</div><div class="att-lb">${Object.keys(meta).map(k=>`<div style="border-color:${meta[k][1]}"><b>${meta[k][0]}</b>${topScores[k].length?'<ol>'+topScores[k].map((e,i)=>`<li><span>${['🥇','🥈','🥉'][i]} ${esc(e.n ?? "Guest")}</span><span>${e.s}</span></li>`).join('')+'</ol>':'<p style="opacity:.6;margin-top:8px">Be the first!</p>'}</div>`).join('')}</div><div class="att-p">Beat a top score! 💪</div>`
    : `<div class="att-big">🏆</div><div class="att-h">The Leaderboard is Empty!</div><div class="att-p">Be the first name on the board. 💪</div>`);
  if(wishes[1]) s.push(wish(wishes[1]));
  s.push(`<div class="att-big">🎡</div><div class="att-h">Win Prizes!</div><div class="att-prizes">${loadPrizes().map(prize=>`<span>${esc(prize.name)}</span>`).join('')}</div><div class="att-p">Reach the target score to spin the Prize Wheel.</div>`);
  if(wishes[2]) s.push(wish(wishes[2]));
  return s;
}
function showAttract(){
  if(attOn) return;
  const playing=['love','hope','joy'].includes(current)&&(timers.length||cat.running);
  if(playing||spinning||current==='prizeSettings'||document.body.classList.contains('display')) return resetIdle();
  const slides = attractSlides();
  attOn=true; clearTimers(); $('ornModal').classList.remove('show'); document.activeElement?.blur?.();
  round = null;
  attI=-1;
  $('attDots').innerHTML=slides.map(()=>'<i></i>').join('');
  const glyphs = ['✦', '❄', '✧', '❅'];
  $('attGlyphs').innerHTML = Array.from({length: 24}, (_, index) =>
    `<span style="left:${Math.random() * 100}%; animation-duration:${8 + Math.random() * 10}s; animation-delay:-${Math.random() * 15}s; font-size:${18 + Math.random() * 30}px">${glyphs[index % glyphs.length]}</span>`
  ).join('');
  const stage = $('attSlide');
  stage.replaceChildren();
  const next = () => {
    attI = (attI + 1) % slides.length;
    const outgoing = stage.lastElementChild;
    const incoming = document.createElement('div');
    incoming.className = 'att-frame';
    incoming.innerHTML = slides[attI];
    if (typeof incoming.animate === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      stage.append(incoming);
      const timing = {duration: 700, easing: 'ease'};
      incoming.animate([{opacity: 0, transform: 'scale(.92)'}, {opacity: 1, transform: 'none'}], timing);
      if (outgoing) {
        outgoing.setAttribute('aria-hidden', 'true');
        outgoing.animate([{opacity: 1}, {opacity: 0}], timing).onfinish = () => outgoing.remove();
      }
    } else {
      stage.replaceChildren(incoming);
    }
    [...$('attDots').children].forEach((dot, i) => dot.classList.toggle('on', i === attI));
  };
  $('attract').classList.add('show');
  next();
  attIv = setInterval(next, CONFIG.attractSlideSeconds * 1000);
  $('attract').querySelector('button').focus();
}
function hideAttract(){ if(!attOn) return; attOn=false; clearInterval(attIv); $('attSlide').replaceChildren(); $('attGlyphs').replaceChildren(); $('attract').classList.remove('show'); go('home'); Sound.sfx('start'); resetIdle(); }
function resetIdle(){ clearTimeout(idleT); if(CONFIG.idleSeconds>0) idleT=setTimeout(showAttract,CONFIG.idleSeconds*1000); }
const activityOptions = {passive: true, capture: true};
for (const event of ['pointerdown', 'keydown', 'touchstart', 'wheel', 'input']) {
  addEventListener(event, () => {
    if (!attOn) resetIdle();
  }, activityOptions);
}
let idlePointer;
addEventListener('pointermove', event => {
  if (attOn) return;
  const {clientX: x, clientY: y} = event;
  // Ignore stationary pointer events and small touchpad or touchscreen jitter.
  if (idlePointer && Math.hypot(x - idlePointer.x, y - idlePointer.y) < 8) return;
  idlePointer = {x, y};
  resetIdle();
}, activityOptions);
$('attract').addEventListener('click',e=>{ e.stopPropagation(); hideAttract(); });
addEventListener('keydown',event=>{ if(attOn && (event.key==='Enter' || event.key===' ')){ event.preventDefault(); hideAttract(); } });
$('attLights').innerHTML=$('lights').innerHTML;
resetIdle();