(() => {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const num = (id) => {
    const v = parseFloat($('#' + id).value);
    return Number.isFinite(v) ? v : NaN;
  };
  const money = (n) => (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const pct = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 });

  let currentMode = 'profit';
  let shownRoi = 0;
  let animId = null;

  /* ---------- 計算 ---------- */
  const calculators = {
    profit() {
      const cost = num('p-cost');
      const revenue = num('p-revenue');
      if (!(cost > 0) || !(revenue >= 0)) return null;
      const profit = revenue - cost;
      const roi = (profit / cost) * 100;
      return {
        roi,
        rows: [
          ['投資成本', money(cost)],
          ['總收入', money(revenue)],
          ['淨利潤', money(profit)],
          ['每投入 $1 回收', money(revenue / cost)]
        ],
        formula: `(${money(profit)} ÷ ${money(cost)}) × 100% = ${pct(roi)}%`
      };
    },
    value() {
      const initial = num('v-initial');
      const current = num('v-current');
      const cost = num('v-cost');
      if (!(cost > 0) || !(initial >= 0) || !(current >= 0)) return null;
      const gain = current - initial;
      const roi = (gain / cost) * 100;
      return {
        roi,
        rows: [
          ['最初價值', money(initial)],
          ['當前價值', money(current)],
          ['價值變動', money(gain)],
          ['投資成本', money(cost)]
        ],
        formula: `(${money(current)} − ${money(initial)}) ÷ ${money(cost)} × 100% = ${pct(roi)}%`
      };
    },
    stock() {
      const buy = num('s-buy');
      const sell = num('s-sell');
      const shares = num('s-shares');
      const div = num('s-div') || 0;
      const fee = num('s-fee') || 0;
      if (!(buy > 0) || !(shares > 0) || !(sell >= 0)) return null;
      const cost = buy * shares;
      const capGain = (sell - buy) * shares;
      const net = capGain - fee + div;
      const roi = (net / cost) * 100;
      const capRoi = ((capGain - fee) / cost) * 100;
      const divRoi = (div / cost) * 100;
      return {
        roi,
        rows: [
          ['投資成本（買入）', money(cost)],
          ['資本利得', money(capGain)],
          ['− 佣金', money(-fee)],
          ['+ 股息', money(div)],
          ['淨報酬', money(net)],
          ['資本利得 ROI', pct(capRoi) + '%'],
          ['股息 ROI', pct(divRoi) + '%']
        ],
        formula: `(${money(capGain)} − ${money(fee)} + ${money(div)}) ÷ ${money(cost)} × 100% = ${pct(roi)}%`
      };
    }
  };

  /* ---------- 結果顯示 ---------- */
  function animateNumber(el, from, to, duration = 700) {
    cancelAnimationFrame(animId);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = pct(from + (to - from) * eased);
      if (t < 1) animId = requestAnimationFrame(step);
    };
    animId = requestAnimationFrame(step);
  }

  function verdict(roi) {
    if (roi < 0) return ['bad', '<i class="bi bi-emoji-frown"></i> 虧損：投資尚未回本'];
    if (roi === 0) return ['', '<i class="bi bi-dash-circle"></i> 損益兩平'];
    if (roi < 10) return ['good', '<i class="bi bi-emoji-smile"></i> 小幅獲利'];
    if (roi < 100) return ['good', '<i class="bi bi-emoji-laughing"></i> 表現良好'];
    return ['good', '<i class="bi bi-rocket-takeoff"></i> 報酬翻倍以上！'];
  }

  function render() {
    const res = calculators[currentMode]();
    const valueEl = $('#roiValue');
    const bar = $('#roiBar');
    const badge = $('#roiBadge');
    const card = $('#resultCard');

    if (!res) {
      cancelAnimationFrame(animId);
      valueEl.textContent = '—';
      bar.style.width = '0%';
      badge.className = 'roi-badge bad';
      badge.innerHTML = '<i class="bi bi-exclamation-circle"></i> 請輸入有效數字（成本需大於 0）';
      $('#breakdown').innerHTML = '';
      $('#formulaLine').textContent = '';
      return;
    }

    animateNumber(valueEl, shownRoi, res.roi);
    shownRoi = res.roi;

    valueEl.parentElement.classList.toggle('neg', res.roi < 0);
    // 進度條：以 log 刻度呈現，避免 1,400% 爆表
    const width = Math.min(100, (Math.log10(1 + Math.abs(res.roi)) / Math.log10(1 + 2000)) * 100);
    bar.style.width = width + '%';
    bar.classList.toggle('neg', res.roi < 0);

    const [cls, text] = verdict(res.roi);
    badge.className = 'roi-badge ' + cls;
    badge.innerHTML = text;

    $('#breakdown').innerHTML = res.rows
      .map(([k, v], i) => `<div class="row-item" style="animation-delay:${i * 60}ms"><span>${k}</span><b>${v}</b></div>`)
      .join('');
    $('#formulaLine').textContent = 'ROI = ' + res.formula;

    card.classList.remove('flash');
    void card.offsetWidth;
    card.classList.add('flash');
  }

  /* ---------- 輸入驗證與事件 ---------- */
  let debounce;
  document.querySelectorAll('.calc-form input').forEach((input) => {
    input.addEventListener('input', () => {
      const v = parseFloat(input.value);
      input.classList.toggle('is-invalid', input.value !== '' && (!Number.isFinite(v) || v < 0));
      clearTimeout(debounce);
      debounce = setTimeout(render, 150);
    });
  });

  document.querySelectorAll('.calc-tabs button').forEach((btn) => {
    btn.addEventListener('shown.bs.tab', () => {
      const pane = document.querySelector(btn.dataset.bsTarget);
      currentMode = pane.querySelector('form').dataset.mode;
      render();
    });
  });

  const examples = {
    ad: { 'p-cost': 50000, 'p-revenue': 750000 },
    stock: { 's-buy': 10, 's-sell': 11.5, 's-shares': 1000, 's-div': 500, 's-fee': 130 }
  };
  document.querySelectorAll('.fill-example').forEach((btn) => {
    btn.addEventListener('click', () => {
      Object.entries(examples[btn.dataset.example]).forEach(([id, val], i) => {
        setTimeout(() => {
          const el = $('#' + id);
          el.value = val;
          el.classList.remove('is-invalid');
          el.animate([{ background: '#c7e1ff' }, { background: '' }], { duration: 600 });
          if (i === Object.keys(examples[btn.dataset.example]).length - 1) render();
        }, i * 120);
      });
    });
  });

  /* ---------- 動態效果 ---------- */
  // 捲動顯現
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('show');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 0.1 + 's';
    io.observe(el);
  });

  // Hero 數字跑動
  document.querySelectorAll('.count-up').forEach((el) => {
    const target = +el.dataset.target;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / 1800, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))).toLocaleString('en-US');
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  // 迷你長條依序長出
  document.querySelectorAll('.mini-bars i').forEach((bar, i) => {
    bar.style.animationDelay = `${i * 0.1}s, ${1.2 + i * 0.15}s`;
  });

  // 導覽列陰影 + 回頂端按鈕
  const nav = $('#mainNav');
  const toTop = $('#toTop');
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
    toTop.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // 手機版點選單後自動收合
  document.querySelectorAll('#navMenu .nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      const menu = $('#navMenu');
      if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });

  onScroll();
  render();
})();
