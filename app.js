'use strict';

/* ===== Configuración ===== */
const TWITCH_CHANNEL = 'kratos07m';
const DRAFT_KEY = 'pcnet.borrador';
const COUNT_KEY = 'pcnet.descargas';
const NEWS_CATS = ['Hardware', 'Software', 'Gaming', 'Tutoriales'];
const DL_CATS = ['Utilidades', 'Drivers', 'Guías/PDF', 'Software recomendado'];

// Copia de respaldo: solo se usa si data.json no se puede leer (p. ej. al abrir index.html con doble clic).
const SEED = {
  "updatedAt": "2026-12-30T00:00:00.000Z",
  "contacto": { "whatsapp": "", "email": "" },
  "noticias": [
    {
      "id": "n1",
      "titulo": "SSD NVMe o SATA: cuál conviene para tu PC",
      "categoria": "Hardware",
      "fecha": "2026-12-28",
      "imagen": "assets/img/ssd.svg",
      "resumen": "Las diferencias que de verdad se notan en el uso diario y qué revisar antes de comprar.",
      "contenido": "Pasar de un disco duro mecánico a cualquier SSD es la mejora más notable que puede recibir un equipo antiguo.\n\nUn SSD SATA llega a unos 550 MB/s. Un NVMe usa líneas PCIe y es varias veces más rápido en archivos grandes, aunque al abrir programas o navegar la diferencia se nota mucho menos.\n\nAntes de comprar, revisa en el manual de tu placa si tiene ranura M.2 y si admite NVMe: algunas ranuras M.2 solo aceptan SATA."
    },
    {
      "id": "n2",
      "titulo": "Windows 10 ya no tiene soporte estándar: qué opciones tienes",
      "categoria": "Software",
      "fecha": "2026-12-20",
      "imagen": "assets/img/windows.svg",
      "resumen": "El soporte terminó el 14 de octubre de 2025. Revisa tus alternativas para seguir protegido.",
      "contenido": "Microsoft finalizó el soporte estándar de Windows 10 el 14 de octubre de 2025.\n\nSi tu equipo es compatible, la opción recomendada es actualizar a Windows 11. Si no lo es, consulta las condiciones vigentes del programa de actualizaciones de seguridad extendidas (ESU) en el sitio de Microsoft, o valora una distribución Linux.\n\nHaz siempre una copia de seguridad antes de cambiar de sistema."
    },
    {
      "id": "n3",
      "titulo": "5 ajustes para ganar fluidez en tus juegos",
      "categoria": "Gaming",
      "fecha": "2026-12-12",
      "imagen": "assets/img/gaming.svg",
      "resumen": "Controladores, plan de energía, programas en segundo plano y más, sin gastar un centavo.",
      "contenido": "1. Actualiza el controlador de tu tarjeta gráfica.\n2. Activa el Modo de juego de Windows.\n3. Cierra los programas que consumen recursos en segundo plano.\n4. Configura el monitor a su frecuencia de actualización máxima.\n5. Baja primero las sombras y los reflejos: suelen ser los ajustes más pesados."
    }
  ],
  "productos": [
    {
      "id": "p1",
      "nombre": "Mantenimiento preventivo de PC",
      "descripcion": "Limpieza interna, cambio de pasta térmica y revisión general del equipo.",
      "precio": "US$ 25.00",
      "estado": "Disponible",
      "imagen": "assets/img/kit.svg"
    },
    {
      "id": "p2",
      "nombre": "PC de escritorio a medida",
      "descripcion": "Armado según tu presupuesto para estudio, oficina o gaming.",
      "precio": "Desde US$ 450.00",
      "estado": "Disponible",
      "imagen": "assets/img/pc.svg"
    },
    {
      "id": "p3",
      "nombre": "USB de instalación y rescate",
      "descripcion": "Memoria preparada para instalar el sistema y diagnosticar fallos.",
      "precio": "Por definir",
      "estado": "Próximamente",
      "imagen": "assets/img/usb.svg"
    }
  ],
  "descargas": [
    {
      "id": "d1",
      "nombre": "Guía de mantenimiento preventivo",
      "categoria": "Guías/PDF",
      "icono": "📘",
      "version": "1.0",
      "tamano": "1.3 KB",
      "fecha": "2026-12-30",
      "descripcion": "Lista de 8 pasos para mantener tu computadora en buen estado.",
      "url": "assets/docs/guia-mantenimiento-pc.pdf",
      "descargas": 0
    },
    {
      "id": "d2",
      "nombre": "7-Zip (64 bits)",
      "categoria": "Utilidades",
      "icono": "🗜️",
      "version": "25.01",
      "tamano": "1.6 MB",
      "fecha": "2025-08-03",
      "descripcion": "Compresor y descompresor de archivos, gratuito y de código abierto.",
      "url": "https://www.7-zip.org/a/7z2501-x64.exe",
      "descargas": 0
    },
    {
      "id": "d3",
      "nombre": "Intel Driver & Support Assistant",
      "categoria": "Drivers",
      "icono": "🔧",
      "version": "Última oficial",
      "tamano": "Según equipo",
      "fecha": "2026-12-30",
      "descripcion": "Detecta y actualiza controladores de hardware Intel desde la página oficial.",
      "url": "https://www.intel.com/content/www/us/en/support/detect.html",
      "descargas": 0
    },
    {
      "id": "d4",
      "nombre": "VLC Media Player",
      "categoria": "Software recomendado",
      "icono": "🎬",
      "version": "3.0.23",
      "tamano": "≈ 45 MB",
      "fecha": "2026-12-30",
      "descripcion": "Reproductor multimedia libre que abre casi cualquier formato.",
      "url": "https://www.videolan.org/vlc/",
      "descargas": 0
    }
  ]
};

/* ===== Estado y utilidades ===== */
let data = { updatedAt: '', contacto: {}, noticias: [], productos: [], descargas: [] };
let published = data;
const ui = { newsCat: 'Todas', newsQuery: '', dlCat: 'Todas', dlQuery: '', tab: 'noticias', editing: null, image: '' };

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

function readStore(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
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

/* ===== Carga de datos ===== */
async function loadData() {
  let fresh = null;
  try {
    const res = await fetch('data.json', { cache: 'no-cache' });
    if (res.ok) fresh = await res.json();
  } catch { /* sin servidor o sin conexión */ }
  const ok = isValidData(fresh);
  published = normalizeData(ok ? fresh : SEED);

  // El borrador local gana solo si es más reciente que lo publicado.
  const draft = readStore(DRAFT_KEY);
  if (draft && isValidData(draft) && draft.updatedAt > published.updatedAt) data = normalizeData(draft);
  else data = published;
  return ok;
}

function saveDraft() {
  data.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/* ===== Render público ===== */
function renderChips(el, options, current, onPick) {
  el.innerHTML = options.map((o) => `<button type="button" class="chip${o === current ? ' active' : ''}" aria-pressed="${o === current}">${esc(o)}</button>`).join('');
  [...el.children].forEach((btn, i) => btn.addEventListener('click', () => onPick(options[i])));
}

function renderLatest() {
  const news = byDate(data.noticias)[0];
  const dl = byDate(data.descargas)[0];
  const product = data.productos[data.productos.length - 1];
  const item = (href, label, title) => `<a href="${href}"><small>${label}</small>${esc(title)}</a>`;
  $('#latest').innerHTML = [
    news && item('#noticias', 'Noticia', news.titulo),
    dl && item('#descargas', 'Descarga', dl.nombre),
    product && item('#productos', 'Producto', product.nombre),
  ].filter(Boolean).join('');
}

function renderNews() {
  renderChips($('#newsFilters'), ['Todas', ...NEWS_CATS], ui.newsCat, (c) => { ui.newsCat = c; renderNews(); });
  const q = norm(ui.newsQuery);
  const list = byDate(data.noticias).filter((n) =>
    (ui.newsCat === 'Todas' || n.categoria === ui.newsCat) && norm(`${n.titulo} ${n.resumen} ${n.contenido}`).includes(q));
  $('#newsGrid').innerHTML = list.map((n) => `
    <article class="card">
      ${safeUrl(n.imagen) ? `<img src="${esc(safeUrl(n.imagen))}" alt="" loading="lazy">` : ''}
      <div class="card-body">
        <div class="meta"><span class="tag">${esc(n.categoria)}</span><time>${esc(formatDate(n.fecha))}</time></div>
        <h3>${esc(n.titulo)}</h3>
        <p>${esc(n.resumen)}</p>
        <button class="btn btn-ghost btn-sm" data-read="${esc(n.id)}">Leer artículo</button>
      </div>
    </article>`).join('') || '<p class="empty">No hay noticias que coincidan.</p>';
}

function renderProducts() {
  $('#productGrid').innerHTML = data.productos.map((p) => `
    <article class="card">
      ${safeUrl(p.imagen) ? `<img src="${esc(safeUrl(p.imagen))}" alt="${esc(p.nombre)}" loading="lazy">` : ''}
      <div class="card-body">
        <h3>${esc(p.nombre)}</h3>
        <p>${esc(p.descripcion)}</p>
        <div class="price"><strong>${esc(p.precio)}</strong><span class="tag${p.estado === 'Disponible' ? '' : ' soon'}">${esc(p.estado)}</span></div>
        <button class="btn btn-primary btn-sm" data-ask="${esc(p.id)}">Consultar</button>
      </div>
    </article>`).join('') || '<p class="empty">Aún no hay productos.</p>';
}

const downloadCount = (d) => (Number(d.descargas) || 0) + (Number((readStore(COUNT_KEY) || {})[d.id]) || 0);

function renderDownloads() {
  renderChips($('#dlFilters'), ['Todas', ...DL_CATS], ui.dlCat, (c) => { ui.dlCat = c; renderDownloads(); });
  const q = norm(ui.dlQuery);
  const list = byDate(data.descargas).filter((d) =>
    (ui.dlCat === 'Todas' || d.categoria === ui.dlCat) && norm(`${d.nombre} ${d.descripcion} ${d.categoria}`).includes(q));
  $('#dlList').innerHTML = list.map((d) => {
    const url = safeUrl(d.url);
    const local = url && !/^https?:/i.test(url);
    return `
    <article class="dl">
      <div class="dl-icon" aria-hidden="true">${esc(d.icono || '📦')}</div>
      <div>
        <h3>${esc(d.nombre)} <span class="tag">${esc(d.categoria)}</span></h3>
        <p>${esc(d.descripcion)}</p>
        <p class="dl-info"><span>Versión: ${esc(d.version)}</span><span>Tamaño: ${esc(d.tamano)}</span><span>Actualizado: ${esc(formatDate(d.fecha))}</span></p>
      </div>
      <div class="dl-action">
        ${url ? `<a class="btn btn-primary btn-sm" data-dl="${esc(d.id)}" href="${esc(url)}" ${local ? 'download' : 'target="_blank" rel="noopener"'}>⬇ Descargar</a>` : '<span class="tag soon">Sin enlace</span>'}
        <small><b data-count="${esc(d.id)}">${downloadCount(d)}</b> descargas</small>
      </div>
    </article>`;
  }).join('') || '<p class="empty">No hay descargas que coincidan.</p>';
}

function renderAll() {
  renderLatest();
  renderNews();
  renderProducts();
  renderDownloads();
}

/* ===== Modales ===== */
function openModal(html) {
  $('#modalBody').innerHTML = html;
  $('#modal').showModal();
}

function openArticle(id) {
  const n = data.noticias.find((x) => x.id === id);
  if (!n) return;
  openModal(`
    ${safeUrl(n.imagen) ? `<img src="${esc(safeUrl(n.imagen))}" alt="">` : ''}
    <div class="meta"><span class="tag">${esc(n.categoria)}</span><time>${esc(formatDate(n.fecha))}</time></div>
    <h2>${esc(n.titulo)}</h2>
    <div class="body-text">${esc(n.contenido || n.resumen)}</div>`);
}

function openContact(id) {
  const p = data.productos.find((x) => x.id === id);
  if (!p) return;
  const msg = `Hola PC NET, quiero información sobre: ${p.nombre}`;
  const phone = String(data.contacto.whatsapp || '').replace(/\D/g, '');
  const mail = String(data.contacto.email || '').trim();
  const links = [
    phone && `<a class="btn btn-primary" target="_blank" rel="noopener" href="https://wa.me/${phone}?text=${encodeURIComponent(msg)}">WhatsApp</a>`,
    mail && `<a class="btn btn-ghost" href="mailto:${esc(mail)}?subject=${encodeURIComponent(msg)}">Correo</a>`,
  ].filter(Boolean).join('');
  openModal(`
    <h2>${esc(p.nombre)}</h2>
    <p class="body-text">${esc(msg)}</p>
    <div class="actions" style="margin-top:1rem">${links ||
      `<a class="btn btn-twitch" target="_blank" rel="noopener" href="https://www.twitch.tv/${TWITCH_CHANNEL}">Consúltanos en el directo de Twitch</a>`}</div>`);
}

/* ===== Twitch ===== */
function initTwitch() {
  const host = window.location.hostname; // Twitch exige "parent" igual al dominio actual
  if (!host) {
    const msg = '<p>El reproductor de Twitch necesita que el sitio se abra desde un servidor (GitHub Pages o localhost), no como archivo.</p>';
    $('#player').innerHTML = msg;
    $('#chat').innerHTML = msg;
    return;
  }
  const parent = encodeURIComponent(host);
  const frame = (src, title) => {
    const f = document.createElement('iframe');
    Object.assign(f, { src, title, allowFullscreen: true, loading: 'lazy' });
    return f;
  };
  $('#player').replaceChildren(frame(`https://player.twitch.tv/?channel=${TWITCH_CHANNEL}&parent=${parent}&muted=true&autoplay=false`, 'Directo de Twitch'));
  $('#chat').replaceChildren(frame(`https://www.twitch.tv/embed/${TWITCH_CHANNEL}/chat?parent=${parent}&darkpopout`, 'Chat de Twitch'));
}

/* ===== Administración ===== */
const FIELDS = {
  noticias: [
    ['titulo', 'Título', 'text', true], ['categoria', 'Categoría', NEWS_CATS], ['fecha', 'Fecha', 'date', true],
    ['resumen', 'Resumen', 'textarea', true], ['contenido', 'Artículo completo', 'textarea'], ['imagen', 'Imagen', 'image'],
  ],
  productos: [
    ['nombre', 'Nombre', 'text', true], ['descripcion', 'Descripción breve', 'textarea', true], ['precio', 'Precio', 'text'],
    ['estado', 'Estado', ['Disponible', 'Próximamente']], ['imagen', 'Foto', 'image'],
  ],
  descargas: [
    ['nombre', 'Nombre', 'text', true], ['categoria', 'Categoría', DL_CATS], ['icono', 'Icono (emoji)', 'text'],
    ['version', 'Versión', 'text'], ['tamano', 'Tamaño', 'text'], ['fecha', 'Fecha de actualización', 'date', true],
    ['descripcion', 'Descripción breve', 'textarea', true], ['url', 'Enlace de descarga directa', 'text', true],
  ],
  contacto: [['whatsapp', 'WhatsApp (con código de país, ej. 507XXXXXXXX)', 'text'], ['email', 'Correo de contacto', 'email']],
};
const TAB_NAMES = { noticias: 'Noticias', productos: 'Productos', descargas: 'Descargas', contacto: 'Contacto' };

const adminMessage = (text) => { $('#adminStatus').textContent = text; };

function commit(message) {
  const ok = saveDraft();
  renderAll();
  renderAdmin();
  adminMessage(ok ? message : 'No hay espacio en el navegador. Usa imágenes por URL y exporta el JSON ahora para no perder los cambios.');
}

function fieldHtml([key, label, type, required], value) {
  const req = required ? 'required' : '';
  if (Array.isArray(type)) {
    return `<label>${label}<select name="${key}">${type.map((o) => `<option${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
  }
  if (type === 'textarea') return `<label>${label}<textarea name="${key}" rows="${key === 'contenido' ? 6 : 3}" ${req}>${esc(value)}</textarea></label>`;
  if (type === 'image') {
    return `<label>${label}: URL externa<input name="${key}" value="${esc(String(value).startsWith('data:') ? '' : value)}" placeholder="https://…"></label>
      <label>…o subir desde tu equipo<input type="file" id="imageFile" accept="image/png,image/jpeg,image/webp,image/gif"></label>
      <img id="preview" alt="Vista previa" ${value ? `src="${esc(safeUrl(value))}"` : 'hidden'}>`;
  }
  return `<label>${label}<input type="${type}" name="${key}" value="${esc(value)}" ${req}></label>`;
}

function renderAdmin() {
  renderChips($('#adminTabs'), Object.values(TAB_NAMES), TAB_NAMES[ui.tab], (name) => {
    ui.tab = Object.keys(TAB_NAMES).find((k) => TAB_NAMES[k] === name);
    ui.editing = null;
    adminMessage('');
    renderAdmin();
  });
  const isContact = ui.tab === 'contacto';
  const list = isContact ? [] : data[ui.tab];
  const item = isContact ? data.contacto : list.find((x) => x.id === ui.editing);
  const today = new Date().toLocaleDateString('en-CA');
  ui.image = item?.imagen || '';

  $('#adminForm').innerHTML = FIELDS[ui.tab].map((f) => fieldHtml(f, item?.[f[0]] ?? (f[2] === 'date' ? today : ''))).join('') +
    `<div class="actions"><button class="btn btn-primary btn-sm">${isContact || item ? 'Guardar cambios' : 'Agregar'}</button>
     ${!isContact && item ? '<button type="button" class="btn btn-ghost btn-sm" id="cancelEdit">Cancelar</button>' : ''}</div>`;

  $('#adminList').innerHTML = isContact ? '' : list.map((x) => `
    <div class="row"><span>${esc(x.titulo || x.nombre)}</span><div>
      <button type="button" class="btn btn-ghost btn-sm" data-edit="${esc(x.id)}">Editar</button>
      <button type="button" class="btn btn-danger btn-sm" data-del="${esc(x.id)}">Eliminar</button>
    </div></div>`).join('') || (isContact ? '' : '<p class="note">Sin elementos todavía.</p>');

  $('#cancelEdit')?.addEventListener('click', () => { ui.editing = null; renderAdmin(); });
  $('#imageFile')?.addEventListener('change', onImageFile);
  $('#adminForm [name="imagen"]')?.addEventListener('input', (e) => showPreview(e.target.value.trim()));
}

function showPreview(src) {
  ui.image = src;
  const img = $('#preview');
  img.hidden = !safeUrl(src);
  if (!img.hidden) img.src = safeUrl(src);
}

// Reduce la imagen antes de convertirla a Base64 para no llenar localStorage ni data.json.
async function onImageFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    $('#adminForm [name="imagen"]').value = '';
    showPreview(canvas.toDataURL('image/webp', 0.82));
    adminMessage('Imagen lista. Pulsa el botón de guardar.');
  } catch {
    adminMessage('No se pudo leer esa imagen. Prueba con PNG, JPG o WebP.');
  }
}

function onAdminSubmit(event) {
  event.preventDefault();
  const values = {};
  new FormData(event.target).forEach((v, k) => { values[k] = String(v).trim(); });

  if (ui.tab === 'contacto') {
    data.contacto = values;
    commit('Contacto guardado.');
    return;
  }
  if ('imagen' in values) values.imagen = ui.image;
  if ('url' in values && !safeUrl(values.url)) {
    adminMessage('El enlace debe empezar con https:// o ser una ruta del sitio (ej. assets/docs/archivo.pdf).');
    return;
  }
  const list = data[ui.tab];
  const index = list.findIndex((x) => x.id === ui.editing);
  if (index >= 0) list[index] = { ...list[index], ...values };
  else list.push({ id: uid(), ...values });
  ui.editing = null;
  commit('Guardado. Recuerda exportar el JSON para publicarlo.');
}

function onAdminListClick(event) {
  const { edit, del } = event.target.dataset;
  if (edit) {
    ui.editing = edit;
    renderAdmin();
    $('#adminForm').scrollIntoView({ block: 'nearest' });
  }
  if (del && confirm('¿Eliminar este elemento?')) {
    data[ui.tab] = data[ui.tab].filter((x) => x.id !== del);
    ui.editing = null;
    commit('Elemento eliminado.');
  }
}

function exportJson() {
  data.updatedAt = new Date().toISOString();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  link.download = 'data.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  adminMessage('data.json exportado. Súbelo a tu repositorio reemplazando el anterior.');
}

async function importJson(event) {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!isValidData(parsed)) throw new Error('formato');
    data = normalizeData(parsed);
    ui.editing = null;
    commit('JSON importado.');
  } catch {
    adminMessage('Ese archivo no es un data.json válido de PC NET.');
  }
}

function resetDraft() {
  if (!confirm('¿Descartar los cambios guardados en este navegador y volver a lo publicado?')) return;
  localStorage.removeItem(DRAFT_KEY);
  location.reload();
}

function syncAdminRoute() {
  const admin = $('#admin');
  if (location.hash === '#admin' && !admin.open) {
    renderAdmin();
    admin.showModal();
  }
}

/* ===== Eventos ===== */
function initEvents() {
  const toggle = $('#navToggle');
  const links = $('#navLinks');
  const setMenu = (open) => { links.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); };
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  links.addEventListener('click', () => setMenu(false));

  const observer = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) links.querySelectorAll('a').forEach((a) => a.classList.toggle('active', a.hash === `#${e.target.id}`));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section').forEach((s) => observer.observe(s));

  $('#newsSearch').addEventListener('input', (e) => { ui.newsQuery = e.target.value; renderNews(); });
  $('#dlSearch').addEventListener('input', (e) => { ui.dlQuery = e.target.value; renderDownloads(); });
  $('#newsGrid').addEventListener('click', (e) => { if (e.target.dataset.read) openArticle(e.target.dataset.read); });
  $('#productGrid').addEventListener('click', (e) => { if (e.target.dataset.ask) openContact(e.target.dataset.ask); });

  $('#dlList').addEventListener('click', (e) => {
    const id = e.target.closest('[data-dl]')?.dataset.dl;
    if (!id) return;
    const counts = readStore(COUNT_KEY) || {};
    counts[id] = (Number(counts[id]) || 0) + 1;
    try { localStorage.setItem(COUNT_KEY, JSON.stringify(counts)); } catch { /* contador opcional */ }
    const item = data.descargas.find((d) => d.id === id);
    e.target.closest('.dl').querySelector('[data-count]').textContent = downloadCount(item);
  });

  $('#refreshNews').addEventListener('click', async () => {
    const ok = await loadData();
    renderAll();
    $('#newsStatus').textContent = ok ? `Actualizado a las ${new Date().toLocaleTimeString('es')}.` : 'No se pudo leer data.json; se muestran los datos de respaldo.';
  });

  $('#chatToggle').addEventListener('click', (e) => {
    const hidden = $('#stream').classList.toggle('no-chat');
    e.target.textContent = hidden ? 'Mostrar chat' : 'Ocultar chat';
    e.target.setAttribute('aria-pressed', !hidden);
  });

  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => {
    // El panel no se cierra al tocar fuera, para no perder un formulario a medias.
    if (e.target.closest('[data-close]') || (e.target === d && d.id === 'modal')) d.close();
  }));
  $('#admin').addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
  window.addEventListener('hashchange', syncAdminRoute);

  $('#adminForm').addEventListener('submit', onAdminSubmit);
  $('#adminList').addEventListener('click', onAdminListClick);
  $('#exportBtn').addEventListener('click', exportJson);
  $('#importInput').addEventListener('change', importJson);
  $('#resetBtn').addEventListener('click', resetDraft);
}

(async function init() {
  initEvents();
  initTwitch();
  await loadData();
  renderAll();
  syncAdminRoute();
})();
