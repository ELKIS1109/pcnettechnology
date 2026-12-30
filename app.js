'use strict';

/* ===== Configuración ===== */
const TWITCH_CHANNEL = 'kratos07m';
const COUNT_KEY = 'pcnet.descargas';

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

/* ===== Estado ===== */
let data = { updatedAt: '', contacto: {}, noticias: [], productos: [], descargas: [] };
const ui = { newsCat: 'Todas', newsQuery: '', dlCat: 'Todas', dlQuery: '' };

function readCounts() {
  try { return JSON.parse(localStorage.getItem(COUNT_KEY)) || {}; } catch { return {}; }
}

/* ===== Carga de datos ===== */
async function loadData() {
  let fresh = null;
  try {
    const res = await fetch('data.json', { cache: 'no-cache' });
    if (res.ok) fresh = await res.json();
  } catch { /* sin servidor o sin conexión */ }
  const ok = isValidData(fresh);
  data = normalizeData(ok ? fresh : SEED);
  return ok;
}

/* ===== Render ===== */
// Sin imagen propia, la tarjeta usa la miniatura de YouTube.
function newsImage(n) {
  const yt = youtubeId(n.video);
  return safeUrl(n.imagen) || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '');
}

function mediaHtml(n) {
  const yt = youtubeId(n.video);
  if (yt) return `<iframe class="video" src="https://www.youtube-nocookie.com/embed/${yt}" title="Video de la noticia" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  if (isVideoFile(n.video)) return `<video class="video" src="${esc(safeUrl(n.video))}" controls preload="metadata"></video>`;
  return newsImage(n) ? `<img src="${esc(newsImage(n))}" alt="">` : '';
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
      ${newsImage(n) ? `<img src="${esc(newsImage(n))}" alt="" loading="lazy">` : ''}
      <div class="card-body">
        <div class="meta"><span class="tag">${esc(n.categoria)}</span><time>${esc(formatDate(n.fecha))}</time></div>
        <h3>${esc(n.titulo)}</h3>
        <p>${esc(n.resumen)}</p>
        <button class="btn btn-ghost btn-sm" data-read="${esc(n.id)}">${n.video ? '▶ Ver video' : 'Leer artículo'}</button>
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

const downloadCount = (d) => (Number(d.descargas) || 0) + (Number(readCounts()[d.id]) || 0);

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
    ${mediaHtml(n)}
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
    const counts = readCounts();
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

  const modal = $('#modal');
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) modal.close(); });
  // Al cerrar el artículo se vacía el contenido para que el video deje de sonar.
  modal.addEventListener('close', () => { $('#modalBody').innerHTML = ''; });
}

(async function init() {
  initEvents();
  initTwitch();
  await loadData();
  renderAll();
})();
