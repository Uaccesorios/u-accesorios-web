// Lee los archivos de /data y prepara todo lo que muestran las secciones.
// Solo se usan campos al público: precios mayoristas y costos no existen en estos datos.

import type { ImageMetadata } from 'astro';
import config from '../../data/config.json';
import equiposJson from '../../data/equipos.json';
import modulosJson from '../../data/modulos.json';
import accesoriosJson from '../../data/accesorios.json';
import canjeJson from '../../data/canje.json';
import reparacionesJson from '../../data/reparaciones.json';
import resenasJson from '../../data/resenas.json';
import dolarJson from '../generated/dolar.json';

export { config };

// ---------- Dólar ----------
export const dolar = {
  valor: Number(dolarJson.valor) || config.dolar.valor,
  fecha: new Date(dolarJson.fecha || config.dolar.fecha),
  rosario: dolarJson.rosario !== false,
};

const fechaCorta = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires',
  day: '2-digit',
  month: '2-digit',
});
// Atributos para que la página recalcule un precio si cambia el dólar (ver src/scripts/app.ts).
export function conv(p: PrecioDoble, rol: 'pesos' | 'usd', prefijo = '') {
  if (p.consultar) return {};
  if (rol === 'pesos' && p.principal === 'USD') return { 'data-conv': 'pesos', 'data-v': p.valor };
  if (rol === 'usd' && p.principal === 'ARS') return { 'data-conv': 'usd', 'data-v': p.valor, 'data-pre': prefijo || undefined };
  return {};
}

export const dolarTexto = {
  valor: dolar.valor.toLocaleString('es-AR'),
  fecha: fechaCorta.format(dolar.fecha),
  etiqueta: dolar.rosario ? 'Dólar blue Rosario (venta)' : 'Dólar blue (venta)',
};

// ---------- Precios ----------
const REDONDEO = config.dolar.redondeo_pesos || 1000;
export const fmtPesos = (n: number) => '$ ' + (Math.round(n / REDONDEO) * REDONDEO).toLocaleString('es-AR');
export const fmtUsd = (n: number) => 'U$S ' + Math.round(n).toLocaleString('es-AR');

export interface PrecioDoble {
  consultar: boolean;
  pesos: string;
  usd: string;
  condicion: string;
  principal: 'ARS' | 'USD';
  valor: number;
}

export function precioDoble(moneda: string | null, valor: number | null, condicion = ''): PrecioDoble {
  if (!moneda || !valor || valor <= 0) {
    return { consultar: true, pesos: 'Consultar', usd: 'Consultar', condicion: condicion || 'precio a confirmar', principal: 'USD', valor: 0 };
  }
  // "desde" se muestra como condición debajo del precio, no pegado al número.
  if (moneda === 'USD') {
    return { consultar: false, pesos: fmtPesos(valor * dolar.valor), usd: fmtUsd(valor), condicion, principal: 'USD', valor };
  }
  return { consultar: false, pesos: fmtPesos(valor), usd: fmtUsd(valor / dolar.valor), condicion, principal: 'ARS', valor };
}

// ---------- WhatsApp ----------
// Dos líneas: "ventas" (equipos y accesorios) y "reparaciones" (turnos de reparación y mayoristas).
export type Linea = 'ventas' | 'reparaciones';
const numeros: Record<Linea, string> = {
  ventas: String(config.negocio.whatsapp_ventas || '').replace(/\D/g, ''),
  reparaciones: String(config.negocio.whatsapp_reparaciones || '').replace(/\D/g, ''),
};
export const whatsappPendiente = (linea: Linea = 'ventas') => numeros[linea].length < 10;
export function linkWhatsapp(mensaje = '', linea: Linea = 'ventas') {
  const base = whatsappPendiente(linea) ? 'https://wa.me/' : `https://wa.me/${numeros[linea]}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}
// 5493417428001 -> "341 742-8001"
export const whatsappVisible = (linea: Linea = 'ventas') =>
  whatsappPendiente(linea) ? '' : numeros[linea].replace(/^549?(\d{3})(\d{3})(\d{4})$/, '$1 $2-$3');
export const telefonoIntl = (linea: Linea = 'ventas') => (whatsappPendiente(linea) ? '' : '+' + numeros[linea]);

// ---------- Fotos ----------
// Cualquier foto en assets/img se puede usar poniendo su ruta en el JSON ("assets/img/archivo.jpg").
const fotos = import.meta.glob<{ default: ImageMetadata }>('../../assets/img/*.{jpg,jpeg,png,webp,avif}', { eager: true });
export function foto(ruta: string | null | undefined): ImageMetadata | null {
  if (!ruta) return null;
  const nombre = ruta.split('/').pop();
  const clave = Object.keys(fotos).find((k) => k.endsWith('/' + nombre));
  if (!clave) {
    console.warn(`[fotos] No encontré "${ruta}" en assets/img. Se muestra el espacio para foto.`);
    return null;
  }
  return fotos[clave].default;
}

// ---------- Equipos ----------
export type Grupo = 'sellados' | 'usados' | 'ipads' | 'airpods' | 'watch' | 'smartwatch' | 'android';
const GRUPO: Record<string, Grupo> = {
  'iphone-sellado': 'sellados',
  'iphone-usado-premium': 'usados',
  'ipad': 'ipads',
  'airpods': 'airpods',
  'watch': 'watch',
  'smartwatch': 'smartwatch',
  'android-nuevo': 'android',
};
export const pestanas: { id: Grupo; nombre: string }[] = [
  { id: 'sellados', nombre: 'iPhone sellados' },
  { id: 'usados', nombre: 'iPhone usados premium' },
  { id: 'ipads', nombre: 'iPads' },
  { id: 'airpods', nombre: 'AirPods' },
  { id: 'watch', nombre: 'Apple Watch' },
  { id: 'smartwatch', nombre: 'Relojes inteligentes' },
  { id: 'android', nombre: 'Android nuevos' },
];

export type Icono = 'pantalla' | 'chip' | 'camara' | 'selfie' | 'bateria' | 'carga' | 'red' | 'agua' | 'memoria' | 'estado';
export function iconoDeEtiqueta(t: string): Icono {
  if (/^Pantalla/i.test(t)) return 'pantalla';
  if (/^Chip/i.test(t)) return 'chip';
  if (/cámara/i.test(t)) return 'camara';
  if (/^Batería/i.test(t)) return 'bateria';
  if (/^Carga/i.test(t)) return 'carga';
  return 'estado';
}

// Batería en horas de pantalla: horas de video de Apple × factor, redondeado a media hora.
function horasPantalla(bateria: string, usadoPremium: boolean) {
  const h = parseInt(String(bateria).replace(/\D/g, ''), 10);
  if (!/hasta/i.test(bateria) || !h) return bateria || '—';
  const b = config.bateria_horas_pantalla;
  const horas = Math.round(h * b.factor * (usadoPremium ? b.factor_usado_premium : 1) * 2) / 2;
  return `≈ ${String(horas).replace('.', ',')} h de pantalla`;
}

// Colores oscuros se aclaran en la ilustración de la caja para que se vean sobre el azul.
const COLOR_CAJA: Record<string, string> = { '#2c3b5a': '#5b7fc4', '#2b2b2e': '#5a5b62', '#6d2232': '#a8384f' };
export const colorCaja = (hex?: string) => (hex ? COLOR_CAJA[hex.toLowerCase()] || hex : '#dfe4f0');

const equiposCrudos = equiposJson.equipos.filter((e: any) => e.mostrar !== false && GRUPO[e.categoria]);

export const equipos = equiposCrudos.map((e: any) => {
  const grupo = GRUPO[e.categoria];
  const usado = grupo === 'usados';
  const precio = precioDoble(e.precio?.moneda, e.precio?.valor, e.precio?.condicion);
  const colores = (e.colores || []).map((c: any) => ({ nombre: c.nombre, hex: c.hex, foto: foto(c.foto) }));
  const f = e.ficha || {};
  const memoria = /RAM/.test(e.detalle) ? e.detalle : String(e.detalle).split(' · ')[0];
  return {
    id: e.id as string,
    grupo,
    marca: e.marca as string,
    modelo: e.modelo as string,
    corto: String(e.modelo).replace(/^iPhone\s+/, ''),
    detalle: e.detalle as string,
    etiqueta: e.etiqueta as string,
    sellado: grupo === 'sellados',
    bateriaNueva: !!e.bateria_nueva_100,
    // Usados con batería original: porcentaje de condición (por ejemplo "98% / 99%").
    bateria: (e.bateria || '') as string,
    nuevo: !!e.nuevo_lanzamiento,
    // Accesorios (Pencil, AirPods, AirTag…): no van al comparador ni al plan canje.
    accesorio: !!e.accesorio,
    // Ilustración propia para productos sin foto (src/components/Ilustracion.astro). Círculo amarillo para Apple, azul para el resto.
    ilustracion: (e.ilustracion || null) as string | null,
    acento: (e.marca === 'Apple' ? 'amarillo' : 'azul') as 'amarillo' | 'azul',
    precio,
    etiquetas: (e.etiquetas_cortas || []).slice(0, 3).map((t: string) => ({ t, icono: iconoDeEtiqueta(t) })),
    colores,
    foto: foto(e.foto),
    ficha: [
      { nombre: 'Estado', icono: 'estado', valor: e.etiqueta + (e.bateria_nueva_100 ? ' · batería nueva 100%' : '') },
      { nombre: 'Memoria', icono: 'memoria', valor: memoria },
      { nombre: 'Pantalla', icono: 'pantalla', valor: f.pantalla },
      { nombre: 'Procesador', icono: 'chip', valor: f.procesador },
      { nombre: 'Cámara trasera', icono: 'camara', valor: f.camara_trasera },
      { nombre: 'Cámara selfie', icono: 'selfie', valor: f.camara_selfie },
      { nombre: 'Batería', icono: 'bateria', valor: horasPantalla(f.bateria, usado) },
      { nombre: 'Carga', icono: 'carga', valor: f.carga },
      { nombre: 'Red', icono: 'red', valor: f.red },
      { nombre: 'Resistencia al agua', icono: 'agua', valor: f.resistencia_agua },
    ].map((r) => ({ ...r, valor: r.valor || '—', icono: r.icono as Icono })),
    consulta: linkWhatsapp(
      config.whatsapp_mensajes.consulta_equipo.replace('{equipo}', `${e.modelo} (${e.etiqueta.toLowerCase()}, ${e.detalle}${e.bateria ? ', batería ' + e.bateria : ''})`),
    ),
  };
});
export type Equipo = (typeof equipos)[number];

// Equipos que arranca mostrando el comparador (uno de cada tipo).
export const comparadorInicial = (['sellados', 'usados', 'android'] as Grupo[]).map(
  (g, i) => (equipos.filter((e) => e.grupo === g)[[5, 2, 0][i]] || equipos.filter((e) => e.grupo === g)[0] || equipos[i]).id,
);

// ---------- Plan canje ----------
// Valores de toma en U$S; null = sin valor cargado (la web ofrece cotizar por WhatsApp).
export const canje = {
  ejemplo: !!canjeJson.ejemplo,
  bateria: canjeJson.bateria,
  estado: canjeJson.estado,
  requisitos: canjeJson.requisitos,
  modelos: canjeJson.modelos.map((m: any) => ({ modelo: m.modelo as string, valores: m.valores as Record<string, number | null> })),
  danos: ((canjeJson as any).danos || []) as { id: string; nombre: string; servicio: string }[],
  // Precio al público de reparar cada pieza, por modelo (pesos). null = sin precio: el canje queda a cotizar.
  reparaciones: Object.fromEntries(
    canjeJson.modelos.map((m: any) => [
      m.modelo as string,
      Object.fromEntries(
        ((canjeJson as any).danos || []).map((d: any) => {
          const r = (reparacionesJson as any).items.find((x: any) => x.modelo === m.modelo && x.servicio === d.servicio);
          return [d.id as string, r && r.precio_ars ? (r.precio_ars as number) : null];
        }),
      ),
    ]),
  ) as Record<string, Record<string, number | null>>,
};

// Equipos con precio que se pueden llevar con el canje.
export const destinosCanje = equipos
  .filter((e) => !e.precio.consultar && !e.accesorio)
  .map((e) => ({
    id: e.id,
    grupo: e.grupo,
    modelo: e.modelo,
    etiqueta: e.etiqueta,
    detalle: e.detalle,
    moneda: e.precio.principal,
    valor: e.precio.valor,
    nombre: `${e.modelo} · ${e.etiqueta} · ${e.precio.principal === 'USD' ? e.precio.usd : e.precio.pesos}`,
  }));

// ---------- Opiniones de Google ----------
// Se muestran solo reseñas reales cargadas en data/resenas.json; sin reseñas, la sección no aparece.
const resenasValidas = (resenasJson.resenas as any[])
  .filter((r) => String(r.texto || '').trim() && r.estrellas >= 1 && r.estrellas <= 5)
  .map((r) => ({ nombre: String(r.nombre || 'Cliente').trim(), estrellas: Math.round(r.estrellas), texto: String(r.texto).trim(), fecha: String(r.fecha || '').trim() }))
  .sort((a, b) => b.estrellas - a.estrellas);
const calif = Number(resenasJson.calificacion);
export const opiniones = {
  resenas: resenasValidas,
  calificacion: calif >= 1 && calif <= 5 ? calif : null,
  calificacionTexto: calif >= 1 && calif <= 5 ? calif.toLocaleString('es-AR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '',
  cantidad: Number(resenasJson.cantidad) > 0 ? Number(resenasJson.cantidad) : null,
  verTodas: resenasJson.google_maps || config.negocio.mapa,
  dejarResena: resenasJson.dejar_resena || '',
};

// ---------- Módulos y accesorios ----------
export const modulos = modulosJson.modulos.map((m: any) => {
  const p = precioDoble(m.precio_ars ? 'ARS' : null, m.precio_ars);
  return { serie: m.serie, modelo: m.modelo, foto: foto(m.foto), pesos: p.pesos, usd: p.consultar ? '' : '≈ ' + p.usd, ars: p.valor };
});

export const accesorios = accesoriosJson.accesorios.map((a: any) => {
  const p = precioDoble(a.precio_ars ? 'ARS' : null, a.precio_ars);
  return { nombre: a.nombre as string, slug: (a.slug || '') as string, descripcion: (a.descripcion || '') as string, caracteristicas: (a.caracteristicas || []) as string[], consultar: p.consultar, ilustracion: (a.ilustracion || null) as string | null, foto: foto(a.foto), desde: /desde/i.test(a.texto || ''), pesos: p.pesos, usd: p.consultar ? '' : '≈ ' + p.usd, ars: p.valor };
});

// ---------- Lista completa de reparaciones (data/reparaciones.json) ----------
// Agrupada por modelo, en el orden de la lista. Sin precio = "Consultar".
const repServicios: string[] = (reparacionesJson as any).servicios || [];
const repDescs: Record<string, string> = (reparacionesJson as any).descripciones || {};
const ICONO_SERVICIO: Record<string, string> = {
  'Módulo (pantalla)': 'pantalla', 'Glass (vidrio de pantalla)': 'vidrio', 'Batería': 'bateria', 'Tapa trasera': 'celular',
  'Cámara trasera': 'camara', 'Cámara selfie': 'selfie', 'Vidrio de cámara': 'camara', 'Flex de carga': 'carga',
  'Flex de encendido': 'boton', 'Flex de volumen': 'boton', 'Flex de proximidad': 'red', 'Parlante altavoz': 'parlante',
  'Parlante auricular': 'parlante', 'Pin de carga': 'carga', 'Placa de carga': 'carga',
};
export const recargoTarjeta = Number((config as any).pagos?.tarjeta_recargo) || 0.35;
const descRep = (config as any).pagos?.reparaciones_descuento || {};
export const descuentoReparaciones = { minimo: Number(descRep.minimo_arreglos) || 2, porcentaje: Number(descRep.porcentaje) || 0 };

// Marca de cada renglón: campo "marca" (Samsung, Motorola, Xiaomi…); si falta, se toma del nombre del modelo.
const marcaDe = (it: any) => String(it.marca || (/^iphone/i.test(it.modelo) ? 'iPhone' : 'Otros'));
const ordenServ = (s: string) => { const i = repServicios.indexOf(s); return i === -1 ? 999 : i; };
const repModelos: { modelo: string; marca: string }[] = [];
for (const it of (reparacionesJson as any).items as any[])
  if (!repModelos.some((m) => m.modelo === it.modelo)) repModelos.push({ modelo: it.modelo, marca: marcaDe(it) });
const modelosRep = repModelos.map(({ modelo, marca }) => ({
  modelo,
  marca,
  id: 'rep-' + modelo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  servicios: ((reparacionesJson as any).items as any[])
    .filter((it) => it.modelo === modelo)
    .sort((a, b) => ordenServ(a.servicio) - ordenServ(b.servicio))
    .map((it) => {
      const pr = precioDoble(it.precio_ars ? 'ARS' : null, it.precio_ars);
      // Las explicaciones generales (EEPROM, True Tone, flex de batería) son de iPhone; un renglón puede traer su propia "desc".
      const desc = it.desc ?? (marca === 'iPhone' ? repDescs[it.servicio] || '' : '');
      return { servicio: it.servicio as string, icono: ICONO_SERVICIO[it.servicio] || 'herramienta', desc, pesos: pr.pesos, usd: pr.consultar ? '' : '≈ ' + pr.usd, ars: pr.valor };
    }),
}));
const marcasRep = [...new Set(modelosRep.map((m) => m.marca))];
export const listaReparaciones = {
  nota: String((reparacionesJson as any).nota_pie || ''),
  modelos: modelosRep,
  marcas: marcasRep.map((marca) => ({ marca, modelos: modelosRep.filter((m) => m.marca === marca) })),
};

// ---------- Horario ----------
export interface Franja { dias: string[]; desde: string; hasta: string }
const hc = config.negocio.horario as any;
export const horario = {
  texto: String(hc.texto || ''),
  franjas: (hc.franjas || []) as Franja[],
};

export const mapaLink = config.negocio.mapa;
export const direccionCorta: string = (config.negocio as any).direccion_corta || 'Dirección a confirmar';
export const instagramSucursal2 = String((config.negocio as any).instagram_sucursal_2 || '').replace(/^@/, '');
export const instagram = String(config.negocio.instagram || '').replace(/^@/, '');
