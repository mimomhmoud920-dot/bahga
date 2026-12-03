// عدّل الرقم والمنتجات من هنا. الرقم بالصيغة الدولية بدون + (مصر: 20 ثم الرقم بدون الصفر).
const SB_URL = 'https://iatbqbviyrorwqqroxkn.supabase.co';
const SB_KEY = 'sb_publishable_ZsdFStD_0rGVlMv927hL2g_gZKw1rJv';
const WHATSAPP = '201050951784';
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
// المنتجات بتتسحب من قاعدة البيانات. اللي تحت ده احتياطي لو النت فصل.
let PRODUCTS = [
  { id: 1, cat: 'kitchen', name: 'حامي الحذاء سيليكون ضد المطر', price: 230, image: null },
  { id: 2, cat: 'electronics', name: 'شاحن سريع 120 وات USB-C', price: 391, image: null },
  { id: 3, cat: 'kitchen', name: 'شنطة حرارية لحفظ الأكل', price: 290, image: null },
  { id: 4, cat: 'care', name: 'جل العناية بالكعب', price: 350, image: null },
  { id: 5, cat: 'gifts', name: 'مجموعة صابون هدايا (4 أنواع)', price: 436, image: null },
  { id: 6, cat: 'toys', name: 'جهاز ألعاب فيديو بتوصيل التليفزيون', price: 308, image: null },
  { id: 7, cat: 'fun', name: 'سبيكر بلوتوث الدبدوب', price: 400, image: null },
  { id: 8, cat: 'fun', name: 'سبيكر بلوتوث رائد الفضاء', price: 400, image: null },
  { id: 9, cat: 'care', name: 'رولر مساج', price: 400, image: null },
  { id: 10, cat: 'care', name: 'فرشاة شعر بالبخار', price: 454, image: null },
];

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
const cleanDesc = (p) => {
  const d = (p.desc || '').split('\n').filter((l) => !/^\[src:/.test(l.trim())).join('\n').trim();
  if (!d || d.includes('#') || /angazny|maksib|taager|عمولة/i.test(d)) return CAT_DESC[p.cat] || 'منتج مختار بعناية بجودة كويسة.';
  return d;
};
const money = (n) => n + ' جنيه';
const catLabel = (v) => { const c = CATS.find((c) => c.v === v); return c ? c.l : v; };
const qty = {};
let cat = 'all';
const $ = (id) => document.getElementById(id);

function renderCats() {
  $('cats').innerHTML = '';
  CATS.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = c.l;
    b.className = 'chip' + (c.v === cat ? ' on' : '');
    b.onclick = () => { cat = c.v; renderCats(); renderGrid(); };
    $('cats').appendChild(b);
  });
}

function card(p) {
  const el = document.createElement('div');
  el.className = 'card';
  const pic = p.image
    ? '<img class="pic" loading="lazy" src="' + p.image + '" alt="' + p.name + '">'
    : '<div class="pic tile ' + p.cat + '">' + catLabel(p.cat) + '</div>';
  el.innerHTML = pic + '<div class="name"></div>' + (p.image ? '' : '<div class="soon">الصورة قريباً</div>') +
    '<div class="price">' + money(p.price) + '</div>' +
    '<div class="qty"><button type="button" class="step" aria-label="قلّل">−</button><span>' + (qty[p.id] || 0) +
    '</span><button type="button" class="step" aria-label="زوّد">+</button></div>';
  el.querySelector('.name').textContent = p.name;
  const [minus, plus] = el.querySelectorAll('.step');
  minus.onclick = () => change(p.id, -1);
  plus.onclick = () => change(p.id, 1);
  el.onclick = (e) => { if (e.target.closest('.step')) return; openModal(p); };
  return el;
}

// نافذة المنتج: دوس على أي منتج يفتح صورته وتفاصيله
function openModal(p) {
  closeModal();
  const ov = document.createElement('div');
  ov.className = 'modal';
  ov.id = 'modal';
  ov.innerHTML = '<div class="mbox" role="dialog">' +
    '<button type="button" class="mclose" aria-label="اقفل">×</button>' +
    (p.image ? '<img class="mpic" src="' + p.image + '" alt="">' : '') +
    '<div class="mname"></div>' +
    '<div class="mdesc"></div>' +
    '<div class="mprice">' + money(p.price) + '</div>' +
    '<div class="qty mqty"><button type="button" class="step" aria-label="قلّل">−</button><span>' + (qty[p.id] || 0) + '</span><button type="button" class="step" aria-label="زوّد">+</button></div>' +
    '<a class="btn primary mwa" target="_blank" rel="noopener">اطلبه على واتساب</a>' +
    '</div>';
  ov.querySelector('.mname').textContent = p.name;
  ov.querySelector('.mdesc').innerText = cleanDesc(p);
  const [minus, plus] = ov.querySelectorAll('.step');
  minus.onclick = () => { change(p.id, -1); refreshModalQty(p); };
  plus.onclick = () => { change(p.id, 1); refreshModalQty(p); };
  ov.querySelector('.mwa').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('أهلاً بهجة، عايز أطلب: ' + p.name + ' = ' + money(p.price) + (p.image ? '\nالصورة: ' + p.image : ''));
  ov.querySelector('.mclose').onclick = closeModal;
  ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
  document.body.appendChild(ov);
}

function refreshModalQty(p) { const s = document.querySelector('#modal .mqty span'); if (s) s.textContent = qty[p.id] || 0; }
function closeModal() { const m = $('modal'); if (m) m.remove(); }

function renderGrid() {
  $('grid').innerHTML = '';
  if (cat !== 'all') {
    const g = document.createElement('div');
    g.className = 'grid';
    PRODUCTS.filter((p) => p.cat === cat).forEach((p) => g.appendChild(card(p)));
    $('grid').appendChild(g);
    return;
  }
  CATS.filter((c) => c.v !== 'all').forEach((c) => {
    const items = PRODUCTS.filter((p) => p.cat === c.v);
    if (!items.length) return;
    const sec = document.createElement('section');
    sec.className = 'catsec';
    const h = document.createElement('h3');
    h.className = 'cattitle';
    h.textContent = c.l + ' (' + items.length + ')';
    const g = document.createElement('div');
    g.className = 'grid';
    items.forEach((p) => g.appendChild(card(p)));
    sec.append(h, g);
    $('grid').appendChild(sec);
  });
}

// الشريط المتحرك فوق: بيلف على المنتجات لوحده، ويقف لما تمسكه بصباعك أو الماوس
let stripTimer = null;
function renderStrip() {
  const box = $('strip');
  if (!box) return;
  box.innerHTML = '';
  const picks = PRODUCTS.filter((p) => p.image);
  const loop = picks.concat(picks);
  loop.forEach((p) => {
    const el = document.createElement('div');
    el.className = 'stripitem';
    el.innerHTML = '<img loading="lazy" src="' + p.image + '" alt="' + p.name + '"><div class="sname"></div><div class="sprice">' + money(p.price) + '</div>';
    el.querySelector('.sname').textContent = p.name;
    el.onclick = () => openModal(p);
    box.appendChild(el);
  });
  if (stripTimer) clearInterval(stripTimer);
  stripTimer = setInterval(() => {
    if (box.scrollLeft + box.clientWidth >= box.scrollWidth - 2) box.scrollLeft = 0;
    else box.scrollLeft += 1;
  }, 30);
  ['pointerdown', 'touchstart', 'mouseenter'].forEach((ev) => box.addEventListener(ev, () => { if (stripTimer) { clearInterval(stripTimer); stripTimer = null; } }, { once: true }));
}

function change(id, d) { qty[id] = Math.max(0, (qty[id] || 0) + d); renderGrid(); renderOrder(); }

function renderOrder() {
  const chosen = PRODUCTS.filter((p) => qty[p.id] > 0);
  $('done').hidden = true;
  $('empty').hidden = chosen.length > 0;
  $('summary').hidden = chosen.length === 0;
  if (!chosen.length) return;
  const total = chosen.reduce((s, p) => s + p.price * qty[p.id], 0);
  $('lines').innerHTML = '';
  chosen.forEach((p) => {
    const li = document.createElement('li');
    li.innerHTML = '<span></span><b></b>';
    li.firstChild.textContent = p.name + ' × ' + qty[p.id];
    li.lastChild.textContent = money(p.price * qty[p.id]);
    $('lines').appendChild(li);
  });
  $('total').textContent = money(total);
  const msg = orderText(chosen, total, '');
  $('wa').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
}

function orderText(chosen, total, id) {
  return 'أهلاً بهجة، ' + (id ? 'أنا لسه عامل طلب رقم ' + id + ':' : 'عايز أطلب:') + '\n' +
    chosen.map((p) => '- ' + p.name + ' × ' + qty[p.id] + ' = ' + money(p.price * qty[p.id]) + (p.image ? '\n  الصورة: ' + p.image : '')).join('\n') +
    '\nالإجمالي: ' + money(total) + (id ? '' : '\nالاسم:\nالعنوان:\nرقم التليفون:');
}

const sb = window.supabase ? window.supabase.createClient(SB_URL, SB_KEY) : null;

async function loadProducts() {
  if (!sb) return;
  const { data, error } = await sb.from('products').select('id,name,category,price,image,description').eq('active', true).order('id');
  if (error || !data || !data.length) return;
  PRODUCTS = data.map((p) => ({ id: p.id, cat: p.category, name: p.name, price: p.price, image: p.image, desc: p.description }));
  renderStrip(); renderGrid(); renderOrder();
}

$('form').onsubmit = async (e) => {
  e.preventDefault();
  const chosen = PRODUCTS.filter((p) => qty[p.id] > 0);
  if (!chosen.length || !sb) return;
  $('send').disabled = true; $('err').hidden = true;
  const { data, error } = await sb.rpc('place_order', {
    p_name: $('f_name').value, p_phone: $('f_phone').value, p_address: $('f_addr').value,
    p_items: chosen.map((p) => ({ id: p.id, qty: qty[p.id] })),
  });
  $('send').disabled = false;
  if (error) { $('err').textContent = 'حصلت مشكلة، جرّب تاني أو ابعت الطلب على واتساب.'; $('err').hidden = false; return; }
  const total = chosen.reduce((s, p) => s + p.price * qty[p.id], 0);
  const msg = orderText(chosen, total, data);
  $('oid').textContent = '#' + data;
  $('wa2').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  Object.keys(qty).forEach((k) => delete qty[k]);
  renderGrid();
  $('summary').hidden = true; $('empty').hidden = true; $('done').hidden = false;
};

// حساب العميل
async function renderAcct() {
  const box = $('acct');
  if (!sb) return;
  const { data } = await sb.auth.getSession();
  const user = data.session && data.session.user;
  box.innerHTML = '';
  if (user) {
    const s = document.createElement('span'); s.textContent = user.email;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'link'; b.textContent = 'تسجيل خروج';
    b.onclick = async () => { await sb.auth.signOut(); renderAcct(); };
    box.append(s, b);
    if (!$('f_name').value && user.user_metadata && user.user_metadata.name) $('f_name').value = user.user_metadata.name;
    return;
  }
  const b = document.createElement('button'); b.type = 'button'; b.className = 'link'; b.textContent = 'تسجيل الدخول / حساب جديد';
  b.onclick = () => showAuth();
  box.appendChild(b);
}

function showAuth() {
  const box = $('acct');
  box.innerHTML = '<form class="authf"><input id="a_email" type="email" required placeholder="الإيميل" autocomplete="email">' +
    '<input id="a_pass" type="password" required minlength="6" placeholder="كلمة السر (6 حروف على الأقل)" autocomplete="current-password">' +
    '<button class="btn primary" data-m="in" type="submit">دخول</button><button class="btn" data-m="up" type="submit">حساب جديد</button>' +
    '<p id="a_err" class="err" hidden></p></form>';
  const f = box.querySelector('form');
  let mode = 'in';
  f.querySelectorAll('button').forEach((x) => { x.onclick = () => { mode = x.dataset.m; }; });
  f.onsubmit = async (e) => {
    e.preventDefault();
    const em = $('a_email').value, pw = $('a_pass').value;
    const r = mode === 'up' ? await sb.auth.signUp({ email: em, password: pw }) : await sb.auth.signInWithPassword({ email: em, password: pw });
    if (r.error) { $('a_err').textContent = 'تعذّر: تأكد من الإيميل وكلمة السر.'; $('a_err').hidden = false; return; }
    if (mode === 'up' && !r.data.session) { $('a_err').textContent = 'اتبعتلك إيميل تأكيد، افتحه وبعدين سجّل دخول.'; $('a_err').hidden = false; return; }
    renderAcct();
  };
}


// مظاهر الموقع
const THEMES = [['light','☀️'],['dark','🌙'],['rose','🌸'],['ocean','🌊']];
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

renderCats(); renderStrip(); renderGrid(); renderOrder(); renderAcct(); loadProducts();
