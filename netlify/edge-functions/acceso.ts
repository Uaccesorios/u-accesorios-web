// Pide usuario y contraseña para ver la web (modo vista previa).
// Se activa solo si en Netlify existe la variable SITIO_CLAVE
// (Project configuration → Environment variables). Sin esa variable, la web es pública.
declare const Netlify: { env: { get(nombre: string): string | undefined } };

export default async (req: Request, context: { next(): Promise<Response> }) => {
  const clave = Netlify.env.get('SITIO_CLAVE');
  if (!clave) return context.next();
  const usuario = Netlify.env.get('SITIO_USUARIO') || 'uaccesorios';
  const esperado = 'Basic ' + btoa(`${usuario}:${clave}`);
  if (req.headers.get('authorization') === esperado) return context.next();
  return new Response('Acceso restringido: web en vista previa.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="U Accesorios - vista previa", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};

export const config = { path: '/*' };
