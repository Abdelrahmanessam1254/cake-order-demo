const T = {
  en: { h1: 'Design your cake, see the price', turn: 'Drag the cake to turn it', cut: 'Cut a slice', whole: 'Put the slice back', total: 'Total', dep: '50% deposit', size: 'Size', flav: 'Flavour', col: 'Colour', msg: 'Writing on the cake', date: 'Date needed', name: 'Your name', note: 'Theme, allergies or details', photo: 'Inspiration photo', pick: 'Add a photo of a cake you like', swap: 'Photo added. Tap to change it', badPic: 'That file could not be opened. Try a JPG or PNG', send: 'Place demo order', got: 'Order added to the shop board', wa: 'This is the message the shop would receive on WhatsApp. Nothing has been sent.', copy: 'Copy message', copied: 'Copied', board: 'Orders to bake', sub: 'What the shop sees. Move an order along as the work gets done.', open: 'Orders', paid: 'Deposits paid', next1: 'Next cake due', foot: 'Demo with a made-up bakery, sample orders and sample prices. No payment is taken and no message is sent. Orders stay in this browser tab.', vo: 'Customer page', vs: 'Shop board', other: 'العربية', next: 'Move on', need: 'Please add your name and a date at least 2 days from today.', none: 'Nothing here', st: ['New', 'Deposit paid', 'Baking', 'Ready'], s: ['Bento', 'Small, 8 people', 'Medium, 15 people', 'Two tiers, 30 people'], f: ['Vanilla', 'Chocolate', 'Red velvet', 'Pistachio'], c: ['Pink', 'Cream', 'Blue', 'Chocolate'], hb: 'Happy Birthday' },
  ar: { h1: 'صمّم تورتتك وشوف السعر', turn: 'اسحب التورتة لتدويرها', cut: 'اقطع شريحة', whole: 'أرجع الشريحة', total: 'الإجمالي', dep: 'عربون 50%', size: 'الحجم', flav: 'النكهة', col: 'اللون', msg: 'الكتابة على التورتة', date: 'تاريخ الاستلام', name: 'الاسم', note: 'الفكرة أو الحساسية أو أي تفاصيل', photo: 'صورة للفكرة', pick: 'أضف صورة تورتة تعجبك', swap: 'تمت إضافة الصورة. اضغط لتغييرها', badPic: 'تعذر فتح الملف. جرّب صورة JPG أو PNG', send: 'إرسال طلب تجريبي', got: 'تمت إضافة الطلب إلى لوحة المحل', wa: 'هذه هي الرسالة التي ستصل إلى المحل على واتساب. لم يتم إرسال أي شيء.', copy: 'نسخ الرسالة', copied: 'تم النسخ', board: 'طلبات للتحضير', sub: 'هذا ما يراه المحل. انقل الطلب للمرحلة التالية مع تقدم العمل.', open: 'الطلبات', paid: 'العربون المدفوع', next1: 'أقرب تسليم', foot: 'نسخة تجريبية لمحل غير حقيقي بطلبات وأسعار للتوضيح فقط. لا يوجد دفع ولا إرسال رسائل. الطلبات تبقى في هذه الصفحة فقط.', vo: 'صفحة العميل', vs: 'لوحة المحل', other: 'English', next: 'المرحلة التالية', need: 'اكتب الاسم واختر تاريخًا بعد يومين على الأقل.', none: 'لا يوجد', st: ['جديد', 'تم دفع العربون', 'قيد التحضير', 'جاهز'], s: ['بينتو', 'صغيرة، 8 أفراد', 'وسط، 15 فردًا', 'دورين، 30 فردًا'], f: ['فانيليا', 'شوكولاتة', 'ريد فيلفت', 'فستق'], c: ['وردي', 'كريمي', 'أزرق', 'شوكولاتة'], hb: 'عيد ميلاد سعيد' },
};
const $ = i => document.getElementById(i);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

// Sample prices in AED: by size, then the extra for each flavour, then rough currency rates.
const PRICE = [60, 180, 290, 560], EXTRA = [0, 10, 20, 40], RATE = { AED: 1, EGP: 8, GBP: .25, AUD: .42, CAD: .38 };
const ICING = ['#f58fb0', '#fff0d4', '#7fbce8', '#5b2c1f'], SHADE = ['#d9627f', '#e8cfa0', '#5fa0cb', '#3d1a11'];
const SPONGE = [['#f3d591', '#fff8ea'], ['#55291a', '#9a5d41'], ['#a31627', '#fff6ee'], ['#a9b862', '#f2f3d2']];
const SIZE_ICON = ['<path d="M15 24h20v16H15z"/>', '<path d="M11 21h28v19H11z"/>', '<path d="M6 18h38v22H6z"/>', '<path d="M6 24h38v16H6zM14 9h22v13H14z"/>'];

const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const S = { l: 'en', v: 'order', cur: 'AED', s: 2, f: 0, c: 0, cut: false, last: null, o: [
  { n: 'Mona', s: 2, f: 3, c: 1, d: day(3), m: 'Happy 30th', t: 'Gold leaf', st: 0 },
  { n: 'James', s: 0, f: 1, c: 3, d: day(2), m: 'Congrats', t: 'No nuts', st: 1 },
  { n: 'Salma', s: 3, f: 0, c: 0, d: day(5), m: 'Salma & Ali', t: 'Fresh flowers', st: 2 }] };
let photo = '', flat = false;

const conv = n => Math.round(n * RATE[S.cur]);
const money = o => conv(PRICE[o.s] + EXTRA[o.f]);
const fm = n => '\u2066' + S.cur + ' ' + n.toLocaleString('en') + '\u2069';
const nice = d => new Date(d + 'T12:00').toLocaleDateString(S.l === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const now = () => ({ s: S.s, f: S.f, c: S.c, m: $('msg').value.trim() });

// Simple drawing for browsers without WebGL.
function flatCake() { if (window.cake3d || flat) return; flat = true; $('cake').hidden = true; $('flat').removeAttribute('hidden'); $('cut').hidden = true; document.querySelector('[data-t=turn]').hidden = true; drawCake(); }
function flatSvg(o) {
  const c = ICING[o.c], d = SHADE[o.c];
  const tier = (x, y, w, h) => {
    const n = Math.round(w / 24), k = w / n; let dots = '';
    for (let i = 0; i < n; i++) dots += `<circle cx="${x + (i + .5) * k}" cy="${y + 3}" r="${k * .52}" fill="${d}"/><circle cx="${x + (i + .5) * k}" cy="${y + h - 4}" r="${k * .4}" fill="${d}"/>`;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${c}"/>${dots}`;
  };
  const w = [130, 190, 240, 250][o.s], h = o.s === 3 ? 100 : [80, 105, 115][o.s], y = 270 - h, top = o.s === 3 ? y - 88 : y, tw = o.s === 3 ? 150 : w;
  let ch = '';
  for (let i = 0; i < 5; i++) { const x = 200 - tw * .34 + i * tw * .17; ch += `<path d="M${x} ${top - 18}q3-18 13-24" stroke="#4d6b22" stroke-width="3" fill="none"/><circle cx="${x}" cy="${top - 14}" r="10" fill="#8f0319"/>`; }
  return `<path d="M165 280h70l16 34h-102z" fill="#fff"/><rect x="46" y="268" width="308" height="14" rx="7" fill="#fff"/>${tier(200 - w / 2, y, w, h)}${o.s === 3 ? tier(125, top, 150, 88) : ''}${ch}<text x="200" y="${272 - h * .38}" text-anchor="middle" font-family="Pacifico,'Aref Ruqaa',cursive" font-size="${w > 180 ? 23 : 15}" fill="${o.c === 1 ? '#b8123a' : '#fff'}">${esc(o.m)}</text>`;
}
function drawCake() {
  if (S.v !== 'order') return;
  if (flat) $('flat').innerHTML = flatSvg(now()); else window.cake3d?.show(now(), S.cut);
}
function shot(o) {
  if (flat || !window.cake3d) return `<svg class="shot" data-c="${o.c}" viewBox="20 40 360 270">${flatSvg(o)}</svg>`;
  return `<img class="shot" data-c="${o.c}" alt="" src="${window.cake3d.thumb(o)}">`;
}

function message(o) {
  const t = T[S.l];
  return [t.name + ': ' + o.n, t.size + ': ' + t.s[o.s], t.flav + ': ' + t.f[o.f], t.col + ': ' + t.c[o.c], t.msg + ': ' + (o.m || '-'), t.date + ': ' + nice(o.d), t.note + ': ' + (o.t || '-'), t.total + ': ' + fm(money(o)) + ', ' + t.dep + ': ' + fm(Math.round(money(o) / 2))].join('\n');
}

function drawOrder(t) {
  const btn = (k, i, inner, more = '') => `<button type="button" data-k="${k}" data-i="${i}" aria-pressed="${S[k] === i}" ${more}>${inner}</button>`;
  $('oSize').innerHTML = t.s.map((x, i) => { const [a, b] = x.split(/[,،] /); return btn('s', i, `<svg viewBox="0 0 50 46" aria-hidden="true">${SIZE_ICON[i]}<path d="M2 41h46v3H2z"/></svg><b>${a}</b><span>${b ? b + '<br>' : ''}${fm(conv(PRICE[i]))}</span>`); }).join('');
  $('oFlav').innerHTML = t.f.map((x, i) => btn('f', i, `<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="${SPONGE[i][0]}" d="M0 0h40v40H0z"/><path fill="${SPONGE[i][1]}" d="M0 11h40v4H0zM0 25h40v4H0z"/></svg><b>${x}</b><span>${EXTRA[i] ? '\u2066+' + S.cur + ' ' + conv(EXTRA[i]) + '\u2069' : ''}</span>`)).join('');
  $('oCol').innerHTML = t.c.map((x, i) => btn('c', i, '', `aria-label="${x}" style="background:${ICING[i]}"`)).join('');
  $('colName').textContent = t.c[S.c];
  $('cut').textContent = S.cut ? t.whole : t.cut;
  $('picText').textContent = photo ? t.swap : t.pick; $('thumb').hidden = !photo; if (photo) $('thumb').src = photo;
  const p = money(S); $('tot').textContent = fm(p); $('dep').textContent = fm(Math.round(p / 2));
  drawCake();
}

function drawShop(t) {
  $('done').hidden = S.last === null;
  if (S.last !== null) $('wa').textContent = message(S.o[S.last]);
  const due = S.o.filter(o => o.st < 3).map(o => o.d).sort()[0];
  const stats = [[t.open, S.o.length], [t.paid, fm(S.o.filter(o => o.st > 0).reduce((a, o) => a + Math.round(money(o) / 2), 0))], [t.next1, due ? nice(due) : '-']];
  $('stats').innerHTML = stats.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('cols').innerHTML = t.st.map((name, k) => {
    const list = S.o.map((o, i) => [o, i]).filter(z => z[0].st === k).sort((q, r) => q[0].d < r[0].d ? -1 : 1);
    return `<section><h2>${name}<span>${list.length}</span></h2>${list.map(([o, i]) => `<article>${shot(o)}<div class="card"><div><b>${esc(o.n)}</b><time datetime="${o.d}">${nice(o.d)}</time></div>
      <p class="m">${t.s[o.s]}</p><p>${t.f[o.f]} · ${t.c[o.c]}</p>${o.m ? `<p>“${esc(o.m)}”</p>` : ''}${o.t ? `<p>${esc(o.t)}</p>` : ''}${o.p ? `<img class="ref" alt="${t.photo}" src="${o.p}">` : ''}
      <div class="end"><b>${fm(money(o))}</b>${k < 3 ? `<button type="button" data-n="${i}">${t.next}</button>` : ''}</div></div></article>`).join('') || `<p>${t.none}</p>`}</section>`;
  }).join('');
}

function draw() {
  const t = T[S.l], root = document.documentElement, order = S.v === 'order';
  root.lang = S.l; root.dir = S.l === 'ar' ? 'rtl' : 'ltr'; document.body.dataset.c = order ? S.c : 0;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
  $('vOrder').textContent = t.vo; $('vShop').textContent = t.vs; $('lang').textContent = t.other; $('cur').value = S.cur;
  $('vOrder').setAttribute('aria-pressed', order); $('vShop').setAttribute('aria-pressed', !order);
  $('order').hidden = !order; $('shop').hidden = order;
  order ? drawOrder(t) : drawShop(t);
}
const go = v => { S.v = v; draw(); scrollTo(0, 0); };

$('f').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b) return;
  const { k, i } = b.dataset; S[k] = +i; S.cut = k === 'f'; // a new flavour shows the inside
  draw(); document.querySelector(`[data-k="${k}"][data-i="${i}"]`).focus({ preventScroll: true });
});
$('cut').onclick = () => { S.cut = !S.cut; draw(); };
let typing;
$('msg').addEventListener('input', () => { S.cut = false; $('cut').textContent = T[S.l].cut; clearTimeout(typing); typing = setTimeout(drawCake, 90); });
$('pic').addEventListener('change', e => {
  const file = e.target.files[0]; photo = ''; draw(); if (!file) return;
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const k = Math.min(1, 480 / img.width), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); photo = c.toDataURL('image/jpeg', .75); URL.revokeObjectURL(url); draw();
  };
  img.onerror = () => { URL.revokeObjectURL(url); $('picText').textContent = T[S.l].badPic; };
  img.src = url;
});
$('f').addEventListener('submit', e => {
  e.preventDefault();
  const n = $('name').value.trim(), d = $('date').value, badDate = !d || d < day(2), bad = !n || badDate;
  $('err').hidden = !bad;
  if (bad) { $('err').textContent = T[S.l].need; const x = $(badDate ? 'date' : 'name'); x.focus({ preventScroll: true }); x.scrollIntoView({ block: 'center' }); return; }
  S.o.push({ n, d, ...now(), t: $('note').value.trim(), p: photo, st: 0 });
  S.last = S.o.length - 1; $('f').reset(); $('msg').value = T[S.l].hb; photo = ''; S.cut = false; go('shop');
});
$('cols').addEventListener('click', e => { const n = e.target.dataset.n; if (n !== undefined) { S.o[n].st++; draw(); } });
$('vOrder').onclick = () => go('order');
$('vShop').onclick = () => { S.last = null; go('shop'); };
$('lang').onclick = () => {
  const old = T[S.l].hb; S.l = S.l === 'en' ? 'ar' : 'en'; $('err').hidden = true;
  if ($('msg').value === old) $('msg').value = T[S.l].hb;
  draw();
};
$('cur').onchange = e => { S.cur = e.target.value; draw(); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('wa').textContent); $('copy').textContent = T[S.l].copied; } catch { getSelection().selectAllChildren($('wa')); } };

document.addEventListener('cake3d', () => { if (!flat) draw(); });
addEventListener('error', e => { if (/cake\.js|three/.test(e.filename || '')) flatCake(); });
addEventListener('unhandledrejection', flatCake);
setTimeout(flatCake, 15000);
$('msg').value = T.en.hb; $('date').min = day(2); draw();
