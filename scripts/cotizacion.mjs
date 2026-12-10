// Busca el dólar blue (venta) con respaldo entre fuentes y aplica la regla del 15 %.
// Lo usan la publicación (scripts/dolar.mjs), la función de Netlify y la de Cloudflare (functions/api/dolar.js).

export const RANGO = { min: 300, max: 20000 }; // descarta lecturas absurdas

export const FUENTES = [
  {
    nombre: 'Infodólar Rosario',
    rosario: true,
    url: 'https://www.infodolar.com/cotizacion-dolar-localidad-rosario-provincia-santa-fe.aspx',
    leer: async (r) => ventaBlueInfodolar(await r.text()),
  },
  {
    nombre: 'DolarAPI (blue)',
    rosario: false,
    url: 'https://dolarapi.com/v1/dolares/blue',
    leer: async (r) => Number((await r.json()).venta),
  },
  {
    nombre: 'Bluelytics (blue)',
    rosario: false,
    url: 'https://api.bluelytics.com.ar/v2/latest',
    leer: async (r) => Number((await r.json()).blue?.value_sell),
  },
];

// "$ 1.565,00" -> 1565
export function numeroAR(texto) {
  return Number(String(texto).replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.'));
}

// Busca el bloque "Blue" de la página de Rosario y toma compra y venta.
// Al lado de cada precio la página muestra la variación del día ("$ 0,00", "$ 5,00"): esos importes
// chicos se descartan y se queda con el segundo precio real (el primero es compra, el segundo venta).
export function ventaBlueInfodolar(html) {
  const i = html.search(/D[óo]lar\s+Blue/i);
  if (i === -1) return NaN;
  const precios = [...html.slice(i, i + 6000).matchAll(/\$\s*([\d.]+,\d{2})/g)]
    .map((m) => numeroAR(m[1]))
    .filter((n) => n >= RANGO.min && n <= RANGO.max);
  return precios.length >= 2 ? precios[1] : NaN;
}

export async function pedir(url, ms = 8000) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(ms),
    headers: { 'user-agent': 'Mozilla/5.0 (u-accesorios-web; cotizacion diaria)' },
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r;
}

export function validar(nuevo, anterior, variacionMax = 0.15) {
  if (!Number.isFinite(nuevo) || nuevo < RANGO.min || nuevo > RANGO.max) return 'valor fuera de rango';
  const cambio = Math.abs(nuevo - anterior) / anterior;
  if (cambio > variacionMax) return `cambio de ${(cambio * 100).toFixed(1)} % (máximo ${variacionMax * 100} %)`;
  return null;
}

// Devuelve la cotización nueva o, si nada sirve, la anterior con el motivo.
export async function obtenerCotizacion(anterior, variacionMax = 0.15, log = console.log) {
  let motivo = 'ninguna fuente respondió';
  for (const f of FUENTES) {
    try {
      const valor = Math.round(await f.leer(await pedir(f.url)));
      const error = validar(valor, anterior.valor, variacionMax);
      if (error) {
        log(`[dólar] ${f.nombre}: ${valor} descartado (${error})`);
        motivo = `${f.nombre}: ${error}`;
        continue;
      }
      return { valor, fecha: new Date().toISOString(), fuente: f.nombre, rosario: f.rosario, actualizado: true };
    } catch (e) {
      log(`[dólar] ${f.nombre}: sin respuesta (${e.message})`);
    }
  }
  const { valor, fecha, fuente, rosario } = anterior;
  return { valor, fecha, fuente, rosario, actualizado: false, motivo };
}
