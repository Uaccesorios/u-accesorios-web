// Actualiza el dólar de lunes a viernes, sin volver a publicar el sitio.
// Horarios en UTC: 13:15 y 20:15 = 10:15 y 17:15 en Argentina.
// La cotización válida queda guardada y la página la lee desde /api/dolar.
import type { Config } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { obtenerCotizacion } from '../../scripts/cotizacion.mjs';
import datos from '../../data/config.json' with { type: 'json' };

export default async () => {
  const store = getStore('dolar');
  const guardado = await store.get('actual', { type: 'json' });
  const anterior = guardado ?? { valor: datos.dolar.valor, fecha: datos.dolar.fecha, fuente: datos.dolar.fuente, rosario: true };
  const nuevo = await obtenerCotizacion(anterior, datos.dolar.variacion_maxima ?? 0.15);
  if (nuevo.actualizado) {
    await store.setJSON('actual', nuevo);
    console.log(`Dólar actualizado: $ ${nuevo.valor} (${nuevo.fuente})`);
  } else {
    console.log(`Se mantiene $ ${anterior.valor}. Motivo: ${nuevo.motivo}`);
  }
};

export const config: Config = {
  schedule: '15 13,20 * * 1-5',
};
