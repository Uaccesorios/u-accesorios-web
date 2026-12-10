# Ü Accesorios · Web

Web de venta de equipos y servicio técnico de Ü Accesorios (Los Olivos 2943, Granadero Baigorria).

## Dónde está publicada

- Web: https://u-accesorios-web.u-accesorios10.workers.dev
- Código: https://github.com/eliiandelvalle-svg/u-accesorios-web (rama `main`)
- Cada cambio que se guarda en `main` se publica solo en Netlify en 1 o 2 minutos.

## Guías

- **MANTENIMIENTO.md**: cómo cambiar precios, fotos y textos, y cómo funciona el dólar automático.
- **PUBLICAR.md**: cómo subirla a Netlify como sitio nuevo y conectar un dominio propio.

## Qué hay en cada carpeta

| Carpeta | Qué es | ¿La tocás? |
|---|---|---|
| `data/` | Equipos, módulos, accesorios y datos del local | **Sí**, para cambiar precios y textos |
| `assets/img/` | Fotos de productos y módulos | **Sí**, para cambiar fotos |
| `src/` | Diseño y secciones de la página | No |
| `scripts/` | Dólar y controles antes de publicar | No |
| `netlify/` | Actualización diaria del dólar | No |
| `public/` | Ícono e imagen para compartir por WhatsApp | No |
| `referencia/` | Prototipo original y capturas | No (solo referencia) |

## Para quien programe

- Astro (sitio estático) con CSS propio. El único JavaScript del navegador está en `src/scripts/app.ts`.
- `npm install` y después `npm run dev` para trabajar, o `npm run build` para generar `dist/`.
- `npm run build` hace tres cosas: busca el dólar (`scripts/dolar.mjs`), genera el sitio y lo revisa (`scripts/verificar.mjs`). Si la revisión encuentra precios en cero, datos mayoristas o textos prohibidos, frena la publicación.
- Dólar: la función programada `netlify/functions/dolar-diario.mts` (lunes a viernes) guarda la cotización validada en Netlify Blobs. `netlify/functions/dolar.mts` la sirve en `/api/dolar`, con caché de 30 minutos en la red de Netlify. La página trae grabada la cotización del momento de la publicación y, si en `/api/dolar` hay una más nueva, recalcula los precios convertidos (`[data-conv]`).
- Variable `DOLAR_OFFLINE=1` para compilar sin buscar la cotización.
