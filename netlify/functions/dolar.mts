// Devuelve la última cotización válida. La red de Netlify la guarda 30 minutos,
// así la función casi no se ejecuta aunque entren muchas visitas.
import type { Config } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import datos from '../../data/config.json' with { type: 'json' };

export default async () => {
  let dato = null;
  try {
    dato = await getStore('dolar').get('actual', { type: 'json' });
  } catch {}
  dato ??= { valor: datos.dolar.valor, fecha: datos.dolar.fecha, fuente: datos.dolar.fuente, rosario: true };
  const { valor, fecha, fuente, rosario } = dato;
  return Response.json({ valor, fecha, fuente, rosario }, {
    headers: {
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=1800, stale-while-revalidate=86400',
    },
  });
};

export const config: Config = { path: '/api/dolar' };
