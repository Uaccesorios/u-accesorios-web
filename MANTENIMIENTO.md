# Cómo mantener la web de Ü Accesorios

Esta guía es para cambiar precios, fotos y textos **sin saber programar**.
Todo se hace desde el navegador, en GitHub. Cuando guardás un cambio, Netlify vuelve a publicar la web sola en 1 o 2 minutos.

---

## 1. Cómo está armada

La web lee todo de unos archivos de datos. Vos solo tocás estos archivos:

| Qué querés cambiar | Archivo |
|---|---|
| Precios, datos y fotos de los celulares | `data/equipos.json` |
| Precios de cambio de módulo | `data/modulos.json` |
| Accesorios | `data/accesorios.json` |
| WhatsApp, Instagram, textos de la cinta amarilla, formas de pago, mensajes de WhatsApp | `data/config.json` |
| Fotos | carpeta `assets/img/` |

El resto de las carpetas (`src`, `scripts`, `netlify`) son el diseño y el funcionamiento. No hace falta tocarlas.

## 2. Cómo editar un archivo (siempre igual)

1. Entrá a tu repositorio en **github.com** (por ejemplo `github.com/tu-usuario/u-accesorios-web`).
2. Abrí la carpeta `data` y hacé clic en el archivo (por ejemplo `equipos.json`).
3. Tocá el **lápiz** ✏️ (arriba a la derecha, "Edit this file").
4. Hacé el cambio.
5. Tocá el botón verde **Commit changes…** y de nuevo **Commit changes**.
6. Listo. En 1 o 2 minutos la web ya muestra el cambio.

> **Ojo con las comas y las comillas.** Los archivos `.json` son estrictos:
> - Los textos van entre comillas dobles: `"iPhone 15"`.
> - Los números van **sin** comillas y **sin** puntos de miles: `707000` (no `"707.000"`).
> - Entre un dato y el siguiente va una coma, pero **después del último no**.
>
> Si te equivocás, la web no se rompe: Netlify no publica el cambio y sigue mostrando la versión anterior. En Netlify vas a ver el aviso "Failed" en rojo. Volvé al archivo y revisá la línea que cambiaste.

## 3. Cambiar un precio

### Un celular (`data/equipos.json`)

Buscá el modelo (con **Ctrl+F** o, en el celular, "Buscar en la página") y cambiá el número de `"valor"`:

```json
"precio": { "moneda": "USD", "valor": 1020, "texto": "U$S 1.020", "condicion": "contado" },
```

- **iPhone:** `"moneda": "USD"` y el valor en dólares. La web calcula los pesos sola con el dólar del día.
- **Android:** `"moneda": "ARS"` y el valor en pesos (sin puntos). La web calcula los dólares sola.
- `"condicion"`: lo que aparece debajo del precio (`"contado"`, `"desde"`).
- `"texto"` es solo una ayuda para leer el archivo; la web usa `"valor"`.

**Para mostrar "Consultar"** (por ejemplo, para los iPhone 18 hasta tener precio):

```json
"precio": { "moneda": null, "valor": null, "texto": "Consultar", "condicion": "precio a confirmar" },
```

La web **nunca** muestra $ 0: si falta el precio, aparece "Consultar".

### Un módulo (`data/modulos.json`)

```json
{ "serie": "Serie 13", "modelo": "iPhone 13", "precio_ars": 222000, "texto": "$ 222.000", "foto": null },
```

Cambiá `"precio_ars"` (pesos, sin puntos). Para "Consultar", poné `"precio_ars": null`.

### Un accesorio (`data/accesorios.json`)

```json
{ "nombre": "Vidrio templado", "precio_ars": 12000, "texto": "$ 12.000" },
```

Si el `"texto"` empieza con `desde`, la web muestra "desde" arriba del precio.

> ⚠️ **Nunca cargues precios mayoristas ni costos** en estos archivos: todo lo que está acá es público.
> Por las dudas, antes de publicar la web revisa sola que no haya datos de ese tipo, precios en cero ni textos prohibidos. Si encuentra algo, no publica.

## 4. Sumar, ocultar o quitar un equipo

**Sumar:** en `data/equipos.json`, copiá un equipo parecido completo, desde la `{` hasta la `},`, y pegalo debajo. Después cambiá:

- `"id"`: un nombre único, sin espacios ni tildes (ej. `"usados-iphone-12"`).
- `"categoria"`: `"iphone-sellado"`, `"iphone-usado-premium"` o `"android-nuevo"`. Define en qué pestaña aparece.
- `"modelo"`, `"detalle"` (capacidad), `"precio"`.
- `"etiquetas_cortas"`: las 3 etiquetas de la tarjeta. Cortas, para no confundir al cliente.
- `"ficha"`: los datos del comparador.
- `"bateria_nueva_100": true` en los usados premium (muestra el chip amarillo).
- `"nuevo_lanzamiento": true` agrega el sello "NUEVO LANZAMIENTO" y el borde amarillo.

**Ocultar un rato** (por ejemplo, sin stock): agregá `"mostrar": false,` dentro del equipo. Para que vuelva a aparecer, borrá esa línea.

**Quitar:** borrá el bloque completo del equipo, desde la `{` hasta la `},`.

El orden en el archivo es el orden en la web.

## 5. Cambiar o agregar una foto

1. Prepará la foto: **horizontal 4:3** (por ejemplo 1000 × 750), **fondo blanco**, el equipo centrado y con margen. JPG o PNG sirven; la web la convierte sola a formatos livianos.
2. En GitHub, entrá a `assets/img`, tocá **Add file → Upload files**, subí la foto y tocá **Commit changes**. Usá nombres sin espacios ni tildes: `iphone-15-pro-usado.jpg`.
3. En `data/equipos.json`, en el equipo, poné la ruta en `"foto"`:
   ```json
   "foto": "assets/img/iphone-15-pro-usado.jpg",
   ```
   Para los módulos, igual en `data/modulos.json`.

Sin foto (`"foto": null`):
- **Sellados:** se muestra la ilustración de la caja sellada.
- **Usados y Android:** se muestra el recuadro "Foto propia".

**Fotos por color (opcional):** dentro de `"colores"`, cada color puede tener su propia foto. Al tocar el color, cambia la foto:
```json
"colores": [
  { "nombre": "Orange", "hex": "#e2722b", "foto": "assets/img/17-pro-orange.jpg" },
  { "nombre": "Silver", "hex": "#d9dadc", "foto": "assets/img/17-pro-silver.jpg" }
],
```

> 📷 **Sobre las fotos de los iPhone 17, 17 Pro, Air y 18 Pro:** parecen imágenes oficiales de Apple, y Apple solo las permite a revendedores autorizados y a prensa. Te recomiendo reemplazarlas por **fotos propias** (con fondo blanco quedan muy bien) o por las del kit de imágenes de tu proveedor.

## 6. Colores de un equipo

En `data/equipos.json`, en `"colores"`, va un renglón por color con el nombre y el código de color (`hex`). Si el equipo no tiene selector, va `"colores": null`.

```json
"colores": [
  { "nombre": "Negro", "hex": "#2b2b2e" },
  { "nombre": "Plata", "hex": "#d9dadc" }
],
```

## 7. Textos de la cinta amarilla

En `data/config.json`, en `"cinta_anuncios"`, va un texto por renglón, entre comillas y separados por comas:

```json
"cinta_anuncios": [
  "Usados premium con batería nueva al 100%",
  "Nuevos iPhone 18 Pro y Pro Max sellados",
  "Presupuesto en el momento"
],
```

En el mismo archivo están las **formas de pago** (`"pagos"`) y los **mensajes precargados de WhatsApp** (`"whatsapp_mensajes"`). En el mensaje para consultar por un equipo, `{equipo}` se reemplaza solo por el modelo.

## 8. WhatsApp, Instagram y mapa

En `data/config.json`, dentro de `"negocio"`:

```json
"whatsapp_ventas": "5493417428001",
"whatsapp_reparaciones": "5493415701388",
"instagram": "u._accesorios",
```

- **WhatsApp:** hay dos números.
  - `whatsapp_ventas` (hoy 341 742-8001): turno para comprar, "Consultar" de cada equipo, accesorios y botón flotante.
  - `whatsapp_reparaciones` (hoy 341 570-1388): turno para reparación y "Pedir lista mayorista".
  - Los dos aparecen en "Vení al local" y en el pie.
  - Se escriben solo con números: 54 + 9 + código de área sin 0 + número sin 15. Ejemplo: (0341) 15-555-1234 → `5493415551234`.
- **Instagram:** el usuario sin @. Si está vacío, no aparece en el pie.
- **Mapa:** si lo dejás vacío (`"mapa_embed": ""`), la web muestra el mapa de Los Olivos 2943. Si querés otro, en Google Maps buscá el local → Compartir → Insertar un mapa → copiá solo la dirección que está dentro de `src="..."`.

## 8 bis. Plan canje (`data/canje.json`)

El cotizador toma los valores de este archivo. Todos los valores van en **dólares** y sin puntos.

**Valor de toma por modelo y capacidad** (iPhone en buen estado, batería 85% o más, impecable):

```json
{ "modelo": "iPhone 14 Pro", "valores": { "128 GB": 430, "256 GB": 470, "512 GB": 510, "1 TB": 550 } },
```

- `null` = sin valor: la web dice "A cotizar · Te lo cotizamos por WhatsApp".
- Para dejar de tomar una capacidad, borrá ese par (`"1 TB": 550`). Para dejar de tomar un modelo, borrá su renglón completo.
- Para sumar un modelo nuevo (por ejemplo, cuando salga el iPhone 18), copiá un renglón y cambiá el nombre y las capacidades.

**Descuentos** (se restan del valor de toma):

```json
"bateria": [
  { "id": "85", "nombre": "85% o más", "descuento": 0 },
  { "id": "80", "nombre": "80% a 84%", "descuento": 30 },
  { "id": "servicio", "nombre": "Menos de 80% o \"Servicio\"", "descuento": 70 }
],
```

`"estado"` funciona igual (Impecable / Con detalles / Vidrio roto). Si un descuento queda en `null`, cualquier cotización con esa opción sale "A cotizar".

**Requisitos:** la lista `"requisitos"` es el texto que aparece en "Requisitos del plan canje".

**El cálculo:**
- Valor de toma = valor del modelo − descuento de batería − descuento de estado.
- Diferencia = precio del equipo elegido − valor de toma. En pesos usa el dólar del día.
- El botón "Reservar mi canje" manda todo por WhatsApp al número de **ventas**.

> `"ejemplo": true` marca valores de prueba. Con eso puesto la web **no se publica**, para que nunca salgan precios inventados. Dejalo siempre en `false`.

## 8 ter. Opiniones de Google (`data/resenas.json`)

La sección "Opiniones" aparece sola cuando hay al menos una reseña cargada. Si la lista está vacía, no se muestra.

```json
"google_maps": "https://maps.app.goo.gl/...",
"dejar_resena": "https://g.page/r/.../review",
"calificacion": 4.9,
"cantidad": 120,
"resenas": [
  { "nombre": "María G.", "estrellas": 5, "texto": "Texto tal cual lo escribió en Google.", "fecha": "septiembre 2026" }
]
```

- **google_maps:** el link de tu local en Google Maps (botón "Ver todas en Google").
- **dejar_resena:** el link para que te dejen una reseña. En tu Perfil de Empresa de Google → "Pedir reseñas" → copiar link.
- **calificacion** y **cantidad:** el promedio y el total que muestra Google. Actualizalos cada tanto.
- **resenas:** copiá **textos reales**, sin cambiarlos. Conviene cargar 3 o 6 para que la grilla quede pareja. Primero se muestran las de 5 estrellas.

## 9. El dólar

- **Se actualiza solo** de lunes a viernes a las 10:15 y a las 17:15, con el **blue de Rosario (venta)**. Si esa fuente falla, usa el blue de otras dos fuentes.
- **Regla de seguridad:** si ninguna fuente responde, o si el valor cambia más de **15 %** respecto del anterior, no se actualiza y queda el último valor bueno.
- La web siempre muestra el valor y la fecha: "Dólar blue Rosario (venta): $ 1.561 · 15/10".
- **Ver qué valor está usando:** entrá a `tu-sitio/api/dolar` (por ejemplo `https://u-accesorios-web.u-accesorios10.workers.dev/api/dolar`).
- **Forzar un valor a mano:** en `data/config.json` → `"dolar"` → cambiá `"valor"` y `"fecha"`, y después en Netlify → **Functions → dolar-diario → Run now**. El número de `config.json` se usa como punto de partida cuando todavía no hay ninguno guardado.

## 9 bis. Web privada (vista previa)

**Que no aparezca en Google:** en `data/config.json` → `"sitio"` → `"privado": true`. Así está hoy. Quien tenga el link la ve, pero los buscadores no la muestran. Cuando la lances al público, cambialo a `false`.

**Con usuario y contraseña** (solo funciona si Netlify publica desde GitHub, no con la subida a mano):
1. Netlify → proyecto → **Project configuration → Environment variables → Add a variable**.
2. Agregá `SITIO_CLAVE` con la contraseña que quieras. Opcional: `SITIO_USUARIO` con el usuario (si no lo ponés, el usuario es `cellsclinic`).
3. **Deploys → Trigger deploy → Deploy project**.
4. Al entrar a la web, el navegador pide usuario y contraseña.
5. Para abrirla al público, borrá `SITIO_CLAVE` y volvé a publicar.

## 10. Revisar que todo esté bien

En **app.netlify.com** → tu sitio → **Deploys**:
- 🟢 **Published**: el cambio ya está en la web.
- 🔴 **Failed**: no se publicó (la web sigue como estaba). Abrí el deploy, bajá hasta el final y leé el mensaje. Casi siempre es una coma o una comilla de más o de menos en el último archivo que tocaste.

## 11. Pendientes para completar

- [ ] Instagram (`config.json`).
- [ ] Precios del iPhone 18 Pro y 18 Pro Max (`equipos.json`).
- [ ] Colores de iPhone 17, Air, 16, 16e y 15 (`equipos.json`).
- [ ] Fotos propias de usados, Android, módulos del 11 en adelante y módulo del Xr (es LCD y se ve distinto al de la serie X).
- [ ] Precios al público de los módulos de la serie 16 (hoy "Consultar").
- [ ] Revisar con la caja las fichas del Redmi Note 15 Pro, Redmi 15C, Edge 60 Fusion y Moto G56.

## Precios de reparaciones (lista completa y plan canje)

Todos los arreglos están en `data/reparaciones.json`: cada renglón tiene `modelo`, `servicio` y `precio_ars` (en pesos).

- La sección **Reparaciones** de la web muestra esa lista: el cliente elige su modelo y ve cada servicio en pesos y ≈ dólares.
- El **plan canje** usa esos mismos precios para descontar el módulo, la tapa trasera o la cámara trasera cuando el equipo tiene algo roto.
- Para cambiar un precio, buscá el modelo y el servicio y cambiá el número. Si ponés `0` o `null`, la web muestra "Consultar" y el canje queda "a cotizar".
- Si cambiás un precio acá, cambialo también en la lista del QR (cellsclinic.netlify.app) para que las dos digan lo mismo.

### Sumar celulares de otras marcas (Samsung, Motorola, Xiaomi…)

En `data/reparaciones.json`, agregá renglones dentro de `"items"` con el campo `"marca"`:

```json
{ "marca": "Samsung", "modelo": "Galaxy A15", "servicio": "Módulo (pantalla)", "precio_ars": 95000 },
{ "marca": "Motorola", "modelo": "Moto G24", "servicio": "Pin de carga", "precio_ars": 35000 }
```

- En la web, el selector "¿Qué celular tenés?" agrupa los modelos por marca solo.
- Podés usar los mismos nombres de servicio que los iPhone o nuevos (por ejemplo "Pin de carga"). Los nuevos aparecen al final de la lista.
- Las explicaciones de EEPROM, True Tone y batería son solo para iPhone. Si querés una explicación para un arreglo de otra marca, agregá `"desc": "texto"` en ese renglón.

## Decoración navideña

En `data/config.json` → `"navidad"`:

- `"activa": true` muestra la guirnalda de luces arriba, una tira de luces sobre cada sección y el pie, nieve en toda la página, el gorro de Papá Noel en el logo y en el botón de WhatsApp, acebo en los títulos, la calcomanía "¡Felices fiestas!", el título de fiestas en la portada y los anuncios de fiestas en la cinta.
- `"titulo"`: las dos líneas del título grande de la portada durante las fiestas (la segunda va en la calcomanía amarilla).
- `"hasta": "2027-01-07"`: ese día la decoración desaparece sola, sin volver a publicar.
- `"anuncios"`: los textos navideños que pasan primero en la cinta amarilla.
- Para sacarla antes, poné `"activa": false` y publicá. El año que viene, cambiá `"hasta"` y volvé a poner `true`.
