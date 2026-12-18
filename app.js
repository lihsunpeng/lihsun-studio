const TAG_LABEL = {
  intro: '自我介紹影片',
  footsteps: '石板路上的足跡',
  taipei: '台北建築島',
  taichung: '台中建築島',
  dajia: '大甲拾光',
  greek: '古典五柱式',
  domes: '圓頂 Domes',
  office: '3D 辦公室',
  poster: '海報構圖',
  renaissance: '文藝復興作品',
  pardon: '特赦卡',
  daily9: '每日健身',
  soon: '即將推出'
};

const VERSION = '42';
let data = null;
let active = 'all';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function catLabel(cat) {
  const zh = escapeHtml(cat.labelZh || '');
  const en = cat.labelEn
    ? `<span class="en" lang="en">${escapeHtml(cat.labelEn)}</span>`
    : '';
  return `<span class="zh">${zh}</span>${en}`;
}

function matches(project, filter) {
  if (filter === 'all') return true;
  if (filter === 'soon') return project.status === 'soon' || (project.tags || []).includes('soon');
  return (project.tags || []).includes(filter) && project.status !== 'soon';
}

function renderFilters() {
  const nav = document.getElementById('filters');
  const cats = data.categories || [];
  nav.innerHTML = cats.map((c) => {
    const on = c.id === active ? ' is-on' : '';
    return `<button type="button" class="chip${on}" data-id="${escapeHtml(c.id)}" aria-pressed="${c.id === active}">${catLabel(c)}</button>`;
  }).join('');
  nav.querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      active = btn.dataset.id;
      renderFilters();
      renderGrid();
    });
  });
}

function cardHtml(p) {
  const soon = p.status === 'soon';
  const tags = (p.tags || []).map((t) => `<span class="tag t-${escapeHtml(t)}">${escapeHtml(TAG_LABEL[t] || t)}</span>`).join('');
  const thumb = p.thumb
    ? `<img src="${escapeHtml(p.thumb)}" alt="${escapeHtml(p.thumbAlt || (p.nameZh + ' 預覽'))}" width="1280" height="800" loading="lazy">`
    : `<div class="placeholder" aria-hidden="true">✦ ✧ ✦</div>`;
  const year = p.year ? `<span class="year">${escapeHtml(p.year)}</span>` : '';
  const action = soon || !p.url
    ? `<div class="soon-label">即將推出 <span lang="en">Coming Soon</span></div>`
    : `<a class="open" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">開啟作品 Open <span aria-hidden="true">↗</span></a>`;
  const sub = (!soon && p.subUrl)
    ? `<a class="sub-btn" href="${escapeHtml(p.subUrl)}"><span class="sub-btn-main">${escapeHtml(p.subLabelZh || '補充頁面')}${p.subLabelEn ? ` <span lang="en">${escapeHtml(p.subLabelEn)}</span>` : ''} <span aria-hidden="true">↗</span></span>${p.subNoteZh ? `<span class="sub-btn-note">${escapeHtml(p.subNoteZh)}</span>` : ''}</a>`
    : '';
  return `<article class="card${soon ? ' soon' : ''}">
    <div class="thumb">${thumb}${year}</div>
    <div class="body">
      <div class="tags">${tags}</div>
      <h3 class="name-zh">${escapeHtml(p.nameZh)}</h3>
      <p class="name-en">${escapeHtml(p.nameEn || '')}</p>
      <p class="summary">${escapeHtml(p.summaryZh)}</p>
      ${action}
      ${sub}
    </div>
  </article>`;
}

function renderGrid() {
  const list = (data.projects || []).filter((p) => matches(p, active));
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  grid.innerHTML = list.map(cardHtml).join('');
  empty.hidden = list.length > 0;
}

function applyPlatform(platform) {
  if (!platform) return;
  if (platform.nameZh) {
    const zh = document.querySelector('h1 .zh');
    if (zh) {
      const i = platform.nameZh.indexOf(' ');
      zh.innerHTML = i > 0
        ? escapeHtml(platform.nameZh.slice(0, i)) + '<br>' + escapeHtml(platform.nameZh.slice(i + 1))
        : escapeHtml(platform.nameZh);
    }
  }
  if (platform.nameEn) {
    const en = document.querySelector('h1 .en');
    if (en) en.textContent = platform.nameEn;
  }
  if (platform.taglineZh) {
    const t = document.querySelector('.tagline .zh');
    if (t) t.textContent = platform.taglineZh;
  }
  if (platform.taglineEn) {
    const t = document.querySelector('.tagline .en');
    if (t) t.textContent = platform.taglineEn;
  }
  if (platform.nameZh || platform.nameEn) {
    const parts = [platform.nameZh, platform.nameEn].filter(Boolean);
    document.title = parts.join('｜');
  }
}

async function boot() {
  const res = await fetch(`projects.json?v=${VERSION}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('projects.json ' + res.status);
  data = await res.json();
  applyPlatform(data.platform);
  renderFilters();
  renderGrid();
}

boot().catch((err) => {
  const empty = document.getElementById('empty');
  empty.hidden = false;
  empty.textContent = '作品清單暫時讀不到，請稍後再重新整理。';
  console.error(err);
});
