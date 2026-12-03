'use strict';
const COLORS = { '青云': '#275957', '合欢': '#62485b', '天音': '#675c42' };
const ART = { '青云': 'url(sect0.png)', '合欢': 'url(sect1.png)', '天音': 'url(sect2.png)' };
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

const discount = (a) => 1 - a.price / a.reference;
const SORTS = {
  discount: (a, b) => discount(b) - discount(a),
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
};

function render() {
  const rows = state.list.filter(a => state.sect === '全部' || a.sect === state.sect)
    .sort(SORTS[state.sort]);
  $('#count').textContent = state.sect === '全部' ? `共 ${rows.length} 个示例账号` : `${state.sect} · ${rows.length} 个`;
  $('#cards').innerHTML = rows.map((a, i) => {
    const off = Math.round(discount(a) * 100);
    return `<article style="--color:${COLORS[a.sect]};--art:${ART[a.sect]}">
      <div class="banner"><small>SECT / 0${i + 1}</small><b>${a.sect}</b><span>${a.tag}</span></div>
      <div class="body"><h3>${a.name}</h3><p>${a.summary}</p>
        <div class="price"><div><small>展示售价</small><strong>¥ ${a.price.toLocaleString()}</strong></div>
        <span class="badge">低于参考 ${off}%</span></div>
        <div class="tail"><small>同类参考价 ¥${a.reference.toLocaleString()}</small>
        <button type="button" data-name="${a.name}">详情 ↗</button></div>
      </div></article>`;
  }).join('') || '<p>该门派暂无收录。</p>';
}

$('#sort').onchange = (e) => { state.sort = e.target.value; render(); };

$('#cards').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-name]');
  if (!b) return;
  const a = state.list.find(x => x.name === b.dataset.name);
  $('#title').textContent = `${a.sect} · ${a.name}`;
  $('#info').innerHTML = `<p>${a.tag}</p>
    <p><strong>¥ ${a.price.toLocaleString()}</strong> <small>同类参考价 ¥${a.reference.toLocaleString()}</small></p>
    <p>${a.summary}</p><p>${a.detail}</p>`;
  $('#sheet').showModal();
});
