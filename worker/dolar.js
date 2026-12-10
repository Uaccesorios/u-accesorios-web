// Cloudflare: devuelve el dólar blue (venta) del día en /api/dolar (lo usan worker/index.js y functions/api/dolar.js).
// Busca la cotización como mucho cada 30 minutos (queda en la caché de Cloudflare) y aplica
// la misma regla que la lista de precios: si la fuente falla o el valor cambia más de 15 %,
// se mantiene el último valor válido.
// Si en Cloudflare se vincula un espacio KV con el nombre DOLAR, el último valor válido queda
// guardado ahí; si no, se guarda en la caché (y como último recurso se usa data/config.json).
import { obtenerCotizacion, RANGO } from '../scripts/cotizacion.mjs';
import datos from '../data/config.json';

const MINUTOS = 30;
const CLAVE_RESPUESTA = 'https://cache.interno/api/dolar';
const CLAVE_ULTIMO = 'https://cache.interno/api/dolar-ultimo';

const valido = (d) => d && Number(d.valor) >= RANGO.min && Number(d.valor) <= RANGO.max;

async function leerUltimo(env, cache) {
  try {
    const kv = env.DOLAR && (await env.DOLAR.get('actual', { type: 'json' }));
    if (valido(kv)) return kv;
  } catch {}
  try {
    const r = await cache.match(CLAVE_ULTIMO);
    if (r) {
      const d = await r.json();
      if (valido(d)) return d;
    }
  } catch {}
  return { valor: datos.dolar.valor, fecha: datos.dolar.fecha, fuente: datos.dolar.fuente, rosario: true };
}

async function guardarUltimo(env, cache, dato) {
  try { if (env.DOLAR) await env.DOLAR.put('actual', JSON.stringify(dato)); } catch {}
  try {
    await cache.put(CLAVE_ULTIMO, new Response(JSON.stringify(dato), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=2592000' },
    }));
  } catch {}
}

export async function responderDolar(env, waitUntil) {
  // Cotización fija puesta a mano en data/config.json ("fijo"): se usa esa y no se busca en internet.
  const fijo = Number(datos.dolar.fijo) || 0;
  if (fijo) {
    return Response.json(
      { valor: fijo, fecha: datos.dolar.fijo_fecha || new Date().toISOString(), fuente: 'Cotización del local', rosario: true },
      { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } },
    );
  }
  const cache = caches.default;
  const guardada = await cache.match(CLAVE_RESPUESTA);
  if (guardada) return guardada;

  const anterior = await leerUltimo(env, cache);
  let dato = anterior;
  try {
    const nuevo = await obtenerCotizacion(anterior, datos.dolar.variacion_maxima ?? 0.15, () => {});
    if (nuevo.actualizado) {
      dato = nuevo;
      waitUntil(guardarUltimo(env, cache, nuevo));
    }
  } catch {}

  const { valor, fecha, fuente, rosario } = dato;
  const resp = Response.json({ valor, fecha, fuente, rosario }, {
    headers: { 'Cache-Control': `public, max-age=${MINUTOS * 60}` },
  });
  waitUntil(cache.put(CLAVE_RESPUESTA, resp.clone()));
  return new Response(resp.body, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=0, must-revalidate' },
  });
}
