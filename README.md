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

Los pendientes de contenido están en `PENDIENTES.md`.
