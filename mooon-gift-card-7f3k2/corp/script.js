/* mooon – подарочные карты для компаний (Figma «Корпоративные» 623:469). Прототип, данные демо. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), frame = $('#frame'), root = document.documentElement, MQ = matchMedia('(max-width:820px)');
const Q = new URLSearchParams(location.search);

/* ── масштаб сцены, как в основном прототипе ── */
let lastIW = 0;
function fit() {
  const iw = innerWidth, ih = innerHeight, m = MQ.matches, ae = document.activeElement;
  if (m && app.classList.contains('m') && iw === lastIW && ae && ae.matches('input,textarea')) return; // экранная клавиатура: раскладку не трогаем
  lastIW = iw;
  if (m) { const sc = Math.min(iw / 390, ih / 640); frame.style.setProperty('--s', sc); frame.style.setProperty('--W', iw / sc + 'px'); frame.style.setProperty('--H', ih / sc + 'px') }
  else frame.style.setProperty('--s', Math.min(iw / 1440, ih / 900));
  app.classList.toggle('m', m);
}
addEventListener('resize', fit); fit();

/* ── тема ── */
const cur = () => root.dataset.theme;
function syncTh() { $$('[data-th]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.th === cur()))) }
function setTh(t) { root.dataset.theme = t; syncTh() }
setTh(Q.get('theme') === 'dark' ? 'dark' : 'light');
$$('[data-th]').forEach(b => b.onclick = () => setTh(b.dataset.th));
addEventListener('keydown', e => { if (e.target.matches('input,textarea')) return; if (e.key === 't' || e.key === 'е') setTh(cur() === 'dark' ? 'light' : 'dark') });
/* ссылки в общий прототип уносят тему с собой */
$$('[data-go]').forEach(a => a.addEventListener('click', () => { const u = new URL(a.getAttribute('href'), location.href); u.searchParams.set('theme', cur()); a.href = u.href }));
$('#logo').onclick = () => { location.href = '../?theme=' + cur() };

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2400) }
/* прокрутка только внутри своей колонки: scrollIntoView сдвигал всю сцену */
function scrollToEl(el, mode = 'center') {
  const cs = el.closest('.cs'); if (!cs) return;
  const k = frame.getBoundingClientRect().width / frame.offsetWidth || 1;
  const r = el.getBoundingClientRect(), c = cs.getBoundingClientRect();
  const y = (r.top - c.top) / k + cs.scrollTop, h = r.height / k, ch = cs.clientHeight;
  let top = mode === 'center' ? y - (ch - h) / 2 : (y + h > cs.scrollTop + ch - 140 ? y + h - ch + 160 : cs.scrollTop);
  cs.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}
[app, frame, document.scrollingElement].forEach(el => el && el.addEventListener('scroll', () => { if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0 } }));
function shake(el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400) }

/* ── меню на мобилке ── */
const closeMenu = () => app.classList.remove('menu');
$('#menuB').onclick = e => { e.stopPropagation(); app.classList.toggle('menu') };
addEventListener('pointerdown', e => { if (app.classList.contains('menu') && !e.target.closest('#mmenu,#menuB')) closeMenu() });
$$('[data-home]').forEach(a => a.onclick = () => { closeMenu(); go('chome') });

/* ── данные ── */
const ED = ['img/d1.webp', 'img/d2.webp', 'img/d3.webp', 'img/d4.webp', 'img/d5.webp'];
const PD = [ // остаток – демо
  { f: 'img/p1.jpg', o: 'h', st: 200 }, { f: 'img/p2.jpg', o: 'h', st: 40 }, { f: 'img/p3.jpg', o: 'h', st: 12 },
  { f: 'img/p4.jpg', o: 'v', st: 150 }, { f: 'img/p5.jpg', o: 'v', st: 8 }, { f: 'img/p6.jpg', o: 'v', st: 60 }];
const NOMS = [50, 100, 150, 200, 250, 300, 350];
const PLACES = [
  ['mooon Dana Mall', 'г. Минск, ул. Петра Мстиславца, 11, ТРЦ Dana Mall'],
  ['Silver Screen Arena City', 'г. Минск, пр-т Победителей, 84, ТРЦ Arena City'],
  ['mooon Triniti', 'г. Гродно, пр-т Янки Купалы, 87, ТРК Triniti'],
  ['mooon Palazzo', 'г. Минск, ул. Тимирязева, 74А, ТРЦ Palazzo'],
  ['mooon Minsk City Mall', 'г. Минск, ул. Толстого, 1, ТРК Minsk City Mall']];
const MIN_P = 300;
const E = { sets: [{ d: 2, q: 10, n: 50 }], conf: false };
const P = { sets: [{ d: 0, q: 2, n: 100, open: true }], place: -1, conf: false };
let S = 'chome', doneKind = 'e';
const fmt = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const byn = v => fmt(v) + ' BYN';
const sum = sets => sets.reduce((a, s) => a + s.q * s.n, 0);
const cnt = sets => sets.reduce((a, s) => a + s.q, 0);
const own = () => P.sets.some(s => s.d === 'own');

const I = {
  minus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8h10"/></svg>',
  plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>',
  x: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>',
  pen: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 2.5l3 3L5.5 13.5H2.5v-3z"/><path d="M9 4l3 3"/></svg>',
  chev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg>',
  ok: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5l2.3 2.3L9.5 3.8"/></svg>',
};
const qtyHtml = q => `<div class="qty"><button data-q="-1" aria-label="Меньше"${q <= 1 ? ' disabled' : ''}>${I.minus}</button><input value="${q}" inputmode="numeric" maxlength="4" aria-label="Количество"><button data-q="1" aria-label="Больше">${I.plus}</button></div>`;
const chipsHtml = n => `<div class="nchips">${NOMS.map(v => `<button class="nchip${v === n ? ' on' : ''}" data-n="${v}">${v} BYN</button>`).join('')}</div>`;
const rmHtml = (len, i) => len > 1 ? `<button class="srm" data-rm="${i}" aria-label="Удалить набор">${I.x}</button>` : '';

/* ═════ электронные: наборы ═════ */
function renderE() {
  $('#eSets').innerHTML = E.sets.map((s, i) => `<div class="set" data-i="${i}">
    <button class="sdisc" data-pick aria-label="Выбрать дизайн"><img src="${s.d === 'own' ? s.url : ED[s.d]}" alt=""><span class="ped">${I.pen}</span></button>
    <div class="sb"><div class="shd"><b>Набор ${i + 1}</b>${rmHtml(E.sets.length, i)}</div>
      <span class="lb">Количество</span>${qtyHtml(s.q)}
      <span class="lb">Номинал</span>${chipsHtml(s.n)}</div></div>`).join('');
  sumE();
}
function sumE() {
  $('#eSum').innerHTML = E.sets.map((s, i) => `<div class="sline"><span>Набор ${i + 1}: ${byn(s.n)} × ${s.q} шт.</span><i></i><b>${byn(s.n * s.q)}</b></div>`).join('');
  $('#eTot').textContent = byn(sum(E.sets));
}
$('#eAdd').onclick = () => { E.sets.push({ d: (E.sets[E.sets.length - 1].d + 1) % ED.length || 0, q: 10, n: 50 }); renderE(); const last = $('#eSets .set:last-child'); scrollToEl(last, 'near'); last.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.33,1,.68,1)' }) };

/* общие обработчики наборов: количество, номинал, удаление */
function bindSets(box, M, rerender, resum) {
  box.addEventListener('click', e => {
    const set = e.target.closest('[data-i]'); if (!set) return; const i = +set.dataset.i, s = M.sets[i];
    const q = e.target.closest('[data-q]'), n = e.target.closest('[data-n]'), rm = e.target.closest('[data-rm]');
    if (rm) { M.sets.splice(i, 1); if (M.sets.length && !M.sets.some(x => x.open)) M.sets[M.sets.length - 1].open = true; return rerender() }
    if (q) { s.q = Math.max(1, Math.min(9999, s.q + +q.dataset.q)); const inp = $('.qty input', set); inp.value = s.q; $('[data-q="-1"]', set).disabled = s.q <= 1; return resum(set, i) }
    if (n) { s.n = +n.dataset.n; $$('.nchip', set).forEach(c => c.classList.toggle('on', c === n)); const nf = $('.nfld input', set); if (nf) { nf.value = s.n; nf.closest('.fld').classList.remove('bad') } return resum(set, i) }
  });
  box.addEventListener('input', e => {
    const set = e.target.closest('[data-i]'); if (!set) return; const i = +set.dataset.i, s = M.sets[i];
    if (e.target.closest('.qty')) { const v = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = v; s.q = Math.max(0, +v || 0); $('[data-q="-1"]', set).disabled = s.q <= 1; resum(set, i) }
    if (e.target.closest('.nfld')) { const v = e.target.value.replace(/\D/g, '').slice(0, 5); e.target.value = v; s.n = +v || 0; $$('.nchip', set).forEach(c => c.classList.toggle('on', +c.dataset.n === s.n)); e.target.closest('.fld').classList.remove('bad'); resum(set, i) }
  });
  box.addEventListener('focusout', e => { const set = e.target.closest('[data-i]'); if (!set || !e.target.closest('.qty')) return; const s = M.sets[+set.dataset.i]; if (s.q < 1) { s.q = 1; e.target.value = 1; resum(set, +set.dataset.i) } });
}
bindSets($('#eSets'), E, renderE, () => sumE());
$('#eSets').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) openDrw(+b.closest('[data-i]').dataset.i) });

/* ═════ выбор дизайна (Figma 658:616) ═════ */
let dI = 0, dSel = 0;
function openDrw(i) { dI = i; dSel = E.sets[i].d === 'own' ? 'own' : E.sets[i].d; drawD(false); $('#drw').classList.add('on'); $('#drw').setAttribute('aria-hidden', 'false') }
function closeOv(el) { el.classList.remove('on'); el.setAttribute('aria-hidden', 'true') }
function drawD(anim = true) {
  const img = $('#drBig'); img.src = dSel === 'own' ? E.sets[dI].url : ED[dSel];
  if (anim) { img.classList.remove('dsw'); void img.offsetWidth; img.classList.add('dsw') }
  $('#drCnt').textContent = dSel === 'own' ? 'Свой дизайн' : `${dSel + 1} / ${ED.length}`;
  $('#drTh').innerHTML = ED.map((f, k) => `<button class="${k === dSel ? 'on' : ''}" data-k="${k}" aria-label="Дизайн ${k + 1}"><img src="${f}" alt=""><span class="ok">${I.ok}</span></button>`).join('');
}
$('#drTh').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { dSel = +b.dataset.k; drawD() } };
$('.dprev').onclick = () => { dSel = dSel === 'own' ? ED.length - 1 : (dSel + ED.length - 1) % ED.length; drawD() };
$('.dnext').onclick = () => { dSel = dSel === 'own' ? 0 : (dSel + 1) % ED.length; drawD() };
$('#drSave').onclick = () => { const s = E.sets[dI]; if (dSel === 'own') s.d = 'own'; else s.d = dSel; renderE(); closeOv($('#drw')) };
$$('#drw [data-close], #pvw [data-close]').forEach(b => b.onclick = () => closeOv(b.closest('.drw,.pvw')));
addEventListener('keydown', e => { if (e.key === 'Escape') $$('.drw.on,.pvw.on').forEach(closeOv); if ($('#drw.on') && !e.target.matches('input,textarea')) { if (e.key === 'ArrowLeft') $('.dprev').click(); if (e.key === 'ArrowRight') $('.dnext').click() } });

/* ═════ предпросмотр поздравления ═════ */
$('#ePrev').onclick = () => {
  const s = E.sets[0], v = id => $(id).value.trim();
  $('#pvImg').src = s.d === 'own' ? s.url : ED[s.d]; $('#pvNom').textContent = byn(s.n);
  const set = (id, val, ph) => { const el = $(id); el.textContent = val || ph; el.classList.toggle('ph0', !val) };
  set('#pvTo', v('#eTo'), $('#eTo').placeholder); set('#pvTx', v('#eTx'), $('#eTx').placeholder); set('#pvOrg', v('#eOrg'), 'Название организации');
  $('#pvw').classList.add('on'); $('#pvw').setAttribute('aria-hidden', 'false');
};

/* ═════ пластик: наборы-аккордеон (Figma 638:529, 646:594) ═════ */
const pImg = s => s.d === 'own' ? s.url : PD[s.d].f, pOri = s => s.d === 'own' ? 'h' : PD[s.d].o;
const pMeta = s => `${byn(s.n)} × ${s.q} шт.`;
function renderP() {
  $('#pSets').innerHTML = P.sets.map((s, i) => `<div class="pset${s.open ? ' open' : ''}${s.d === 'own' ? ' own' : ''}" data-i="${i}">
    <div class="ph"><button class="ptg" data-tog aria-expanded="${!!s.open}" aria-label="Набор ${i + 1}"></button><span class="pth"><i class="${pOri(s)}" style="background-image:url(${pImg(s)})"></i></span><b>Набор ${i + 1}</b><span class="pmeta">${pMeta(s)}</span>${rmHtml(P.sets.length, i)}<span class="chev">${I.chev}</span></div>
    <div class="pbody"><div class="pin"><div class="pgrid">
      <div class="pprev"><div class="pk ${pOri(s)}" style="background-image:url(${pImg(s)})"></div></div>
      <div class="pctl">
        <span class="lb">Дизайн</span>
        <div class="pthumbs">${PD.map((d, k) => `<button class="${k === s.d ? 'on' : ''}" data-pd="${k}" aria-label="Дизайн ${k + 1}"><i class="${d.o}" style="background-image:url(${d.f})"></i><span class="ok">${I.ok}</span></button>`).join('')}</div>
        <button class="gbt sm" data-up>Загрузить свой дизайн</button>
        <p class="pown">Свой дизайн: стоимость изготовления и сроки уточнит менеджер</p>
        <span class="lb">Номинал</span>
        <div class="fld nfld"><input value="${s.n || ''}" inputmode="numeric" placeholder="0" aria-label="Номинал"><span class="suf">BYN</span></div>
        ${chipsHtml(s.n)}
        <span class="lb">Количество</span>${qtyHtml(s.q)}
        <p class="phint"></p>
      </div></div></div></div></div>`).join('');
  P.sets.forEach((s, i) => stockP(i));
  sumP();
}
function stockP(i) {
  const s = P.sets[i], set = $(`#pSets [data-i="${i}"]`); if (!set) return;
  const h = $('.phint', set), over = s.d !== 'own' && s.q > PD[s.d].st;
  h.hidden = s.d === 'own';
  if (s.d !== 'own') h.textContent = over ? `В наличии только ${PD[s.d].st} шт.` : `В наличии ${PD[s.d].st} шт.`;
  h.classList.toggle('bad', over); $('.qty', set).classList.toggle('bad', over);
}
function sumP() {
  const t = sum(P.sets), c = cnt(P.sets), ok = t >= MIN_P;
  const lines = P.sets.map((s, i) => `<div class="sline"><span>Набор ${i + 1}: ${pMeta(s)}</span><i></i><b>${byn(s.n * s.q)}</b></div>`).join('');
  $('#pSum1').innerHTML = $('#pSum2').innerHTML = lines;
  $('#pTot1').textContent = $('#pTot2').textContent = byn(t);
  $('#pCnt1').textContent = $('#pCnt2').textContent = `${c} шт.`;
  $('#pEnv').textContent = `Конверты ${c} шт.`;
  $('#pMin').hidden = ok; $('#pMin').classList.remove('bad');
  $('#pNext').classList.toggle('off', !ok); if (S === 'cp1') $('#mCta').classList.toggle('off', !ok);
  $$('.sum').forEach(el => el.classList.toggle('own', own() && el.closest('[data-s^=cp]') !== null));
  $('#pPick').hidden = own();
  $('#pGo').firstChild.textContent = own() ? 'Отправить заявку' : 'Оформить заявку';
  if (S === 'cp2') $('#mCta').textContent = $('#pGo').textContent;
  P.sets.forEach((s, i) => { const m = $(`#pSets [data-i="${i}"] .pmeta`); if (m) m.textContent = pMeta(s) });
}
bindSets($('#pSets'), P, renderP, (set, i) => { stockP(i); sumP() });
$('#pSets').addEventListener('click', e => {
  const set = e.target.closest('[data-i]'); if (!set) return; const i = +set.dataset.i, s = P.sets[i];
  if (e.target.closest('[data-tog]')) { const o = !s.open; P.sets.forEach(x => x.open = false); s.open = o; $$('#pSets .pset').forEach((el, k) => { el.classList.toggle('open', P.sets[k].open); $('.ptg', el).setAttribute('aria-expanded', String(!!P.sets[k].open)) }); return }
  const pd = e.target.closest('[data-pd]'); if (pd) { s.d = +pd.dataset.pd; delete s.url; return renderP() }
  if (e.target.closest('[data-up]')) { upTarget = { M: P, i }; $('#upl').click() }
});
$('#pAdd').onclick = () => { P.sets.forEach(x => x.open = false); P.sets.push({ d: (P.sets.length) % PD.length, q: 2, n: 100, open: true }); renderP(); const last = $('#pSets .pset:last-child'); setTimeout(() => scrollToEl(last, 'near'), 120) };

/* свой дизайн – файл с компьютера */
let upTarget = null;
$('#upl').onchange = () => {
  const f = $('#upl').files[0]; if (!f || !upTarget) return; const url = URL.createObjectURL(f), s = upTarget.M.sets[upTarget.i];
  s.d = 'own'; s.url = url; $('#upl').value = '';
  if (upTarget.M === P) renderP(); else { dSel = 'own'; drawD(); }
};
$('.dup').onclick = () => { upTarget = { M: E, i: dI }; $('#upl').click() };

/* Далее: минимум 300 BYN и остаток */
$('#pNext').onclick = () => {
  if (sum(P.sets) < MIN_P) { const m = $('#pMin'); m.hidden = false; m.classList.add('bad'); shake(m); return }
  let bad = null;
  P.sets.forEach((s, i) => {
    const over = s.d !== 'own' && s.q > PD[s.d].st, nb = !s.n;
    if ((over || nb) && bad === null) bad = i;
  });
  if (bad !== null) {
    P.sets.forEach((x, k) => x.open = k === bad); renderP();
    const set = $(`#pSets [data-i="${bad}"]`), s = P.sets[bad];
    if (!s.n) $('.nfld', set).classList.add('bad');
    setTimeout(() => { const t = !s.n ? $('.nfld', set) : $('.qty', set); scrollToEl(t); shake(t) }, 80); return;
  }
  go('cp2');
};
$('#pEdit').onclick = () => go('cp1');

/* кинотеатры (комментарий в Figma: «выбор объекта, где забрать карты», «все кинотеатры вкл. Гродно») */
$('#pPlaces').innerHTML = PLACES.map(([n, a], k) => `<button class="place" role="radio" aria-checked="false" data-pl="${k}"><span class="rd"></span><span><b>${n}</b><span>${a}</span></span></button>`).join('');
$('#pPlaces').onclick = e => { const b = e.target.closest('[data-pl]'); if (!b) return; P.place = +b.dataset.pl; $$('.place').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)) }); $('#pPlaces').classList.remove('err') };

/* ═════ организация по УНП – демо ═════ */
$$('[data-unp]').forEach(u => {
  const sec = u.closest('.sec'), inp = $('.uin', u), btn = $('.ufind', u), err = $('.uerr', sec), org = $('.org', sec);
  inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 9); inp.closest('.fld').classList.remove('bad'); err.textContent = '' });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') btn.click() });
  btn.onclick = () => {
    if (btn.classList.contains('busy')) return;
    if (inp.value.length !== 9) { inp.closest('.fld').classList.add('bad'); shake(inp.closest('.fld')); return }
    btn.classList.add('busy');
    setTimeout(() => {
      btn.classList.remove('busy');
      if (inp.value.endsWith('000')) { err.textContent = 'Организация не найдена'; inp.closest('.fld').classList.add('bad'); return }
      $('.on', org).textContent = 'ООО «Вектор Групп»'; $('.oa', org).textContent = 'УНП ' + inp.value;
      org.hidden = false; sec.classList.add('found');
    }, 700);
  };
  $('.oc', org).onclick = () => { sec.classList.remove('found'); org.hidden = true; inp.focus() };
});

/* ═════ контакты ═════ */
const phOk = v => /^375(25|29|33|44)\d{7}$/.test(v.replace(/\D/g, ''));
const mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
function phMask(inp) {
  const v = inp.value; if (!v.replace(/\D/g, '')) { inp.value = ''; return }
  let p = (v.includes('+375') ? v.replace('+375', '') : v).replace(/\D/g, '');
  if (!v.includes('+375') && p.startsWith('375')) p = p.slice(3); p = p.slice(0, 9);
  let o = '+375'; if (p) o += ' ' + p.slice(0, 2); if (p.length > 2) o += ' ' + p.slice(2, 5); if (p.length > 5) o += '-' + p.slice(5, 7); if (p.length > 7) o += '-' + p.slice(7, 9);
  inp.value = o;
}
$$('.cph').forEach(i => { i.addEventListener('input', () => phMask(i)); i.addEventListener('focus', () => { if (!i.value) { i.value = '+375 '; i.setSelectionRange(5, 5) } }); i.addEventListener('blur', () => { if (i.value.trim() === '+375') i.value = '' }) });
$$('.cs input, .cs textarea').forEach(i => i.addEventListener('input', () => i.closest('.fld')?.classList.remove('bad')));
$$('[data-ex]').forEach(b => b.onclick = () => toast('Пример счёта – вне прототипа'));
$$('[data-conf]').forEach(b => b.onclick = () => { const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); b.classList.remove('err') });

/* проверка формы: красная обводка и встряска, прокрутка к первой ошибке */
function check(scr) {
  const errs = [], mark = el => { el.classList.add('bad'); errs.push(el) };
  const usec = $('[data-unp]', scr).closest('.sec');
  if (!usec.classList.contains('found')) mark($('.uin', usec).closest('.fld'));
  const ct = $('[data-ct]', scr);
  if (!$('.cfio', ct).value.trim()) mark($('.cfio', ct).closest('.fld'));
  if (!phOk($('.cph', ct).value)) mark($('.cph', ct).closest('.fld'));
  if (!mailOk($('.cem', ct).value)) mark($('.cem', ct).closest('.fld'));
  if (scr.dataset.s === 'cp2' && !own() && P.place < 0) { $('#pPlaces').classList.add('err'); errs.unshift($('#pPlaces')) }
  const conf = $('[data-conf]', scr);
  if (!conf.classList.contains('on')) { conf.classList.add('err'); errs.push(conf) }
  if (!errs.length) return true;
  errs.forEach(shake);
  const first = errs[0];
  if (app.classList.contains('m') || first !== conf) scrollToEl(first);
  return false;
}
$('#eGo').onclick = () => { if (check($('.scr[data-s=ce]'))) finish('e') };
$('#pGo').onclick = () => { if (check($('.scr[data-s=cp2]'))) finish(own() ? 'own' : 'p') };
function finish(kind) {
  doneKind = kind;
  const TX = {
    e: 'Счёт на оплату и подарочные карты отправим на почту, указанную в заявке.',
    p: `Счёт на оплату отправим на почту, указанную в заявке. Пластиковые карты заберёте в ${P.place >= 0 ? PLACES[P.place][0] : 'кинотеатре'}.`,
    own: 'Менеджер свяжется с вами для уточнения деталей и оформления документов.',
  };
  $('#dTx').textContent = TX[kind];
  $('#dDl').hidden = kind === 'own'; $('#dDl').classList.remove('done');
  go('cdone');
}
$('#dDl').onclick = () => { $('#dDl').classList.add('done'); toast('Счёт – вне прототипа') };

/* ═════ навигация ═════ */
const TITLES = { ce: 'Электронные карты', cp1: 'Пластиковые карты', cp2: 'Пластиковые карты' };
const BACK = { ce: 'chome', cp1: 'chome', cp2: 'cp1' };
function go(to, instant) {
  if (S === to) return; const from = S;
  const a = $(`.scr[data-s="${from}"]`), b = $(`.scr[data-s="${to}"]`);
  $$('.drw.on,.pvw.on').forEach(closeOv);
  if (a) { a.classList.remove('in'); a.classList.add('out'); setTimeout(() => { if (!a.classList.contains('in')) a.classList.remove('act', 'out') }, instant ? 0 : 300) }
  b.classList.remove('out'); b.classList.add('act'); let k = 0; $$('[data-a]', b).forEach(el => el.style.setProperty('--i', k++)); void b.offsetWidth; b.classList.add('in');
  const cs = $('.cs', b); if (cs && !(from === 'cp2' && to === 'cp1')) { cs.scrollTop = 0; cs.classList.remove('sc') }
  S = to; app.dataset.s = to;
  $('#hTitle').textContent = TITLES[to] || '';
  const mc = $('#mCta'); mc.classList.remove('off');
  if (to === 'ce') mc.textContent = 'Оформить заявку';
  if (to === 'cp1') { mc.textContent = 'Далее'; sumP() }
  if (to === 'cp2') mc.textContent = $('#pGo').textContent;
  if (!instant) history.replaceState(null, '', location.pathname + (cur() === 'dark' ? '?theme=dark' : ''));
}
$$('[data-to]').forEach(b => b.onclick = () => go(b.dataset.to));
$('#closeB').onclick = () => go('chome');
$('#backB').onclick = () => go(BACK[S] || 'chome');
$('#mCta').onclick = () => { if (S === 'ce') $('#eGo').click(); else if (S === 'cp1') $('#pNext').click(); else if (S === 'cp2') $('#pGo').click() };
$$('.cs').forEach(c => c.addEventListener('scroll', () => c.classList.toggle('sc', c.scrollTop > 4), { passive: true }));

/* ── старт: ?e – заявка на электронные, ?p – на пластик, ?p2 – оформление, ?done=e|p|own ── */
renderE(); renderP();
document.fonts?.ready.then(() => app.classList.add('ready'));
if (Q.has('e')) go('ce', true);
else if (Q.has('p')) go('cp1', true);
else if (Q.has('p2')) { P.sets[0].q = 4; renderP(); go('cp2', true) }
else if (Q.has('done')) { const k = Q.get('done'); if (k === 'own') { P.sets[0].d = 'own'; P.sets[0].url = 'img/p1.jpg' } P.place = 0; finish(['e', 'p', 'own'].includes(k) ? k : 'e'); go('cdone', true) }
if (Q.has('debug')) window.__c = { E, P, go, renderE, renderP };
