# PC Net Technology (PC NET)

Sitio estático en HTML, CSS y JavaScript puro. Sin compilación.

## Estructura

```
index.html      Página (Inicio, Noticias, Productos, Descargas, Streaming)
styles.css      Estilos (modo oscuro, responsive)
admin.html      Administrador (publica en GitHub con tu clave)
admin.js        Lógica del administrador
common.js       Funciones compartidas
app.js          Lógica de la página pública y Twitch
data.json       Contenido publicado
assets/img/     Logo sin fondo, favicon e imágenes de ejemplo
assets/docs/    Archivos para descargar (PDF, etc.)
```

## Probar en tu equipo

No abras `index.html` con doble clic: así no se lee `data.json` ni carga Twitch. Usa un servidor local, por ejemplo la extensión **Live Server** de VS Code.

## Subir a GitHub Pages

1. Crea un repositorio público en github.com (por ejemplo `pcnet`).
2. **Add file → Upload files** y arrastra `index.html`, `styles.css`, `admin.html`, `common.js`, `app.js`, `admin.js`, `data.json` y la carpeta `assets`. Pulsa **Commit changes**.
3. **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, rama `main`, carpeta `/ (root)`. Guarda.
4. En unos minutos estará en `https://TU-USUARIO.github.io/pcnet/`.

## Twitch y dominio propio

No tienes que cambiar ninguna línea: `app.js` (función `initTwitch`) toma el dominio actual:

```js
const host = window.location.hostname;
```

Sirve igual en localhost, en `github.io` y en tu dominio. Twitch exige HTTPS fuera de localhost: en **Settings → Pages** escribe tu dominio en *Custom domain*, configura el DNS y activa **Enforce HTTPS**.

Para cambiar de canal, edita `TWITCH_CHANNEL` al inicio de `app.js` y los enlaces de Twitch en `index.html`.

## Publicar contenido (admin.html)

Abre `https://TU-USUARIO.github.io/TU-REPOSITORIO/admin.html`. La página pública no tiene ningún enlace hacia ella.

**La primera vez, crea tu clave:**
1. GitHub → *Settings → Developer settings → Fine-grained tokens → Generate new token*.
2. *Repository access*: solo el repositorio de esta web.
3. *Permissions → Repository permissions → Contents*: **Read and write**.
4. Copia la clave y guárdala en un lugar seguro. Cuando venza, crea otra.

**Cada vez que quieras actualizar:**
1. Entra en `admin.html` con tu clave.
2. Agrega, edita o elimina y guarda cada elemento.
3. Pulsa **Publicar en la web**. En uno o dos minutos se verá.

Cualquiera puede abrir `admin.html`, pero sin una clave con permiso sobre tu repositorio no puede entrar ni publicar. No compartas la clave ni la escribas en ningún archivo del sitio.

Notas:
- Programas y documentos de hasta 25 MB se suben desde la pestaña **Descargas**. Los mayores, en *Releases* de GitHub, y se pega el enlace.
- Videos: en la noticia, pega un enlace de YouTube en el campo **Video**.
- Las imágenes subidas se reducen y se guardan dentro de `data.json`.
- El contador de descargas es simulado: cuenta por navegador.
- Los precios, productos, noticias y versiones incluidos son de ejemplo. Revísalos antes de publicar.