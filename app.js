/* بهجة — سكربت المتجر */
const SB_URL = 'https://iatbqbviyrorwqqroxkn.supabase.co';
const SB_KEY = 'sb_publishable_ZsdFStD_0rGVlMv927hL2g_gZKw1rJv';
const WHATSAPP = '201050951784';
const PER_SECTION = 6;

const CATS = [
  { v: 'all', l: 'الكل' },
  { v: 'kitchen', l: 'المطبخ' },
  { v: 'bathroom', l: 'الحمام' },
  { v: 'bedding', l: 'مفروشات' },
  { v: 'toys', l: 'ألعاب' },
  { v: 'sports', l: 'رياضة' },
  { v: 'care', l: 'عناية شخصية' },
  { v: 'electronics', l: 'إلكترونيات' },
  { v: 'bags', l: 'شنط' },
  { v: 'shoes', l: 'أحذية' },
  { v: 'men', l: 'رجالي' },
  { v: 'women', l: 'حريمي' },
  { v: 'baby', l: 'البيبي' },
  { v: 'car', l: 'العربية' },
  { v: 'fun', l: 'ترفيه' },
  { v: 'gifts', l: 'هدايا' },
];

const CAT_ICON = {
  kitchen: '🍳', bathroom: '🚿', bedding: '🛏️', toys: '🧸', sports: '🏋️', care: '🧴',
  electronics: '🔌', bags: '👜', shoes: '👟', men: '👔', women: '👗', baby: '🍼',
  car: '🚗', fun: '🎈', gifts: '🎁',
};

const CAT_DESC = {
  kitchen: 'أداة مطبخ عملية هتوفر عليك وقت ومجهود كل يوم.',
  bathroom: 'منتج عملي للحمام بخامة كويسة وسعر مناسب.',
  bedding: 'مفروشات مريحة بخامة ناعمة تعيش معاك.',
  toys: 'لعبة ممتعة هتفرّح أي طفل.',
  sports: 'عدة رياضية تساعدك تتمرن في البيت أو بره.',
  care: 'منتج عناية شخصية عملي وسهل الاستخدام.',
  electronics: 'منتج إلكتروني عملي بجودة كويسة.',
  bags: 'شنطة عملية بخامة كويسة وشكل شيك.',
  shoes: 'مريح وشيك ومناسب للاستخدام اليومي.',
  men: 'قطعة رجالي بخامة كويسة وشكل مرتب.',
  women: 'قطعة حريمي بخامة كويسة وشكل أنيق.',
  baby: 'منتج عملي هيسهّل عليكي العناية بالبيبي.',
  car: 'إكسسوار عملي لعربيتك.',
  fun: 'منتج ممتع هيديك وقت حلو.',
  gifts: 'هدية حلوة تناسب اللي بتحبهم.',
};

// احتياطي لو قاعدة البيانات مش متاحة
const FALLBACK = [
  { id: 1, cat: 'kitchen', name: 'حامي الحذاء سيليكون ضد المطر', price: 230, image: null },
  { id: 2, cat: 'electronics', name: 'شاحن سريع 120 وات USB-C', price: 391, image: null },
  { id: 3, cat: 'kitchen', name: 'شنطة حرارية لحفظ الأكل', price: 290, image: null },
  { id: 4, cat: 'care', name: 'جل العناية بالكعب', price: 350, image: null },
  { id: 5, cat: 'gifts', name: 'مجموعة صابون هدايا (4 أنواع)', price: 436, image: null },
  { id: 6, cat: 'toys', name: 'جهاز ألعاب فيديو بتوصيل التليفزيون', price: 308, image: null },
];

const state = { products: [], cat: 'all', q: '', loading: true };
const cart = {};
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const money = (n) => Number(n).toLocaleString('en-US') + ' جنيه';
const catLabel = (v) => { const c = CATS.find((x) => x.v === v); return c ? c.l : v; };
const isImg = (v) => typeof v === 'string' && /^https?:\/\/[^\s]+$/i.test(v.trim());
const norm = (s) => String(s || '').toLowerCase()
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();

function cleanDesc(p) {
  const raw = String(p.desc || '').split('\n').filter((l) => !/^\s*\[src:/i.test(l)).join('\n').trim();
  if (!raw || raw.includes('#') || /angazny|maksib|taager|dropzawy|عمولة/i.test(raw)) return CAT_DESC[p.cat] || 'منتج مختار بعناية بجودة كويسة.';
  return raw;
}

const sb = window.supabase ? window.supabase.createClient(SB_URL, SB_KEY) : null;

/* ---------- المظهر ---------- */
const THEMES = [['light', '☀️'], ['dark', '🌙'], ['rose', '🌸'], ['ocean', '🌊']];
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  const b = $('themebtn');
  if (b) b.textContent = THEMES[(THEMES.findIndex((x) => x[0] === t) + 1) % THEMES.length][1];
  try { localStorage.setItem('bahga-theme', t); } catch (e) {}
}
(function initTheme() {
  let t = 'light';
  try { t = localStorage.getItem('bahga-theme') || 'light'; } catch (e) {}
  if (!THEMES.some((x) => x[0] === t)) t = 'light';
  applyTheme(t);
  const b = $('themebtn');
  if (b) b.onclick = () => {
    const cur = document.documentElement.dataset.theme || 'light';
    applyTheme(THEMES[(THEMES.findIndex((x) => x[0] === cur) + 1) % THEMES.length][0]);
  };
})();

/* ---------- الأقسام ---------- */
function renderCats() {
  const box = $('cats');
  box.innerHTML = '';
  CATS.forEach((c) => {
    const b = el('button', 'chip' + (c.v === state.cat ? ' on' : ''), c.l);
    b.type = 'button';
    b.onclick = () => {
      state.cat = c.v;
      state.q = '';
      $('q').value = '';
      renderCats();
      renderResults();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    box.appendChild(b);
  });
}

/* ---------- الكارت ---------- */
function tile(p) {
  const t = el('div', 'tile');
  t.appendChild(el('div', 'tico', CAT_ICON[p.cat] || '🎁'));
  t.appendChild(el('div', null, 'الصورة قريباً'));
  return t;
}

function card(p) {
  const d = el('div', 'card');
  d.dataset.pid = p.id;
  const media = el('div', 'media');
  if (p.image) {
    const im = el('img', 'pic');
    im.loading = 'lazy'; im.decoding = 'async'; im.alt = p.name; im.src = p.image;
    im.onerror = () => { im.remove(); media.appendChild(tile(p)); };
    media.appendChild(im);
  } else {
    media.appendChild(tile(p));
  }
  const row = el('div', 'qty');
  const minus = el('button', 'step', '−'); minus.type = 'button'; minus.setAttribute('aria-label', 'قلّل');
  const span = el('span', 'q', String(cart[p.id] || 0));
  const plus = el('button', 'step', '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'زوّد');
  minus.onclick = (e) => { e.stopPropagation(); change(p.id, -1); };
  plus.onclick = (e) => { e.stopPropagation(); change(p.id, 1); };
  row.append(minus, span, plus);
  d.append(media, el('div', 'name', p.name), el('div', 'price', money(p.price)), row);
  d.onclick = () => openModal(p);
  return d;
}

function change(id, delta) {
  const q = Math.max(0, (cart[id] || 0) + delta);
  if (q) cart[id] = q; else delete cart[id];
  document.querySelectorAll('.card[data-pid="' + id + '"] .q').forEach((s) => { s.textContent = q; });
  const ms = document.querySelector('#modal .mqty .q');
  if (ms) ms.textContent = q;
  renderCartBar();
  renderOrder();
}

/* ---------- النتائج ---------- */
function renderSkeleton() {
  const g = el('div', 'grid');
  for (let i = 0; i < 6; i++) {
    const s = el('div', 'sk');
    s.append(el('div', 'b b1'), el('div', 'b b2'), el('div', 'b b3'));
    g.appendChild(s);
  }
  const box = $('grid'); box.innerHTML = ''; box.appendChild(g);
}

function renderResults() {
  const g = $('grid');
  g.innerHTML = '';
  const q = norm(state.q);

  if (q) {
    const hits = state.products.filter((p) => norm(p.name).includes(q));
    $('count').hidden = false;
    $('count').textContent = hits.length + ' نتيجة للبحث عن «' + state.q.trim() + '»';
    $('nores').hidden = hits.length > 0;
    if (hits.length) {
      const gr = el('div', 'grid');
      hits.forEach((p) => gr.appendChild(card(p)));
      g.appendChild(gr);
    }
    return;
  }

  $('nores').hidden = true;

  if (state.cat !== 'all') {
    const items = state.products.filter((p) => p.cat === state.cat);
    $('count').hidden = false;
    $('count').textContent = catLabel(state.cat) + ' — ' + items.length + ' منتج';
    const gr = el('div', 'grid');
    items.forEach((p) => gr.appendChild(card(p)));
    g.appendChild(gr);
    return;
  }

  $('count').hidden = true;
  CATS.filter((c) => c.v !== 'all').forEach((c) => {
    const items = state.products.filter((p) => p.cat === c.v);
    if (!items.length) return;
    const sec = el('section', 'catsec');
    const head = el('div', 'sechead');
    head.appendChild(el('h3', null, (CAT_ICON[c.v] ? CAT_ICON[c.v] + ' ' : '') + c.l));
    const more = el('button', 'link', 'شوف الكل (' + items.length + ')');
    more.type = 'button';
    more.onclick = () => {
      state.cat = c.v;
      renderCats(); renderResults();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    head.appendChild(more);
    const gr = el('div', 'grid');
    items.slice(0, PER_SECTION).forEach((p) => gr.appendChild(card(p)));
    sec.append(head, gr);
    g.appendChild(sec);
  });
}

/* ---------- نافذة المنتج ---------- */
function closeModal() { const m = $('modal'); if (m) m.remove(); }

function openModal(p) {
  closeModal();
  const ov = el('div', 'modal'); ov.id = 'modal';
  const box = el('div', 'mbox');
  const close = el('button', 'mclose', '×'); close.type = 'button'; close.setAttribute('aria-label', 'اقفل');
  close.onclick = closeModal;
  box.appendChild(close);
  if (p.image) {
    const im = el('img', 'mpic'); im.src = p.image; im.alt = p.name;
    im.onerror = () => { im.replaceWith(tile(p)); };
    box.appendChild(im);
  } else {
    box.appendChild(tile(p));
  }
  box.appendChild(el('div', 'mname', p.name));
  box.appendChild(el('div', 'mdesc', cleanDesc(p)));
  box.appendChild(el('div', 'mprice', money(p.price)));

  const row = el('div', 'qty mqty');
  const minus = el('button', 'step', '−'); minus.type = 'button'; minus.setAttribute('aria-label', 'قلّل');
  const span = el('span', 'q', String(cart[p.id] || 0));
  const plus = el('button', 'step', '+'); plus.type = 'button'; plus.setAttribute('aria-label', 'زوّد');
  minus.onclick = () => change(p.id, -1);
  plus.onclick = () => change(p.id, 1);
  row.append(minus, span, plus);
  box.appendChild(row);

  const btns = el('div', 'mbtns');
  const add = el('button', 'btn primary', 'ضيف للطلب'); add.type = 'button';
  add.onclick = () => { change(p.id, 1); closeModal(); };
  const wa = el('a', 'btn', 'اطلبه على واتساب');
  wa.target = '_blank'; wa.rel = 'noopener';
  wa.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('أهلاً بهجة، عايز أطلب: ' + p.name + ' = ' + money(p.price));
  btns.append(add, wa);
  box.appendChild(btns);

  ov.appendChild(box);
  ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
  document.body.appendChild(ov);
}

/* ---------- شريط السلة ---------- */
function renderCartBar() {
  const n = Object.keys(cart).reduce((s, k) => s + cart[k], 0);
  const t = state.products.reduce((s, p) => s + (cart[p.id] || 0) * p.price, 0);
  $('cartbar').hidden = n === 0;
  document.body.classList.toggle('nobar', n === 0);
  $('cbc').textContent = n;
  $('cbt').textContent = Number(t).toLocaleString('en-US');
}

/* ---------- الطلب ---------- */
function chosenItems() { return state.products.filter((p) => cart[p.id] > 0); }

function orderText(items, total, id) {
  return 'أهلاً بهجة، ' + (id ? 'أنا لسه عامل طلب رقم ' + id + ':' : 'عايز أطلب:') + '\n' +
    items.map((p) => '- ' + p.name + ' × ' + cart[p.id] + ' = ' + money(p.price * cart[p.id])).join('\n') +
    '\nالإجمالي: ' + money(total) + (id ? '' : '\nالاسم:\nالعنوان:\nرقم التليفون:');
}

function renderOrder() {
  const items = chosenItems();
  $('done').hidden = true;
  $('empty').hidden = items.length > 0;
  $('summary').hidden = items.length === 0;
  if (!items.length) return;
  const total = items.reduce((s, p) => s + p.price * cart[p.id], 0);
  const ul = $('lines');
  ul.innerHTML = '';
  items.forEach((p) => {
    const li = el('li');
    li.appendChild(el('span', null, p.name + ' × ' + cart[p.id]));
    li.appendChild(el('b', null, money(p.price * cart[p.id])));
    ul.appendChild(li);
  });
  $('total').textContent = money(total);
  $('wa').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(orderText(items, total, ''));
}

async function submitOrder(e) {
  e.preventDefault();
  const items = chosenItems();
  if (!items.length) return;
  if (!sb) { $('err').textContent = 'محتاج نت عشان نسجل الطلب، أو ابعته على واتساب.'; $('err').hidden = false; return; }
  const btn = $('send');
  btn.disabled = true; $('err').hidden = true;
  const { data, error } = await sb.rpc('place_order', {
    p_name: $('f_name').value, p_phone: $('f_phone').value, p_address: $('f_addr').value,
    p_items: items.map((p) => ({ id: p.id, qty: cart[p.id] })),
  });
  btn.disabled = false;
  if (error) { $('err').textContent = 'حصلت مشكلة، جرّب تاني أو ابعت الطلب على واتساب.'; $('err').hidden = false; return; }
  const total = items.reduce((s, p) => s + p.price * cart[p.id], 0);
  $('oid').textContent = '#' + data;
  $('wa2').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(orderText(items, total, data));
  Object.keys(cart).forEach((k) => delete cart[k]);
  $('summary').hidden = true; $('empty').hidden = true; $('done').hidden = false;
  renderResults(); renderCartBar();
  $('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- الحساب ---------- */
async function openAcct() {
  const old = $('acctmodal'); if (old) old.remove();
  const ov = el('div', 'modal'); ov.id = 'acctmodal';
  const box = el('div', 'mbox');
  const close = el('button', 'mclose', '×'); close.type = 'button'; close.onclick = () => ov.remove();
  box.appendChild(close);
  ov.appendChild(box);
  ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
  document.body.appendChild(ov);

  if (!sb) { box.appendChild(el('p', 'hint', 'محتاج نت عشان تسجل دخول.')); return; }
  const { data } = await sb.auth.getSession();
  const user = data.session && data.session.user;

  if (user) {
    box.appendChild(el('h3', null, 'حسابك'));
    box.appendChild(el('p', 'hint', user.email || ''));
    const out = el('button', 'btn', 'تسجيل خروج'); out.type = 'button';
    out.onclick = async () => { await sb.auth.signOut(); ov.remove(); };
    box.appendChild(out);
    return;
  }

  const f = el('form', 'authf');
  f.innerHTML = '<h3 style="margin:0 0 6px">تسجيل الدخول أو حساب جديد</h3>' +
    '<input id="a_email" type="email" required placeholder="الإيميل" autocomplete="email">' +
    '<input id="a_pass" type="password" required minlength="6" placeholder="كلمة السر (6 حروف على الأقل)" autocomplete="current-password">' +
    '<div class="mbtns"><button class="btn primary" data-m="in" type="submit">دخول</button>' +
    '<button class="btn" data-m="up" type="submit">حساب جديد</button></div>' +
    '<p class="err" hidden></p>';
  let mode = 'in';
  f.querySelectorAll('button').forEach((b) => { b.onclick = () => { mode = b.dataset.m; }; });
  f.onsubmit = async (e) => {
    e.preventDefault();
    const er = f.querySelector('.err');
    er.hidden = true;
    const em = f.querySelector('#a_email').value, pw = f.querySelector('#a_pass').value;
    const r = mode === 'up' ? await sb.auth.signUp({ email: em, password: pw }) : await sb.auth.signInWithPassword({ email: em, password: pw });
    if (r.error) { er.textContent = 'تعذّر: تأكد من الإيميل وكلمة السر.'; er.hidden = false; return; }
    if (mode === 'up' && !r.data.session) { er.textContent = 'اتبعتلك إيميل تأكيد، افتحه وبعدين سجّل دخول.'; er.hidden = false; return; }
    ov.remove();
  };
  box.appendChild(f);
}

/* ---------- تحميل البيانات ---------- */
function normalizeProduct(p) {
  return {
    id: p.id, cat: p.category, name: p.name, price: p.price,
    image: isImg(p.image) ? p.image.trim() : null,
    desc: p.description || '',
  };
}

async function loadProducts() {
  const { data, error } = await sb.from('products').select('id,name,category,price,image,description').eq('active', true).order('id');
  if (error || !data || !data.length) {
    state.products = FALLBACK.map((p) => ({ ...p }));
  } else {
    state.products = data.map(normalizeProduct);
  }
  state.loading = false;
  render();
}

/* عدّاد الزيارات: بيتسجل في قاعدة البيانات مرة كل ما الصفحة تفتح */
async function logVisit() {
  if (!sb) return;
  try { await sb.rpc('log_visit'); } catch (e) {}
}

function render() {
  $('pcount').textContent = state.products.length;
  renderCats();
  renderResults();
  renderOrder();
  renderCartBar();
}

/* ---------- التشغيل ---------- */
(function init() {
  renderSkeleton();
  const q = $('q');
  let t = null;
  q.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => { state.q = q.value; renderResults(); }, 180);
  });
  $('cbbtn').onclick = () => $('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('acctbtn').onclick = openAcct;
  $('form').onsubmit = submitOrder;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); const a = $('acctmodal'); if (a) a.remove(); } });

  if (!sb) {
    state.products = FALLBACK.map((p) => ({ ...p }));
    state.loading = false;
    render();
    return;
  }
  loadProducts();
  logVisit();
})();
