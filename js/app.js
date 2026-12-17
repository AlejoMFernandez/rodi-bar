const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const html = document.documentElement;
html.classList.add('js');
import { initKit } from '../kit/kit.js?v=1';

const fmt = n => '$ ' + n.toLocaleString('es-AR');

// Ocho clásicos con foto real (precios de la carta de octubre 2026)
const PLATOS = [
  { id: 'bife-chorizo', nombre: 'Bife de chorizo', en: 'Sirloin steak', precio: 41000, desc: 'A la parrilla. Con la guarnición que elijas.', dice: '“El que más me piden en esta esquina.”' },
  { id: 'tortilla', nombre: 'Tortilla a la española', en: 'Spanish tortilla', precio: 21500, desc: 'Papa, huevo y chorizo colorado.', dice: '“Jugosa por dentro, como en Galicia.”' },
  { id: 'pulpo', nombre: 'Pulpo a la gallega', en: 'Galician octopus', precio: 130000, desc: 'Pimentón, oliva y papas al natural.', dice: '“Para compartir… o no.”' },
  { id: 'rabas', nombre: 'Rabas a la romana', en: 'Deep fried calamari', precio: 31000, desc: 'Rebozado finito, con limón.', dice: '“Para picar mientras llega el resto.”' },
  { id: 'lomo-champignon', nombre: 'Bife de lomo al champignon', en: 'Filet mignon with mushrooms', precio: 65500, desc: 'Con papas noisette.', dice: '“Lomo alto y salsa de las de antes.”' },
  { id: 'trucha', nombre: 'Trucha a la plancha', en: 'Grilled trout', precio: 37000, desc: 'Con papas al natural. También rellena, la “Rodi”.', dice: '“Liviana, pero no te quedás con hambre.”' },
  { id: 'milanesa', nombre: 'Milanesa de ternera', en: 'Breaded beef escalope', precio: 17000, desc: 'Grande como el plato. Con fritas aparte.', dice: '“La de toda la vida.”' },
  { id: 'flan', nombre: 'Flan casero', en: 'Homemade flan', precio: 8000, extra: 'mixto +$ 6.000', desc: 'Con crema y dulce de leche, si va mixto.', dice: '“Mixto. Acá no se discute.”' },
];
const src = (id, px) => `img/p-${id}-${px}.webp`;

/* ---------------- INTRO ---------------- */
const intro = $('.intro');
function terminarIntro() {
  html.classList.add('listo');
  abrirPaneles();
  if (!intro) return;
  // la firma viaja a su lugar en el hero (se arma una sola vez)
  const logoI = $('.intro__logo'), chefI = $('.intro__chef');
  const destLogo = $('.cartel__logo svg');
  const destChef = $('.cartel__chef');
  const vuelo = (el, dest) => {
    if (!el || !dest) { if (el) el.style.transition = 'opacity .3s', el.style.opacity = 0; return; }
    const a = el.getBoundingClientRect(), b = dest.getBoundingClientRect();
    const s = b.width / a.width;
    el.style.transition = 'transform .7s cubic-bezier(.6,0,.2,1), fill .5s';
    if (el.classList.contains('intro__chef')) el.style.fill = getComputedStyle(dest).fill;
    el.style.transformOrigin = '0 0';
    el.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${s})`;
    dest.style.opacity = 0;
    setTimeout(() => { dest.style.transition = 'opacity .2s'; dest.style.opacity = 1; }, 650);
  };
  vuelo(logoI, destLogo);
  vuelo(chefI, destChef);
  $('.intro__desde').style.cssText = 'transition:opacity .25s;opacity:0';
  intro.classList.add('sale');
  setTimeout(() => { intro.remove(); html.classList.remove('con-intro'); }, 700);
}
if (html.classList.contains('con-intro')) {
  const desk = matchMedia('(min-width:1024px)').matches;
  const minimo = desk ? 1500 : 950;
  const t0 = performance.now();
  const listos = Promise.race([
    Promise.all([document.fonts.ready, new Promise(r => addEventListener('load', r, { once: true }))]),
    new Promise(r => setTimeout(r, 1400)),
  ]);
  listos.then(() => setTimeout(terminarIntro, Math.max(0, minimo - (performance.now() - t0))));
} else html.classList.add('listo');

// marcar entradas escalonadas del hero
['.cartel__lema', '.cartel__acciones'].forEach((s, i) => { const el = $(s); if (el) { el.classList.add('entra'); el.style.setProperty('--d', i + 4); } });
// paneles: los corchetes se cierran y la foto se descubre (firma)
const paneles = $$('.cartel .panel');
if (html.classList.contains('con-intro')) paneles.forEach(p => p.classList.add('abierto'));
function abrirPaneles() { paneles.forEach((p, i) => setTimeout(() => p.classList.remove('abierto'), 250 + i * 140)); }

/* ---------------- WOW: ¿Qué pido? ---------------- */
const fila = $('.pase__fila'), ruedo = $('.ruedo'), ficha = $('.ficha');
const platoImg = $('.ruedo__plato img');
const cant = {};
let actual = null;

PLATOS.forEach(p => {
  const li = document.createElement('li');
  li.innerHTML = `<button class="plato" type="button" data-id="${p.id}" aria-label="Dárselo a probar: ${p.nombre}"><img src="${src(p.id, 360)}" alt="" width="90" height="90" loading="lazy" decoding="async" draggable="false"></button>`;
  fila.append(li);
});

function servir(id, desde) {
  const p = PLATOS.find(x => x.id === id); if (!p) return;
  actual = p;
  $$('.plato').forEach(b => b.classList.toggle('elegido', b.dataset.id === id));
  // el plato vuela desde donde estaba hasta el cocinero
  const destino = $('.ruedo__plato');
  if (desde) {
    const v = document.createElement('div'); v.className = 'vuela';
    v.innerHTML = `<img src="${src(id, 360)}" alt="">`;
    const a = desde.getBoundingClientRect();
    Object.assign(v.style, { width: a.width + 'px', height: a.height + 'px', transform: `translate(${a.left}px,${a.top}px)` });
    document.body.append(v);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const r = ruedo.getBoundingClientRect();
      const cx = r.left + r.width * .5 - a.width * .5, cy = r.top + r.height * .62 - a.height * .5;
      v.style.transform = `translate(${cx}px,${cy}px) scale(.6)`;
    }));
    setTimeout(() => v.remove(), 520);
  }
  ruedo.classList.remove('besa', 'servido');
  setTimeout(() => {
    platoImg.src = src(id, 640); platoImg.alt = p.nombre;
    void ruedo.offsetWidth; ruedo.classList.add('besa', 'servido');
  }, desde ? 480 : 0);
  // la ficha: los corchetes se abren, cambia, se cierran
  ficha.classList.add('abierto');
  setTimeout(() => {
    $('.ficha__vacia').hidden = true; $('.ficha__llena').hidden = false;
    $('[data-f=dice]').textContent = p.dice;
    $('[data-f=nombre]').textContent = p.nombre;
    $('[data-f=en]').textContent = p.en;
    $('[data-f=desc]').textContent = p.desc;
    $('[data-f=precio]').innerHTML = fmt(p.precio) + (p.extra ? `<small>${p.extra}</small>` : '');
    pintarCant();
    ficha.classList.remove('abierto'); ficha.classList.remove('cambia'); void ficha.offsetWidth; ficha.classList.add('cambia');
  }, desde ? 520 : 260);
}
function pintarCant() {
  const n = cant[actual?.id] || 0, b = $('.mas__n');
  b.hidden = !n; b.textContent = n;
}
$('.mas').addEventListener('click', (e) => {
  if (!actual) return;
  cant[actual.id] = (cant[actual.id] || 0) + 1; pintarCant();
  try { kit?.carrito.agregar(actual.id, 1, { origen: e.currentTarget }); } catch (err) { console.warn(err); }
  const m = $('.mas'); m.classList.remove('salta'); void m.offsetWidth; m.classList.add('salta');
});

// tocar o arrastrar hasta el cocinero (dedo y mouse)
let drag = null;
fila.addEventListener('pointerdown', e => {
  const b = e.target.closest('.plato'); if (!b) return;
  drag = { b, x: e.clientX, y: e.clientY, activo: false, id: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.activo) {
    const toque = e.pointerType === 'touch';
    // en el dedo, solo arrastra si sube (lo horizontal es deslizar la fila)
    if (toque ? (dy < -10 && Math.abs(dy) > Math.abs(dx)) : Math.hypot(dx, dy) > 6) {
      drag.activo = true;
      const g = document.createElement('div'); g.className = 'fantasma';
      g.innerHTML = `<img src="${src(drag.b.dataset.id, 360)}" alt="">`;
      document.body.append(g); drag.g = g; drag.b.classList.add('levantado');
      try { drag.b.setPointerCapture(e.pointerId); } catch {}
    } else if (toque && Math.abs(dx) > 10) { drag = null; return; } else return;
  }
  e.preventDefault();
  drag.g.style.transform = `translate(${e.clientX - 42}px,${e.clientY - 42}px) rotate(${Math.max(-14, Math.min(14, dx / 12))}deg)`;
  ruedo.classList.toggle('apunta', sobre(e));
}, { passive: false });
function sobre(e) {
  const r = ruedo.getBoundingClientRect(), pad = 30;
  return e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
}
addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  ruedo.classList.remove('apunta');
  if (!d.activo) { servir(d.b.dataset.id, d.b); return; }
  d.b.classList.remove('levantado');
  if (sobre(e)) servir(d.b.dataset.id, d.g);
  d.g.remove();
});
addEventListener('pointercancel', () => { if (drag?.g) drag.g.remove(); drag?.b.classList.remove('levantado'); drag = null; ruedo.classList.remove('apunta'); });
fila.addEventListener('dragstart', e => e.preventDefault());
fila.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('.plato'); if (b) servir(b.dataset.id, b); } });

/* franja fija: el logo aparece al quedar pegada arriba */
const franja = $('.franja');
if (franja) {
  const centinela = document.createElement('div'); centinela.style.cssText = 'height:1px;margin-top:-1px';
  franja.before(centinela);
  new IntersectionObserver(([e]) => franja.classList.toggle('pegada', !e.isIntersecting)).observe(centinela);
}
/* el cartel responde al mouse (desktop) */
const cartel = $('.cartel');
if (matchMedia('(hover:hover) and (min-width:1024px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let raf = 0, mx = 0, my = 0;
  const chef = $('.cartel__chef');
  cartel.addEventListener('pointermove', e => {
    const r = cartel.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
    if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      chef.style.transform = `translate(${mx * 14}px, ${my * 10}px) rotate(${mx * 3}deg)`;
      paneles.forEach((p, i) => { if (!p.classList.contains('abierto')) p.style.transform = `translate(${mx * -8 * (i ? 1 : 1.3)}px, ${my * -6}px)`; });
    });
  }, { passive: true });
}

/* ---------------- KIT: carta, carrito, reservas, mapa ---------------- */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let kit = null;
try {
  kit = await initKit({
    config: 'cliente.json',
    carta: {
      itemClass: 'plato-c',
      etiquetas: { casa: { label: 'De la casa' } },
      template: (p, ctx) => `
        ${p.foto ? `<img class="plato-c__mini" src="${esc(ctx.asset(p.foto))}" alt="" width="54" height="54" loading="lazy" decoding="async">` : ''}
        <div class="plato-c__txt">
          <h3 class="plato-c__es">${esc(p.nombre)}${(p.etiquetas || []).map(t => ctx.etiquetaHTML(t)).join('')}${p.foto ? '<span class="punto" title="Tiene foto"></span>' : ''}</h3>
          ${p.descripcion ? `<p class="plato-c__en">${esc(p.descripcion)}</p>` : ''}
        </div>
        <div class="plato-c__lado">
          <span class="plato-c__precio">${ctx.money(p.precio) ?? 'Consultar'}</span>
          <div data-kit-qty="${esc(p.id)}"></div>
        </div>`,
    },
    carrito: { label: 'La comanda' },
    imagenes: { lqip: 'img/lqip.json' },
    badge: true,
  });
} catch (err) { console.error('[rodi] kit', err); }

/* la carta: encabezado por sección, anterior / siguiente, foto al pasar el mouse */
const cartaEl = $('#carta-kit');
const nombresCat = {};
function armarCarta() {
  const cats = kit?.config?.carta?.categorias || [];
  cats.forEach(c => { nombresCat[c.id] = c; });
  const paneles = $$('.kit-carta__panel', cartaEl);
  paneles.forEach((pn, i) => {
    const cat = $('.kit-item', pn)?.dataset.cat;
    const c = nombresCat[cat] || {};
    const n = $$('.kit-item', pn).length;
    if (!$('.panel-cab', pn)) pn.insertAdjacentHTML('afterbegin', `<header class="panel-cab"><h3>${esc(c.nombre || '')}</h3><p>${esc(c.bajada || '')} · ${n} ${n === 1 ? 'plato' : 'platos'}</p></header>`);
    if (!$('.panel-nav', pn)) {
      const ant = paneles[i - 1], sig = paneles[i + 1];
      const nom = x => esc(nombresCat[$('.kit-item', x)?.dataset.cat]?.nombre || '');
      pn.insertAdjacentHTML('beforeend', `<nav class="panel-nav"><button type="button" class="ant" ${ant ? '' : 'disabled'}>← ${ant ? nom(ant) : ''}</button><button type="button" class="sig" ${sig ? '' : 'disabled'}>${sig ? nom(sig) : ''} →</button></nav>`);
      $('.ant', pn).onclick = () => ir(i - 1); $('.sig', pn).onclick = () => ir(i + 1);
    }
  });
  filtrar();
}
function ir(i) {
  const tabs = $$('.kit-tab', cartaEl); if (!tabs[i]) return;
  tabs[i].click(); tabs[i].scrollIntoView({ block: 'nearest', inline: 'center' });
  const top = cartaEl.getBoundingClientRect().top + scrollY - (matchMedia('(min-width:1024px)').matches ? 80 : 12);
  if (cartaEl.getBoundingClientRect().top < 0) scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
document.addEventListener('kit:carta', armarCarta);
if ($('.kit-carta__panel', cartaEl)) armarCarta();

/* español / english */
$$('.idioma button').forEach(b => b.addEventListener('click', () => {
  $$('.idioma button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('.carta').classList.toggle('lang-en', b.dataset.lang === 'en');
  $('#buscar').placeholder = b.dataset.lang === 'en' ? 'Looking for something? E.g. ravioli' : '¿Buscás algo? Ej.: ravioles';
}));

/* buscador */
const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function filtrar() {
  const q = norm($('#buscar').value.trim());
  cartaEl.classList.toggle('buscando', !!q);
  let total = 0;
  $$('.kit-carta__panel', cartaEl).forEach(pn => {
    let n = 0;
    $$('.kit-item', pn).forEach(it => { const ok = !q || norm(it.textContent).includes(q); it.classList.toggle('no', !ok); if (ok) n++; });
    pn.classList.toggle('sin', !n); total += n;
  });
  $('.hoja__nada').hidden = !q || total > 0;
}
$('#buscar').addEventListener('input', filtrar);

/* foto del plato en la caja fija (desktop) */
const marco = $('.hoja__marco'), fotoBox = $('.hoja__marco img'), cap = $('.hoja__cap');
let rafF = 0;
cartaEl.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const it = e.target.closest('.kit-item'); if (!it || !it.dataset.photo) return;
  cancelAnimationFrame(rafF);
  rafF = requestAnimationFrame(() => {
    const src = it.dataset.photo.replace('-360.webp', '-640.webp');
    if (!fotoBox.src.endsWith(src)) { marco.classList.remove('con'); fotoBox.onload = () => marco.classList.add('con'); fotoBox.src = src; } else marco.classList.add('con');
    fotoBox.alt = $('.plato-c__es', it)?.textContent.trim() || '';
    cap.textContent = fotoBox.alt;
  });
});

/* entradas al scroll */


/* visor de fotos: entra completa */
const visor = $('.visor'), visorImg = $('.visor img');
let antesVisor = null;
$$('[data-full]').forEach(b => b.addEventListener('click', () => {
  antesVisor = b; visorImg.src = b.dataset.full; visorImg.alt = $('img', b)?.alt || '';
  visor.hidden = false; document.body.style.overflow = 'hidden'; $('.visor__x').focus();
}));
const cerrarVisor = () => { visor.hidden = true; document.body.style.overflow = ''; antesVisor?.focus(); };
$('.visor__x').addEventListener('click', cerrarVisor);
visor.addEventListener('click', e => { if (e.target === visor) cerrarVisor(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !visor.hidden) cerrarVisor(); });

/* abierto ahora (hora de Buenos Aires) */
function ahora() {
  const f = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const dia = f.find(x => x.type === 'weekday').value.toLowerCase(), h = +f.find(x => x.type === 'hour').value % 24;
  const abierto = !dia.startsWith('dom') && h >= 8;
  const el = $('#ahora'); el.textContent = abierto ? 'Abierto ahora · cierra a las 24:00 hs' : (dia.startsWith('sáb') || dia.startsWith('sab')) && h >= 0 && h < 8 ? 'Cerrado ahora · el lunes abre a las 8:00 hs' : dia.startsWith('dom') ? 'Hoy domingo cerramos · el lunes abrimos a las 8:00 hs' : 'Cerrado ahora · abre a las 8:00 hs';
  el.classList.toggle('cerrado', !abierto);
}
ahora();

/* la píldora del panel no tapa el hero ni el juego en el celu */
const zonas = new Set();
const ioPill = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? zonas.add(e.target) : zonas.delete(e.target)); document.body.classList.toggle('oculta-pill', zonas.size > 0); }, { threshold: .25 });
[$('.cartel'), $('.wow')].forEach(el => el && ioPill.observe(el));
