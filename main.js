// ─── HERO CANVAS: animated grid + particles ───
(function() {
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], rafId;
  const BLUE = 'rgba(96,165,250,';
  const VIOLET = 'rgba(167,139,250,';

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = canvas.offsetHeight || window.innerHeight;
  }

  function makeParticle() {
    return {
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.4 + 0.05,
      hue: Math.random() > 0.5 ? BLUE : VIOLET
    };
  }

  function init() {
    resize();
    particles = Array.from({length: 80}, makeParticle);
  }

  function drawGrid() {
    const COLS = 24, ROWS = 14;
    const cw = W / COLS, ch = H / ROWS;
    ctx.strokeStyle = 'rgba(255,255,255,0.025)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= COLS; i++) {
      ctx.beginPath(); ctx.moveTo(i*cw,0); ctx.lineTo(i*cw,H); ctx.stroke();
    }
    for (let j = 0; j <= ROWS; j++) {
      ctx.beginPath(); ctx.moveTo(0,j*ch); ctx.lineTo(W,j*ch); ctx.stroke();
    }
    // Glow dots at intersections (sparse)
    for (let i=2; i<COLS; i+=3) {
      for (let j=1; j<ROWS; j+=3) {
        const x=i*cw, y=j*ch;
        const dist = Math.hypot(x - W/2, y - H/2);
        const alpha = Math.max(0, 0.18 - dist/2000);
        ctx.fillStyle = `rgba(96,165,250,${alpha})`;
        ctx.beginPath(); ctx.arc(x,y,1.5,0,Math.PI*2); ctx.fill();
      }
    }
  }

  function frame() {
    ctx.clearRect(0,0,W,H);
    drawGrid();
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
      ctx.fillStyle = p.hue + p.alpha + ')';
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    });
    // Connections
    particles.forEach((a,i) => {
      particles.slice(i+1).forEach(b => {
        const d = Math.hypot(a.x-b.x, a.y-b.y);
        if (d < 90) {
          ctx.strokeStyle = `rgba(96,165,250,${0.04*(1-d/90)})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      });
    });
    rafId = requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => { resize(); });
  init(); frame();
})();

// ─── SCROLL ANIMATION ENGINE (Apple-style) ───
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOut(t) { return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2; }

// Get scroll progress 0→1 through a 300vh scroll-scene
function sceneProgress(el) {
  const rect = el.getBoundingClientRect();
  const trackH = el.offsetHeight;          // 300vh
  const viewH  = window.innerHeight;       // 100vh
  const scrolled = -rect.top;              // px scrolled into this scene
  return clamp(scrolled / (trackH - viewH), 0, 1);
}

// ─── SBERSPASIBO SCENE ───
const sberScene  = document.getElementById('sberspasibo');
const sberText   = document.getElementById('sber-text');
const sberDevice = document.getElementById('sber-device');
let sberStatsDone = false;

function animateSber(p) {
  // Text slides in from left (p 0→0.35)
  const tP = easeOut(clamp(p / 0.35, 0, 1));
  sberText.style.transform  = `translateX(${lerp(-70, 0, tP)}px)`;
  sberText.style.opacity    = lerp(0, 1, tP);

  // Device rises + rotates from dramatic angle (p 0.05→0.55)
  const dP = easeOut(clamp((p - 0.05) / 0.50, 0, 1));
  const rotY  = lerp(30, -14, dP);
  const rotX  = lerp(20,   6, dP);
  const scale = lerp(0.65, 1, dP);
  const transY= lerp(100,  0, dP);
  sberDevice.style.transform = `perspective(900px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${scale}) translateY(${transY}px)`;
  sberDevice.style.opacity   = lerp(0, 1, easeOut(clamp(p / 0.2, 0, 1)));

  // Stats count up at p > 0.5
  if (p > 0.5 && !sberStatsDone) {
    sberStatsDone = true;
    countUp('stat-users', 0, 90, 900, v => v >= 90 ? '90M+' : v + 'M');
    countUp('stat-rps',   0, 6000, 1200, v => v.toLocaleString());
  }
}

// ─── BONUS SCENE ───
const bonusScene  = document.getElementById('bonus');
const bonusText   = document.getElementById('bonus-text');
const bonusDevice = document.getElementById('bonus-device');
let bonusStatsDone = false, bonusTxnDone = false;

function animateBonus(p) {
  // Text from right
  const tP = easeOut(clamp(p / 0.35, 0, 1));
  bonusText.style.transform = `translateX(${lerp(70, 0, tP)}px)`;
  bonusText.style.opacity   = lerp(0, 1, tP);

  // Phone rotates in from right edge
  const dP = easeOut(clamp((p - 0.05) / 0.50, 0, 1));
  const phone = document.getElementById('main-phone');
  if (phone) {
    const rotY  = lerp(-50, -10, dP);
    const transX= lerp(80,    0, dP);
    const scale = lerp(0.70,  1, dP);
    phone.style.transform  = `perspective(800px) rotateY(${rotY}deg) translateX(${transX}px) scale(${scale})`;
    phone.style.opacity    = lerp(0, 1, easeOut(clamp(p / 0.2, 0, 1)));
    phone.style.transition = 'none';
  }

  // Transactions stream in at p 0.5, 0.62, 0.74
  if (p > 0.50 && !bonusTxnDone) {
    bonusTxnDone = true;
    ['txn1','txn2','txn3'].forEach((id, i) => {
      setTimeout(() => document.getElementById(id)?.classList.add('show'), i * 220);
    });
    setTimeout(() => document.getElementById('matched-banner')?.classList.add('show'), 800);
  }

  // Stats
  if (p > 0.5 && !bonusStatsDone) {
    bonusStatsDone = true;
    countUp('stat-records', 0, 250, 1000, v => v >= 250 ? '250M' : v + 'M');
    countUp('stat-speedup', 0, 10, 800, v => v + '×');
    countUp('stat-daily',   0, 900, 1200, v => v >= 900 ? '900K+' : v + 'K');
  }
}

// ─── PLAYCURE SCENE ───
const playcureScene  = document.getElementById('playcure');
const playcureText   = document.getElementById('playcure-text');
const playcureDevice = document.getElementById('playcure-device');
let terminalDone = false, cardsDone = false;

function animatePlaycure(p) {
  // Text from left
  const tP = easeOut(clamp(p / 0.35, 0, 1));
  playcureText.style.transform = `translateX(${lerp(-70, 0, tP)}px)`;
  playcureText.style.opacity   = lerp(0, 1, tP);

  // Cards container
  playcureDevice.style.opacity = lerp(0, 1, easeOut(clamp(p / 0.25, 0, 1)));

  // Terminal typing at p > 0.3
  if (p > 0.3 && !terminalDone) {
    terminalDone = true;
    typeTerminal();
  }

  // Game cards fly in at p 0.35, 0.50, 0.65
  const cards = document.querySelectorAll('#games-root .game-card');
  cards.forEach((card, i) => {
    const threshold = 0.35 + i * 0.15;
    const cP = easeOut(clamp((p - threshold) / 0.2, 0, 1));
    // each card flies in from a different direction
    const origins = [
      { tx: -60, ty: 40, r: -8 },
      { tx: 0,   ty: 80, r: 4  },
      { tx: 60,  ty: 50, r: 10 },
    ];
    const o = origins[i];
    card.style.opacity   = lerp(0, 1, cP);
    card.style.transform = `translateX(${lerp(o.tx, 0, cP)}px) translateY(${lerp(o.ty, 0, cP)}px) rotate(${lerp(o.r * 2, o.r, cP)}deg)`;
    card.style.transition = 'none';
  });
}

// ─── COUNTER UTILITY ───
function countUp(id, from, to, duration, format) {
  const el = document.getElementById(id);
  if (!el) return;
  const start = performance.now();
  function tick(now) {
    const t = Math.min((now - start) / duration, 1);
    const val = Math.round(lerp(from, to, easeOut(t)));
    el.textContent = format(val);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ─── SCROLL LOOP ───
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    if (sberScene)     animateSber(sceneProgress(sberScene));
    if (bonusScene)    animateBonus(sceneProgress(bonusScene));
    if (playcureScene) animatePlaycure(sceneProgress(playcureScene));
    ticking = false;
  });
}

// Init — set starting states immediately
function initScenes() {
  if (sberText)   { sberText.style.opacity = '0'; sberText.style.transform = 'translateX(-70px)'; }
  if (sberDevice) { sberDevice.style.opacity = '0'; sberDevice.style.transform = 'perspective(900px) rotateY(30deg) rotateX(20deg) scale(0.65) translateY(100px)'; }
  if (bonusText)  { bonusText.style.opacity = '0'; bonusText.style.transform = 'translateX(70px)'; }
  const phone = document.getElementById('main-phone');
  if (phone)      { phone.style.opacity = '0'; phone.style.transform = 'perspective(800px) rotateY(-50deg) translateX(80px) scale(0.70)'; phone.style.transition = 'none'; }
  if (playcureText)   { playcureText.style.opacity = '0'; playcureText.style.transform = 'translateX(-70px)'; }
  if (playcureDevice) playcureDevice.style.opacity = '0';
}

initScenes();
window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); // run once on load

// ─── OLD REVEAL (for non-scene elements) ───
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting && e.target.classList.contains('reveal')) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach(el => revealIO.observe(el));

// ─── GAME CARDS ───
const GAMES = [
  { name:'Stardew Valley', genre:'Farming · Role-Playing', match:'9.5', color:'#16a34a', emoji:'🌾', year:'2016', why:'No combat required. Peaceful, open-ended.' },
  { name:'Dorfromantik', genre:'Puzzle · Strategy · Relaxing', match:'8.8', color:'#0891b2', emoji:'🏡', year:'2022', why:'No time pressure, no enemies, no failure state.' },
  { name:'Spiritfarer', genre:'Management · Narrative', match:'8.6', color:'#7c3aed', emoji:'⛵', year:'2020', why:'Emotionally rich, cozy and story-driven.' },
];
(function(){
  const root = document.getElementById('games-root');
  if (!root) return;
  const positions = [
    { left:'0px',   top:'60px',  rotate:'-6deg', zIndex:1 },
    { left:'90px',  top:'10px',  rotate:'2deg',  zIndex:3 },
    { left:'185px', top:'80px',  rotate:'8deg',  zIndex:2 },
  ];
  GAMES.forEach((g,i) => {
    const p = positions[i];
    const div = document.createElement('div');
    div.className = 'game-card';
    div.style.cssText = `left:${p.left};top:${p.top};z-index:${p.zIndex};opacity:0;position:absolute;width:200px;`;
    div.innerHTML = `
      <div class="game-card-img" style="background:linear-gradient(135deg,${g.color}22,${g.color}44);position:relative;height:120px;display:flex;align-items:center;justify-content:center;">
        <span style="font-size:44px">${g.emoji}</span>
        <div style="position:absolute;top:8px;right:8px;font-size:9px;font-family:'JetBrains Mono',monospace;color:rgba(255,255,255,0.4);background:rgba(0,0,0,0.4);padding:2px 6px;border-radius:4px;">${g.year}</div>
      </div>
      <div class="game-card-body" style="padding:14px;">
        <div style="color:${g.color}bb;font-size:9px;font-family:'JetBrains Mono',monospace;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:4px;">${g.genre}</div>
        <div class="game-card-name" style="font-size:14px;font-weight:600;color:#e8e8f0;margin-bottom:6px;">${g.name}</div>
        <div style="font-size:9px;color:#6b6b85;line-height:1.5;margin:6px 0;font-family:'JetBrains Mono',monospace;">${g.why}</div>
        <div style="display:flex;align-items:center;gap:6px;font-size:11px;color:#6b6b85;">
          <span style="color:#f59e0b;">★</span>
          <span style="font-family:'JetBrains Mono',monospace;background:linear-gradient(135deg,oklch(65% 0.22 225),oklch(60% 0.22 320));-webkit-background-clip:text;-webkit-text-fill-color:transparent;">${g.match}</span>
        </div>
      </div>`;
    root.appendChild(div);
  });
})();

// ─── STACK ───
const STACK = [
  { name:'Java 17/21', icon:'☕', bg:'#f59e0b' },
  { name:'Kotlin',     icon:'K',  bg:'#7c3aed', mono:true },
  { name:'Spring Boot',icon:'🌿', bg:'#16a34a' },
  { name:'WebFlux',    icon:'~',  bg:'#0891b2', mono:true },
  { name:'Kafka',      icon:'⚡', bg:'#1d4ed8' },
  { name:'PostgreSQL', icon:'🐘', bg:'#2563eb' },
  { name:'Redis',      icon:'R',  bg:'#dc2626', mono:true },
  { name:'gRPC',       icon:'⟷', bg:'#6b7280', mono:true },
  { name:'OpenShift',  icon:'⎈',  bg:'#c00',    mono:true },
  { name:'Docker',     icon:'🐳', bg:'#0284c7' },
  { name:'Grafana',    icon:'G',  bg:'#e57c23', mono:true },
  { name:'Prometheus', icon:'P',  bg:'#e6522c', mono:true },
  { name:'ArgoCD',     icon:'◎',  bg:'#ef7b4d', mono:true },
  { name:'Jenkins',    icon:'J',  bg:'#374151', mono:true },
];
(function(){
  const grid = document.getElementById('stack-grid');
  if (!grid) return;
  STACK.forEach(s => {
    const div = document.createElement('div');
    div.className = 'stack-item';
    div.innerHTML = `
      <div class="stack-icon" style="background:${s.bg}22;color:${s.bg};${s.mono?'font-family:JetBrains Mono,monospace;font-weight:700;':''}font-size:20px;">${s.icon}</div>
      <div class="stack-name">${s.name}</div>`;
    grid.appendChild(div);
  });
})();

// ─── TERMINAL TYPING ───
function typeTerminal() {
  const lines = [
    { id:'tl1', text:'Looking for games: Low-stress, No shooters', delay:0 },
    { id:'tl2', text:'Embedding preference vector... ████████ done', delay:700 },
    { id:'tl3', text:'pgvector similarity search · 4,200 titles...', delay:1400 },
    { id:'tl4', text:'Получено 5 рекомендаций  ·  top match: 9.5★', delay:2100 },
    { id:'tl5', text:'Stardew Valley · Dorfromantik · Spiritfarer ✓', delay:2800 },
  ];
  lines.forEach(l => {
    setTimeout(() => typeText(l.id, l.text), l.delay);
  });
  setTimeout(() => {
    const c = document.getElementById('tcursor');
    if (c) c.style.display = 'none';
  }, 3800);
}

function typeText(id, text) {
  const el = document.getElementById(id);
  if (!el) return;
  let i = 0;
  function tick() {
    if (i <= text.length) {
      el.textContent = text.slice(0, i++);
      setTimeout(tick, 22 + Math.random()*10);
    }
  }
  tick();
}
