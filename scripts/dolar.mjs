// Cotización que queda grabada en la página al publicar.
// Parte de la última cotización válida del sitio publicado (/api/dolar) o, si no hay, de config.json.
// Nunca hace fallar la publicación.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { obtenerCotizacion, pedir, RANGO } from './cotizacion.mjs';

const RAIZ = new URL('../', import.meta.url);
const config = JSON.parse(await readFile(new URL('data/config.json', RAIZ), 'utf8'));

async function ultimaValida() {
  // Sitio publicado: Netlify define URL; en Cloudflare Pages se usa la dirección de data/config.json.
  const base = process.env.URL || config.sitio?.url;
  if (base) {
    try {
      const d = await (await pedir(new URL('/api/dolar', base), 5000)).json();
      if (d.valor >= RANGO.min && d.valor <= RANGO.max) return { ...d, origen: 'sitio publicado' };
    } catch {}
  }
  const c = config.dolar;
  return { valor: c.valor, fecha: c.fecha, fuente: c.fuente, rosario: true, origen: 'config.json' };
}

const fijo = Number(config.dolar.fijo) || 0;
const anterior = fijo ? null : await ultimaValida();
const resultado = fijo
  ? { valor: fijo, fecha: config.dolar.fijo_fecha || new Date().toISOString(), fuente: 'Cotización del local', rosario: true, actualizado: true }
  : process.env.DOLAR_OFFLINE === '1'
  ? { valor: anterior.valor, fecha: anterior.fecha, fuente: anterior.fuente, rosario: anterior.rosario, actualizado: false, motivo: 'modo sin conexión' }
  : await obtenerCotizacion(anterior, config.dolar.variacion_maxima ?? 0.15);

await mkdir(new URL('src/generated/', RAIZ), { recursive: true });
await writeFile(new URL('src/generated/dolar.json', RAIZ), JSON.stringify(resultado, null, 2) + '\n');

if (resultado.actualizado) console.log(`[dólar] $ ${resultado.valor} (${resultado.fuente})`);
else console.log(`[dólar] se mantiene $ ${resultado.valor} del ${resultado.fecha} (${anterior?.origen}). Motivo: ${resultado.motivo}`);
