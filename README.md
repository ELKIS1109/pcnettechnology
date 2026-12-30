# PC Net Technology (PC NET)

Sitio estático en HTML, CSS y JavaScript puro. Sin compilación.

## Estructura

```
index.html      Página (Inicio, Noticias, Productos, Descargas, Streaming)
styles.css      Estilos (modo oscuro, responsive)
app.js          Lógica, panel de administración y Twitch
data.json       Contenido publicado
assets/img/     Logo sin fondo, favicon e imágenes de ejemplo
assets/docs/    Archivos para descargar (PDF, etc.)
```

## Probar en tu equipo

No abras `index.html` con doble clic: así no se lee `data.json` ni carga Twitch. Usa un servidor local, por ejemplo la extensión **Live Server** de VS Code.

## Subir a GitHub Pages

1. Crea un repositorio público en github.com (por ejemplo `pcnet`).
2. **Add file → Upload files** y arrastra `index.html`, `styles.css`, `app.js`, `data.json` y la carpeta `assets`. Pulsa **Commit changes**.
3. **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, rama `main`, carpeta `/ (root)`. Guarda.
4. En unos minutos estará en `https://TU-USUARIO.github.io/pcnet/`.

## Twitch y dominio propio

No tienes que cambiar ninguna línea: `app.js` (función `initTwitch`) toma el dominio actual:

```js
const host = window.location.hostname;
```

Sirve igual en localhost, en `github.io` y en tu dominio. Twitch exige HTTPS fuera de localhost: en **Settings → Pages** escribe tu dominio en *Custom domain*, configura el DNS y activa **Enforce HTTPS**.

Para cambiar de canal, edita `TWITCH_CHANNEL` al inicio de `app.js` y los enlaces de Twitch en `index.html`.

## Publicar contenido

1. Abre el sitio y entra por **⚙ Administrar** (pie de página) o añade `#admin` a la dirección.
2. Agrega, edita o elimina noticias, productos, descargas y tus datos de **Contacto** (WhatsApp y correo).
3. Pulsa **Exportar JSON**.
4. En GitHub, sube ese `data.json` reemplazando el anterior (**Add file → Upload files**).

Notas:
- El panel no tiene contraseña. Cualquiera puede abrirlo, pero sus cambios solo se ven en su propio navegador; solo quien tenga acceso al repositorio puede publicarlos.
- Las imágenes subidas se reducen y se guardan en Base64 dentro de `data.json`. Si vas a tener muchas, súbelas a `assets/img/` y escribe la ruta en el campo de URL.
- Para ofrecer tus propios archivos, súbelos a `assets/docs/` y usa como enlace `assets/docs/nombre.pdf`.
- El contador de descargas es simulado: cuenta por navegador, no entre todos los visitantes.
- Los precios, productos, noticias y versiones incluidos son de ejemplo. Revísalos antes de publicar.
