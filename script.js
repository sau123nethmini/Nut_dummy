/* ============ CHANGE THESE FOR THE REAL SITE ============ */

// WhatsApp number that receives orders: country code first, digits only, e.g. '94XXXXXXXXX'.
// While it is empty, WhatsApp asks who to send the order to.
const WHATSAPP = '';

// price = rupees for 100 g. Pictures: img/<id>.webp (bowl) and img/<id>-one.webp, -one2, -one3 (single pieces).
const PRODUCTS = [
  { id: 'almond',    name: 'Almonds',      type: 'nut',   price: 690,  bg: '#f3d49a', text: 'Whole, with the skin on. For snacking or soaking overnight.' },
  { id: 'cashew',    name: 'Cashews',      type: 'nut',   price: 850,  bg: '#d3e29b', text: 'Whole and creamy. Good by the handful or in a curry.' },
  { id: 'pistachio', name: 'Pistachios',   type: 'nut',   price: 1150, bg: '#f0c5ba', text: 'In the shell, already split open. Easy to crack by hand.' },
  { id: 'walnut',    name: 'Walnuts',      type: 'nut',   price: 980,  bg: '#f3d49a', text: 'Shelled halves. Good in cakes, salads and porridge.' },
  { id: 'date',      name: 'Dates',        type: 'fruit', price: 320,  bg: '#d3e29b', text: 'Soft and sticky, with a caramel taste. A sweet after dinner.' },
  { id: 'raisin',    name: 'Raisins',      type: 'fruit', price: 290,  bg: '#f0c5ba', text: 'Dark and chewy. For yellow rice, baking and lunch boxes.' },
  { id: 'cranberry', name: 'Cranberries',  type: 'fruit', price: 620,  bg: '#f3d49a', text: 'Sharp and sweet together. Good on yoghurt or cereal.' },
  { id: 'apricot',   name: 'Apricots',     type: 'fruit', price: 640,  bg: '#d3e29b', text: 'Plump and tangy. Eat them whole or chop into a cake.' }
];
const DAILY = { id: 'mix', name: 'The daily mix', price: 720, text: 'All seven favourites in one bag: almonds, cashews, pistachios, walnuts, raisins, cranberries and apricots.' };

// Bigger packs cost a little less per gram.
const SIZES = [{ g: 100, x: 1 }, { g: 250, x: 2.4 }, { g: 500, x: 4.6 }];

/* ======================================================== */
{
const $ = id => document.getElementById(id);
const rs = n => 'Rs. ' + n.toLocaleString('en-US');
const packPrice = (p, g) => Math.round(p.price * SIZES.find(s => s.g === g).x / 10) * 10;
const find = id => id === 'mix' ? DAILY : PRODUCTS.find(p => p.id === id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

// Smooth scrolling, and numbers that count to their new value
const lenis = calm || !window.Lenis ? null : new Lenis({ autoRaf: true, lerp: .09, anchors: { offset: -67 } });
const scrollToEl = el => lenis ? lenis.scrollTo(el, { offset: -67 }) : el.scrollIntoView();
function count(el, to, text = rs) {
  const from = el.n ?? to; el.n = to; cancelAnimationFrame(el.raf);
  if (calm || from === to) { el.textContent = text(to); return; }
  const t0 = performance.now();
  const tick = t => {
    const k = Math.min(1, Math.max(0, (t - t0) / 500)), e = 1 - (1 - k) ** 3;
    el.textContent = text(k < 1 ? Math.round((from + (to - from) * e) / 5) * 5 : to);
    if (k < 1) el.raf = requestAnimationFrame(tick);
  };
  el.raf = requestAnimationFrame(tick);
}

/* ---------- Product cards ---------- */
const buyBox = p => `
  <fieldset class="sizes" aria-label="${p.name} pack size">${SIZES.map((s, i) => `
    <label><input type="radio" name="size-${p.id}" value="${s.g}" ${i === 1 ? 'checked' : ''}><span>${s.g} g</span></label>`).join('')}
  </fieldset>
  <div class="buy"><strong data-price="${p.id}">${rs(packPrice(p, 250))}</strong>
  <button class="btn dark" type="button" data-add="${p.id}" aria-label="Add ${p.name} to cart">Add to cart</button></div>`;

$('grid').innerHTML = PRODUCTS.map(p => `
  <article class="card" data-type="${p.type}" style="view-transition-name:c-${p.id}">
    <div class="pic" style="background:${p.bg}">
      <img src="video/${p.id}.webp" width="560" height="700" alt="${p.name} floating above a bowl" loading="lazy">
      ${calm ? '' : `<video data-src="video/${p.id}.mp4" muted loop playsinline preload="none" aria-hidden="true"></video>`}
    </div>
    <h3>${p.name}</h3><p>${p.text}</p>${buyBox(p)}
  </article>`).join('');
$('dailyCard').innerHTML = `<h2>${DAILY.name}</h2><p>${DAILY.text}</p>${buyBox(DAILY)}<button class="btn line" id="pourAgain" type="button">Pour again</button>`;

document.querySelectorAll('[data-price]').forEach(e => e.n = packPrice(find(e.dataset.price), 250));
document.addEventListener('change', e => {
  if (!e.target.name?.startsWith('size-')) return;
  const id = e.target.name.slice(5);
  count(document.querySelector(`[data-price="${id}"]`), packPrice(find(id), +e.target.value));
});
document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add) {
    const id = add.dataset.add, g = +add.dataset.g || +document.querySelector(`[name="size-${id}"]:checked`).value;
    addToCart({ key: id + g, id, g, price: packPrice(find(id), g) });
    fly(id === 'mix' ? ['almond', 'cashew', 'apricot', 'pistachio'] : [id, id, id, id], add);
  }
  const f = e.target.closest('[data-f]');
  if (f) {
    document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b === f));
    const show = () => document.querySelectorAll('.card').forEach(c => { c.classList.add('in'); c.hidden = f.dataset.f !== 'all' && c.dataset.type !== f.dataset.f; });
    if (document.startViewTransition && !calm) document.startViewTransition(show); else show();
  }
});

/* ---------- Nuts fly into the cart ---------- */
function fly(ids, from) {
  if (calm) return;
  const a = from.getBoundingClientRect(), b = $('cartOpen').getBoundingClientRect();
  ids.forEach((id, i) => {
    const n = new Image(); n.src = `img/${id}-one.webp`; n.className = 'fly'; n.alt = '';
    document.body.append(n);
    const x = a.left + a.width / 2 - 26 + (i - 1.5) * 22, y = a.top - 10;
    const X = b.left + b.width / 2 - 26, Y = b.top;
    const steps = Array.from({ length: 25 }, (_, k) => {
      const t = k / 24, arc = Math.sin(t * Math.PI) * 90;
      return { transform: `translate(${x + (X - x) * t + (i - 1.5) * arc / 3}px,${y + (Y - y) * t - arc}px) rotate(${t * 400 * (i % 2 ? 1 : -1)}deg) scale(${1.1 - t * .6})` };
    });
    n.animate(steps, { duration: 950, delay: i * 80, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'both' }).onfinish = () => n.remove();
  });
  $('cartOpen').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18) rotate(-4deg)' }, { transform: 'scale(1)' }], { duration: 450, delay: 950, easing: 'ease-in-out' });
}

/* ---------- Cart ---------- */
let cart = store.get('nn-cart', []);
function addToCart(item) {
  const same = cart.find(c => c.key === item.key);
  same ? same.qty++ : cart.push({ ...item, qty: 1 });
  drawCart(); toast('Added to cart');
}
const title = c => c.id === 'own' ? 'Your own mix' : find(c.id).name;
const parts = c => c.parts ? c.parts.map(([id, g]) => `${find(id).name} ${g} g`).join(', ') : '';
const total = () => cart.reduce((s, c) => s + c.price * c.qty, 0);

function drawCart() {
  store.set('nn-cart', cart);
  $('cartCount').textContent = cart.reduce((s, c) => s + c.qty, 0);
  $('cartItems').innerHTML = cart.length ? cart.map((c, i) => `
    <div class="item">
      <img src="img/${c.id === 'own' ? 'mix' : c.id}.webp" width="72" height="55" alt="">
      <p><b>${title(c)}</b><small>${c.g} g pack${c.parts ? ': ' + parts(c) : ''}</small></p>
      <b>${rs(c.price * c.qty)}</b>
      <div class="qty"><button type="button" data-q="-1" data-i="${i}" aria-label="One less ${title(c)}">−</button><span>${c.qty}</span><button type="button" data-q="1" data-i="${i}" aria-label="One more ${title(c)}">+</button></div>
      <button class="rm" type="button" data-rm="${i}" aria-label="Remove ${title(c)}">Remove</button>
    </div>`).join('') : '<div class="empty"><p>Your cart is empty. Choose a pack to start your order.</p><button class="btn dark" type="button" data-shop>Shop nuts and fruits</button></div>';
  $('cartForm').hidden = !cart.length;
  count($('cartTotal'), total());
  link();
}
$('cartItems').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('shop' in b.dataset) { $('cart').close(); lenis?.start(); scrollToEl($('shop')); return; }
  const gone = b.dataset.rm ?? (b.dataset.q === '-1' && cart[+b.dataset.i].qty === 1 ? b.dataset.i : null);
  if (gone != null) {
    const row = b.closest('.item'), end = () => { cart.splice(+gone, 1); drawCart(); $('cartClose').focus(); };
    if (calm) return end();
    if (row.dataset.out) return; row.dataset.out = 1; $('cartItems').inert = true; row.style.overflow = 'hidden';
    row.animate([{ height: row.offsetHeight + 'px', opacity: 1 }, { height: 0, opacity: 0, paddingBlock: 0, transform: 'translateX(40px)' }], { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).onfinish = () => { $('cartItems').inert = false; end(); };
    return;
  }
  { const c = cart[+b.dataset.i]; c.qty += +b.dataset.q; }
  const sel = b.dataset.q ? `[data-q="${b.dataset.q}"][data-i="${b.dataset.i}"]` : null;
  drawCart();
  ((sel && $('cartItems').querySelector(sel)) || $('cartClose')).focus();
});
const openCart = () => { $('cart').showModal(); lenis?.stop(); };
$('cart').addEventListener('close', () => lenis?.start());
$('cartOpen').onclick = $('cartOpen2').onclick = openCart;
$('cartClose').onclick = () => $('cart').close();
$('cart').addEventListener('click', e => { if (e.target === $('cart') && e.clientX < $('cart').getBoundingClientRect().left) $('cart').close(); });

const fields = ['cName', 'cPhone', 'cAddr'].map($);
const saved = store.get('nn-form', []);
fields.forEach((f, i) => { f.value = saved[i] || ''; f.addEventListener('input', () => { f.removeAttribute('aria-invalid'); $('cartMsg').textContent = ''; store.set('nn-form', fields.map(x => x.value)); link(); }); });

const orderText = () => ['Hello NutriNutz, I would like to order:', '',
  ...cart.map(c => `${c.qty} x ${title(c)} ${c.g} g${c.parts ? ` (${parts(c)})` : ''} - ${rs(c.price * c.qty)}`), '',
  `Total before delivery: ${rs(total())}`, '',
  `Name: ${fields[0].value.trim()}`, `Phone: ${fields[1].value.trim()}`, `Address: ${fields[2].value.trim()}`].join('\n');
function link() { $('sendOrder').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(orderText())}`; }
function ready() {
  const bad = fields.filter(f => !f.value.trim());
  fields.forEach(f => bad.includes(f) ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'));
  $('cartMsg').textContent = bad.length ? 'Fill in your name, phone and address to order.' : '';
  bad[0]?.focus();
  return !bad.length;
}
$('sendOrder').addEventListener('click', e => { if (!ready()) e.preventDefault(); });
$('cartForm').addEventListener('submit', e => { e.preventDefault(); ready(); });
$('copyOrder').onclick = async () => {
  if (!ready()) return;
  try { await navigator.clipboard.writeText(orderText()); $('copyOrder').textContent = 'Order copied'; }
  catch { $('copyOrder').textContent = 'Copying is blocked here'; }
  setTimeout(() => $('copyOrder').textContent = 'Copy order', 2000);
};
let tt;
function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 1800); }

/* ---------- The jar: real falling and stacking ---------- */
const { Engine, Bodies, Body, Composite, Sleeping } = Matter;
const sprite = {};
// Each piece has three views, and a soft blurred copy used as its shadow
const loaded = Promise.all(PRODUCTS.flatMap(p => ['', 2, 3].map((v, i) => new Promise(ok => {
  const m = new Image(); (sprite[p.id] ??= [])[i] = m; m.onerror = ok;
  m.onload = () => {
    const s = m.shade = document.createElement('canvas'), x = s.getContext('2d'), w = m.naturalWidth, h = m.naturalHeight;
    s.width = w + 60; s.height = h + 60;
    x.shadowColor = 'rgb(20 4 16/.75)'; x.shadowBlur = 22; x.shadowOffsetX = 2000; x.drawImage(m, 30 - 2000, 30);
    ok();
  };
  m.src = `img/${p.id}-one${v}.webp`;
}))));

function Pile(canvas, scale) {
  const engine = Engine.create({ enableSleeping: true }), ctx = canvas.getContext('2d'), STEP = 1000 / 120;
  const W = canvas.clientWidth, H = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.imageSmoothingQuality = 'high';
  const o = { isStatic: true, friction: .8 };
  Composite.add(engine.world, [Bodies.rectangle(W / 2, H + 46, W + 400, 100, o), Bodies.rectangle(-48, H / 2 - 1000, 100, H + 2400, o), Bodies.rectangle(W + 48, H / 2 - 1000, 100, H + 2400, o)]);
  let nuts = [], raf = 0, seen = true, last = 0, debt = 0;
  function add(id, x, y, tag) {
    const m = sprite[id][Math.floor(Math.random() * 3)], w = m.naturalWidth * scale, h = m.naturalHeight * scale;
    if (!w) return;
    const pts = Array.from({ length: 12 }, (_, i) => ({ x: Math.cos(i * Math.PI / 6) * w * .46, y: Math.sin(i * Math.PI / 6) * h * .45 }));
    const b = Bodies.fromVertices(x, y, [pts], { friction: .5, frictionAir: .012, restitution: .12, sleepThreshold: 80 });
    Body.setAngle(b, Math.random() * 6.28); Body.setAngularVelocity(b, (Math.random() - .5) * .1);
    b.nut = { m, w, h, tag, x, y, a: b.angle }; nuts.push(b); Composite.add(engine.world, b);
  }
  function step() {
    for (const b of nuts) { b.nut.x = b.position.x; b.nut.y = b.position.y; b.nut.a = b.angle; }
    Engine.update(engine, STEP);
  }
  // Draws between two physics steps, so motion stays even on any screen refresh rate
  function draw(k) {
    ctx.clearRect(0, 0, W, H);
    for (const b of nuts) {
      const { m, w, h, x, y, a } = b.nut, X = x + (b.position.x - x) * k, Y = y + (b.position.y - y) * k, A = a + (b.angle - a) * k;
      if (m.shade) { ctx.save(); ctx.translate(X + 2, Y + 5); ctx.rotate(A); ctx.drawImage(m.shade, -w / 2 - 30 * scale, -h / 2 - 30 * scale, w + 60 * scale, h + 60 * scale); ctx.restore(); }
      ctx.save(); ctx.translate(X, Y); ctx.rotate(A); ctx.drawImage(m, -w / 2, -h / 2, w, h); ctx.restore();
    }
  }
  function frame(t) {
    raf = 0; debt = Math.min(debt + (last ? t - last : STEP), 50); last = t;
    while (debt >= STEP) { step(); debt -= STEP; }
    draw(debt / STEP);
    if (seen && nuts.some(b => !b.isSleeping)) raf = requestAnimationFrame(frame); else last = 0;
  }
  function go() {
    if (calm) { for (let i = 0; i < 1000; i++) step(); draw(1); }
    else if (!raf && seen) raf = requestAnimationFrame(frame);
  }
  function remove(test) {
    const out = nuts.filter(test); nuts = nuts.filter(b => !out.includes(b));
    Composite.remove(engine.world, out); nuts.forEach(b => Sleeping.set(b, false)); go();
    if (!nuts.length) draw(1);
  }
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) go(); });
  io.observe(canvas);
  return { add, remove, go, W };
}
const jar = Pile($('jarPile'), .27);
/* ---------- Mix maker ---------- */
const MAX = 10;
let mix = [], tag = 0;
const half = id => find(id).price / 2;
$('scoops').innerHTML = PRODUCTS.map(p => `<button type="button" data-scoop="${p.id}"><i><img src="img/${p.id}-one.webp" alt=""></i><span>${p.name}<small>${rs(p.price / 2)}</small></span></button>`).join('');
function scoop(id) {
  if (mix.length >= MAX) return;
  mix.push({ id, tag: ++tag });
  const n = { raisin: 9, cranberry: 9, walnut: 2, apricot: 2, date: 3 }[id] || 5;
  for (let i = 0; i < n; i++) jar.add(id, 80 + Math.random() * (jar.W - 160), -20 - i * 46, tag);
  jar.go(); drawMix();
}
const mixParts = () => { const o = {}; mix.forEach(s => o[s.id] = (o[s.id] || 0) + 50); return Object.entries(o); };
const mixCost = () => mix.reduce((s, m) => s + half(m.id), 0);
function drawMix() {
  count($('mixG'), mix.length * 50, String);
  $('mixList').innerHTML = mixParts().map(([id, g]) => `<li><span>${find(id).name}</span><b>${g} g</b></li>`).join('') || '<li>The jar is empty.</li>';
  count($('mixPrice'), mixCost(), n => rs(n) + (mix.length === MAX ? '. The jar is full.' : ''));
  $('mixAdd').disabled = $('mixUndo').disabled = $('mixEmpty').disabled = !mix.length;
  document.querySelectorAll('[data-scoop]').forEach(b => b.disabled = mix.length >= MAX);
}
$('scoops').addEventListener('click', e => { const b = e.target.closest('[data-scoop]'); if (b) scoop(b.dataset.scoop); });
$('mixUndo').onclick = () => { const s = mix.pop(); if (s) jar.remove(b => b.nut.tag === s.tag); drawMix(); };
$('mixEmpty').onclick = () => { mix = []; jar.remove(() => true); drawMix(); };
$('mixAdd').onclick = e => {
  const p = mixParts().sort();
  addToCart({ key: 'own' + JSON.stringify(p), id: 'own', g: mix.length * 50, price: mixCost(), parts: p });
  fly(p.slice(0, 5).map(x => x[0]), e.currentTarget);
};

/* ---------- Opening film: the burst plays once, then the nuts keep floating ---------- */
const intro = $('intro'), idle = $('idle');
if (calm) { intro.remove(); idle.remove(); }
else {
  intro.play().catch(() => { intro.hidden = true; }); // autoplay blocked: the finished picture shows instead
  intro.addEventListener('error', () => { intro.hidden = true; });
  intro.addEventListener('ended', () => {
    idle.play().then(() => {
      const show = () => idle.classList.add('on');
      idle.requestVideoFrameCallback ? idle.requestVideoFrameCallback(show) : setTimeout(show, 80);
    }).catch(() => {});
  });
  const seen = new IntersectionObserver(e => {
    const v = intro.ended ? idle : intro;
    if (e[0].isIntersecting) v.play().catch(() => {}); else v.pause();
  });
  seen.observe($('hero'));
}

/* ---------- Close-up photos: scrolling wipes from one to the next ---------- */
// Pictures: img/<id>-macro.webp
const SHOTS = ['almond', 'pistachio', 'cashew', 'cranberry'];
$('stage').innerHTML = SHOTS.map(id => { const p = find(id); return `
  <article class="shot"><img src="img/${id}-macro.webp" width="1600" height="900" alt="Close-up of ${p.name.toLowerCase()}">
    <div class="say"><h2><span>${p.name}</span></h2><div><p>${p.text}</p><b>${rs(packPrice(p, 250))} for 250 g<small>Sample price</small></b>
    <button class="btn hot" type="button" data-add="${id}" data-g="250" aria-label="Add ${p.name}, 250 g, to cart">Add to cart</button></div></div>
  </article>`; }).join('') + `<div class="ticks" aria-hidden="true">${SHOTS.map(() => '<i></i>').join('')}</div>`;
const shots = [...document.querySelectorAll('.shot')], ticks = [...document.querySelectorAll('.ticks i')];
$('story').style.height = `calc(100svh + ${(SHOTS.length - .4) * 72}svh)`;

/* ---------- One loop drives everything tied to the scroll and the pointer ---------- */
const clamp = v => Math.max(0, Math.min(1, v)), soft = v => v * v * (3 - 2 * v);
const at = { x: 0, y: 0 }, to = { x: 0, y: 0 };
let ticking = 0;
function motion() {
  ticking = 0;
  const hero = $('hero').style, sy = clamp(scrollY / $('hero').offsetHeight);
  if (!calm) {
    let far = 0;
    for (const k in at) { at[k] += (to[k] - at[k]) * .07; far = Math.max(far, Math.abs(to[k] - at[k])); }
    if (scrollY < $('hero').offsetHeight) { hero.setProperty('--sy', sy.toFixed(4)); hero.setProperty('--mx', at.x.toFixed(4)); hero.setProperty('--my', at.y.toFixed(4)); }
    if (far > .002) go();
  }
  document.querySelector('header').classList.toggle('off', $('shop').getBoundingClientRect().top < 70);
  if (!calm) document.querySelectorAll('[data-par]').forEach(el => {
    const b = el.parentNode.getBoundingClientRect();
    if (b.top < innerHeight && b.bottom > 0) el.style.setProperty('--v', (((b.top + b.height / 2) / innerHeight - .5) * -1.1).toFixed(4));
  });
  const r = $('story').getBoundingClientRect(), view = $('stage').offsetHeight, x = clamp(-r.top / (r.height - view)) * (SHOTS.length - .4);
  if (r.top < innerHeight && r.bottom > 0) shots.forEach((s, i) => {
    // each photo wipes in during the last 55% of the one before it, then its words rise
    let p = i ? soft(clamp((x - i + .55) / .55)) : 1, q = clamp(x - i), say = i ? soft(clamp((x - i + .34) / .4)) : soft(clamp(1 - r.top / innerHeight * 1.6));
    if (calm) { p = Math.round(p); q = 0; say = p; }
    s.style.setProperty('--p', p.toFixed(4)); s.style.setProperty('--q', q.toFixed(4)); s.style.setProperty('--s', say.toFixed(4));
    s.inert = x < i - .2 || x > i + .85;
    ticks[i].style.setProperty('--t', clamp(x - i + (i === SHOTS.length - 1 ? x - i : 0)).toFixed(3));
  });
}
function go() { ticking ||= requestAnimationFrame(motion); }
addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
$('hero').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; to.x = e.clientX / innerWidth * 2 - 1; to.y = e.clientY / innerHeight * 2 - 1; go(); });
$('hero').addEventListener('pointerleave', () => { to.x = to.y = 0; go(); });
go();

/* ---------- Product films play only while they are on screen ---------- */
const films = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  if (!isIntersecting) return v.pause();
  if (!v.src) { v.style.opacity = 0; v.addEventListener('playing', () => { v.style.opacity = 1; }, { once: true }); v.src = v.dataset.src; }
  v.play().catch(() => {});
}), { threshold: .25 });
document.querySelectorAll('.pic video').forEach(v => films.observe(v));
if (!calm) $('grid').addEventListener('pointermove', e => {
  const pic = e.target.closest('.pic'); if (!pic || e.pointerType !== 'mouse') return;
  const r = pic.getBoundingClientRect();
  pic.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 12 + 'deg');
  pic.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 10 + 'deg');
  pic.onpointerleave = () => { pic.style.removeProperty('--rx'); pic.style.removeProperty('--ry'); };
});

/* ---------- The daily mix: nuts pour into the bowl when it comes into view ---------- */
const pour = $('pour');
if (calm) { pour.remove(); $('pourAgain').hidden = true; }
else {
  const near = new IntersectionObserver(e => {
    if (e[0].isIntersecting) { near.disconnect(); pour.play().catch(() => { pour.hidden = true; }); }
  }, { threshold: .4 });
  near.observe(pour);
  $('pourAgain').onclick = () => {
    pour.hidden = false; pour.classList.add('fade');
    setTimeout(() => { pour.currentTime = 0; pour.play().catch(() => {}).finally(() => pour.classList.remove('fade')); }, 450);
  };
}

/* ---------- Sections ease in ---------- */
if (!calm && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.head h2,#dailyCard h2,.mixPick h2,.order h2,.end h2').forEach(el => {
    el.innerHTML = `<span>${el.innerHTML}</span>`; el.classList.add('up'); reveal.observe(el);
  });
  document.querySelectorAll('.chips,.card,#dailyCard>:not(h2),.mixPick>:not(h2),.jar,.mixSum,.order li,.end .btn').forEach(el => {
    el.classList.add('rv');
    if (el.matches('.card,li')) el.style.setProperty('--d', [...el.parentNode.children].indexOf(el) % 4 * .09 + 's');
    reveal.observe(el);
  });
}

/* ---------- Start ---------- */
drawCart(); drawMix();
loaded.then(() => {
  // The first scoops fall when the jar comes into view
  const first = new IntersectionObserver(e => {
    if (!e[0].isIntersecting) return;
    first.disconnect();
    if (!mix.length) ['almond', 'cashew', 'cranberry', 'almond'].forEach((id, i) => setTimeout(() => scoop(id), calm ? 0 : i * 350));
  }, { threshold: .4 });
  first.observe($('jarPile'));
});
}
