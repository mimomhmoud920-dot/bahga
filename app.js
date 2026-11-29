// عدّل الرقم والمنتجات من هنا. الرقم بالصيغة الدولية بدون + (مصر: 20 ثم الرقم بدون الصفر).
const WHATSAPP = '201050951784';
const CATS = [
  { v: 'all', l: 'الكل' }, { v: 'gifts', l: 'هدايا' }, { v: 'games', l: 'ألعاب' },
  { v: 'fun', l: 'ترفيه' }, { v: 'practical', l: 'عملية' },
];
// image: اكتب اسم ملف الصورة (مثلاً 'images/shoe.jpg') بعد ما تحطها في فولدر images. سيبها null لو مفيش صورة.
const PRODUCTS = [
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
  const msg = 'أهلاً بهجة، عايز أطلب:\n' +
    chosen.map((p) => '- ' + p.name + ' × ' + qty[p.id] + ' = ' + money(p.price * qty[p.id])).join('\n') +
    '\nالإجمالي: ' + money(total) + '\nالاسم:\nالعنوان:\nرقم التليفون:';
  $('msg').textContent = msg;
  $('wa').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  $('copy').onclick = () => {
    const done = () => { $('copy').textContent = 'اتنسخ'; setTimeout(() => { $('copy').textContent = 'انسخ الطلب'; }, 1500); };
    if (navigator.clipboard) navigator.clipboard.writeText(msg).then(done, () => {});
  };
}

renderCats(); renderGrid(); renderOrder();
