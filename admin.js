'use strict';
// Administrador: lee y publica data.json directamente en el repositorio de GitHub.
// La clave (token) solo vive en la memoria de esta pestaña; no se guarda en ningún sitio.

const MAX_UPLOAD_MB = 25;
const FIELDS = {
  noticias: [
    ['titulo', 'Título', 'text', true], ['categoria', 'Categoría', NEWS_CATS], ['fecha', 'Fecha', 'date', true],
    ['resumen', 'Resumen', 'textarea', true], ['contenido', 'Artículo completo', 'textarea'], ['imagen', 'Imagen', 'image'],
    ['video', 'Video (enlace de YouTube o archivo .mp4)', 'text'],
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

const gh = { repo: '', branch: 'main', token: '', sha: '' };
const ui = { tab: 'noticias', editing: null, image: '' };
let data = null;
let dirty = false;

const message = (text) => { $('#adminStatus').textContent = text; };

/* ===== GitHub ===== */
async function github(path, options = {}, accept = 'application/vnd.github+json') {
  const res = await fetch(`https://api.github.com/repos/${gh.repo}${path}`, {
    cache: 'no-store', ...options, headers: { Accept: accept, Authorization: `Bearer ${gh.token}` },
  });
  if (!res.ok) throw Object.assign(new Error(res.statusText), { code: res.status });
  return accept.includes('raw') ? res.text() : res.json();
}

const explain = (error) => ({
  401: 'La clave no es válida o ya venció.',
  403: 'La clave no tiene permiso para escribir (Contents: Read and write).',
  404: 'No encontré ese repositorio, rama o carpeta, o la clave no tiene acceso.',
  409: 'El repositorio cambió mientras publicabas. Vuelve a intentarlo.',
  422: 'GitHub rechazó el cambio. Revisa el nombre de la rama.',
  PERMISSION: 'Esa clave no tiene permiso sobre este repositorio.',
  NO_DATA: 'No está data.json en la raíz de ese repositorio.',
}[error.code] || 'Revisa tu conexión e inténtalo de nuevo.');

// Devuelve la ficha (con su "sha") de un archivo del repositorio, o undefined si no existe.
async function findFile(folder, name) {
  try {
    const list = await github(`/contents/${folder}?ref=${encodeURIComponent(gh.branch)}`);
    return list.find((f) => f.name === name);
  } catch (error) {
    if (error.code === 404 && folder) return undefined;
    throw error;
  }
}

function toBase64(bytes) {
  let text = '';
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(text);
}

const putFile = (path, bytes, sha, note) => github(`/contents/${path}`, {
  method: 'PUT',
  body: JSON.stringify({ message: note, content: toBase64(bytes), branch: gh.branch, ...(sha && { sha }) }),
});

/* ===== Entrar y publicar ===== */
async function onLogin(event) {
  event.preventDefault();
  gh.repo = $('#repo').value.trim();
  gh.branch = $('#branch').value.trim() || 'main';
  gh.token = $('#token').value.trim();
  const status = $('#loginStatus');
  if (!/^[\w.-]+\/[\w.-]+$/.test(gh.repo)) { status.textContent = 'Escribe el repositorio como usuario/repositorio.'; return; }
  status.textContent = 'Comprobando…';
  try {
    const info = await github('');
    if (!info.permissions?.push) throw Object.assign(new Error(), { code: 'PERMISSION' });
    const file = await findFile('', 'data.json');
    if (!file) throw Object.assign(new Error(), { code: 'NO_DATA' });
    const parsed = JSON.parse(await github(`/git/blobs/${file.sha}`, {}, 'application/vnd.github.raw+json'));
    if (!isValidData(parsed)) throw Object.assign(new Error(), { code: 'NO_DATA' });
    data = normalizeData(parsed);
    gh.sha = file.sha;
    $('#token').value = '';
    $('#login').hidden = true;
    $('#panel').hidden = false;
    renderAdmin();
    showPending();
  } catch (error) {
    status.textContent = `No se pudo entrar. ${explain(error)}`;
  }
}

function showPending() {
  $('#pending').textContent = dirty ? '● Tienes cambios sin publicar.' : 'Todo está publicado.';
  $('#publishBtn').disabled = !dirty;
}

async function publish() {
  $('#publishBtn').disabled = true;
  message('Publicando…');
  try {
    const file = await findFile('', 'data.json');
    if (file && file.sha !== gh.sha && !confirm('data.json cambió en GitHub desde que entraste. ¿Reemplazarlo con lo que tienes aquí?')) {
      message('No se publicó. Recarga la página para ver la versión de GitHub.');
      showPending();
      return;
    }
    data.updatedAt = new Date().toISOString();
    const bytes = new TextEncoder().encode(JSON.stringify(data, null, 2));
    const result = await putFile('data.json', bytes, file?.sha, 'Actualizar contenido del sitio');
    gh.sha = result.content.sha;
    dirty = false;
    message('Publicado. En uno o dos minutos se verá en la web al recargar.');
  } catch (error) {
    message(`No se publicó. ${explain(error)} Tus cambios siguen aquí.`);
  }
  showPending();
}

// Sube un programa o documento a assets/docs/ y rellena el enlace y el tamaño.
async function onDocFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > MAX_UPLOAD_MB * 1048576) {
    message(`El archivo pasa de ${MAX_UPLOAD_MB} MB. Súbelo en GitHub → Releases y pega su enlace.`);
    event.target.value = '';
    return;
  }
  const name = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '-').replace(/^[._-]+/, '') || 'archivo';
  const form = $('#adminForm');
  const button = form.querySelector('.btn-primary');
  button.disabled = true;
  message(`Subiendo ${name}…`);
  try {
    const existing = await findFile('assets/docs', name);
    if (existing && !confirm(`Ya existe ${name} en la web. ¿Reemplazarlo?`)) {
      message('No se subió el archivo.');
    } else {
      await putFile(`assets/docs/${name}`, new Uint8Array(await file.arrayBuffer()), existing?.sha, `Subir ${name}`);
      form.elements.url.value = `assets/docs/${name}`;
      form.elements.tamano.value = file.size < 1048576 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1048576).toFixed(1)} MB`;
      message('Archivo subido. Completa los datos, guarda y pulsa "Publicar en la web".');
    }
  } catch (error) {
    message(`No se subió el archivo. ${explain(error)}`);
  }
  button.disabled = false;
}

/* ===== Formularios ===== */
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
  const input = `<label>${label}<input type="${type}" name="${key}" value="${esc(value)}" ${req}></label>`;
  return key === 'url' ? `<label>Subir programa o documento (máx. ${MAX_UPLOAD_MB} MB)<input type="file" id="docFile"></label>${input}` : input;
}

function renderAdmin() {
  renderChips($('#adminTabs'), Object.values(TAB_NAMES), TAB_NAMES[ui.tab], (name) => {
    ui.tab = Object.keys(TAB_NAMES).find((k) => TAB_NAMES[k] === name);
    ui.editing = null;
    message('');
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
  $('#docFile')?.addEventListener('change', onDocFile);
  $('#adminForm [name="imagen"]')?.addEventListener('input', (e) => showPreview(e.target.value.trim()));
}

function showPreview(src) {
  ui.image = src;
  const img = $('#preview');
  img.hidden = !safeUrl(src);
  if (!img.hidden) img.src = safeUrl(src);
}

// Reduce la imagen antes de convertirla a Base64 para que data.json no crezca demasiado.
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
    message('Imagen lista. Pulsa el botón de guardar.');
  } catch {
    message('No se pudo leer esa imagen. Prueba con PNG, JPG o WebP.');
  }
}

function changed(text) {
  dirty = true;
  renderAdmin();
  showPending();
  message(text);
}

function onSubmit(event) {
  event.preventDefault();
  const values = {};
  // Los selectores de archivo no tienen "name", así que no entran aquí.
  new FormData(event.target).forEach((v, k) => { values[k] = String(v).trim(); });

  if (ui.tab === 'contacto') {
    data.contacto = values;
    changed('Contacto guardado. Falta publicar.');
    return;
  }
  if ('imagen' in values) values.imagen = ui.image;
  if ('url' in values && !safeUrl(values.url)) {
    message('El enlace debe empezar con https:// o ser una ruta del sitio (ej. assets/docs/archivo.pdf).');
    return;
  }
  if (values.video && !youtubeId(values.video) && !isVideoFile(values.video)) {
    message('El video debe ser un enlace de YouTube o un archivo .mp4 / .webm.');
    return;
  }
  const list = data[ui.tab];
  const index = list.findIndex((x) => x.id === ui.editing);
  if (index >= 0) list[index] = { ...list[index], ...values };
  else list.push({ id: uid(), ...values });
  ui.editing = null;
  changed('Guardado. Falta publicar.');
}

function onListClick(event) {
  const { edit, del } = event.target.dataset;
  if (edit) {
    ui.editing = edit;
    renderAdmin();
    $('#adminForm').scrollIntoView({ block: 'nearest' });
  }
  if (del && confirm('¿Eliminar este elemento?')) {
    data[ui.tab] = data[ui.tab].filter((x) => x.id !== del);
    ui.editing = null;
    changed('Elemento eliminado. Falta publicar.');
  }
}

function backup() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  link.download = 'data.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

(function init() {
  // En GitHub Pages el repositorio se deduce de la dirección.
  if (location.hostname.endsWith('.github.io')) {
    const user = location.hostname.split('.')[0];
    const folder = location.pathname.split('/').filter((x) => x && !x.endsWith('.html'))[0];
    $('#repo').value = `${user}/${folder || location.hostname}`;
  }
  $('#login').addEventListener('submit', onLogin);
  $('#adminForm').addEventListener('submit', onSubmit);
  $('#adminList').addEventListener('click', onListClick);
  $('#publishBtn').addEventListener('click', publish);
  $('#backupBtn').addEventListener('click', backup);
  addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
})();
