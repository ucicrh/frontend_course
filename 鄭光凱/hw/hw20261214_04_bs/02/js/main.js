/* 霓耀夜市 — main.js */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initParticles();
  initScrollAnim();
  initScrollTop();
  initLottery();
  initRanking();
  initDeals();
  setActiveNav();
});

/* ── NAVBAR ─────────────────────────────────────────────── */
function initNavbar() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });
}

function setActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active-link');
  });
}

/* ── PARTICLES ───────────────────────────────────────────── */
function initParticles() {
  const container = document.querySelector('.hero-bg-anim');
  if (!container) return;
  const colors = ['#ff6b35','#ff2d78','#00e5ff','#ffe600','#bf5fff','#00ff9f'];
  for (let i = 0; i < 22; i++) {
    const p = document.createElement('div');
    const size = Math.random() * 5 + 2;
    const clr  = colors[Math.floor(Math.random() * colors.length)];
    p.style.cssText = `
      position:absolute;
      width:${size}px;height:${size}px;
      background:${clr};
      border-radius:50%;
      left:${Math.random()*100}%;
      bottom:-10px;
      box-shadow:0 0 ${size*2}px ${clr};
      animation:float-p ${10+Math.random()*15}s linear ${Math.random()*15}s infinite;
      opacity:.7;
    `;
    container.appendChild(p);
  }
  if (!document.getElementById('particle-style')) {
    const s = document.createElement('style');
    s.id = 'particle-style';
    s.textContent = `
      @keyframes float-p {
        0%   { transform:translateY(0) rotate(0deg); opacity:0; }
        10%  { opacity:.7; }
        90%  { opacity:.7; }
        100% { transform:translateY(-110vh) rotate(720deg); opacity:0; }
      }`;
    document.head.appendChild(s);
  }
}

/* ── SCROLL ANIMATIONS ───────────────────────────────────── */
function initScrollAnim() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis'); });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));
}

/* ── SCROLL-TO-TOP ───────────────────────────────────────── */
function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
  window.addEventListener('scroll', () => btn.classList.toggle('vis', window.scrollY > 500), { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ── LOTTERY ─────────────────────────────────────────────── */
function initLottery() {
  const btn    = document.getElementById('lotteryBtn');
  if (!btn) return;
  const emoji  = document.getElementById('lotteryEmoji');
  const rName  = document.getElementById('lotteryName');
  const rVend  = document.getElementById('lotteryVendor');
  const rAddr  = document.getElementById('lotteryAddr');
  const items  = NM.lottery;

  btn.addEventListener('click', function () {
    if (this.disabled) return;
    this.disabled = true;
    this.textContent = '抽籤中…';
    emoji.classList.add('spin');
    rName.textContent = '';
    rVend.textContent = '';
    if (rAddr) rAddr.textContent = '';

    let tick = 0;
    const id = setInterval(() => {
      emoji.textContent = items[Math.floor(Math.random() * items.length)].emoji;
      if (++tick >= 22) {
        clearInterval(id);
        emoji.classList.remove('spin');
        const w = items[Math.floor(Math.random() * items.length)];
        emoji.textContent = w.emoji;
        rName.textContent = w.name;
        rVend.textContent = `🏮 ${w.vendor}`;
        if (rAddr) rAddr.textContent = `📍 ${w.addr}`;
        this.disabled = false;
        this.textContent = '🎲 再抽一次';
        showToast('今晚就吃這個！', `「${w.name}」— ${w.vendor}`);
      }
    }, 90);
  });
}

/* ── RANKING VOTES ───────────────────────────────────────── */
function initRanking() {
  document.querySelectorAll('.vote-btn').forEach(btn => {
    const id = btn.dataset.id;
    if (localStorage.getItem(`voted_${id}`)) {
      btn.textContent = '已投票';
      btn.classList.add('voted');
    }
    btn.addEventListener('click', () => {
      if (localStorage.getItem(`voted_${id}`)) {
        showToast('已投過票', '每道美食只能投一票喔！'); return;
      }
      const el = btn.closest('.rank-item').querySelector('.rank-votes');
      const n  = parseInt(el.textContent.replace(/\D/g, '')) || 0;
      el.textContent = `❤ ${n + 1} 票`;
      localStorage.setItem(`voted_${id}`, '1');
      btn.textContent = '已投票';
      btn.classList.add('voted');
      showToast('投票成功！', '感謝你的支持！');
    });
  });
}

/* ── DEAL COUNTDOWNS ─────────────────────────────────────── */
function initDeals() {
  document.querySelectorAll('[data-deal-hours]').forEach(el => {
    const h = parseInt(el.dataset.dealHours) || 24;
    tick(el, h);
    setInterval(() => tick(el, h), 1000);
  });
  function tick(el, totalHours) {
    const ms = totalHours * 3_600_000;
    const r  = new Date(el.dataset.dealStart || Date.now()) - Date.now() + ms;
    if (r <= 0) { el.textContent = '活動已結束'; return; }
    const hh = Math.floor(r / 3_600_000);
    const mm = Math.floor(r % 3_600_000 / 60_000);
    const ss = Math.floor(r % 60_000 / 1_000);
    el.textContent = `⏰ 優惠倒數：${pad(hh)}:${pad(mm)}:${pad(ss)}`;
  }
}

/* ── EVENT COUNTDOWN ─────────────────────────────────────── */
function startEventCountdown(containerId, isoDate) {
  const el = document.getElementById(containerId);
  if (!el) return;
  update();
  setInterval(update, 1000);
  function update() {
    const diff = new Date(isoDate) - Date.now();
    if (diff <= 0) {
      el.innerHTML = '<span class="text-green fw-900">🎉 活動進行中！</span>'; return;
    }
    const d  = Math.floor(diff / 86_400_000);
    const hh = Math.floor(diff % 86_400_000 / 3_600_000);
    const mm = Math.floor(diff % 3_600_000 / 60_000);
    const ss = Math.floor(diff % 60_000 / 1_000);
    el.innerHTML = `
      <div class="time-display">
        <div class="time-box"><span class="time-num">${pad(d)}</span><span class="time-label">DAYS</span></div>
        <span class="time-sep">:</span>
        <div class="time-box"><span class="time-num">${pad(hh)}</span><span class="time-label">HRS</span></div>
        <span class="time-sep">:</span>
        <div class="time-box"><span class="time-num">${pad(mm)}</span><span class="time-label">MIN</span></div>
        <span class="time-sep">:</span>
        <div class="time-box"><span class="time-num">${pad(ss)}</span><span class="time-label">SEC</span></div>
      </div>`;
  }
}

/* ── FOOD FILTER ─────────────────────────────────────────── */
function initFoodFilter() {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.food-item');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      cards.forEach(c => {
        c.style.display = (cat === '全部' || c.dataset.cat === cat) ? '' : 'none';
      });
    });
  });
}

/* ── TOAST ───────────────────────────────────────────────── */
let _toastTimer;
function showToast(title, body) {
  let t = document.querySelector('.neon-toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'neon-toast';
    t.innerHTML = '<div class="toast-ttl"></div><div class="toast-body"></div>';
    document.body.appendChild(t);
  }
  t.querySelector('.toast-ttl').textContent  = title;
  t.querySelector('.toast-body').textContent = body;
  t.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ── HELPERS ─────────────────────────────────────────────── */
function pad(n) { return String(n).padStart(2,'0'); }
