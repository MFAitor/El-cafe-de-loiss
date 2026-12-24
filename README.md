# El café de Loiss

Web estática de una churrería: página de presentación y carta digital en `/carta/`.

Todavía no hay textos ni productos reales. La estructura ya se puede publicar en Cloudflare Pages.

## Verla en local

Hace falta un servidor local. Abrir el HTML con doble clic no funciona: el navegador bloquea los módulos de JavaScript en `file://`.

```bash
python3 -m http.server 8080
```

- Inicio: http://localhost:8080/
- Carta, la dirección del código QR: http://localhost:8080/carta/

Python solo sirve los archivos. No compila los estilos.

## Estilos

Tailwind está en `src/input.css`. El navegador usa el CSS ya generado en `assets/css/styles.css`.

Cuando cambies clases en el HTML o en el JavaScript, vuelve a generar el CSS. Para eso hace falta Node.js 20 o superior:

```bash
npm install
npm run build
```

`npm run dev` regenera el CSS cada vez que guardas un cambio. Déjalo en una terminal y el servidor de Python en otra. Recarga el navegador para verlo.

## Carta

Los productos se editan solo en `data/productos.js`. La página lee esa lista, oculta los que tienen `disponible: false` y agrupa el resto por `categoria`.

Un producto sin `imagen` (o con `null` o `""`) se muestra como ficha de texto, sin hueco de foto. El precio es un número en euros: `1.5` se muestra como `1,50 €`.

Guarda el archivo y recarga el navegador. No hay panel de administración.

## Cloudflare Pages

En el panel: **Workers & Pages → Create → Pages → Connect to Git**.

| Ajuste | Valor |
| --- | --- |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Node.js | 22, mediante el archivo `.node-version` |

`npm run build` compila el CSS y copia la web a `dist/`. Pages publica solo esa carpeta. `node_modules`, `src/` y `resources/` no forman parte del sitio.

`index.html` está en la raíz del repositorio y es la página de inicio. `carta/index.html` responde en `/carta/`. Esa es la URL permanente del QR. Pages redirige `/carta/index.html` a `/carta/`.

El archivo `404.html` evita que una ruta inexistente cargue la página de inicio.
