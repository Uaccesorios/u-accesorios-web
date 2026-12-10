# Ü Accesorios · Web de accesorios y reparación de celulares

> Esta web es una copia de la web de Cell's Clinic adaptada a **Ü Accesorios** (mismo dueño, Elian). Datos del negocio: Instagram @u._accesorios (2da sucursal @uaccesorios.zn), WhatsApp 341 756-5273, Los Olivos 2943, Granadero Baigorria. Paleta negro `#111111` y amarillo `#ffd500`; logo: la "Ü" negra sobre pantalla amarilla. El resto de este brief viene de Cell's Clinic: donde hable de precios, productos u horario de Cell's Clinic, vale para Ü Accesorios solo hasta que Elian pase los suyos.

Este archivo es el brief del proyecto. Leelo completo antes de tocar código.
Todo lo que se publique va en **español de Argentina** (voseo: "consultá", "elegí", "vení").

---

## 1. El negocio

- **Nombre:** Ü Accesorios
- **Rubro:** servicio técnico de celulares (foco en iPhone) y venta de celulares (iPhone sellados, iPhone usados premium, Android nuevos) y accesorios.
- **Dirección:** Los Olivos 2943, Granadero Baigorria, Santa Fe, Argentina.
- **Horario:** lunes a viernes de 10 a 18 h (zona America/Argentina/Buenos_Aires). **No abre sábados.**
- **Clientes:** público y mayoristas (técnicos y otros locales).
- **Contacto principal:** WhatsApp (número PENDIENTE, ver sección 9).
- **Ya existe:** una lista de precios de reparaciones publicada en https://cellsclinic.netlify.app (los clientes la abren con un QR). Esta web nueva es un sitio aparte; no hay que romper ni pisar esa lista.

## 2. Objetivo

Convertir el prototipo de `referencia/prototipo.html` en una web profesional, rápida y fácil de mantener, lista para publicar en Netlify. Tiene que:

1. Verse y comportarse como el prototipo (identidad, secciones, interacciones), mejorado donde haga falta.
2. Leer los productos y precios de archivos de datos (no hardcodeados en el HTML), para que actualizar precios sea editar datos y volver a publicar.
3. Calcular pesos ↔ dólares con el dólar blue de Rosario del día, actualizado solo.
4. Andar perfecto en celular (la mayoría de los clientes entra desde el teléfono, muchas veces con datos móviles).
5. Estar optimizada para búsquedas locales ("servicio técnico iPhone Rosario", "cambio de módulo iPhone Rosario", "iPhone sellado Rosario").

## 3. Qué hay en esta carpeta

| Ruta | Qué es |
|---|---|
| `referencia/prototipo.html` | Prototipo funcional completo (un solo archivo, fotos embebidas en base64). Es la referencia visual y de comportamiento. Abrilo en el navegador. |
| `referencia/capturas/` | Capturas de página completa en escritorio (1280 px) y celular (390 px). |
| `data/config.json` | Datos del negocio, colores, tipografías, dólar, condiciones de pago, mensajes de WhatsApp, textos de la cinta, criterio de batería. |
| `data/equipos.json` | 25 equipos: iPhone sellados, iPhone usados premium y Android nuevos, con precio, etiquetas cortas, ficha técnica, colores y foto. |
| `data/modulos.json` | Precios de cambio de módulo (pantalla) del iPhone X al 16 Pro Max, por serie. |
| `data/accesorios.json` | Accesorios con precio. |
| `data/reparaciones.json` | Lista completa de reparaciones (13 servicios × modelos, 222 filas) de la lista QR actual. Hoy la web solo muestra módulos; queda disponible para sumar más servicios. |
| `assets/logo-cells-clinic.svg` | Logo vectorial (redibujado del original). Si aparece un original en alta, reemplazarlo. |
| `assets/img/` | Fotos de productos (ver sección 7 sobre derechos). |

## 4. Identidad visual

- **Colores:** amarillo `#ffc928` (secundario `#ffd21f`), azul marino `#14234a` (secundario `#1d3166`), fondo crema `#f4f1e8`, líneas `#e3dccb`, blanco.
- **Tipografías (Google Fonts):** Archivo Black (títulos), Russo One (marca "Ü ACCESORIOS"), Archivo (texto). Autoalojarlas o precargarlas para que no haya saltos.
- **Logo:** celular amarillo con contorno azul marino, línea de latido (electrocardiograma) cruzando la pantalla y estetoscopio saliendo del costado. "CELL'S" en amarillo y "CLINIC" en azul marino (o blanco sobre fondo oscuro).
- **Estilo elegido: "ploteado" / calcomanía de vinilo.** Títulos de sección como etiquetas amarillas levemente rotadas con borde blanco de corte; fondo del hero tipo mesa de corte cuadriculada; tarjetas que se "despegan" al pasar el mouse.
- **Movimiento (el dueño lo pidió; mantenerlo sutil):**
  - Latido del logo: la línea del ECG se dibuja y vuelve a latir.
  - Aparición suave de tarjetas al hacer scroll.
  - Tarjetas que se levantan en hover.
  - Cinta de anuncios amarilla que se desplaza (se pausa en hover).
  - Botón flotante de WhatsApp con pulso.
  - Presentación de entrada (el "plotter" recorta la calcomanía del logo), **solo la primera visita**, con botón "Saltar", menos de 3 s.
  - Reloj con aguja girando y pin que late en las tarjetas de ubicación/horario del hero.
  - Sello "Nuevo lanzamiento" que late en los iPhone 18.
  - **Todo se desactiva con `prefers-reduced-motion: reduce`.**

## 5. Estructura de la página (en orden)

1. **Barra superior (azul marino):** logo grande (ícono 64 px + "Ü ACCESORIOS" grande). Debajo, menú de 6 botones con ícono en círculo amarillo, repartidos parejo a todo el ancho: Equipos, Comparar, Reparaciones, Accesorios, Mayoristas, El local. En hover el botón se pone amarillo y el círculo azul. En celular quedan de a 2 por fila (evaluar si conviene un menú hamburguesa; el dueño lo dejó abierto). **No va el botón "Escribinos por WhatsApp" en la barra** (el dueño lo sacó; queda solo el flotante).
2. **Cinta de anuncios** amarilla (textos en `config.json`).
3. **Hero** (fondo mesa de corte): etiqueta "Servicio técnico · Venta de celulares", título "Tu celular, **en buenas manos.**" (la segunda línea en calcomanía amarilla), bajada, y botones:
   - **"Sacar turno para reparación"** y **"Sacar turno para comprar un equipo"**: blancos con borde amarillo, cada uno abre WhatsApp con su mensaje precargado (`config.json → whatsapp_mensajes`). **Solo van en el hero.**
   - "Ver equipos" y "Precios de reparación".
   - Dos tarjetas: "Dónde estamos · Los Olivos 2943, Granadero Baigorria" (abre Google Maps) y "Horario · Lunes a viernes · 10 a 18 h" con indicador en vivo **Abierto ahora / Cerrado ahora** calculado con la hora de Argentina.
   - A la derecha, la calcomanía grande del logo con la etiqueta "iPhone · Samsung · Motorola".
4. **Accesos rápidos:** Comprar un celular / Arreglar mi celular / Accesorios.
5. **Equipos:** chip con el dólar del día ("Dólar blue Rosario (venta): $ X · fecha"), pestañas **iPhone sellados / iPhone usados premium / Android nuevos**. Cada tarjeta:
   - Foto (o ilustración de caja para sellados sin foto; o espacio "Foto propia" para el resto).
   - Etiqueta de estado; sello "Caja cerrada con film" en sellados.
   - Marca, modelo, detalle (capacidad).
   - Selector de color (circulitos) cuando hay colores (17 Pro, 17 Pro Max, 18 Pro, 18 Pro Max).
   - Usados premium: chip amarillo "**Batería nueva al 100%**".
   - 3 etiquetas cortas con ícono (pantalla, chip, cámara / batería). **Información resumida, que no confunda al cliente** (pedido explícito del dueño).
   - Precio en **pesos y en dólares** (los dos renglones), condición ("contado", "desde").
   - Botones "Comparar" (agrega el equipo al comparador) y "Consultar" (WhatsApp).
   - iPhone 18 Pro y 18 Pro Max: borde amarillo y sello animado **"NUEVO LANZAMIENTO"**.
6. **Comparador "Compará equipos":** 3 selectores con los 25 equipos; tabla lado a lado con foto/ilustración, estado, precio en ambas monedas y filas con ícono: Estado, Memoria, Pantalla, Procesador, Cámara trasera, Cámara selfie, Batería, Carga, Red, Resistencia al agua. Scroll horizontal en celular. Nota al pie con la cotización y el criterio de batería.
7. **Cambio de módulo:** una tarjeta por modelo (X → 16 Pro Max) con foto del módulo, serie, modelo, precio en pesos y ≈ dólares. Esta sección reemplazó a la grilla general de reparaciones (el dueño la quitó). Nota: tarjeta +35%, precios pueden variar según el repuesto.
8. **Accesorios:** grilla con precio en pesos y ≈ dólares.
9. **Formas de pago** y bloque **Mayoristas** ("¿Tenés un local o sos técnico?" → pedir lista por WhatsApp). **Nunca mostrar precios mayoristas.**
10. **Vení al local:** dirección, horario, botón WhatsApp, "Cómo llegar", mapa embebido (PENDIENTE).
11. **Pie:** marca, rubro, dirección, horario, Instagram (PENDIENTE).
12. **Botón flotante de WhatsApp** (esquina inferior derecha), en toda la página.

## 6. Reglas de negocio (no negociables)

- **Precios mayoristas y costos jamás se publican.** Si se lee la planilla, usar solo la columna "Precio público".
- **iPhone cotizan en U$S; Android y reparaciones en pesos.** Siempre mostrar ambas monedas usando el **dólar blue de Rosario, venta**. Pesos redondeados a $ 1.000; dólares a entero. Aclarar que se toma la cotización del momento de la compra.
- **Pago con tarjeta: +35%.** Dólares solo cara grande y en perfecto estado.
- Los usados se llaman **"usados premium"** y salen con **batería nueva al 100%**.
- **Batería en el comparador:** mostrar "≈ X h de pantalla". Criterio en `config.json → bateria_horas_pantalla` (referencia del dueño: 15 Pro Max usado premium ≈ 8 h). **No escribir "batería alternativa" en ningún lado.**
- **Sin menciones a IA** en la web, el código visible, metadatos ni comentarios públicos.
- Horario: **lunes a viernes**, 10 a 18 h.
- Si un precio falta, mostrar "Consultar" (nunca $ 0).

## 7. Imágenes y derechos

- `modulo-serie-x.webp`: **foto propia del dueño** (confirmado). Se usa para X, Xr, Xs, Xs Max. El módulo del Xr es LCD y se ve distinto: idealmente reemplazar por una foto propia del Xr.
- `iphone-17-pro.jpg`, `iphone-17.jpg`, `iphone-air.jpg`, `iphone-18-pro.jpg`: las aportó el dueño, pero **parecen renders oficiales de Apple**. Apple solo autoriza sus imágenes a revendedores autorizados o prensa. Dejarlas funcionando, pero:
  - Hacer que reemplazarlas sea trivial (una entrada en `equipos.json`).
  - Dejar en el README de mantenimiento la recomendación de cambiarlas por fotos propias o por el kit de imágenes del proveedor.
  - **No descargar ni agregar imágenes de sitios de terceros por tu cuenta.**
- Los sellados sin foto (16, 16e, 15) usan una **ilustración propia de caja sellada** (SVG: caja azul marino en 3D, rayos amarillos, faja "SELLADO DE FÁBRICA", sello "NUEVO EN CAJA", color del equipo). Mantenerla como componente reutilizable.
- Usados y Android sin foto: espacio "Foto propia · modelo" hasta que el dueño saque fotos.
- Todas las fotos de producto en el mismo formato: 4:3, fondo blanco, equipo centrado con margen. Servir en WebP/AVIF con tamaños responsive y `loading="lazy"` (menos la primera pantalla).

## 8. Datos, precios y dólar

**Hoy:** los datos están en `data/*.json` (extraídos del prototipo y de la planilla del dueño).

**Fuente original:** Google Sheets "Caja diaria OFICIAL" (`1zYLCpcjyxc1_JhYc6y27OWfCjt3nu0PHWYTzx3ZE8iM`). Hojas relevantes:
- `Catálogo`: productos, accesorios y reparaciones. Usar solo "Precio público".
- `iPhone usados`, `iPhone sellado`: modelo, color, GB, precio U$S.
- `Equipos Multimarca`: Android (precio en pesos; algunos en U$S × cotización).
- `Lista público Multimarca`: módulos y pin de carga Motorola/Samsung (todavía no cargado en ninguna web).

Proponé y aplicá la forma más simple y robusta de mantener los datos. Opciones a evaluar (recomendá una):
1. Seguir con JSON en el repo y documentar cómo editarlos.
2. Que el build lea la planilla (publicada como CSV o vía API) y genere los JSON. Debe filtrar columnas: nunca costo ni mayorista.

**Dólar automático:** el valor de `config.json` es fijo ($ 1.561, cierre del 15/10/2026). Implementar actualización diaria (lunes a viernes) del **dólar blue venta de Rosario**, por ejemplo con una Netlify Scheduled Function que reconstruya el sitio o con fetch del lado del cliente y fallback al último valor conocido. Requisitos:
- Mostrar siempre la fecha de la cotización.
- Si la fuente falla o el valor cambia más de 15% respecto del anterior, no publicar y conservar el último valor (es la misma regla que ya usa el dueño para su lista de precios).
- No depender de una sola fuente sin fallback.

## 9. Pendientes (pedirle al dueño o dejar como placeholder visible en un solo lugar de configuración)

- [ ] **Número de WhatsApp** (afecta: turnos, Consultar, Mayoristas, flotante, Vení al local).
- [ ] **Precios de iPhone 18 Pro y 18 Pro Max** (hoy "Consultar").
- [ ] **Instagram** y **mapa** del local.
- [ ] **Colores disponibles** de 17, Air, 16, 16e, 15 (para sumar selector).
- [ ] **Dominio propio** (por ejemplo uaccesorios.com.ar). Hoy se publica en Netlify.
- [ ] Fotos propias de usados, Android, módulos 11 en adelante y módulo Xr.
- [ ] Serie 16 de módulos: no hay precio al público (16 y 16 Pro tienen solo mayorista; 16 Pro Max no figura). Plus (14/15/16 Plus) no están.
- [ ] Datos raros en la planilla, para que el dueño confirme:
  - iPhone 11 usado 128 GB a U$S 240 (más barato que el Xr; el de 256 GB figura U$S 450). Hoy no se muestra.
  - iPhone 15 usado 256 GB a U$S 1.010 (más caro que el 15 sellado).
  - Batería iPhone 15 a $ 15.000 y tapa iPhone 13 a $ 30.000 (en reparaciones.json).
  - Varios Glass/flex con precio público menor al mayorista.
- [ ] Specs a verificar con la caja: Redmi Note 15 Pro y Redmi 15C (se cargó versión 4G), Edge 60 Fusion (Dimensity 7300 vs 7400, 5.200 vs 5.500 mAh), Moto G56 (batería).
- [ ] iPhone 18 base: todavía no salió (se espera 2027). Opción: tarjeta "Próximamente" que junte interesados por WhatsApp.
- [ ] Nombre: Apple lo vende como "iPhone Air" (en datos figura "iPhone 17 Air"). Confirmar con el dueño.

## 10. Calidad técnica esperada

- **Stack sugerido:** Astro (sitio estático, componentes, datos JSON tipados) + CSS propio o Tailwind, desplegado en Netlify. Si proponés otro, justificá por qué es mejor para un negocio chico que no programa.
- **Rendimiento:** Lighthouse ≥ 90 en celular (rendimiento, accesibilidad, buenas prácticas, SEO). Sin frameworks pesados del lado del cliente; JS solo para pestañas, colores, comparador, abierto/cerrado e intro.
- **Accesibilidad:** contraste AA, foco visible, botones reales, `aria-pressed`/`role="tab"` correctos, textos alternativos, objetivos táctiles ≥ 44 px, `prefers-reduced-motion`.
- **SEO local:** `<title>` y description, Open Graph + imagen 1200×630 para WhatsApp, datos estructurados `LocalBusiness` / `MobilePhoneStore` (dirección, horario lunes a viernes 10–18, teléfono), `sitemap.xml`, `robots.txt`, URLs limpias.
- **Mantenimiento:** un `MANTENIMIENTO.md` en español simple para el dueño: cómo cambiar un precio, sumar un equipo, cambiar una foto, cambiar el texto de la cinta y publicar.
- **Despliegue:** Netlify, como sitio **separado** de cellsclinic.netlify.app. Documentar cómo conectar el dominio propio.
- Opcional: analítica sin cookies (por ejemplo Netlify Analytics o Plausible) y contador de clics en "Sacar turno".

## 11. Criterios de aceptación

- [ ] Visualmente fiel al prototipo (comparar con `referencia/capturas/`), sin regresiones en celular de 360–414 px.
- [ ] Pestañas, selector de color, comparador, botones "Comparar", turnos por WhatsApp y abierto/cerrado funcionan.
- [ ] Ningún precio mayorista ni costo en el HTML, en los JSON publicados ni en el bundle.
- [ ] Pesos y dólares correctos con la cotización vigente; fecha visible.
- [ ] Ninguna mención a IA ni a "batería alternativa".
- [ ] Lighthouse móvil ≥ 90 en las 4 categorías.
- [ ] `MANTENIMIENTO.md` escrito y probado.
