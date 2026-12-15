// =========================================================
// 又揚音響｜float.js
// 下拉浮動區（參考 Fuoripista）
// 每張圖會停留一段捲動距離（HOLD），再浮動換到下一張
//
// 原理：
//   .float 整段很高（340vh），裡面的 .float-sticky 固定在畫面上。
//   捲動時算出「捲了這段的百分之幾」（progress 0～1），
//   再換算成「現在在第幾張」（pos，例如 1.4 = 第 2 張要換到第 3 張的途中），
//   每張圖依自己和 pos 的距離 d 決定位置、大小、露出多少、透明度。
//
//   d < 0：還沒輪到 → 文字先淡入，接著圖片用漸層遮罩由下往上暈開
//   d = 0：正中間，完整顯示
//   d > 0：已經看過 → 繼續往上飄、稍微縮小、淡出
//
// 所有數值都用 lerp 緩動，捲動停下時圖片還會「飄」一下才停，感覺比較柔和。
// =========================================================

(function () {
  const section = document.getElementById('float');
  if (!section) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const scenes = [...section.querySelectorAll('.float-scene')];
  const bits = [...section.querySelectorAll('.float-bit')];
  const dots = [...section.querySelectorAll('.float-dots li')];
  const N = scenes.length;
  const HOLD = 0.6;      // 每張圖停留的比例（0.6 = 這段捲動距離的 60% 都停在同一張）

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  let target = 0;        // 實際捲動進度
  let current = 0;       // 緩動後的進度（畫面用這個）
  let active = false;    // 這一段在不在畫面附近
  let rafId = null;

  // 算出捲動進度 0～1
  function measure() {
    const rect = section.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    target = clamp(-rect.top / total, 0, 1);
  }

  function render() {
    current = lerp(current, target, 0.09);
    const vh = window.innerHeight;
    // 每張圖先「停住」一段，再換到下一張：
    // 把每一段捲動距離切成兩半——前 HOLD 比例完全不動，後面才切換（加上緩動）
    const raw = current * (N - 1);              // 0 ～ N-1
    const seg = Math.min(Math.floor(raw), N - 2);
    const f = raw - seg;                        // 這一段走了多少 0～1
    const k = clamp((f - HOLD) / (1 - HOLD), 0, 1);
    const eased = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;   // easeInOutQuad
    const pos = seg + eased;

    scenes.forEach((scene, i) => {
      const d = pos - i;                         // 這張和目前位置的距離
      let y, scale, reveal, fade, cap, capY;

      if (d < 0) {
        // 還沒輪到。k：1 = 完全還沒出現，0 = 到位
        const k = clamp(-d, 0, 1);
        // 文字先出現：等上一張的文字完全消失後（k 0.72 → 0.42）淡入
        cap = clamp((0.72 - k) / 0.3, 0, 1);
        capY = (1 - cap) * 30;
        // 圖片後出現：k 小於 0.6 才開始，用漸層遮罩由下往上暈開
        const m = clamp(k / 0.6, 0, 1);          // 1 = 還沒露出，0 = 完全露出
        reveal = (1 - m) * 130;                  // 0% → 130%（多 30% 讓漸層邊完全離開）
        y = m * vh * 0.12;
        scale = 1 + m * 0.06;
        fade = 1 - m * 0.5;
      } else {
        // 已經看過：文字先淡出，圖片往上飄、縮小、淡出
        const k = clamp(d, 0, 1);
        cap = clamp(1 - k / 0.25, 0, 1);
        capY = -k * 60;
        reveal = 130;
        y = -k * vh * 0.2;
        scale = 1 - k * 0.06;
        fade = 1 - k;
      }

      scene.style.setProperty('--y', y.toFixed(1) + 'px');
      scene.style.setProperty('--scale', scale.toFixed(4));
      scene.style.setProperty('--reveal', reveal.toFixed(1) + '%');
      scene.style.setProperty('--fade', fade.toFixed(3));
      // 圖片在框裡再反向移動一點，做出景深
      scene.style.setProperty('--imgY', (d * -4).toFixed(2) + '%');
      scene.style.setProperty('--capFade', cap.toFixed(3));
      scene.style.setProperty('--capY', capY.toFixed(1) + 'px');
      // 越靠近中間的圖越上層
      scene.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
    });

    // 漂浮小圖：每張用不同速度上下移動，加一點點旋轉
    bits.forEach((bit, i) => {
      const speed = parseFloat(bit.dataset.speed) || 1;
      const y = (0.5 - current) * speed * vh * 0.5;
      const r = (0.5 - current) * (i % 2 ? -4 : 4);
      bit.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg)`;
    });

    // 左下圓點
    const on = Math.round(pos);
    dots.forEach((dot, i) => dot.classList.toggle('on', i === on));

    // 還沒停穩就繼續畫；停穩且不在畫面上就休息
    if (active || Math.abs(current - target) > 0.0005) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = null;
    }
  }

  function start() {
    if (!rafId) rafId = requestAnimationFrame(render);
  }

  window.addEventListener('scroll', () => { measure(); start(); }, { passive: true });
  window.addEventListener('resize', () => { measure(); start(); });

  // 只在這一段靠近畫面時才持續計算
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (active) { measure(); start(); }
  }, { rootMargin: '20% 0px' }).observe(section);

  measure();
  current = target;
  render();
})();
