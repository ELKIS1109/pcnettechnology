# PC Net Technology

Sitio web estático (HTML + CSS + JS puro, sin frameworks ni build step) para
**PC Net Technology**: tecnología, educación digital, gaming, streaming,
noticias, eventos y descargas.

```
pcnet/
├── index.html          → Inicio (hero, tarjetas, noticias/eventos con filtros)
├── streaming.html       → Streaming en vivo (embed de Twitch)
├── descargas.html       → Portal de descargas por categoría
├── admin.html            → Panel administrativo (/admin)
├── css/
│   ├── style.css         → Estilos generales del sitio
│   └── admin.css         → Estilos del panel administrativo
├── js/
│   ├── data.js            → Capa de datos (contenido semilla + almacenamiento)
│   ├── main.js            → Comportamiento compartido (menú, animaciones, etc.)
│   └── admin.js            → Lógica del panel (login, CRUD)
└── images/
    ├── logo-los-santos.png
    └── logo-pcnet.png
```

## 1. Cómo ver el sitio localmente

No necesitas instalar nada especial, pero los navegadores bloquean algunas
funciones (como `localStorage`) si abres el archivo con doble clic
(`file://`). Lo más simple es levantar un servidor local:

```bash
cd pcnet
python3 -m http.server 8080
```

Y abre `http://localhost:8080` en tu navegador.

## 2. Cómo entrar al panel administrativo

Ve a `/admin.html` (o `/admin/` si tu hosting reescribe rutas) e inicia
sesión con:

- **Usuario:** `admin`
- **Contraseña:** `pcnet2026`

Cámbialas antes de publicar el sitio, editando las constantes `ADMIN_USER`
y `ADMIN_PASS` al inicio de `js/admin.js`.

## 3. Muy importante: cómo funciona el contenido dinámico ahora mismo

Para que el panel funcionara **de inmediato, sin backend ni base de datos**,
el CMS de noticias, eventos, descargas y streaming usa `localStorage`, que
es un almacenamiento **dentro del navegador de cada persona**.

Esto significa:

- ✅ Puedes agregar/editar/eliminar noticias, eventos, descargas y la
  configuración de streaming desde `/admin`, y verás los cambios reflejados
  al instante en Inicio, Streaming y Descargas.
- ⚠️ Esos cambios **solo se guardan en tu propio navegador**. Si abres el
  sitio en otro dispositivo, o si otro visitante entra desde su casa, verá
  el contenido original (el "seed" definido en `js/data.js`), no tus
  ediciones.
- ⚠️ El login del panel también es una verificación hecha en el navegador
  (JavaScript), no una autenticación real de servidor. Es útil para
  organizar el contenido y previsualizar el panel, pero no es seguridad de
  nivel producción.

Esto es una limitación real de cualquier sitio 100% estático (HTML/CSS/JS
sin servidor): no hay una base de datos compartida a la que todos los
visitantes y el panel se conecten. Como pediste subir esto a GitHub o a un
NAS, aquí tienes las dos rutas más razonables para pasar a un sistema
realmente dinámico y compartido:

### Opción A — Base de datos gratuita en la nube (recomendada si usas GitHub Pages)

GitHub Pages solo sirve archivos estáticos (no puede ejecutar PHP, Node,
etc.), así que si el sitio vive ahí, necesitas una base de datos externa:

1. Crea un proyecto gratuito en **Supabase** o **Firebase**.
2. Crea las tablas/colecciones: `news`, `events`, `gallery`, `downloads`,
   `streaming`, `categories`, `users`.
3. En `js/data.js`, reemplaza las funciones `getNews`, `saveNews`,
   `getDownloads`, `saveDownloads`, `getStreaming`, `saveStreaming` por
   llamadas `fetch()` a la API de Supabase/Firebase en vez de
   `localStorage`.
4. Protege la escritura (crear/editar/eliminar) con la autenticación que
   ofrece el propio servicio (Supabase Auth / Firebase Auth), en vez del
   login simulado de `js/admin.js`.

### Opción B — Backend propio en tu NAS

Si tu NAS soporta **PHP + MySQL/MariaDB** (común en Synology/QNAP vía Web
Station), puedes:

1. Crear una base de datos con las tablas listadas arriba.
2. Escribir un pequeño API en PHP (o Node.js si tu NAS lo soporta) con
   endpoints como `GET/POST /api/news`, `GET/POST /api/downloads`, etc.
3. Cambiar `js/data.js` para que en vez de `localStorage` haga `fetch()` a
   esos endpoints.
4. Mover el login a una sesión real de servidor (PHP sessions, tokens JWT,
   etc.) en vez de la comprobación en el navegador.

En ambos casos, el resto del sitio (HTML, CSS, animaciones, estructura de
páginas) **no necesita cambiar** — solo la forma en que `data.js` obtiene y
guarda la información.

## 4. Desplegar en GitHub Pages

1. Crea un repositorio y sube el contenido de esta carpeta a la raíz (o a
   `/docs` si prefieres).
2. En **Settings → Pages**, elige la rama y carpeta donde está el sitio.
3. Espera unos minutos: GitHub te dará una URL tipo
   `https://tuusuario.github.io/tu-repo/`.
4. **Twitch embed:** el reproductor ya calcula automáticamente el
   `parent` correcto usando el dominio real donde cargue la página
   (`location.hostname`), así que funcionará tanto en local como en GitHub
   Pages o tu NAS sin tocar código.

## 5. Desplegar en un NAS

1. Copia toda la carpeta `pcnet/` a la carpeta pública de tu servidor web
   (por ejemplo, `web` en Synology con Web Station, o el `htdocs` de tu
   NAS).
2. Asegúrate de que el NAS sirva archivos estáticos por HTTP(S) en el
   puerto que prefieras.
3. Si quieres HTTPS (recomendado, sobre todo porque el embed de Twitch lo
   pide), configura un certificado (Let's Encrypt suele estar integrado en
   Synology/QNAP).

## 6. Logos

El encabezado y el footer ya usan los **tres logos** que proporcionaste:

- `images/logo-los-santos.png` — Los Santos Gamer Team
- `images/logo-pcnet.png` — PC Net Technology (centrado, ligeramente más
  grande, como pediste)
- `images/logo-patriots.png` — Patriots Team

## 7. Cómo actualizar la página (noticias, eventos, descargas, imágenes) cada mes

Como el sitio es estático (sin base de datos compartida — ver sección 3),
la forma de que un cambio se vea para **todos** tus visitantes es editando
los archivos y volviendo a subirlos a GitHub (o a tu NAS). Hay dos formas
de hacerlo, de más simple a más cómoda:

### A. Edición directa del código (la más simple, sin usar /admin)

1. Abre `js/data.js` en cualquier editor de texto (o directamente en GitHub,
   con el lápiz ✎ para editar el archivo).
2. Dentro de `PCNET_SEED`, agrega un nuevo objeto al arreglo `news` (para
   noticias/eventos) o `downloads` (para archivos), siguiendo el mismo
   formato que los que ya existen. Ejemplo para una noticia nueva:
   ```js
   {
     id: 'n7',
     title: 'Tu título aquí',
     category: 'Tecnología', // o Gaming, Educación, Eventos, Noticias
     date: '2026-09-01',
     image: 'images/mi-foto.png', // opcional, o deja '' para usar un ícono
     excerpt: 'Descripción breve de la noticia.',
     icon: '📰'
   },
   ```
3. Si usas una imagen nueva, súbela dentro de la carpeta `images/` con el
   mismo nombre que pusiste en `image`.
4. Sube (`commit`) los archivos modificados a GitHub. En un par de minutos
   el cambio se refleja en tu sitio publicado, para todos.

### B. Usando el panel /admin como "borrador" y luego publicando

Esta opción es más cómoda si prefieres formularios en vez de editar código
a mano:

1. Entra a `/admin.html` en tu propia computadora (localmente o en el
   sitio ya publicado) y agrega/edita noticias, eventos o descargas con
   los formularios normalmente.
2. Ve a **Dashboard** y haz clic en **"Generar código actualizado"**. Esto
   arma un bloque de código con todo tu contenido actual.
3. Haz clic en **"Copiar al portapapeles"**.
4. Abre `js/data.js`, busca la línea que empieza con
   `const PCNET_SEED = {...}` y reemplaza **todo ese bloque** (desde
   `const PCNET_SEED = {` hasta el `};` que lo cierra) por lo que acabas
   de copiar.
5. Si agregaste imágenes nuevas, súbelas también a `images/`.
6. Sube (`commit`) los archivos a GitHub/tu NAS. Ahora sí, el contenido
   que armaste en el panel queda visible para todos los visitantes.

> En ambos casos, el paso que realmente "publica" el cambio es subir el
> archivo a GitHub — el panel `/admin` por sí solo, sin este paso, sigue
> siendo solo una vista previa local (ver sección 3).

## 8. Qué falta si quieres el sistema 100% como en el brief original

El pedido original incluía un sistema con base de datos completa,
subida real de archivos e imágenes desde el panel, y autenticación de
servidor — cosas que, por definición, no puede hacer un sitio 100%
estático sin servidor. Este proyecto entrega:

- ✅ Todas las páginas y su diseño, animaciones y responsive.
- ✅ Embed de Twitch funcional y configurable.
- ✅ Portal de descargas con categorías, tarjetas y filtros.
- ✅ Galería de noticias/eventos con filtros por categoría.
- ✅ Panel `/admin` funcional con login y CRUD completo (usando
  almacenamiento local del navegador).
- ⚠️ Persistencia **compartida** entre visitantes/dispositivos y subida
  real de archivos: requieren conectar la Opción A o B de la sección 3.
