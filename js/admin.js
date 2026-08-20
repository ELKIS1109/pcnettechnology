/* =========================================================
   PC NET TECHNOLOGY — admin panel logic
   -----------------------------------------------------------
   Client-side only demo auth: a fixed user/pass checked in the
   browser and a session flag in localStorage. This keeps the
   panel usable with zero setup, but it is NOT real security —
   anyone who reads this file can see the credentials. Treat
   /admin as a content-preview tool, not a protected system,
   until it's backed by a real server-side login. See README.md.
   ========================================================= */

const ADMIN_USER = 'admin';
const ADMIN_PASS = 'pcnet2026';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

document.addEventListener('DOMContentLoaded', () => {
  initAuth();
});

/* ---------------- AUTH ---------------- */
function initAuth(){
  const loginShell = $('#loginShell');
  const adminShell = $('#adminShell');

  if(localStorage.getItem(PCNET_KEYS.auth) === 'true'){
    loginShell.style.display = 'none';
    adminShell.style.display = 'flex';
    bootAdmin();
    return;
  }

  $('#loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = $('#loginUser').value.trim();
    const pass = $('#loginPass').value;
    const err = $('#loginError');
    if(user === ADMIN_USER && pass === ADMIN_PASS){
      localStorage.setItem(PCNET_KEYS.auth, 'true');
      loginShell.style.display = 'none';
      adminShell.style.display = 'flex';
      bootAdmin();
    }else{
      err.classList.add('show');
    }
  });
}

function bootAdmin(){
  initSidebarNav();
  refreshDashboard();
  refreshNewsTable();
  refreshEventsTable();
  refreshDownloadsTable();
  loadStreamingSettings();
  wireNewsModal();
  wireDownloadModal();
  wireStreamingForms();
  wireExport();

  $('#logoutBtn').addEventListener('click', () => {
    localStorage.removeItem(PCNET_KEYS.auth);
    location.reload();
  });
}

/* ---------------- SIDEBAR NAV ---------------- */
function initSidebarNav(){
  $$('.admin-nav a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      $$('.admin-nav a').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      $$('.admin-panel').forEach(p => p.classList.remove('active'));
      $('#panel-' + link.dataset.panel).classList.add('active');
    });
  });
}

/* ---------------- DASHBOARD ---------------- */
function refreshDashboard(){
  const news = PCNetStore.getNews();
  const downloads = PCNetStore.getDownloads();
  const streaming = PCNetStore.getStreaming();
  $('#statNews').textContent = news.filter(n => n.category !== 'Eventos').length;
  $('#statEvents').textContent = news.filter(n => n.category === 'Eventos').length;
  $('#statDownloads').textContent = downloads.length;
  $('#statUpcoming').textContent = (streaming.upcoming || []).length;
  $('#dashChannel').textContent = streaming.channel || '—';
}

/* ---------------- NEWS TABLE ---------------- */
function refreshNewsTable(){
  const tbody = $('#newsTableBody');
  const items = PCNetStore.getNews().filter(n => n.category !== 'Eventos')
    .slice().sort((a,b) => a.date < b.date ? 1 : -1);
  tbody.innerHTML = items.length ? items.map(n => `
    <tr>
      <td>${pcnetEscape(n.title)}</td>
      <td><span class="tag-pill">${pcnetEscape(n.category)}</span></td>
      <td>${pcnetFormatDate(n.date)}</td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" data-edit-news="${n.id}" title="Editar">✎</button>
          <button class="icon-btn danger" data-del-news="${n.id}" title="Eliminar">🗑</button>
        </div>
      </td>
    </tr>`).join('') : `<tr><td colspan="4" style="text-align:center;color:var(--dimmer);padding:30px;">Sin publicaciones todavía.</td></tr>`;

  tbody.querySelectorAll('[data-edit-news]').forEach(b => b.addEventListener('click', () => openNewsModal(b.dataset.editNews)));
  tbody.querySelectorAll('[data-del-news]').forEach(b => b.addEventListener('click', () => deleteNews(b.dataset.delNews)));
}

/* ---------------- EVENTS TABLE (category = Eventos) ---------------- */
function refreshEventsTable(){
  const tbody = $('#eventsTableBody');
  const items = PCNetStore.getNews().filter(n => n.category === 'Eventos')
    .slice().sort((a,b) => a.date < b.date ? 1 : -1);
  tbody.innerHTML = items.length ? items.map(n => `
    <tr>
      <td>${pcnetEscape(n.title)}</td>
      <td>${pcnetFormatDate(n.date)}</td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" data-edit-news="${n.id}" title="Editar">✎</button>
          <button class="icon-btn danger" data-del-news="${n.id}" title="Eliminar">🗑</button>
        </div>
      </td>
    </tr>`).join('') : `<tr><td colspan="3" style="text-align:center;color:var(--dimmer);padding:30px;">Sin eventos todavía.</td></tr>`;

  tbody.querySelectorAll('[data-edit-news]').forEach(b => b.addEventListener('click', () => openNewsModal(b.dataset.editNews)));
  tbody.querySelectorAll('[data-del-news]').forEach(b => b.addEventListener('click', () => deleteNews(b.dataset.delNews)));
}

function deleteNews(id){
  if(!confirm('¿Eliminar esta publicación? Esta acción no se puede deshacer.')) return;
  const items = PCNetStore.getNews().filter(n => n.id !== id);
  PCNetStore.saveNews(items);
  refreshNewsTable(); refreshEventsTable(); refreshDashboard();
}

/* ---------------- NEWS / EVENT MODAL ---------------- */
function wireNewsModal(){
  $('#addNewsBtn').addEventListener('click', () => openNewsModal(null, 'Tecnología'));
  $('#addEventBtn').addEventListener('click', () => openNewsModal(null, 'Eventos'));
  $('#newsCancel').addEventListener('click', closeNewsModal);

  $('#newsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('#newsId').value;
    const items = PCNetStore.getNews();
    const payload = {
      title: $('#newsTitle').value.trim(),
      category: $('#newsCategory').value,
      date: $('#newsDate').value,
      icon: $('#newsIcon').value.trim() || '📰',
      image: $('#newsImage').value.trim(),
      excerpt: $('#newsExcerpt').value.trim()
    };
    if(id){
      const idx = items.findIndex(n => n.id === id);
      if(idx > -1) items[idx] = { ...items[idx], ...payload };
    }else{
      items.push({ id: PCNetStore.uid('n'), ...payload });
    }
    PCNetStore.saveNews(items);
    closeNewsModal();
    refreshNewsTable(); refreshEventsTable(); refreshDashboard();
  });
}

function openNewsModal(id, defaultCategory){
  const modal = $('#newsModal');
  modal.classList.add('open');
  if(id){
    const item = PCNetStore.getNews().find(n => n.id === id);
    $('#newsModalTitle').textContent = 'Editar publicación';
    $('#newsId').value = item.id;
    $('#newsTitle').value = item.title;
    $('#newsCategory').value = item.category;
    $('#newsDate').value = item.date;
    $('#newsIcon').value = item.icon || '';
    $('#newsImage').value = item.image || '';
    $('#newsExcerpt').value = item.excerpt;
  }else{
    $('#newsModalTitle').textContent = 'Nueva publicación';
    $('#newsForm').reset();
    $('#newsId').value = '';
    $('#newsCategory').value = defaultCategory || 'Tecnología';
    $('#newsDate').value = new Date().toISOString().slice(0,10);
  }
}
function closeNewsModal(){ $('#newsModal').classList.remove('open'); }

/* ---------------- DOWNLOADS TABLE ---------------- */
function refreshDownloadsTable(){
  const tbody = $('#downloadsTableBody');
  const items = PCNetStore.getDownloads();
  tbody.innerHTML = items.length ? items.map(d => `
    <tr>
      <td>${pcnetEscape(d.name)}</td>
      <td><span class="tag-pill">${pcnetEscape(d.category)}</span></td>
      <td>${pcnetEscape(d.version)}</td>
      <td>${pcnetEscape(d.size)}</td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" data-edit-dl="${d.id}" title="Editar">✎</button>
          <button class="icon-btn danger" data-del-dl="${d.id}" title="Eliminar">🗑</button>
        </div>
      </td>
    </tr>`).join('') : `<tr><td colspan="5" style="text-align:center;color:var(--dimmer);padding:30px;">Sin archivos todavía.</td></tr>`;

  tbody.querySelectorAll('[data-edit-dl]').forEach(b => b.addEventListener('click', () => openDownloadModal(b.dataset.editDl)));
  tbody.querySelectorAll('[data-del-dl]').forEach(b => b.addEventListener('click', () => deleteDownload(b.dataset.delDl)));
}

function deleteDownload(id){
  if(!confirm('¿Eliminar este archivo? Esta acción no se puede deshacer.')) return;
  const items = PCNetStore.getDownloads().filter(d => d.id !== id);
  PCNetStore.saveDownloads(items);
  refreshDownloadsTable(); refreshDashboard();
}

function wireDownloadModal(){
  $('#addDownloadBtn').addEventListener('click', () => openDownloadModal(null));
  $('#dlCancel').addEventListener('click', closeDownloadModal);

  $('#downloadForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = $('#dlId').value;
    const items = PCNetStore.getDownloads();
    const payload = {
      name: $('#dlName').value.trim(),
      category: $('#dlCategory').value,
      description: $('#dlDescription').value.trim(),
      version: $('#dlVersion').value.trim() || '1.0',
      size: $('#dlSize').value.trim() || '—',
      url: $('#dlUrl').value.trim() || '#',
      icon: $('#dlIcon').value.trim() || '📦',
      date: new Date().toISOString().slice(0,10)
    };
    if(id){
      const idx = items.findIndex(d => d.id === id);
      if(idx > -1) items[idx] = { ...items[idx], ...payload };
    }else{
      items.push({ id: PCNetStore.uid('d'), ...payload });
    }
    PCNetStore.saveDownloads(items);
    closeDownloadModal();
    refreshDownloadsTable(); refreshDashboard();
  });
}

function openDownloadModal(id){
  const modal = $('#downloadModal');
  modal.classList.add('open');
  if(id){
    const item = PCNetStore.getDownloads().find(d => d.id === id);
    $('#downloadModalTitle').textContent = 'Editar archivo';
    $('#dlId').value = item.id;
    $('#dlName').value = item.name;
    $('#dlCategory').value = item.category;
    $('#dlDescription').value = item.description;
    $('#dlVersion').value = item.version;
    $('#dlSize').value = item.size;
    $('#dlUrl').value = item.url;
    $('#dlIcon').value = item.icon || '';
  }else{
    $('#downloadModalTitle').textContent = 'Nuevo archivo';
    $('#downloadForm').reset();
    $('#dlId').value = '';
  }
}
function closeDownloadModal(){ $('#downloadModal').classList.remove('open'); }

/* ---------------- EXPORT (publish local edits permanently) ---------------- */
function wireExport(){
  $('#exportBtn').addEventListener('click', () => {
    const news = PCNetStore.getNews();
    const downloads = PCNetStore.getDownloads();
    const streaming = PCNetStore.getStreaming();

    const code =
`const PCNET_SEED = ${JSON.stringify({ news, downloads, streaming }, null, 2)};`;

    const box = $('#exportOutput');
    box.style.display = 'block';
    box.value = code;
    $('#copyExportBtn').style.display = 'inline-flex';
  });

  $('#copyExportBtn').addEventListener('click', async () => {
    const box = $('#exportOutput');
    box.select();
    try{
      await navigator.clipboard.writeText(box.value);
      alert('Copiado. Pega esto reemplazando el bloque "const PCNET_SEED = ..." en js/data.js, luego sube el archivo a GitHub/tu NAS.');
    }catch(e){
      alert('Selecciona el texto y cópialo manualmente (Ctrl+C).');
    }
  });
}

/* ---------------- STREAMING SETTINGS ---------------- */
function loadStreamingSettings(){
  const s = PCNetStore.getStreaming();
  $('#sChannel').value = s.channel || '';
  $('#sTitle').value = s.title || '';
  $('#sTagline').value = s.tagline || '';
  renderUpcomingRows(s.upcoming || []);
}

function renderUpcomingRows(list){
  const host = $('#upcomingRows');
  host.innerHTML = '';
  list.forEach(u => addUpcomingRow(u));
  if(!list.length) addUpcomingRow();
}

function addUpcomingRow(data){
  const host = $('#upcomingRows');
  const row = document.createElement('div');
  row.className = 'upcoming-row';
  const id = (data && data.id) || PCNetStore.uid('s');
  row.dataset.id = id;
  row.innerHTML = `
    <div class="field" style="margin-bottom:0;"><label>Día</label><input type="text" class="u-day" value="${pcnetEscape(data ? data.day : '')}" placeholder="Viernes"></div>
    <div class="field" style="margin-bottom:0;"><label>Hora</label><input type="text" class="u-time" value="${pcnetEscape(data ? data.time : '')}" placeholder="20:00"></div>
    <div class="field" style="margin-bottom:0;"><label>Descripción</label><input type="text" class="u-desc" value="${pcnetEscape(data ? data.game : '')}" placeholder="Ranked competitivo"></div>
    <button type="button" class="icon-btn danger u-remove" title="Quitar" style="align-self:flex-end;">🗑</button>
  `;
  row.querySelector('.u-remove').addEventListener('click', () => row.remove());
  host.appendChild(row);
}

function wireStreamingForms(){
  $('#streamSettingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = PCNetStore.getStreaming();
    s.channel = $('#sChannel').value.trim();
    s.title = $('#sTitle').value.trim();
    s.tagline = $('#sTagline').value.trim();
    PCNetStore.saveStreaming(s);
    refreshDashboard();
    alert('Configuración del canal guardada.');
  });

  $('#addUpcomingBtn').addEventListener('click', () => addUpcomingRow());

  $('#saveUpcomingBtn').addEventListener('click', () => {
    const rows = $$('#upcomingRows .upcoming-row');
    const upcoming = rows.map(r => ({
      id: r.dataset.id,
      day: r.querySelector('.u-day').value.trim(),
      time: r.querySelector('.u-time').value.trim(),
      game: r.querySelector('.u-desc').value.trim()
    })).filter(u => u.day || u.time || u.game);

    const s = PCNetStore.getStreaming();
    s.upcoming = upcoming;
    PCNetStore.saveStreaming(s);
    refreshDashboard();
    alert('Próximos streamings actualizados.');
  });
}
