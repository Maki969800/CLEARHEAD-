const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem('clearhead:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { localStorage.setItem('clearhead:' + k, JSON.stringify(v)); }
};

const MILESTONES = [
  [1, 'First 24 hours — the hardest day is behind you'],
  [3, '3 days — cravings start losing their grip'],
  [7, '1 week smoke-free 🎉'],
  [14, '2 weeks — sleep and dreams often get vivid around now'],
  [30, '1 month — money saved is getting real'],
  [60, '2 months — new habits are forming'],
  [90, '3 months — a whole season clear-headed'],
  [180, '6 months — half a year!'],
  [365, '1 YEAR smoke-free 🏆']
];

const REMINDERS = [
  'You don\'t have to quit forever. Just don\'t smoke today.',
  'A craving is a wave. Waves always come down.',
  'Future you is watching. Make them proud.',
  'Drink water. Eat something. Walk around the block. Then decide.',
  'You\'ve already beaten cravings before. This one is no different.',
  'The money you save today is real. The high lasts an hour.',
  'Boredom is a trigger, not a command. Change the scene.',
  'Call or text someone who knows you\'re quitting.'
];

function plan() {
  return store.get('plan', null);
}

function daysSmokeFree() {
  const p = plan();
  if (!p || !p.quitDate) return 0;
  const start = new Date(p.quitDate + 'T00:00:00');
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.max(0, Math.floor((now - start) / 86400000));
}

function render() {
  const p = plan();
  const days = daysSmokeFree();
  $('streakDays').textContent = days;
  if (p) {
    $('quitDate').value = p.quitDate;
    $('jointsPerDay').value = p.jointsPerDay;
    $('costPerJoint').value = p.costPerJoint;
    $('reason').value = p.reason || '';
    const saved = Math.round(days * p.jointsPerDay * p.costPerJoint);
    $('moneySaved').textContent = (store.get('settings',{}).currency || 'KSh') + ' ' + saved.toLocaleString();
    $('jointsAvoided').textContent = Math.round(days * p.jointsPerDay);
    $('quitDateLabel').textContent = 'Quit date: ' + p.quitDate + (p.reason ? ' · Why: ' + p.reason : '');
  }
  $('cravingsBeaten').textContent = store.get('cravingsBeaten', 0);
  $('milestones').innerHTML = MILESTONES.map(([d, label]) =>
    `<li class="${days >= d ? 'done' : ''}">${days >= d ? '✅' : '⬜'} Day ${d} — ${label}</li>`).join('');
  const today = new Date().toISOString().slice(0, 10);
  const last = store.get('lastCheckin', null);
  $('checkinStatus').textContent = last === today
    ? '✅ Checked in today. See you tomorrow.'
    : 'Not checked in today.';
}

$('savePlan').onclick = () => {
  const quitDate = $('quitDate').value || new Date().toISOString().slice(0, 10);
  store.set('plan', {
    quitDate,
    jointsPerDay: parseFloat($('jointsPerDay').value) || 0,
    costPerJoint: parseFloat($('costPerJoint').value) || 0,
    reason: $('reason').value.trim()
  });
  render();
};

$('beatCraving').onclick = () => {
  store.set('cravingsBeaten', store.get('cravingsBeaten', 0) + 1);
  render();
};

$('checkin').onclick = () => {
  const today = new Date().toISOString().slice(0, 10);
  store.set('lastCheckin', today);
  const log = store.get('moodLog', []);
  log.push({ date: today, mood: $('mood').value });
  store.set('moodLog', log);
  if (!plan()) {
    store.set('plan', { quitDate: today, jointsPerDay: 2, costPerJoint: 100, reason: '' });
  }
  render();
};

$('slipped').onclick = async () => {
  if (!(await confirmModal('🌱', 'Reset your streak?', 'No shame — a slip is data, not failure. What matters is you came back.', 'Reset to today'))) return;
  const p = plan() || { jointsPerDay: 2, costPerJoint: 100, reason: '' };
  p.quitDate = new Date().toISOString().slice(0, 10);
  store.set('plan', p);
  render();
};

// 15-minute urge timer + breathing circle
let urgeInterval = null;
$('startUrge').onclick = () => {
  clearInterval(urgeInterval);
  let seconds = 15 * 60;
  const box = $('breathBox');
  box.textContent = 'Breathe in…'; if (typeof sfx !== 'undefined') sfx.breatheIn();
  box.classList.add('in');
  let breathingIn = true;
  const breathInterval = setInterval(() => {
    breathingIn = !breathingIn;
    box.classList.toggle('in', breathingIn);
    box.textContent = breathingIn ? 'Breathe in…' : 'Breathe out…'; if (typeof sfx !== 'undefined') (breathingIn ? sfx.breatheIn : sfx.breatheOut)();
  }, 4000);
  urgeInterval = setInterval(() => {
    seconds--;
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    $('urgeTimer').textContent = `${m}:${s}`;
    if (seconds <= 0) {
      clearInterval(urgeInterval);
      clearInterval(breathInterval);
      box.classList.remove('in');
      box.textContent = 'You rode it out. That craving is beaten 🏆';
      $('beatCraving').click();
    }
  }, 1000);
};

function newReminder() {
  $('motivation').textContent = REMINDERS[Math.floor(Math.random() * REMINDERS.length)];
}
$('newMotivation').onclick = newReminder;

if (!$('quitDate').value) $('quitDate').value = new Date().toISOString().slice(0, 10);
newReminder();
render();

// Confetti celebration (check-in / craving beaten)
function confetti() {
  const c = document.createElement('canvas');
  c.className = 'confetti';
  c.width = innerWidth; c.height = innerHeight;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  const colors = ['#6ee7b7', '#10b981', '#f5d67b', '#d4af37', '#ffffff'];
  const parts = Array.from({length: 130}, () => ({
    x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.4,
    w: 6 + Math.random() * 7, h: 8 + Math.random() * 10,
    vy: 2.2 + Math.random() * 3.2, vx: -1.6 + Math.random() * 3.2,
    rot: Math.random() * Math.PI, vr: -0.12 + Math.random() * 0.24,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  const start = performance.now();
  (function frame(t) {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (t - start < 2600) requestAnimationFrame(frame); else c.remove();
  })(start);
}
$('checkin').addEventListener('click', confetti);
$('beatCraving').addEventListener('click', confetti);

if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => {}); }

// ---------- Interactive sounds (Web Audio, no audio files) ----------
let audioCtx = null, rainNodes = null;
const soundOn = () => store.get('soundOn', true);
function ac() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function tone(freq, dur = 0.18, type = 'sine', vol = 0.16, when = 0) {
  if (!soundOn()) return;
  const ctx = ac(), t = ctx.currentTime + when;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}
const sfx = {
  tap:    () => tone(660, 0.09, 'triangle', 0.10),
  save:   () => { tone(523, .16); tone(784, .22, 'sine', .16, .12); },
  win:    () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, 'triangle', .18, i * .11)),
  breatheIn:  () => tone(392, 1.6, 'sine', 0.07),
  breatheOut: () => tone(294, 1.8, 'sine', 0.07),
  slip:   () => tone(220, .35, 'sine', .12)
};
function rain(on) {
  const ctx = ac();
  if (on && !rainNodes) {
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; data[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
    const gain = ctx.createGain(); gain.gain.value = 0.14;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    rainNodes = { src, gain };
  } else if (!on && rainNodes) {
    rainNodes.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    const n = rainNodes; setTimeout(() => n.src.stop(), 700);
    rainNodes = null;
  }
}
function paintSoundButtons() {
  $('soundToggle').textContent = 'Sound: ' + (soundOn() ? 'ON 🔊' : 'OFF 🔇');
  $('rainToggle').textContent = '🌧️ Calming rain: ' + (rainNodes ? 'ON' : 'OFF');
}
$('soundToggle').onclick = () => { store.set('soundOn', !soundOn()); if (!soundOn()) rain(false); paintSoundButtons(); sfx.tap(); };
$('rainToggle').onclick = () => { if (!soundOn()) store.set('soundOn', true); rain(!rainNodes); paintSoundButtons(); };
document.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (b.id !== 'soundToggle') sfx.tap(); }));
$('savePlan').addEventListener('click', sfx.save);
$('checkin').addEventListener('click', sfx.win);
$('beatCraving').addEventListener('click', sfx.win);
$('slipped').addEventListener('click', sfx.slip);
paintSoundButtons();

// ---------- Customization settings ----------
function settings() { return store.get('settings', { name: '', theme: 'emerald', currency: 'KSh', font: '16', anim: 'on' }); }
function applySettings() {
  const s = settings();
  document.documentElement.dataset.theme = s.theme;
  document.documentElement.dataset.anim = s.anim;
  document.body.style.fontSize = s.font + 'px';
  $('setName').value = s.name || '';
  $('setTheme').value = s.theme;
  $('setCurrency').value = s.currency || 'KSh';
  $('setFont').value = s.font;
  $('setAnim').value = s.anim;
  if (s.name) $('tagline').textContent = `You got this, ${s.name}. One day at a time.`;
}
$('saveSettings').onclick = () => {
  store.set('settings', {
    name: $('setName').value.trim(),
    theme: $('setTheme').value,
    currency: $('setCurrency').value.trim() || 'KSh',
    font: $('setFont').value,
    anim: $('setAnim').value
  });
  applySettings(); render();
  if (typeof sfx !== 'undefined') sfx.save();
};
['setTheme','setAnim','setFont'].forEach(id => $(id).addEventListener('change', () => $('saveSettings').click()));
applySettings();

// ---------- Designed popups, dropdowns & icons ----------
function toast(msg) {
  let wrap = document.querySelector('.toast-wrap');
  if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 3200);
}
function confirmModal(icon, title, body, yesText) {
  return new Promise(resolve => {
    const back = document.createElement('div'); back.className = 'modal-back';
    back.innerHTML = `<div class="modal"><div class="big-icon">${icon}</div><h3>${title}</h3><p>${body}</p>
      <div class="row"><button class="secondary" data-no>Not now</button><button data-yes>${yesText}</button></div></div>`;
    document.body.appendChild(back);
    back.querySelector('[data-yes]').onclick = () => { back.remove(); resolve(true); };
    back.querySelector('[data-no]').onclick = () => { back.remove(); resolve(false); };
    back.onclick = e => { if (e.target === back) { back.remove(); resolve(false); } };
  });
}
// Replace plain alert/confirm flows with designed popups
$('savePlan').addEventListener('click', () => toast('🎯 Plan saved. Day one starts now 💪'));
$('checkin').addEventListener('click', () => toast('✅ Checked in smoke-free. Proud of you!'));
$('beatCraving').addEventListener('click', () => toast('💪 Craving beaten. That wave passed.'));
$('saveSettings').addEventListener('click', () => toast('🎨 Settings saved'));
// Icon badges on card headings
document.querySelectorAll('.card h2').forEach(h => {
  const m = h.textContent.trim().match(/^(\p{Extended_Pictographic}️?)\s*(.*)$/u);
  if (m) h.innerHTML = `<span class="icon-badge">${m[1]}</span><span>${m[2]}</span>`;
});
// Custom dropdown menus (keeps the real <select> underneath for values/events)
document.querySelectorAll('select').forEach(sel => {
  const wrap = document.createElement('div'); wrap.className = 'dropdown';
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dropdown-btn';
  const menu = document.createElement('div'); menu.className = 'dropdown-menu';
  sel.parentNode.insertBefore(wrap, sel);
  wrap.appendChild(btn); wrap.appendChild(menu); wrap.appendChild(sel);
  sel.style.display = 'none';
  const paint = () => {
    btn.textContent = sel.options[sel.selectedIndex]?.textContent || '';
    menu.innerHTML = '';
    [...sel.options].forEach(opt => {
      const item = document.createElement('button');
      item.type = 'button'; item.className = 'dropdown-item' + (opt.selected ? ' selected' : '');
      item.textContent = opt.textContent;
      item.onclick = () => {
        sel.value = opt.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        wrap.classList.remove('open'); paint();
        if (typeof sfx !== 'undefined') sfx.tap();
      };
      menu.appendChild(item);
    });
  };
  btn.onclick = e => {
    e.stopPropagation();
    document.querySelectorAll('.dropdown.open').forEach(d => { if (d !== wrap) d.classList.remove('open'); });
    wrap.classList.toggle('open');
  };
  sel.addEventListener('change', paint);
  paint();
});
document.addEventListener('click', () => document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open')));
