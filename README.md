# ODD Distribuciones, sitio web

Sitio estático (HTML, CSS y JS sin dependencias) para ODD Distribuciones, distribuidora de productos de higiene profesional en Rivadavia, San Juan.

## Estructura
- `index.html`: home
- `catalogo.html`: catálogo con lista de consulta que se envía por WhatsApp
- `404.html`: página de error
- `css/styles.css`, `js/main.js`
- `vercel.json`: URLs limpias y cabeceras de seguridad

## Cambiar el número de WhatsApp
Editá `data-wa="5492644607864"` en la etiqueta `<body>` de cada página (formato internacional sin `+`).

## Desarrollo local
```bash
python3 -m http.server 8000
```
Abrí http://localhost:8000/index.html. Las URLs limpias (`/catalogo`) solo funcionan en Vercel.

## Entrada por escenas (home)
La home abre con 6 escenas que avanzan con el scroll (`.intro` en `index.html`, lógica en `js/intro.js`).
Cada escena tiene un dibujo SVG dentro de `<div class="vis">`. Para usar imágenes reales o generadas
(por ejemplo con Higgsfield), reemplazá el `<svg>…</svg>` de esa escena por:

```html
<img src="/img/escena-01.jpg" alt="" width="1200" height="1200" loading="lazy">
```

Recomendado: imágenes cuadradas de 1200 px, fondo azul oscuro, en JPEG o WebP de menos de 250 KB.
Con movimiento reducido activado en el sistema, las escenas se muestran apiladas y sin animación.

Los pendientes de contenido están en `PENDIENTES.md`.
