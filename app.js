'use strict';
const COLORS = { '青云': '#275957', '合欢': '#62485b', '天音': '#675c42' };
const ART = { '青云': 'url(sect0.png)', '合欢': 'url(sect1.png)', '天音': 'url(sect2.png)' };
const colorOf = (a) => COLORS[a.sect] || '#4a5f58';
const artOf = (a) => ART[a.sect] || 'none';
const hasRef = (a) => a.referenceEstimated !== false && a.reference > a.price;
const state = { sect: '全部', sort: 'discount', list: [] };
const $ = (s) => document.querySelector(s);

fetch('accounts.json').then(r => r.json()).then(list => {
  state.list = list;
  buildFilters();
  render();
});

function buildFilters() {
  const sects = ['全部', ...new Set(state.list.map(a => a.sect))];
  $('#filters').innerHTML = sects.map(s =>
    `<button type="button" aria-pressed="${s === state.sect}">${s}</button>`).join('');
  $('#filters').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.sect = b.textContent;
    for (const x of $('#filters').children) x.setAttribute('aria-pressed', x === b);
    render();
  };
}

const discount = (a) => hasRef(a) ? 1 - a.price / a.reference : -1;
const SORTS = {
  discount: (a, b) => discount(b) - discount(a),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
};

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function stones(a) {
  const count = n => Number.isSafeInteger(n) && n >= 0 ? `${n} 颗` : '暂无数据';
  return `<dl class="stones"><div><dt>已用女娲石</dt><dd>${count(a.nuwaUsed)}</dd></div><div><dt>未用女娲石</dt><dd>${count(a.nuwaUnused)}</dd></div></dl>${a.nuwaNote ? `<small class="stone-note">${esc(a.nuwaNote)}</small>` : ''}`;
}
function attachCover(banner, a) {
  const src = a.coverLocal || a.coverUrl || a.coverRemote;
  if (!src) return;
  let url; try { url = new URL(src, document.baseURI); } catch { return; }
  if (url.protocol !== 'https:' && url.origin !== location.origin) return;
  const img = new Image(); img.alt = ''; img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
  img.onload = () => banner.classList.add('has-cover');
  img.onerror = () => img.remove();
  banner.prepend(img); img.src = url.href;
}
function gallery(a) {
  const files = Array.isArray(a.coverFiles) ? a.coverFiles : [];
  const remote = Array.isArray(a.coverGallery) ? a.coverGallery : [];
  if (!files.length && !remote.length) return '';
  const n = Math.max(files.length, remote.length);
  const cells = [];
  for (let i = 0; i < n; i++) {
    const local = files[i], remoteUrl = remote[i] || '';
    const href = local || remoteUrl;
    if (!href) continue;
    const label = local ? local.split('/').pop() : `图 ${i + 1}`;
    cells.push(`<a class="shot" href="${esc(href)}" target="_blank" rel="noopener noreferrer" title="${esc(label)}">
      ${local ? `<img src="${esc(local)}" alt="${esc(label)}" loading="lazy">` : `<img src="${esc(remoteUrl)}" alt="${esc(label)}" loading="lazy" referrerpolicy="no-referrer">`}
      <span>${esc(label)}</span></a>`);
  }
  return `<div class="gallery"><small>商品封面 / ${files.length || remote.length} 张</small><div class="shots">${cells.join('')}</div></div>`;
}
function render() {
  const rows = state.list.filter(a => state.sect === '全部' || a.sect === state.sect)
    .sort(SORTS[state.sort]);
  $('#count').textContent = state.sect === '全部' ? `共 ${rows.length} 个账号` : `${state.sect} · ${rows.length} 个`;
  $('#cards').innerHTML = rows.map((a, i) => {
    const off = Math.round(discount(a) * 100);
    return `<article style="--color:${colorOf(a)};--art:${artOf(a)}">
      <div class="banner"><small>SECT / 0${i + 1}</small><b>${a.sect}</b><span>${a.tag}</span></div>
      <div class="body"><h3>${a.name}</h3><p>${a.summary}</p>
        ${stones(a)}<div class="price"><div><small>挂牌价</small><strong><em>¥</em>${a.price.toLocaleString()}</strong></div>
        <span class="badge">${hasRef(a) ? `低于参考 ${off}%` : '暂无参考价'}</span></div>
        <div class="tail"><small>${hasRef(a) ? `同类参考价 ¥${a.reference.toLocaleString()}` : '暂无同类参考价'}</small>
        <button type="button" data-name="${a.name}">详情 ↗</button></div>
      </div></article>`;
  }).join('') || '<p>该门派暂无收录。</p>';
  document.querySelectorAll('#cards .banner').forEach((banner, i) => attachCover(banner, rows[i]));
}

$('#sort').onchange = (e) => { state.sort = e.target.value; render(); };

$('#cards').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-name]');
  if (!b) return;
  const a = state.list.find(x => x.name === b.dataset.name);
  $('#title').textContent = `${a.sect} · ${a.name}`;
  const meta = [a.platform, a.server, a.gender ? a.gender + '号' : '', a.fenghua != null ? `风华 ${a.fenghua.toLocaleString()}` : ''].filter(Boolean).join(' · ');
  $('#info').innerHTML = `<p>${a.tag}</p>
    <p><strong>¥ ${a.price.toLocaleString()}</strong> ${hasRef(a) ? `<small>同类参考价 ¥${a.reference.toLocaleString()}</small>` : ''}</p>
    <p>${a.summary}</p>${stones(a)}<p>${a.detail}</p>
    ${gallery(a)}
    ${meta ? `<p><small>${meta}</small></p>` : ''}
    ${a.url ? `<p><a href="${a.url}" target="_blank" rel="noopener noreferrer">去源平台查看 ↗</a></p>` : ''}`;
  $('#sheet').showModal();
});
