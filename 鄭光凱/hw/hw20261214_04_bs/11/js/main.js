// =========================================================
// 又揚音響｜main.js
// 0. 開場  1. 導覽列捲動效果  2. 抽屜選單  3. 子選單
// 4. 服務項目輪播    5. 商品分類卡片（滑動＋選擇）
// 6. 預約表單
// =========================================================

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


// ---------- 0. 開場：全黑 → 細直線畫出來 → 畫面從線往左右打開 ----------
(function () {
  const intro = document.getElementById('intro');
  const open = () => {
    window.introOpened = true;
    window.dispatchEvent(new Event('intro:open'));     // 通知 hero.js 開始
  };
  if (!intro || reduceMotion) {
    if (intro) intro.remove();
    open();
    return;
  }
  document.body.classList.add('intro-lock');          // 開場期間不能捲動
  window.scrollTo(0, 0);
  // 細線 0.3 秒後開始畫，畫 1.1 秒 → 1.6 秒時打開
  setTimeout(() => {
    intro.classList.add('open');
    open();
  }, 1600);
  // 打開動畫 1.3 秒結束後移除
  setTimeout(() => {
    intro.remove();
    document.body.classList.remove('intro-lock');
  }, 3000);
})();


// ---------- 1. 捲動後導覽列加上深色毛玻璃底 ----------
const header = document.getElementById('header');
function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 50);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();


// ---------- 2. 抽屜選單 ----------
const drawer = document.getElementById('drawer');
const overlay = document.getElementById('overlay');
const openBtn = document.getElementById('menuOpen');
const closeBtn = document.getElementById('menuClose');

function openMenu() {
  drawer.classList.add('open');
  overlay.classList.add('show');
  document.body.classList.add('no-scroll');
  openBtn.setAttribute('aria-expanded', 'true');
}
function closeMenu() {
  drawer.classList.remove('open');
  overlay.classList.remove('show');
  document.body.classList.remove('no-scroll');
  openBtn.setAttribute('aria-expanded', 'false');
}
openBtn.addEventListener('click', openMenu);
closeBtn.addEventListener('click', closeMenu);
overlay.addEventListener('click', closeMenu);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));


// ---------- 3. 子選單展開／收合 ----------
document.querySelectorAll('.has-sub').forEach(btn => {
  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!isOpen));
  });
});


// ---------- 4. 服務項目輪播 ----------
(function () {
  const track = document.getElementById('svcTrack');
  if (!track) return;
  const slides = [...track.children];
  const tabs = [...document.querySelectorAll('.svc-tab')];
  const nowText = document.getElementById('svcNow');
  const carousel = document.getElementById('svcCarousel');
  let index = 0;

  function go(i) {
    index = (i + slides.length) % slides.length;           // 超過最後一張就回到第一張
    track.style.transform = `translateX(${-index * 100}%)`;
    slides.forEach((s, n) => {
      s.classList.toggle('is-active', n === index);
      s.setAttribute('aria-hidden', String(n !== index));
    });
    tabs.forEach((t, n) => t.setAttribute('aria-selected', String(n === index)));
    nowText.textContent = String(index + 1).padStart(2, '0');
  }

  document.getElementById('svcPrev').addEventListener('click', () => go(index - 1));
  document.getElementById('svcNext').addEventListener('click', () => go(index + 1));
  tabs.forEach((t, n) => t.addEventListener('click', () => go(n)));

  // 手指或滑鼠左右拖曳切換
  let startX = null;
  carousel.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    startX = e.clientX;
  });
  window.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
    startX = null;
  });

  go(0);
})();


// ---------- 5. 商品分類：一整排卡片 ----------
const interestSelect = document.getElementById('interestSelect');

// 把「想了解的內容」設成某個值（選單裡沒有就新增）
function setInterest(value) {
  let option = [...interestSelect.options].find(o => o.value === value);
  if (!option) {
    option = new Option(value, value);
    interestSelect.add(option, 0);
  }
  interestSelect.value = value;
}

(function () {
  const track = document.getElementById('catTrack');
  if (!track) return;
  const cards = [...track.querySelectorAll('.cat-card')];
  const progress = document.getElementById('catProgress');
  const prevBtn = document.getElementById('catPrev');
  const nextBtn = document.getElementById('catNext');
  const picked = document.getElementById('catPicked');
  const pickedName = document.getElementById('pickedName');
  const pickedGo = document.getElementById('pickedGo');

  // (a) 進度條：顯示目前看到哪裡
  function updateProgress() {
    const max = track.scrollWidth - track.clientWidth;
    const ratio = track.clientWidth / track.scrollWidth;      // 可見比例 = 進度條長度
    const pos = max > 0 ? track.scrollLeft / max : 0;         // 捲到哪裡 = 進度條位置
    progress.style.width = (ratio * 100) + '%';
    progress.style.left = (pos * (1 - ratio) * 100) + '%';
    prevBtn.disabled = track.scrollLeft <= 2;
    nextBtn.disabled = track.scrollLeft >= max - 2;
  }
  track.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  // (b) 左右箭頭：一次捲動約一張卡片的寬度 × 2
  function step(dir) {
    const cardW = track.querySelector('li').getBoundingClientRect().width;
    track.scrollBy({ left: dir * cardW * 2, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));

  // (c) 電腦版用滑鼠拖曳捲動（手機本來就能用手指滑）
  let dragStart = null, scrollStart = 0, moved = false;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    dragStart = e.clientX;
    scrollStart = track.scrollLeft;
    moved = false;
  });
  window.addEventListener('pointermove', e => {
    if (dragStart === null) return;
    const dx = e.clientX - dragStart;
    if (Math.abs(dx) > 5) { moved = true; track.classList.add('dragging'); }
    if (moved) track.scrollLeft = scrollStart - dx;
  });
  window.addEventListener('pointerup', () => {
    if (dragStart === null) return;
    dragStart = null;
    // 放開後等一下才拿掉，避免拖曳結束時誤觸發點擊
    setTimeout(() => track.classList.remove('dragging'), 0);
  });

  // (d) 點卡片 → 選擇這個分類
  function pick(card) {
    cards.forEach(c => c.setAttribute('aria-pressed', String(c === card)));
    const name = card.dataset.name;
    pickedName.textContent = name;
    picked.classList.add('has-pick');
    pickedGo.hidden = false;
    pickedGo.dataset.interest = '商品：' + name;
  }
  cards.forEach(card => card.addEventListener('click', () => {
    if (moved) return;                 // 剛剛是拖曳，不算點擊
    pick(card);
  }));

  // (e) 從選單點商品分類 → 選好那張卡片並捲到它
  document.querySelectorAll('[data-pick]').forEach(link => {
    link.addEventListener('click', () => {
      const card = cards.find(c => c.dataset.id === link.dataset.pick);
      if (!card) return;
      pick(card);
      const li = card.parentElement;
      setTimeout(() => {
        track.scrollTo({ left: li.offsetLeft - track.offsetLeft - 20, behavior: reduceMotion ? 'auto' : 'smooth' });
      }, 400);
    });
  });
})();

// 有 data-interest 的連結 → 預約表單自動帶入
document.addEventListener('click', e => {
  const link = e.target.closest('[data-interest]');
  if (link) setInterest(link.dataset.interest);
});


// ---------- 6. 預約表單 ----------
(function () {
  const form = document.getElementById('bookingForm');
  if (!form) return;
  const formDone = document.getElementById('formDone');
  document.getElementById('dateInput').min = new Date().toISOString().split('T')[0];

  form.addEventListener('submit', e => {
    e.preventDefault();               // 練習用：不真的送出
    let ok = true;
    form.querySelectorAll('[required]').forEach(input => {
      const valid = input.checkValidity();
      input.closest('.field').classList.toggle('invalid', !valid);
      if (!valid && ok) { input.focus(); ok = false; }
    });
    if (!ok) return;
    formDone.hidden = false;
    form.reset();
  });

  form.addEventListener('input', e => {
    const field = e.target.closest('.field');
    if (field && e.target.checkValidity()) field.classList.remove('invalid');
  });
})();
