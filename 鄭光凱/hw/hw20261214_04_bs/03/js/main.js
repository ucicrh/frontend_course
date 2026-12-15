/* =========================================================
 * 資料來源：AniList GraphQL API（https://docs.anilist.co）
 * 所有 API 資料都先經過 normalize() 轉成站內統一格式，
 * 之後要換回 Jikan / MAL，只需改「資料層」，畫面程式不用動。
 * ========================================================= */
const ANILIST = 'https://graphql.anilist.co';
const SLIDE_MS = 6000;

const SEASON_ZH = { WINTER: '冬季', SPRING: '春季', SUMMER: '夏季', FALL: '秋季' };
const FORMAT_ZH = { TV: 'TV', TV_SHORT: '短篇', MOVIE: '劇場版', SPECIAL: '特別篇', OVA: 'OVA', ONA: 'ONA', MUSIC: 'MV' };
const GENRE_ZH = {
  Action: '動作', Adventure: '冒險', Comedy: '喜劇', Drama: '劇情', Ecchi: '性感', Fantasy: '奇幻',
  Horror: '恐怖', 'Mahou Shoujo': '魔法少女', Mecha: '機戰', Music: '音樂', Mystery: '懸疑',
  Psychological: '心理', Romance: '戀愛', 'Sci-Fi': '科幻', 'Slice of Life': '日常', Sports: '運動',
  Supernatural: '超自然', Thriller: '驚悚',
};

/* ---------- 工具 ---------- */
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stripTags = (s = '') => s.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

// 依月份推算當季（1–3 冬、4–6 春、7–9 夏、10–12 秋，與日本動畫季度一致）
function currentSeason(date = new Date()) {
  const m = date.getMonth();
  return { season: ['WINTER', 'SPRING', 'SUMMER', 'FALL'][Math.floor(m / 3)], year: date.getFullYear() };
}

/* ---------- 資料層：AniList ---------- */
const MEDIA_FIELDS = `
  id idMal siteUrl
  title { romaji english native }
  coverImage { extraLarge large color }
  bannerImage
  averageScore popularity
  format status episodes season seasonYear
  genres
  description(asHtml: false)
  nextAiringEpisode { episode }
`;

// AniList 速率限制約 30–90 次/分；失敗 429 時依 Retry-After 重試；結果暫存在 sessionStorage
async function anilist(query, variables = {}, retry = 2) {
  const key = 'anilist:' + JSON.stringify([query, variables]);
  const cached = sessionStorage.getItem(key);
  if (cached) return JSON.parse(cached);

  const res = await fetch(ANILIST, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(15000),
  });
  if (res.status === 429 && retry > 0) {
    const wait = (+res.headers.get('Retry-After') || 2) * 1000;
    await new Promise((r) => setTimeout(r, wait));
    return anilist(query, variables, retry - 1);
  }
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(json.errors?.[0]?.message || `AniList ${res.status}`);
  sessionStorage.setItem(key, JSON.stringify(json.data));
  return json.data;
}

// 轉成站內統一格式
function normalize(m) {
  return {
    id: m.id,
    malId: m.idMal,
    title: m.title.english || m.title.romaji,
    titleNative: m.title.native,
    cover: m.coverImage.extraLarge || m.coverImage.large,
    coverSmall: m.coverImage.large,
    banner: m.bannerImage,
    color: m.coverImage.color,
    score: m.averageScore ? (m.averageScore / 10).toFixed(1) : null,
    format: FORMAT_ZH[m.format] || m.format,
    episodes: m.episodes,
    airedEp: m.nextAiringEpisode ? m.nextAiringEpisode.episode - 1 : null,
    releasing: m.status === 'RELEASING',
    year: m.seasonYear,
    season: m.season,
    genres: (m.genres || []).map((g) => GENRE_ZH[g] || g),
    synopsis: stripTags(m.description || ''),
    url: m.siteUrl,
  };
}

const api = {
  async seasonPopular({ season, year }, perPage = 20) {
    const q = `query($season: MediaSeason, $year: Int, $perPage: Int) {
      Page(perPage: $perPage) {
        media(type: ANIME, season: $season, seasonYear: $year, isAdult: false, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
      }
    }`;
    const data = await anilist(q, { season, year, perPage });
    return data.Page.media.map(normalize);
  },
  async allTimePopular(perPage = 12) {
    const q = `query($perPage: Int) {
      Page(perPage: $perPage) {
        media(type: ANIME, isAdult: false, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
      }
    }`;
    const data = await anilist(q, { perPage });
    return data.Page.media.map(normalize);
  },
};

/* ---------- 中文化：Bangumi 番組計畫 + OpenCC 簡轉繁 ----------
 * AniList 沒有中文資料，所以用作品的日文原名去 Bangumi 搜尋，
 * 取得中文名（name_cn）與中文簡介，再用 OpenCC 轉成台灣繁體。
 * 對應結果存在 localStorage 7 天，第二次開頁就不用再查。 */
const BANGUMI = 'https://api.bgm.tv/v0/search/subjects';
const ZH_CACHE_DAYS = 7;
const toTW = window.OpenCC ? OpenCC.Converter({ from: 'cn', to: 'twp' }) : (s) => s;

async function findBangumi(a) {
  const key = 'bgm2:' + a.id; // 對應規則改過就換 key，讓舊快取失效
  const hit = JSON.parse(localStorage.getItem(key) || 'null');
  if (hit && Date.now() - hit.t < ZH_CACHE_DAYS * 864e5) return hit.v;

  // type 2 = 動畫；用開播年份（前後 1 年）過濾，避免配到同名的續作、聯名或特別篇
  const filter = { type: [2] };
  if (a.year) filter.air_date = [`>=${a.year - 1}-01-01`, `<${a.year + 2}-01-01`];

  const res = await fetch(BANGUMI + '?limit=5', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ keyword: a.titleNative || a.title, filter }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Bangumi ${res.status}`);
  const { data = [] } = await res.json();

  // 優先挑日文原名完全相同的，其次挑 TV 版，最後才取第一筆；都沒有就不配（保留英文，不硬配）
  const norm = (s = '') => s.replace(/[\s\-－–—~～!！?？:：・.。、,，]/g, '').toLowerCase();
  const best =
    data.find((s) => norm(s.name) === norm(a.titleNative)) ||
    data.find((s) => s.platform === 'TV') ||
    data[0];
  const v = best ? { nameCn: best.name_cn, summary: best.summary } : null;
  localStorage.setItem(key, JSON.stringify({ t: Date.now(), v }));
  return v;
}

function applyZh(a, zh) {
  if (!zh) return a;
  if (zh.nameCn) {
    a.titleEn = a.title;
    a.title = toTW(zh.nameCn);
  }
  // Bangumi 的新作簡介常直接貼日文官方介紹：假名太多就視為非中文，保留英文簡介
  const kana = (zh.summary?.match(/[ぁ-ゖァ-ヺ]/g) || []).length;
  if (zh.summary && kana < 10) a.synopsis = toTW(zh.summary.replace(/\s+/g, ' ').trim());
  return a;
}

// 同時最多 3 個請求，避免打爆 Bangumi；單筆失敗就保留英文
async function localize(list, concurrency = 3) {
  const queue = [...list];
  const worker = async () => {
    while (queue.length) {
      const a = queue.shift();
      try { applyZh(a, await findBangumi(a)); } catch (e) { console.warn('中文化失敗：', a.title, e.message); }
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  return list;
}

/* ---------- 輪播 ---------- */
const hero = {
  items: [],
  index: 0,
  timer: null,
  el: {
    root: document.getElementById('hero'),
    bg: document.getElementById('heroBg'),
    info: document.getElementById('heroInfo'),
    poster: document.getElementById('heroPoster'),
    thumbs: document.getElementById('heroThumbs'),
  },

  init(items) {
    this.items = items;
    this.el.thumbs.innerHTML = items
      .map(
        (a, i) => `
        <div class="thumb" data-i="${i}" style="background-image:url('${a.banner || a.cover}')">
          <div class="bar"></div><span>${esc(a.title)}</span>
        </div>`
      )
      .join('');
    this.el.thumbs.addEventListener('click', (e) => {
      const t = e.target.closest('.thumb');
      if (t) this.go(+t.dataset.i);
    });
    document.getElementById('prevBtn').onclick = () => this.go(this.index - 1);
    document.getElementById('nextBtn').onclick = () => this.go(this.index + 1);

    // 滑鼠停在輪播上時暫停
    this.el.root.addEventListener('mouseenter', () => this.pause());
    this.el.root.addEventListener('mouseleave', () => this.play());

    // 手機左右滑動
    let x0 = null;
    this.el.root.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
    this.el.root.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) this.go(this.index + (dx < 0 ? 1 : -1));
      x0 = null;
    });

    this.go(0);
  },

  go(i) {
    const n = this.items.length;
    this.index = (i + n) % n;
    const a = this.items[this.index];

    // 背景：優先用橫幅圖（bannerImage），淡入 + Ken Burns 慢速推近
    const bg = this.el.bg;
    bg.style.opacity = 0;
    setTimeout(() => {
      bg.style.backgroundImage = `url('${a.banner || a.cover}')`;
      bg.classList.toggle('is-banner', !!a.banner);
      bg.classList.remove('kenburns');
      void bg.offsetWidth; // 重新觸發動畫
      bg.classList.add('kenburns');
      bg.style.opacity = 1;
    }, 250);

    // 用作品主色調當強調色
    if (a.color) this.el.root.style.setProperty('--hero-color', a.color);

    // 海報：3D 翻入
    const p = this.el.poster;
    p.style.backgroundImage = `url('${a.cover}')`;
    p.classList.remove('swap');
    void p.offsetWidth;
    p.classList.add('swap');

    this.renderInfo(a);

    // 縮圖狀態 + 捲到可見處（只捲縮圖列本身，不動整個頁面）
    this.el.thumbs.querySelectorAll('.thumb').forEach((t, k) => {
      t.classList.toggle('active', k === this.index);
      if (k === this.index) {
        const bar = t.querySelector('.bar');
        bar.style.animation = 'none';
        void bar.offsetWidth;
        bar.style.animation = '';
        const box = this.el.thumbs;
        box.scrollTo({ left: t.offsetLeft - box.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' });
      }
    });

    this.restart();
  },

  // 中文資料到了之後，更新縮圖標題與目前這張的文字（不重新計時）
  refresh() {
    this.el.thumbs.querySelectorAll('.thumb span').forEach((s, k) => (s.textContent = this.items[k].title));
    this.renderInfo(this.items[this.index]);
  },

  // 文字：逐行上浮
  renderInfo(a) {
    const genres = a.genres.slice(0, 3).map((g) => `<span class="chip">${esc(g)}</span>`).join('');
    const epText = a.releasing
      ? `<span class="chip live"><i class="bi bi-broadcast"></i> 更新至第 ${a.airedEp ?? '?'} 集</span>`
      : a.episodes ? `<span class="chip">全 ${a.episodes} 集</span>` : '';
    this.el.info.classList.remove('show', 'loading');
    this.el.info.innerHTML = `
      <span class="hero-rank">#${this.index + 1} 本季人氣</span>
      <div>
        <h1 class="hero-title">${esc(a.title)}</h1>
        <div class="hero-sub">${esc([a.titleNative, a.titleEn].filter(Boolean).join(' ・ '))}</div>
      </div>
      <div class="hero-meta">
        ${a.score ? `<span class="chip score"><i class="bi bi-star-fill"></i> ${a.score}</span>` : ''}
        <span class="chip">${esc(a.format || 'TV')}</span>
        ${epText}
        ${genres}
      </div>
      <p class="hero-synopsis">${esc(a.synopsis || '暫無簡介')}</p>
      <div class="d-flex gap-2 mt-3">
        <a class="btn btn-accent" href="${a.url}" target="_blank" rel="noopener"><i class="bi bi-info-circle"></i> 作品資訊</a>
      </div>`;
    void this.el.info.offsetWidth;
    this.el.info.classList.add('show');
  },

  restart() {
    clearTimeout(this.timer);
    if (!this.el.root.classList.contains('paused')) {
      this.timer = setTimeout(() => this.go(this.index + 1), SLIDE_MS);
    }
    this.startedAt = Date.now();
    this.remaining = SLIDE_MS;
  },
  pause() {
    this.el.root.classList.add('paused');
    clearTimeout(this.timer);
    this.remaining -= Date.now() - this.startedAt;
  },
  play() {
    this.el.root.classList.remove('paused');
    this.startedAt = Date.now();
    this.timer = setTimeout(() => this.go(this.index + 1), Math.max(this.remaining, 300));
  },
};

/* ---------- 卡片 ---------- */
function cardHTML(a, rank) {
  const ep = a.releasing ? `更新至 ${a.airedEp ?? '?'} 集` : a.episodes ? `全 ${a.episodes} 集` : '';
  return `
    <div class="col">
      <a class="anime-card d-block text-reset text-decoration-none" href="${a.url}" target="_blank" rel="noopener">
        <div class="cover">
          <img src="${a.coverSmall}" alt="${esc(a.title)}" loading="lazy" />
          ${rank ? `<span class="rank ${rank <= 3 ? 'top3' : ''}">${rank}</span>` : ''}
          ${a.score ? `<span class="score"><i class="bi bi-star-fill"></i> ${a.score}</span>` : ''}
          <div class="overlay"><i class="bi bi-box-arrow-up-right"></i></div>
        </div>
        <div class="body">
          <div class="title">${esc(a.title)}</div>
          <div class="meta">${[a.format, a.year, ep].filter(Boolean).map(esc).join(' · ')}</div>
        </div>
      </a>
    </div>`;
}

const skeletons = (n) =>
  Array.from({ length: n }, () => `<div class="col"><div class="anime-card"><div class="cover skeleton"></div><div class="body"><div class="skeleton rounded" style="height:2.4em"></div></div></div></div>`).join('');

function renderGrid(id, list) {
  document.getElementById(id).innerHTML = list.map((a, i) => cardHTML(a, i + 1)).join('');
}

/* ---------- 啟動 ---------- */
async function main() {
  document.getElementById('seasonGrid').innerHTML = skeletons(12);
  document.getElementById('topGrid').innerHTML = skeletons(12);

  const now = currentSeason();
  document.getElementById('seasonLabel').textContent = `${now.year} ${SEASON_ZH[now.season]}`;

  const [season, top] = await Promise.allSettled([api.seasonPopular(now, 12), api.allTimePopular(12)]);

  if (season.status === 'fulfilled' && season.value.length) {
    hero.init(season.value.slice(0, 8));
    renderGrid('seasonGrid', season.value.slice(0, 12));
  } else {
    const msg = season.reason?.message || '本季沒有資料';
    console.error(season.reason);
    document.getElementById('heroInfo').innerHTML = `<div class="alert alert-danger">載入失敗：${esc(msg)}，請稍後重新整理。</div>`;
    document.getElementById('seasonGrid').innerHTML = `<div class="text-danger">載入失敗</div>`;
  }

  if (top.status === 'fulfilled') {
    renderGrid('topGrid', top.value);
  } else {
    console.error(top.reason);
    document.getElementById('topGrid').innerHTML = `<div class="text-danger">載入失敗</div>`;
  }

  // 先用英文顯示，中文資料到了再替換（第一次約需數秒，之後走快取）
  if (season.status === 'fulfilled' && season.value.length) {
    const list = season.value.slice(0, 12);
    await localize(list);
    hero.refresh();
    renderGrid('seasonGrid', list);
  }
  if (top.status === 'fulfilled') {
    await localize(top.value);
    renderGrid('topGrid', top.value);
  }
}

// 捲動後導覽列變實心
window.addEventListener('scroll', () => {
  document.getElementById('siteNav').classList.toggle('scrolled', window.scrollY > 40);
});

main();
