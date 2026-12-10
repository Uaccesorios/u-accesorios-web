// Cloudflare Workers: sirve la web (carpeta dist) y agrega dos cosas:
// - /api/dolar: el dólar blue del día (worker/dolar.js).
// - Vista previa con contraseña: solo si existe la variable SITIO_CLAVE
//   (Settings → Variables and Secrets). Sin esa variable, la web es pública.
import { responderDolar } from './dolar.js';

function pedirClave(request, env) {
  const clave = env.SITIO_CLAVE;
  if (!clave) return null;
  const usuario = env.SITIO_USUARIO || 'uaccesorios';
  if (request.headers.get('authorization') === 'Basic ' + btoa(`${usuario}:${clave}`)) return null;
  return new Response('Acceso restringido: web en vista previa.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="U Accesorios - vista previa", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}

export default {
  async fetch(request, env, ctx) {
    const bloqueo = pedirClave(request, env);
    if (bloqueo) return bloqueo;
    const url = new URL(request.url);
    if (url.pathname === '/api/dolar') return responderDolar(env, (p) => ctx.waitUntil(p));
    return env.ASSETS.fetch(request);
  },
};
