/* ---------- Prize wheel ---------- */
const PRIZE_KEY = 'paskuhan_prizes_v1';
const MAX_PRIZES = 8;
const TURN = Math.PI * 2;
const POINTER_ANGLE = -Math.PI / 2;
const WCOL = ['#c62828','#2e7d32','#ab6810','#1565c0','#ad1457','#00838f','#ac4b05','#6a1b9a'];
let wheelRot = 0;
let spinning = false;
let displayedSlices = [];

function loadPrizes() {
  const saved = store.get(PRIZE_KEY, []);
  if (Array.isArray(saved) && saved.length && saved.length <= MAX_PRIZES &&
      saved.every(p => p && typeof p.name === 'string' && p.name.trim() &&
        Number.isInteger(p.weight) && p.weight >= 1 && p.weight <= 10000)) return saved;
  return CONFIG.prizes.map(name => ({name, weight: 1}));
}

function wheelSlices(prizes) {
  const total = prizes.reduce((sum, prize) => sum + prize.weight, 0);
  let cumulative = 0;
  return prizes.map(prize => {
    const start = cumulative / total * TURN;
    cumulative += prize.weight;
    return {...prize, start, end: cumulative / total * TURN, chance: prize.weight / total};
  });
}

function renderWheelOdds() {
  displayedSlices = wheelSlices(loadPrizes());
  $('wheelOdds').innerHTML = displayedSlices.map((slice, index) => {
    const percent = slice.chance * 100;
    const label = percent < .01 ? '&lt;0.01' : Number(percent.toFixed(2));
    return `<li><span class="prize-swatch" style="background:${WCOL[index]}" aria-hidden="true"></span>${esc(slice.name)} <strong>${label}%</strong></li>`;
  }).join('');
}

function drawWheel() {
  const canvas = $('wheelCanvas');
  const {width, height} = canvas.getBoundingClientRect();
  if (!width) return;
  const d = devicePixelRatio || 1;
  canvas.width = width * d;
  canvas.height = height * d;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(d, 0, 0, d, 0, 0);
  const radius = width / 2;
  ctx.translate(radius, radius);
  displayedSlices.forEach((slice, index) => {
    const start = wheelRot + slice.start;
    const end = wheelRot + slice.end;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius - 6, start, end);
    ctx.closePath();
    ctx.fillStyle = WCOL[index];
    ctx.fill();
    // Keep the full prize name in the legend when the slice is too narrow.
    if (slice.chance < .03) return;
    ctx.save();
    ctx.rotate((start + end) / 2);
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.max(10, Math.min(radius / 11, radius * slice.chance * 3))}px sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(slice.name, radius - 14, 0, radius * .72);
    ctx.restore();
  });
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, 0, TURN);
  ctx.strokeStyle = '#ffc107';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius * .13, 0, TURN);
  ctx.fillStyle = '#ffc107';
  ctx.fill();
  ctx.font = `${radius * .14}px ${EMOJI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🎄', 0, 2);
}

const normalizeAngle = angle => ((angle % TURN) + TURN) % TURN;

function spin() {
  if (current !== 'wheel' || spinning || !round?.spinAvailable) return;
  round.spinAvailable = false;
  spinning = true;
  $('spinBtn').disabled = true;
  $('wheelNext').disabled = true;
  $('prize').textContent = '';
  const slices = displayedSlices;
  // A uniformly sampled angle lands in each slice in proportion to its width.
  const target = Math.random() * TURN;
  const winner = slices.find(slice => target < slice.end);
  const start = wheelRot;
  const delta = 5 * TURN + normalizeAngle(POINTER_ANGLE - target - start);
  const startTime = performance.now();
  let lastSlice;
  requestAnimationFrame(function step(now) {
    const progress = Math.min(1, (now - startTime) / 5000);
    wheelRot = start + delta * (1 - (1 - progress) ** 4);
    drawWheel();
    const angle = normalizeAngle(POINTER_ANGLE - wheelRot);
    const slice = slices.find(item => angle < item.end);
    if (slice !== lastSlice) {
      lastSlice = slice;
      Sound.sfx('tick');
    }
    if (progress < 1) {
      requestAnimationFrame(step);
      return;
    }
    wheelRot = normalizeAngle(wheelRot);
    spinning = false;
    $('wheelNext').disabled = false;
    $('prize').textContent = `🎉 ${winner.name} 🎉`;
    Sound.sfx('win');
  });
}

function addPrizeRow(name = '', weight = 1) {
  const row = document.createElement('div');
  row.className = 'prize-row';
  row.innerHTML = '<label>Prize name <input type="text" class="prize-name" required maxlength="40"></label>' +
    '<label>Weight <input type="number" class="prize-weight" required min="1" max="10000" step="1"></label>' +
    '<button type="button" class="btn sec">Remove</button>';
  row.querySelector('.prize-name').value = name;
  row.querySelector('.prize-weight').value = weight;
  row.querySelector('button').addEventListener('click', () => {
    if ($('prizeRows').children.length === 1) {
      $('prizeSettingsStatus').textContent = 'Keep at least one available prize.';
      return;
    }
    row.remove();
    $('addPrize').disabled = false;
    $('prizeSettingsStatus').textContent = '';
  });
  $('prizeRows').append(row);
  $('addPrize').disabled = $('prizeRows').children.length >= MAX_PRIZES;
}

function renderPrizeSettings() {
  $('prizeRows').replaceChildren();
  $('prizeSettingsStatus').textContent = '';
  loadPrizes().forEach(prize => addPrizeRow(prize.name, prize.weight));
}

$('addPrize').addEventListener('click', () => {
  addPrizeRow();
  $('prizeRows').lastElementChild.querySelector('.prize-name').focus();
});

$('prizeForm').addEventListener('submit', event => {
  event.preventDefault();
  const prizes = [...$('prizeRows').children].map(row => ({
    name: row.querySelector('.prize-name').value.trim(),
    weight: row.querySelector('.prize-weight').valueAsNumber,
  }));
  if (prizes.some(prize => !prize.name)) {
    $('prizeSettingsStatus').textContent = 'Every prize needs a name.';
    return;
  }
  store.set(PRIZE_KEY, prizes);
  const saved = JSON.stringify(loadPrizes()) === JSON.stringify(prizes);
  $('prizeSettingsStatus').textContent = saved ? 'Prize settings saved.' : 'Could not save prize settings in this browser.';
});


addEventListener('keydown', event => {
  if (event.code !== 'KeyP' || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || event.repeat) return;
  if (current !== 'home' || attOn || spinning) return;
  event.preventDefault();
  go('prizeSettings');
  $('prizeRows').querySelector('input').focus();
});
