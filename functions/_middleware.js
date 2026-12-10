// Cloudflare Pages: pide usuario y contraseña para ver la web (modo vista previa).
// Se activa solo si en Cloudflare existe la variable SITIO_CLAVE
// (Settings → Variables and Secrets). Sin esa variable, la web es pública.
export async function onRequest({ request, env, next }) {
  const clave = env.SITIO_CLAVE;
  if (!clave) return next();
  const usuario = env.SITIO_USUARIO || 'uaccesorios';
  const esperado = 'Basic ' + btoa(`${usuario}:${clave}`);
  if (request.headers.get('authorization') === esperado) return next();
  return new Response('Acceso restringido: web en vista previa.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="U Accesorios - vista previa", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
