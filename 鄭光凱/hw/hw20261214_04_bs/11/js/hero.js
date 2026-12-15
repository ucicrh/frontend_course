// =========================================================
// 又揚音響｜hero.js
// 主視覺：由細線組成的「聲波絲帶」，由左往右流動、扭轉
//
// 原理：
//   一條絲帶 = 很多條細線。每條線都沿著同一條中心曲線走，
//   只是上下錯開一點（寬度 × cos(扭轉角)）。
//   扭轉角隨 x 與時間變化 → 寬度一下展開、一下收成一點，
//   收起來的地方線條重疊，自然變亮，像光線交會。
//
// 互動：滑鼠靠近 → 絲帶局部細微變形，出現柔和光暈；離開後平順恢復
// 觸控：感應點自己緩慢漂移；手指滑過時改由手指帶動
//
// 標語和聲波連動（自動輪播，不用點）：
//   舊標題散開 → 聲波「吸一口氣」變平 → 一道光從左邊沿著聲波跑過來，
//   聲波跟著漲起來 → 光到達文字位置時，新標題一個字一個字被帶出來
// =========================================================

(function () {
  const hero = document.getElementById('hero');
  const svg = document.getElementById('heroWaves');
  if (!hero || !svg) return;

  const NS = 'http://www.w3.org/2000/svg';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const WHITE = '236, 233, 227';
  const GOLD = '214, 193, 154';
  const POINTS = 96;                 // 每條線取幾個點

  // 兩條絲帶：主絲帶較亮，第二條較淡，做出前後層次
  // lines 線條數、amp 擺動幅度、width 絲帶寬度（都相對畫面高度）、
  // len 中心曲線波長、twist 扭轉波長（相對畫面寬度）、speed 流動速度
  const RIBBONS = [
    { lines: 44, amp: .15, width: .10, len: 1.15, twist: .55, speed: .0032, alpha: .11, phase: 0 },
    { lines: 30, amp: .11, width: .07, len: .85,  twist: .42, speed: .0024, alpha: .07,  phase: 2.4 },
  ];

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  // ---------- 狀態 ----------
  let W = 0, H = 0, centerY = 0, sigma = 150;
  const target = { x: 0, y: 0 }, follow = { x: 0, y: 0 }, prev = { x: 0, y: 0 }, vel = { x: 0, y: 0 };
  let inside = false, energy = 0, releaseTimer = null, t = 0, running = true;
  let swell = 0, swellTarget = 0;          // 聲波整體漲落（-1 變平 ～ 1 漲起來）
  const sweep = { active: false, start: 0, from: 0, to: 0, x: 0, dir: 1 };   // 沿著聲波跑的那道光
  const SWEEP_MS = 1200;   // 光跑過去的時間

  // ---------- 1. 建立 SVG ----------
  const defs = el('defs');
  // 交會處的光點（白中帶一點金）
  const sparkGrad = el('radialGradient', { id: 'heroSpark' });
  sparkGrad.append(
    el('stop', { offset: '0',  'stop-color': '#fff',        'stop-opacity': '.9' }),
    el('stop', { offset: '.25', 'stop-color': `rgb(${GOLD})`, 'stop-opacity': '.35' }),
    el('stop', { offset: '1',  'stop-color': `rgb(${GOLD})`, 'stop-opacity': '0' })
  );
  // 滑鼠附近的柔光
  const glowGrad = el('radialGradient', { id: 'heroGlow' });
  glowGrad.append(
    el('stop', { offset: '0', 'stop-color': `rgb(${GOLD})`, 'stop-opacity': '.16' }),
    el('stop', { offset: '1', 'stop-color': `rgb(${GOLD})`, 'stop-opacity': '0' })
  );
  defs.append(sparkGrad, glowGrad);

  // 背景大圓（低對比細線）
  const circleGroup = el('g', { fill: 'none', stroke: `rgb(${WHITE})`, 'stroke-width': '1' });
  const circles = [0, 1, 2, 3].map(() => {
    const c = el('circle');
    circleGroup.append(c);
    return c;
  });

  const glow = el('circle', { fill: 'url(#heroGlow)', stroke: 'none', opacity: '0' });

  // 絲帶
  const ribbonGroup = el('g', { fill: 'none', stroke: `rgb(${WHITE})`, 'stroke-linecap': 'round' });
  const ribbons = RIBBONS.map(cfg => {
    const g = el('g');
    const paths = [];
    for (let i = 0; i < cfg.lines; i++) {
      const s = i / (cfg.lines - 1) - 0.5;                 // -0.5（上緣）～ 0.5（下緣）
      // 邊緣的線稍微亮一點，絲帶輪廓比較清楚
      const edge = Math.abs(s) * 2;
      const p = el('path', {
        'stroke-width': edge > .9 ? '.9' : '.6',
        'stroke-opacity': (cfg.alpha * (0.7 + edge * 0.9)).toFixed(3),
      });
      g.append(p);
      paths.push({ el: p, s });
    }
    ribbonGroup.append(g);
    return { ...cfg, paths, sparks: [] };
  });

  // 光點（每條絲帶 4 個，放在扭轉收合的位置）
  const sparkGroup = el('g', { style: 'mix-blend-mode: screen' });
  ribbons.forEach(r => {
    for (let i = 0; i < 4; i++) {
      const c = el('circle', { fill: 'url(#heroSpark)', stroke: 'none' });
      sparkGroup.append(c);
      r.sparks.push(c);
    }
  });

  // 換標題時沿聲波跑的光：1 個主光點＋3 個拖尾
  const sweepDots = [0, 1, 2, 3].map(i => {
    const c = el('circle', { fill: 'url(#heroSpark)', stroke: 'none', opacity: '0' });
    sparkGroup.append(c);
    return c;
  });

  svg.append(defs, circleGroup, glow, ribbonGroup, sparkGroup);

  // ---------- 2. 排版 ----------
  function layout() {
    const rect = hero.getBoundingClientRect();
    W = rect.width;
    H = rect.height;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const wide = W >= 1024;
    centerY = wide ? H * 0.46 : H * 0.3;
    sigma = clamp(Math.min(W, H) * 0.18, 90, 180);
    glow.setAttribute('r', sigma * 1.8);

    // 背景大圓：位置參考設計稿，幾個超大的圓彼此交疊
    const m = Math.max(W, H);
    setAttrs(circles[0], { cx: W * 0.18, cy: H * 0.45, r: m * 0.42 });
    setAttrs(circles[1], { cx: W * 0.62, cy: H * 0.55, r: m * 0.55 });
    setAttrs(circles[2], { cx: W * 0.95, cy: H * 0.1,  r: m * 0.38 });
    setAttrs(circles[3], { cx: W * 0.35, cy: H * 1.15, r: m * 0.5 });

    if (!inside) {
      follow.x = prev.x = target.x = W * 0.45;
      follow.y = prev.y = target.y = centerY;
    }
  }

  // 中心曲線與扭轉角（給一個 x，算出這個位置的絲帶狀態）
  function ribbonAt(r, x) {
    const u = x / W;
    const env = 0.55 + 0.45 * Math.sin(Math.PI * clamp(u * 1.1, 0, 1));       // 中段比較寬
    const breathe = (0.85 + 0.15 * Math.sin(t * 0.0021 + r.phase))             // 振幅緩慢呼吸
                  * (1 + swell * 0.32);                                          // 換標題時漲落
    const k = (Math.PI * 2) / (W * r.len);
    const kt = (Math.PI * 2) / (W * r.twist);
    const cy = centerY + H * r.amp * env * breathe * (
      Math.sin(k * x - t * r.speed + r.phase) * 0.8 +
      Math.sin(k * 2.3 * x - t * r.speed * 1.4 + r.phase * 1.7) * 0.2
    );
    const theta = kt * x - t * r.speed * 1.3 + r.phase;
    const width = H * r.width * env * breathe;
    return { cy, theta, width };
  }

  function autopilot() {
    return {
      x: W * (0.45 + 0.35 * Math.sin(t * 0.0035)),
      y: centerY + H * 0.06 * Math.sin(t * 0.006 + 1.1),
    };
  }

  // ---------- 3. 每一格的更新 ----------
  function update() {
    t++;

    let goal = follow, goalEnergy = 0;
    if (inside) {
      goal = target;
      goalEnergy = 0.5 + clamp(Math.hypot(vel.x, vel.y) / 30, 0, 1) * 0.5;
    } else if (!canHover && !reduceMotion) {
      goal = autopilot();
      goalEnergy = 0.45;
    }
    follow.x = lerp(follow.x, goal.x, 0.07);
    follow.y = lerp(follow.y, goal.y, 0.07);
    const dx = follow.x - prev.x, dy = follow.y - prev.y;
    prev.x = follow.x; prev.y = follow.y;
    vel.x = lerp(vel.x, clamp(dx, -25, 25), 0.1);
    vel.y = lerp(vel.y, clamp(dy, -25, 25), 0.1);
    energy = lerp(energy, goalEnergy, goalEnergy > energy ? 0.05 : 0.03);

    // 背景圓：非常緩慢地漂移
    circles.forEach((c, i) => {
      c.setAttribute('stroke-opacity', (0.07 + 0.02 * Math.sin(t * 0.004 + i)).toFixed(3));
    });

    glow.setAttribute('cx', follow.x.toFixed(1));
    glow.setAttribute('cy', follow.y.toFixed(1));
    glow.setAttribute('opacity', (energy * 0.9).toFixed(3));

    // 聲波漲落：慢慢靠近目標值，目標值慢慢回到 0
    swell = lerp(swell, swellTarget, 0.04);
    swellTarget *= 0.985;

    const s2 = 2 * sigma * sigma;
    const step = (W + 80) / POINTS;

    for (const r of ribbons) {
      // 先算好每個 x 的中心、寬度、扭轉，所有細線共用
      const cache = [];
      for (let j = 0; j <= POINTS; j++) {
        const x = -40 + j * step;
        const a = ribbonAt(r, x);
        // 滑鼠造成的局部變形（整條絲帶在這個 x 一起動，看起來比較柔順）
        let off = 0, sx = 0;
        if (energy > 0.003) {
          const ex = x - follow.x, ey = a.cy - follow.y;
          const g = Math.exp(-(ex * ex + ey * ey) / s2) * energy;
          if (g > 0.002) {
            off = g * (10 * Math.sin(Math.hypot(ex, ey) * 0.04 - t * 0.03)) + (follow.y - a.cy) * g * 0.18 + vel.y * g;
            sx = vel.x * g * 0.8;
          }
        }
        cache.push({ x: x + sx, cy: a.cy + off, w: a.width * Math.cos(a.theta) });
      }

      for (const p of r.paths) {
        let d = '';
        for (let j = 0; j <= POINTS; j++) {
          const c = cache[j];
          d += (j ? 'L' : 'M') + c.x.toFixed(1) + ' ' + (c.cy + p.s * c.w).toFixed(1);
        }
        p.el.setAttribute('d', d);
      }

      // 光點：找出絲帶寬度接近 0（扭轉收合）的位置
      const kt = (Math.PI * 2) / (W * r.twist);
      const base = t * r.speed * 1.3 - r.phase + Math.PI / 2;      // cos(θ)=0 → θ = π/2 + nπ
      const first = Math.ceil((kt * -40 - base) / Math.PI);
      r.sparks.forEach((spark, i) => {
        const x = (base + (first + i) * Math.PI) / kt;
        if (x > W + 40) { spark.setAttribute('opacity', '0'); return; }
        const a = ribbonAt(r, x);
        const u = x / W;
        const fade = Math.sin(Math.PI * clamp(u, 0, 1));            // 兩端淡出
        const size = (r === ribbons[0] ? 34 : 24) * (0.8 + 0.2 * Math.sin(t * 0.01 + i));
        setAttrs(spark, {
          cx: x.toFixed(1), cy: a.cy.toFixed(1), r: size.toFixed(1),
          opacity: (fade * (r === ribbons[0] ? 0.55 : 0.3)).toFixed(3),
        });
      });
    }

    // 換標題的光：沿著主絲帶跑到文字位置（文字在右 → 從左邊來；文字在左 → 從右邊來）
    if (sweep.active) {
      const p = clamp((performance.now() - sweep.start) / SWEEP_MS, 0, 1);
      const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;   // easeInOutCubic
      sweep.x = lerp(sweep.from, sweep.to, e);
      sweepDots.forEach((dot, i) => {
        const x = sweep.x - sweep.dir * i * W * 0.035;        // 拖尾跟在後面（方向跟著光）
        const a = ribbonAt(ribbons[0], x);
        const fadeIn = clamp(p / 0.15, 0, 1);
        const fadeOut = p > .85 ? (1 - p) / .15 : 1;          // 到達時慢慢熄滅
        setAttrs(dot, {
          cx: x.toFixed(1), cy: a.cy.toFixed(1),
          r: ((i ? 30 : 64) * (1 - i * 0.18)).toFixed(1),
          opacity: (fadeIn * fadeOut * (i ? 0.45 - i * 0.1 : 0.95)).toFixed(3),
        });
      });
      if (p >= 1) { sweep.active = false; sweepDots.forEach(d => d.setAttribute('opacity', '0')); }
    }
  }

  function loop() {
    if (!running) return;
    update();
    requestAnimationFrame(loop);
  }

  // ---------- 4. 事件 ----------
  function setTarget(e) {
    const rect = hero.getBoundingClientRect();
    target.x = e.clientX - rect.left;
    target.y = e.clientY - rect.top;
  }
  hero.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { setTarget(e); inside = true; } });
  hero.addEventListener('pointermove', e => { setTarget(e); if (e.pointerType === 'mouse') inside = true; });
  hero.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') inside = false; });
  hero.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    clearTimeout(releaseTimer);
    setTarget(e);
    inside = true;
  });
  const release = e => {
    if (e.pointerType === 'mouse') return;
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => { inside = false; }, 1000);
  };
  hero.addEventListener('pointerup', release);
  hero.addEventListener('pointercancel', release);

  new IntersectionObserver(([entry]) => {
    if (reduceMotion) return;
    if (entry.isIntersecting && !running) { running = true; requestAnimationFrame(loop); }
    if (!entry.isIntersecting) running = false;
  }).observe(hero);

  window.addEventListener('resize', () => { layout(); if (reduceMotion) update(); });

  // ---------- 5. 標語自動輪播（和聲波連動） ----------
  const slides = [...document.querySelectorAll('.hero-slide')];
  const slidesBox = document.getElementById('heroSlides');
  const pagerNow = document.getElementById('pagerNow');
  const pagerBar = document.getElementById('pagerBar');
  const DURATION = 5000;        // 每則間隔 5 秒（左右輪流出現）
  const LEAVE_MS = 500;         // 舊標題散開的時間
  let slideIndex = -1;

  // 把標題拆成一個一個字，每個字記下順序 --i（CSS 用來安排出場時間）
  slides.forEach(slide => {
    const title = slide.querySelector('.hero-title');
    title.setAttribute('aria-label', title.textContent);   // 螢幕閱讀器讀完整句子
    let i = 0;
    title.querySelectorAll(':scope > span').forEach(line => {
      const text = line.textContent;
      line.setAttribute('aria-hidden', 'true');
      line.innerHTML = [...text].map(ch => `<span class="ch" style="--i:${i++}">${ch}</span>`).join('');
    });
    slide.style.setProperty('--n', i);
  });

  // 光要跑到哪裡：文字靠右 → 停在文字左邊緣；文字靠左 → 停在文字右邊緣
  function textX(slide) {
    const right = slide.dataset.side === 'right';
    if (W < 1024) return right ? W * 0.62 : W * 0.38;
    const heroRect = hero.getBoundingClientRect();
    const box = slide.getBoundingClientRect();
    return right ? box.left - heroRect.left + 40 : box.right - heroRect.left - 40;
  }

  function startSweep(slide, delay) {
    setTimeout(() => {
      const right = slide.dataset.side === 'right';
      sweep.dir = right ? 1 : -1;
      sweep.active = true;
      sweep.start = performance.now();
      sweep.from = right ? -W * 0.05 : W * 1.05;   // 從另一邊出發
      sweep.to = textX(slide);
      swellTarget = 1;                       // 光出發時，聲波漲起來
    }, delay);
  }

  function showSlide(i) {
    const prev = slides[slideIndex];
    slideIndex = (i + slides.length) % slides.length;
    const next = slides[slideIndex];
    const first = !prev;

    // (1) 舊標題散開，聲波吸一口氣
    if (prev) {
      prev.classList.remove('is-active', 'is-entering');
      prev.classList.add('is-leaving');
      prev.setAttribute('aria-hidden', 'true');
      swellTarget = -0.7;
      setTimeout(() => prev.classList.remove('is-leaving'), LEAVE_MS + 600);
    }

    // (2) 光沿著聲波跑過來
    const sweepDelay = first ? 500 : LEAVE_MS - 200;
    startSweep(next, sweepDelay);

    // (3) 光快到文字時，新標題開始一個字一個字出現
    const textDelay = (sweepDelay + SWEEP_MS * 0.8) / 1000;
    next.style.setProperty('--delay', textDelay + 's');
    next.classList.remove('is-entering');
    void next.offsetWidth;                   // 重新觸發動畫
    next.classList.add('is-active', 'is-entering');
    next.setAttribute('aria-hidden', 'false');

    // 右下頁數與進度線
    pagerNow.textContent = String(slideIndex + 1).padStart(2, '0');
    pagerBar.classList.remove('run');
    void pagerBar.offsetWidth;
    pagerBar.style.animationDuration = DURATION + 'ms';
    pagerBar.classList.add('run');

    setTimeout(() => showSlide(slideIndex + 1), DURATION);
  }

  // ---------- 小工具 ----------
  function el(tag, attrs) {
    const node = document.createElementNS(NS, tag);
    if (attrs) setAttrs(node, attrs);
    return node;
  }
  function setAttrs(node, attrs) { for (const k in attrs) node.setAttribute(k, attrs[k]); }

  // ---------- 開始 ----------
  layout();
  if (reduceMotion) {
    // 減少動態效果：不輪播，只顯示第一則和一張靜態聲波
    hero.classList.add('is-ready');
    slides[0].classList.add('is-active');
    slides[0].setAttribute('aria-hidden', 'false');
    running = false; t = 300; update();
  } else {
    requestAnimationFrame(loop);
    // 等開場的畫面打開（main.js 發出 intro:open）才開始：聲波淡入、第一則標語出現
    const begin = () => { hero.classList.add('is-ready'); showSlide(0); };
    if (window.introOpened) begin();
    else window.addEventListener('intro:open', begin, { once: true });
  }
})();
