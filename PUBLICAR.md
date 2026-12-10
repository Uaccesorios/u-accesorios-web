# Cómo publicar la web en Netlify

Pasos para subir la web por primera vez como un **sitio nuevo**, sin tocar tu lista de precios actual (`cellsclinic.netlify.app`), y después conectar un dominio propio.

Tiempo estimado: 20 minutos. Todo es gratis.

---

## Paso 1 · Subir el proyecto a GitHub

GitHub es donde queda guardada la web. Netlify la toma de ahí y la vuelve a publicar cada vez que cambiás algo.

1. Si no tenés cuenta, creala en **github.com** (botón **Sign up**).
2. Arriba a la derecha, tocá **+ → New repository**.
   - **Repository name:** `u-accesorios-web`
   - Elegí **Private** (nadie más la ve; Netlify sí puede leerla).
   - Tocá **Create repository**.
3. En la página que aparece, tocá el link **uploading an existing file**.
4. Descomprimí el `.zip` que te pasé en tu computadora. Abrí la carpeta `u-accesorios-web`, seleccioná **todo lo que hay adentro** (carpetas y archivos) y arrastralo a la página de GitHub.
5. Esperá a que termine de cargar y tocá **Commit changes**.

> Si ves una carpeta `node_modules`, no la subas (no hace falta; Netlify la arma sola).

## Paso 2 · Crear el sitio en Netlify

1. Entrá a **app.netlify.com** con tu cuenta de siempre.
2. Tocá **Add new project → Import an existing project → GitHub**. Autorizá a Netlify a ver tus repositorios si te lo pide y elegí `u-accesorios-web`.
3. Netlify lee la configuración sola (archivo `netlify.toml`). Revisá que diga:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Tocá **Deploy**. En 1 o 2 minutos aparece el sitio publicado con un nombre al azar.
5. Para cambiar el nombre: **Project configuration → General → Change project name** → `u-accesorios-web` (o el que esté libre). Queda `https://u-accesorios-web.u-accesorios10.workers.dev`.

Tu lista de reparaciones sigue en `cellsclinic.netlify.app`, sin cambios: son dos sitios distintos.

> Si el nombre que elegiste no es `u-accesorios-web`, cambialo también en `data/config.json` → `"sitio"` → `"url"`. Se usa para Google y para la vista previa al compartir por WhatsApp.

## Paso 3 · Verificar el dólar automático

1. En Netlify → tu sitio → **Logs → Functions**, vas a ver dos funciones:
   - `dolar-diario` (programada: corre sola de lunes a viernes a las 10:15 y 17:15).
   - `dolar` (la que lee la página).
2. Entrá a `dolar-diario` y tocá **Run now** para que busque el primer valor.
3. Abrí `https://u-accesorios-web.u-accesorios10.workers.dev/api/dolar`. Tiene que mostrar algo así:
   ```
   {"valor":1565,"fecha":"2026-10-17T13:15:02.000Z","fuente":"Infodólar Rosario","rosario":true}
   ```
   - `"fuente"`: de dónde salió el valor. Si dice "DolarAPI" o "Bluelytics", la página de Rosario no respondió y se usó el blue nacional. En ese caso, en la web aparece "Dólar blue (venta)", sin "Rosario".
   - Compará el número con el que ves en Infodólar para Rosario. Si no coincide, avisame y ajusto la lectura de esa página.

## Paso 4 · Probar en tu celular

- Abrí la web desde el teléfono con datos móviles.
- Probá los botones de turno y "Consultar": tienen que abrir WhatsApp con el mensaje escrito. Si no tienen tu número, falta cargarlo en `data/config.json` (ver `MANTENIMIENTO.md`, punto 8).
- Compartí el link por WhatsApp: tiene que aparecer la imagen amarilla y azul de vista previa.

## Paso 5 · Conectar un dominio propio (opcional)

### Si todavía no tenés dominio

**.com.ar** (recomendado para un local de Rosario):
1. Registralo en **nic.ar**. Necesitás clave fiscal o Mi Argentina; el CUIT o CUIL queda como titular.
2. Tiene un costo anual bajo y se paga en pesos.

**.com:** se compra en el mismo Netlify (**Domain management → Register a new domain**) y se configura solo. Se paga en dólares con tarjeta.

### Conectar el dominio

1. En Netlify → tu sitio → **Domain management → Add a domain** → escribí `uaccesorios.com.ar` → **Verify** → **Add domain**.
2. Netlify te ofrece usar **Netlify DNS** y te muestra 4 servidores, por ejemplo:
   ```
   dns1.p01.nsone.net
   dns2.p01.nsone.net
   dns3.p01.nsone.net
   dns4.p01.nsone.net
   ```
   (Usá los que te muestre a vos, que pueden ser distintos.)
3. En **nic.ar** → tu dominio → **Delegar** → borrá los servidores que haya y cargá los 4 de Netlify → **Guardar**.
4. Esperá. La delegación puede tardar desde unos minutos hasta 24 o 48 horas.
5. Cuando el dominio aparezca verificado, Netlify activa el **HTTPS** (el candadito) solo. En **Domain management → HTTPS** tiene que decir "Your site has HTTPS enabled".
6. Cambiá en `data/config.json` → `"sitio"` → `"url"` a `"https://uaccesorios.com.ar"` y guardá. Esto actualiza Google, el sitemap y la vista previa de WhatsApp.

Si más adelante querés que la lista de precios también use el dominio (por ejemplo `precios.uaccesorios.com.ar`), se agrega como subdominio en el sitio de la lista, sin tocar esta web.

## Paso 6 · Que Google te encuentre (recomendado)

1. Entrá a **search.google.com/search-console** → **Agregar propiedad** → **Prefijo de URL** → tu dirección (`https://u-accesorios-web.u-accesorios10.workers.dev` o tu dominio).
2. Para verificar, elegí **Etiqueta HTML**, copiá solo el código que va en `content="..."` y pasámelo: lo agrego a la web.
3. Ya verificado, en **Sitemaps** cargá `sitemap-index.xml`.
4. Revisá también tu ficha de **Google Maps / Perfil de Empresa**: poné el link de la web nueva y el horario de lunes a viernes de 10 a 18.

## Costos

- La web es estática y la función del dólar se ejecuta pocas veces por día (la red de Netlify guarda el valor 30 minutos). Para el tráfico de un local entra en el plan **gratis** de Netlify.
- El dólar se actualiza **sin volver a publicar** el sitio, así no se gastan publicaciones todos los días. Solo se publica cuando vos guardás un cambio en GitHub.

---

# Publicar en Cloudflare (hosting actual)

La web se mudó de Netlify a Cloudflare (Workers & Pages → proyecto `u-accesorios-web`) porque el plan gratis de Netlify se quedaba sin créditos con pocas publicaciones.

- Cloudflare está conectado a GitHub: cada cambio que se sube a `main` se publica solo (arma con `npm run build` y publica con `npx wrangler deploy`).
- La configuración está en `wrangler.jsonc`. El programa que sirve la web es `worker/index.js`.
- **Dólar del día:** `/api/dolar` lo da `worker/dolar.js`. Se busca como mucho cada 30 minutos, con las mismas fuentes y la misma regla del 15 %. Opcional: para guardar siempre el último valor válido, crear un KV en Cloudflare (**Storage & Databases → KV**) y agregar su ID en `wrangler.jsonc` (está la línea de ejemplo).
- **Encabezados:** `public/_headers`.
- **Vista previa con contraseña:** se activa con la variable `SITIO_CLAVE` (y opcional `SITIO_USUARIO`) en el proyecto → **Settings → Variables and Secrets**.
- Si cambia la dirección de la web (por ejemplo, con dominio propio), actualizala en `data/config.json` → `"sitio"` → `"url"`.
- `netlify/`, `netlify.toml` y `functions/` quedan por si algún día se usa Netlify o Cloudflare Pages; Workers no los usa.
