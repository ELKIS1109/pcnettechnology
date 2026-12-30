'use strict';
// Funciones compartidas por la página pública (index.html) y el administrador (admin.html).

const NEWS_CATS = ['Hardware', 'Software', 'Gaming', 'Tutoriales'];
const DL_CATS = ['Utilidades', 'Drivers', 'Guías/PDF', 'Software recomendado'];

const $ = (sel) => document.querySelector(sel);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const byDate = (list) => [...list].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));

// Solo se permiten enlaces web, rutas relativas e imágenes en Base64.
function safeUrl(url) {
  const u = String(url ?? '').trim();
  if (/^https?:\/\//i.test(u) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(u)) return u;
  return /^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith('//') ? '' : u;
}

function formatDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? String(iso ?? '') : d.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isValidData(d) {
  return !!d && ['noticias', 'productos', 'descargas'].every((k) => Array.isArray(d[k]) && d[k].every((x) => x && typeof x === 'object'));
}

function normalizeData(d) {
  const withId = (list) => list.map((x) => ({ ...x, id: x.id || uid() }));
  return {
    updatedAt: d.updatedAt || '',
    contacto: { whatsapp: '', email: '', ...d.contacto },
    noticias: withId(d.noticias),
    productos: withId(d.productos),
    descargas: withId(d.descargas),
  };
}

function renderChips(el, options, current, onPick) {
  el.innerHTML = options.map((o) => `<button type="button" class="chip${o === current ? ' active' : ''}" aria-pressed="${o === current}">${esc(o)}</button>`).join('');
  [...el.children].forEach((btn, i) => btn.addEventListener('click', () => onPick(options[i])));
}

// Acepta youtube.com/watch?v=, youtu.be/, /shorts/, /live/ y /embed/
function youtubeId(url) {
  const m = String(url ?? '').match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})/i);
  return m ? m[1] : '';
}

const isVideoFile = (url) => !!safeUrl(url) && /\.(mp4|webm)(\?.*)?$/i.test(url);
