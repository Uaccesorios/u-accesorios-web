// Control antes de publicar: si algo de esto aparece en el sitio generado, la publicación se frena.
import { readdir, readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const config = JSON.parse(await readFile(new URL('../data/config.json', import.meta.url), 'utf8'));

const PROHIBIDO = [
  { re: /bater[ií]a\s+alternativa/i, msg: 'aparece "batería alternativa"' },
  { re: /inteligencia\s+artificial|\bIA\b|\bChatGPT\b|\bOpenAI\b|\bClaude\b|\bAnthropic\b/, msg: 'mención a IA' },
  { re: /(?:\$|U\$S)\s*0(?![\d.,])/, msg: 'precio en cero ("$ 0")' },
  { re: /"[^"]*(mayorista|costo)[^"]*"\s*:\s*\d/i, msg: 'dato de precio mayorista o costo' },
  { re: /NaN|undefined/, msg: 'valor roto (NaN/undefined)' },
];
const TEXTO = new Set(['.html', '.js', '.json', '.css', '.xml', '.txt', '.svg']);

async function* archivos(dir) {
  for (const d of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, d.name);
    if (d.isDirectory()) yield* archivos(p);
    else if (TEXTO.has(extname(d.name))) yield p;
  }
}

const errores = [];
for await (const f of archivos(DIST)) {
  let t = await readFile(f, 'utf8');
  for (const p of PROHIBIDO) {
    const m = t.match(p.re);
    if (m) {
      const i = m.index ?? 0;
      errores.push(`${f.replace(DIST, '')}: ${p.msg} → "…${t.slice(Math.max(0, i - 40), i + 40).replace(/\s+/g, ' ')}…"`);
    }
  }
}

const avisos = [];
const canje = JSON.parse(await readFile(new URL('../data/canje.json', import.meta.url), 'utf8'));
if (canje.ejemplo) errores.push('data/canje.json tiene "ejemplo": true (valores inventados). Cargá los valores reales y poné "ejemplo": false.');
const sinValor = canje.modelos.flatMap((m) => Object.entries(m.valores).filter(([, v]) => v == null).map(([c]) => `${m.modelo} ${c}`));
if (sinValor.length) avisos.push(`Plan canje: ${sinValor.length} capacidades sin valor (se ofrecen "a cotizar"). Ej.: ${sinValor.slice(0, 3).join(', ')}.`);
for (const g of ['bateria', 'estado']) for (const o of canje[g]) if (o.descuento == null) avisos.push(`Plan canje: falta el descuento de ${g} "${o.nombre}".`);
for (const k of ['whatsapp_ventas', 'whatsapp_reparaciones']) {
  if (String(config.negocio[k] || '').replace(/\D/g, '').length < 10) avisos.push(`Falta ${k} en data/config.json (esos botones abren WhatsApp sin destinatario).`);
}
if (!config.negocio.instagram) avisos.push('Falta el Instagram en data/config.json (no se muestra en el pie).');

avisos.forEach((a) => console.log('[verificar] AVISO: ' + a));
if (errores.length) {
  console.error('[verificar] Se frenó la publicación:');
  errores.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log('[verificar] OK: sin precios en cero, sin datos mayoristas y sin textos prohibidos.');
