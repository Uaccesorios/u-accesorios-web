import type { APIRoute } from 'astro';
import config from '../../data/config.json';

// En modo privado se pide a los buscadores que no indexen nada.
export const GET: APIRoute = ({ site }) =>
  new Response(config.sitio.privado ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
