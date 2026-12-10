// Interacciones de la página: pestañas, colores, comparador, horario, intro, menú y mapa.

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

// ---------- Intro (solo primera visita) ----------
function intro() {
  const el = $('.intro');
  if (!el || !document.documentElement.classList.contains('con-intro')) return;
  let t1 = 0, t2 = 0;
  const terminar = () => {
    clearTimeout(t1); clearTimeout(t2);
    try { localStorage.setItem('cc_intro', '1'); } catch {}
    document.documentElement.classList.remove('con-intro');
  };
  const salir = () => { el.classList.add('saliendo'); t2 = window.setTimeout(terminar, 600); };
  t1 = window.setTimeout(salir, 2300);
  $('.intro-saltar', el)?.addEventListener('click', terminar);
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') terminar(); }, { once: true });
}

// ---------- Menú en celular ----------
function menu() {
  const btn = $<HTMLButtonElement>('.btn-menu');
  const nav = $('#menu-principal');
  if (!btn || !nav) return;
  const poner = (abierto: boolean) => { btn.setAttribute('aria-expanded', String(abierto)); nav.classList.toggle('abierto', abierto); };
  btn.addEventListener('click', () => poner(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (ev) => { if ((ev.target as Element).closest('a')) poner(false); });
}

// ---------- Abierto / cerrado (hora de Argentina) ----------
function horario() {
  const el = $('.estado[data-horario]');
  if (!el) return;
  let franjas: { dias: string[]; desde: string; hasta: string }[] = [];
  try { franjas = JSON.parse(el.dataset.horario || '[]'); } catch {}
  const DIAS: Record<string, string> = { Mon: 'lun', Tue: 'mar', Wed: 'mie', Thu: 'jue', Fri: 'vie', Sat: 'sab', Sun: 'dom' };
  const min = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
  const actualizar = () => {
    let abierto = false;
    try {
      const partes = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
      }).formatToParts(new Date());
      const dia = partes.find((p) => p.type === 'weekday')?.value ?? '';
      const ahora = Number(partes.find((p) => p.type === 'hour')?.value ?? -1) * 60 + Number(partes.find((p) => p.type === 'minute')?.value ?? 0);
      abierto = franjas.some((f) => f.dias.includes(DIAS[dia]) && ahora >= min(f.desde) && ahora < min(f.hasta));
    } catch {}
    el.classList.toggle('abierto', abierto);
    el.classList.toggle('cerrado', !abierto);
    $('.estado-txt', el)!.textContent = abierto ? 'Abierto ahora' : 'Cerrado ahora';
  };
  actualizar();
  setInterval(actualizar, 60_000);
}

// ---------- Pestañas de equipos ----------
function pestanas() {
  const tabs = $$<HTMLButtonElement>('.pestanas [role="tab"]');
  const elegir = (tab: HTMLButtonElement, foco = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls')!);
      if (panel) {
        panel.hidden = !on;
        if (on) $$('.rv', panel).forEach((c) => c.classList.add('visible'));
      }
    });
    if (foco) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegir(t));
    t.addEventListener('keydown', (ev) => {
      const mov = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i }[ev.key];
      if (mov === undefined) return;
      ev.preventDefault();
      elegir(tabs[(i + mov + tabs.length) % tabs.length], true);
    });
  });
}

// ---------- Selector de color ----------
function colores() {
  document.addEventListener('click', (ev) => {
    const btn = (ev.target as Element).closest<HTMLButtonElement>('button.color');
    if (!btn) return;
    const tarjeta = btn.closest('.tarjeta-equipo')!;
    $$('button.color', tarjeta).forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const nombre = $('[data-color-nombre]', tarjeta);
    if (nombre) nombre.textContent = btn.dataset.nombre!;
    // Caja ilustrada: cambia el color de la pantalla
    const caja = $<SVGElement>('.boxart', tarjeta);
    if (caja) caja.style.setProperty('--caja', btn.dataset.caja!);
    // Fotos por color (si las hay)
    const fotos = $$<HTMLImageElement>('img[data-foto-color]', tarjeta);
    if (fotos.length) fotos.forEach((f) => (f.hidden = f.dataset.fotoColor !== btn.dataset.color));
  });
}

// ---------- Comparador ----------
function comparador() {
  const selects = $$<HTMLSelectElement>('.cmp-selectores select');
  const fichasEl = $('#cmp-fichas');
  if (!selects.length || !fichasEl) return;
  const fichas: Record<string, string[]> = JSON.parse(fichasEl.textContent || '{}');
  let siguiente = 0;

  const pintar = (col: number, id: string, resaltar = false) => {
    const tpl = $<HTMLTemplateElement>(`template[data-cmp="${CSS.escape(id)}"]`);
    const th = $(`.cmp-tabla thead th[data-col="${col}"]`);
    if (!tpl || !th) return;
    th.replaceChildren(tpl.content.cloneNode(true));
    $$(`.cmp-tabla td[data-col="${col}"]`).forEach((td) => {
      td.textContent = fichas[id]?.[Number(td.dataset.fila)] ?? '—';
      if (resaltar) { td.classList.remove('resaltar'); void td.offsetWidth; td.classList.add('resaltar'); }
    });
  };

  selects.forEach((s, i) => s.addEventListener('change', () => pintar(i, s.value, true)));

  // Botón "Comparar" de cada tarjeta: ocupa el próximo lugar libre (rotando entre los 3).
  document.addEventListener('click', (ev) => {
    const a = (ev.target as Element).closest<HTMLAnchorElement>('[data-comparar]');
    if (!a) return;
    const id = a.dataset.comparar!;
    const ya = selects.findIndex((s) => s.value === id);
    const col = ya !== -1 ? ya : siguiente;
    if (ya === -1) {
      selects[col].value = id;
      siguiente = (siguiente + 1) % selects.length;
    }
    pintar(col, id, true);
  });
}

// ---------- Aparición suave al hacer scroll ----------
function aparicion() {
  const items = $$('.rv');
  if (!('IntersectionObserver' in window)) { items.forEach((i) => i.classList.add('visible')); return; }
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((i) => io.observe(i));
}

// ---------- Mapa (se carga al tocarlo) ----------
function mapa() {
  const btn = $<HTMLButtonElement>('.mapa-cargar');
  btn?.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = btn.dataset.mapa!;
    f.title = 'Mapa: Ü Accesorios';
    f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade';
    btn.replaceWith(f);
  });
}

// ---------- Dólar del día ----------
// Cotización en uso. Arranca con la de la publicación; el cotizador de canje la lee de acá.
let dolarActual = Number($('[data-dolar-base]')?.dataset.dolarBase) || 0;
const fmtNum = (n: number) => n.toLocaleString('es-AR');
const fmtPesos = (n: number) => '$ ' + fmtNum(Math.round(n / 1000) * 1000);
const fmtUsd = (n: number) => 'U$S ' + fmtNum(Math.round(n));

// La página trae grabada la cotización del momento de la publicación. Si en /api/dolar hay una
// más nueva (se actualiza de lunes a viernes), se recalculan los precios convertidos.
async function dolarDelDia() {
  const base = Number($('[data-dolar-base]')?.dataset.dolarBase);
  if (!base) return;
  let d: { valor: number; fecha: string; rosario?: boolean };
  try {
    const r = await fetch('/api/dolar', { headers: { accept: 'application/json' } });
    if (!r.ok) return;
    d = await r.json();
  } catch { return; }
  const valor = Number(d.valor);
  if (!(valor >= 300 && valor <= 20000) || valor === base) return;
  const fmt = (n: number) => n.toLocaleString('es-AR');
  const fecha = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit' }).format(new Date(d.fecha));
  const etiqueta = d.rosario === false ? 'Dólar blue (venta)' : 'Dólar blue Rosario (venta)';
  const raices: ParentNode[] = [document, ...$$<HTMLTemplateElement>('template[data-cmp]').map((t) => t.content)];
  for (const raiz of raices) {
    $$('[data-conv]', raiz).forEach((el) => {
      const v = Number(el.dataset.v);
      el.textContent = el.dataset.conv === 'pesos'
        ? '$ ' + fmt(Math.round((v * valor) / 1000) * 1000)
        : (el.dataset.pre || '') + 'U$S ' + fmt(Math.round(v / valor));
    });
  }
  $$('[data-dolar-valor]').forEach((el) => (el.textContent = fmt(valor)));
  $$('[data-dolar-fecha]').forEach((el) => (el.textContent = fecha));
  $$('[data-dolar-etiqueta]').forEach((el) => (el.textContent = el.dataset.dolarEtiqueta === 'min' ? etiqueta.replace('Dólar', 'dólar') : etiqueta));
  dolarActual = valor;
  document.dispatchEvent(new Event('cc:dolar'));
}

// ---------- Plan canje ----------
interface DatosCanje {
  bateria: { id: string; nombre: string; descuento: number | null }[];
  estado: { id: string; nombre: string; descuento: number | null; con_danos?: boolean }[];
  danos: { id: string; nombre: string; servicio: string }[];
  reparaciones: Record<string, Record<string, number | null>>;
  modelos: { modelo: string; valores: Record<string, number | null> }[];
  destinos: { id: string; modelo: string; etiqueta: string; detalle: string; moneda: 'USD' | 'ARS'; valor: number }[];
  whatsapp: string;
}

function canje() {
  const form = $<HTMLFormElement>('#canje-form');
  const datosEl = $('#canje-datos');
  if (!form || !datosEl) return;
  const D: DatosCanje = JSON.parse(datosEl.textContent || '{}');
  const modeloSel = $<HTMLSelectElement>('#canje-modelo', form)!;
  const destinoSel = $<HTMLSelectElement>('#canje-destino', form)!;
  const caps = $('#canje-caps', form)!;
  const danosBox = $('#canje-danos', form);
  const out = (k: string) => $(`[data-canje="${k}"]`)!;
  const elegido = (name: string) => $<HTMLInputElement>(`input[name="${name}"]:checked`, form)?.value ?? '';

  const pintarCapacidades = () => {
    const m = D.modelos.find((x) => x.modelo === modeloSel.value);
    const antes = elegido('capacidad');
    const lista = Object.keys(m?.valores ?? {});
    const marcar = lista.includes(antes) ? antes : lista[0];
    caps.replaceChildren(...lista.map((c) => {
      const l = document.createElement('label');
      l.className = 'canje-chip';
      const i = document.createElement('input');
      i.type = 'radio'; i.name = 'capacidad'; i.value = c; i.checked = c === marcar;
      const s = document.createElement('span'); s.textContent = c;
      l.append(i, s);
      return l;
    }));
  };

  const conDanos = () => !!D.estado.find((e) => e.id === elegido('estado'))?.con_danos;
  const danosMarcados = () =>
    conDanos() ? [...form.querySelectorAll<HTMLInputElement>('input[name="dano"]:checked')].map((i) => i.value) : [];

  // Piezas rotas marcadas, con el precio de su reparación en pesos (null = sin precio para ese modelo).
  const piezas = () => {
    const precios = D.reparaciones?.[modeloSel.value] || {};
    return danosMarcados().map((id) => ({
      id,
      nombre: D.danos.find((d) => d.id === id)?.nombre ?? id,
      ars: precios[id] ?? null,
    }));
  };

  // Valor de toma en U$S, o null si falta algún dato para calcularlo.
  const valorToma = () => {
    const m = D.modelos.find((x) => x.modelo === modeloSel.value);
    const base = m?.valores[elegido('capacidad')];
    const bat = D.bateria.find((b) => b.id === elegido('bateria'))?.descuento;
    const est = D.estado.find((e) => e.id === elegido('estado'))?.descuento;
    if (base == null || bat == null || est == null) return null;
    const p = piezas();
    if (conDanos() && !p.length) return null;
    if (p.some((x) => x.ars == null)) return null;
    if (p.length && !dolarActual) return null;
    const reparar = p.reduce((s, x) => s + (x.ars as number), 0) / (dolarActual || 1);
    return Math.max(0, base - bat - est - reparar);
  };

  const pintarDesc = () => {
    const desc = out('desc');
    const p = piezas();
    if (!p.length) { desc.hidden = true; desc.textContent = ''; return; }
    desc.hidden = false;
    desc.textContent = p
      .map((x) => `− ${x.nombre}: ${x.ars == null ? 'a cotizar' : fmtPesos(x.ars) + (dolarActual ? ` (≈ ${fmtUsd(x.ars / dolarActual)})` : '')}`)
      .join(' · ');
  };

  const calcular = () => {
    const equipo = `${modeloSel.value} · ${elegido('capacidad')}`;
    if (danosBox) danosBox.hidden = !conDanos();
    pintarDesc();
    const toma = valorToma();
    const destino = D.destinos.find((d) => d.id === destinoSel.value);
    out('equipo').textContent = equipo;
    out('valor').textContent = toma === null ? 'A cotizar' : fmtUsd(toma);
    out('valor2').textContent =
      toma === null
        ? conDanos() && !danosMarcados().length ? 'Marcá qué tiene roto' : 'Te lo cotizamos por WhatsApp'
        : '≈ ' + fmtPesos(toma * dolarActual);

    const cuenta = out('cuenta');
    let lineaDestino = '';
    let lineaDiferencia = '';
    if (destino) {
      lineaDestino = `${destino.modelo} (${destino.etiqueta.toLowerCase()}, ${destino.detalle})`;
      const precioUsd = destino.moneda === 'USD' ? destino.valor : destino.valor / dolarActual;
      out('destino-nombre').textContent = destino.modelo;
      out('destino-precio').textContent = destino.moneda === 'USD' ? fmtUsd(destino.valor) : fmtPesos(destino.valor);
      if (toma === null) {
        out('menos').textContent = 'a cotizar';
        out('total-tit').textContent = 'Pagás la diferencia';
        out('total').textContent = 'A cotizar';
        out('total2').textContent = '';
      } else {
        const dif = precioUsd - toma;
        out('menos').textContent = '− ' + (destino.moneda === 'USD' ? fmtUsd(toma) : fmtPesos(toma * dolarActual));
        out('total-tit').textContent = dif > 0 ? 'Pagás la diferencia' : 'Tu usado cubre el precio';
        const principal = destino.moneda === 'USD' ? fmtUsd(Math.abs(dif)) : fmtPesos(Math.abs(dif) * dolarActual);
        const otra = destino.moneda === 'USD' ? fmtPesos(Math.abs(dif) * dolarActual) : fmtUsd(Math.abs(dif));
        out('total').textContent = dif > 0 ? principal : 'Consultanos';
        out('total2').textContent = dif > 0 ? `≈ ${otra}` : 'Te contamos cómo seguimos';
        lineaDiferencia = dif > 0 ? `${principal} (≈ ${otra})` : 'mi usado cubre el precio';
      }
    }
    cuenta.hidden = !destino;

    const nombre = (lista: { id: string; nombre: string }[], id: string) => lista.find((x) => x.id === id)?.nombre ?? '';
    const msj = [
      "Hola Ü Accesorios! Quiero hacer un plan canje.",
      `Mi equipo: ${equipo}`,
      `Batería: ${nombre(D.bateria, elegido('bateria'))}`,
      `Estado: ${nombre(D.estado, elegido('estado'))}`,
      piezas().length ? `Piezas rotas: ${piezas().map((x) => x.nombre).join(', ')}` : '',
      `Valor estimado en la web: ${toma === null ? 'a cotizar' : fmtUsd(toma)}`,
      `Me quiero llevar: ${lineaDestino || 'todavía no sé'}`,
      lineaDiferencia && `Diferencia estimada: ${lineaDiferencia}`,
      'Día y horario que me queda cómodo: ',
    ].filter(Boolean).join('\n');
    out('wa').setAttribute('href', `${D.whatsapp}?text=${encodeURIComponent(msj)}`);
  };

  form.addEventListener('submit', (ev) => ev.preventDefault());
  modeloSel.addEventListener('change', () => { pintarCapacidades(); calcular(); });
  form.addEventListener('change', calcular);
  document.addEventListener('cc:dolar', calcular);

  // "Usá tu iPhone como parte de pago" en cada tarjeta: deja ese equipo como destino.
  document.addEventListener('click', (ev) => {
    const a = (ev.target as Element).closest<HTMLElement>('[data-canje-destino]');
    if (!a) return;
    destinoSel.value = a.dataset.canjeDestino!;
    calcular();
  });

  pintarCapacidades();
  calcular();
}

// ---------- Contador de clics (si se activa la analítica de Plausible) ----------
function eventos() {
  document.addEventListener('click', (ev) => {
    const el = (ev.target as Element).closest<HTMLElement>('[data-evento]');
    const plausible = (window as any).plausible;
    if (el && typeof plausible === 'function') plausible(el.dataset.evento);
  });
}

// ---------- Reparaciones: presupuesto al instante ----------
function presupuesto() {
  const raiz = $('#rep');
  const sel = $<HTMLSelectElement>('#rep-modelo');
  if (!raiz || !sel) return;
  const recargo = Number(raiz.dataset.recargo) || 0.35;
  const desc = Number(raiz.dataset.desc) || 0;
  const descMin = Number(raiz.dataset.descMin) || 2;
  const waBase = raiz.dataset.wa || 'https://wa.me/';
  const out = (k: string) => $(`[data-rep="${k}"]`, raiz)!;

  const calcular = () => {
    const grupos = $$<HTMLElement>('.rep-grilla', raiz);
    grupos.forEach((g) => (g.hidden = g.id !== sel.value));
    const grupo = grupos.find((g) => g.id === sel.value);
    const modelo = grupo?.dataset.modelo || sel.options[sel.selectedIndex]?.text || '';
    out('modelo').textContent = modelo;
    const marcados = grupo ? [...grupo.querySelectorAll<HTMLInputElement>('input[name="rep-serv"]:checked')] : [];
    const items = marcados.map((i) => ({ nombre: i.dataset.nombre || i.value, ars: Number(i.dataset.ars) || 0 }));
    const subtotal = items.reduce((s, x) => s + x.ars, 0);
    const faltan = items.some((x) => !x.ars);
    const conDesc = desc > 0 && items.length >= descMin && subtotal > 0;
    const descuento = conDesc ? subtotal * desc : 0;
    const total = subtotal - descuento;

    const lista = out('lista');
    lista.replaceChildren(...items.map((x) => {
      const li = document.createElement('li');
      const n = document.createElement('span'); n.textContent = x.nombre;
      const b = document.createElement('b'); b.textContent = x.ars ? fmtPesos(x.ars) : 'a cotizar';
      li.append(n, b);
      return li;
    }));
    const hay = items.length > 0;
    lista.hidden = !hay;
    out('vacio').hidden = hay;
    out('totales').hidden = !hay;
    out('cotizar').hidden = !faltan;
    out('sub-fila').hidden = !conDesc;
    out('desc-fila').hidden = !conDesc;
    out('sub').textContent = fmtPesos(subtotal);
    out('desc').textContent = '− ' + fmtPesos(descuento);
    const pista = out('pista');
    const faltaUno = desc > 0 && hay && items.length < descMin;
    pista.hidden = !faltaUno;
    pista.textContent = faltaUno ? `Sumá ${descMin - items.length === 1 ? 'un arreglo más' : `${descMin - items.length} arreglos más`} y tenés ${Math.round(desc * 100)}% OFF en el total.` : '';
    out('total').textContent = total ? fmtPesos(total) + (faltan ? ' +' : '') : 'A cotizar';
    out('usd').textContent = total && dolarActual ? '≈ ' + fmtUsd(total / dolarActual) : '';
    out('tarjeta').textContent = total ? fmtPesos(total * (1 + recargo)) : 'A cotizar';

    const msj = [
      "Hola Ü Accesorios! Quiero sacar un turno para una reparación.",
      `Modelo: ${modelo}`,
      hay ? `Arreglos: ${items.map((x) => `${x.nombre} (${x.ars ? fmtPesos(x.ars) : 'a cotizar'})`).join(', ')}` : 'Qué le pasa: ',
      conDesc ? `Subtotal: ${fmtPesos(subtotal)} · Descuento ${Math.round(desc * 100)}% por ${descMin} o más arreglos: − ${fmtPesos(descuento)}` : '',
      total ? `Presupuesto en la web: ${fmtPesos(total)} en efectivo (con tarjeta ${fmtPesos(total * (1 + recargo))})${faltan ? ' + lo que haya que cotizar' : ''}` : '',
      'Día y horario que me queda cómodo: ',
    ].filter(Boolean).join('\n');
    out('wa').setAttribute('href', `${waBase}?text=${encodeURIComponent(msj)}`);
  };

  sel.addEventListener('change', calcular);
  raiz.addEventListener('change', calcular);
  document.addEventListener('cc:dolar', calcular);
  calcular();
}

intro();
menu();
horario();
pestanas();
colores();
comparador();
aparicion();
mapa();
eventos();
canje();
presupuesto();
dolarDelDia();
