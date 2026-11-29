// عدّل الرقم والمنتجات من هنا. الرقم بالصيغة الدولية بدون + (مصر: 20 ثم الرقم بدون الصفر).
const SB_URL = 'https://iatbqbviyrorwqqroxkn.supabase.co';
const SB_KEY = 'sb_publishable_ZsdFStD_0rGVlMv927hL2g_gZKw1rJv';
const WHATSAPP = '201050951784';
const CATS = [
  { v: 'all', l: 'الكل' }, { v: 'gifts', l: 'هدايا' }, { v: 'games', l: 'ألعاب' },
  { v: 'fun', l: 'ترفيه' }, { v: 'practical', l: 'عملية' },
];
// image: اكتب اسم ملف الصورة (مثلاً 'images/shoe.jpg') بعد ما تحطها في فولدر images. سيبها null لو مفيش صورة.
let PRODUCTS = [
  { id: 1, cat: 'practical', name: 'حامي الحذاء سيليكون ضد المطر', price: 230, image: null },
  { id: 2, cat: 'practical', name: 'شاحن سريع 120 وات USB-C', price: 391, image: null },
  { id: 3, cat: 'practical', name: 'شنطة حرارية لحفظ الأكل', price: 290, image: null },
  { id: 4, cat: 'practical', name: 'جل العناية بالكعب', price: 350, image: null },
  { id: 5, cat: 'gifts', name: 'مجموعة صابون هدايا (4 أنواع)', price: 436, image: null },
  { id: 6, cat: 'games', name: 'جهاز ألعاب فيديو بتوصيل التليفزيون', price: 308, image: null },
  { id: 7, cat: 'fun', name: 'سبيكر بلوتوث الدبدوب', price: 400, image: null },
  { id: 8, cat: 'fun', name: 'سبيكر بلوتوث رائد الفضاء', price: 400, image: null },
  { id: 9, cat: 'gifts', name: 'رولر مساج', price: 400, image: null },
  { id: 10, cat: 'practical', name: 'فرشاة شعر بالبخار', price: 454, image: null },
];

const money = (n) => n + ' جنيه';
const catLabel = (v) => CATS.find((c) => c.v === v).l;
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

function renderGrid() {
  $('grid').innerHTML = '';
  PRODUCTS.filter((p) => cat === 'all' || p.cat === cat).forEach((p) => {
    const el = document.createElement('div');
    el.className = 'card';
    const pic = p.image
      ? '<img class="pic" src="' + p.image + '" alt="' + p.name + '">'
      : '<div class="pic tile ' + p.cat + '">' + catLabel(p.cat) + '</div>';
    el.innerHTML = pic + '<div class="name"></div>' + (p.image ? '' : '<div class="soon">الصورة قريباً</div>') +
      '<div class="price">' + money(p.price) + '</div>' +
      '<div class="qty"><button type="button" class="step" aria-label="قلّل">−</button><span>' + (qty[p.id] || 0) +
      '</span><button type="button" class="step" aria-label="زوّد">+</button></div>';
    el.querySelector('.name').textContent = p.name;
    const [minus, plus] = el.querySelectorAll('.step');
    minus.onclick = () => change(p.id, -1);
    plus.onclick = () => change(p.id, 1);
    $('grid').appendChild(el);
  });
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
    chosen.map((p) => '- ' + p.name + ' × ' + qty[p.id] + ' = ' + money(p.price * qty[p.id])).join('\n') +
    '\nالإجمالي: ' + money(total) + (id ? '' : '\nالاسم:\nالعنوان:\nرقم التليفون:');
}

const sb = window.supabase ? window.supabase.createClient(SB_URL, SB_KEY) : null;

async function loadProducts() {
  if (!sb) return;
  const { data, error } = await sb.from('products').select('id,name,category,price,image').eq('active', true).order('id');
  if (error || !data || !data.length) return;
  PRODUCTS = data.map((p) => ({ id: p.id, cat: p.category, name: p.name, price: p.price, image: p.image }));
  renderGrid(); renderOrder();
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

renderCats(); renderGrid(); renderOrder(); renderAcct(); loadProducts();
