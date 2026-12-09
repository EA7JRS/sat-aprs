// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Mapa de la estación: un mapa base y, encima, capas con todo lo que llega
// con coordenadas. Es solo para verlo: nada se retransmite por estar aquí.
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Pantalla } from '../navigation';
import { customFetch } from '../utils/customFetch';
import { TelemetryConfig } from '../types';
import { vigenciaLegible, tituloAviso, haceCuanto } from '../utils/useAvisos';
import { htmlSimbolo } from '../utils/simboloAprs';
import { nombreSimbolo } from '../../server/core/simbolosAprs';

interface AvisoMapa {
  id: string; tipo: string; gravedad: 'info' | 'amarillo' | 'naranja' | 'rojo'; titulo: string; detalle: string; fuente: string;
  inicio: number; fin: number; lat: number; lon: number; cumple: boolean; zona: Array<[number, number]> | null;
}
interface Incidencia { id: string; tipo: string; carretera: string; poblacion: string; provincia: string; nivel: string; descripcion: string; lat: number; lon: number }
interface EstacionAprs { nombre: string; origen: string; clase: 'estacion' | 'objeto' | 'item'; lat: number; lon: number; simbolo: string; comentario: string; via: 'RF' | 'IS'; ultima: number }
interface BarcoMapa { mmsi: number; nombre: string; clase: string; categoria?: CategoriaBarco; indicativo: string; destino: string; lat: number; lon: number; sog: number | null; rumbo: number | null; ultima: number }
interface AvionMapa { hex: string; vuelo: string; lat: number; lon: number; altitud: number | null; velocidad: number | null; rumbo: number | null; squawk: string; emergencia: string; enTierra: boolean; ultima: number }
interface EstacionNavtexMapa { nombre: string; pais: string; letra: string; khz: number; lat: number; lon: number; horas: string[]; alcanceMn: number | null; mn: number | null; enAlcance: boolean; seguida: boolean }
interface DatosMapa {
  estacion: { lat: number; lon: number; indicativo: string; gps: boolean; radioSismosKm: number; radioMeteoKm: number; simbolo?: string };
  avisos: AvisoMapa[];
  aprs: EstacionAprs[];
  ais: BarcoMapa[];
  adsb: AvionMapa[];
  trafico: Incidencia[];
  traficoReal: boolean;
  navtex?: EstacionNavtexMapa[];
}

type IdCapa = 'estacion' | 'avisos' | 'aprs' | 'ais' | 'adsb' | 'trafico' | 'navtex';

const COLOR_NIVEL: Record<string, string> = { rojo: '#f87171', naranja: '#fb923c', amarillo: '#fde047', info: '#94a3b8' };
const COLOR_TRAFICO: Record<string, string> = { NEGRO: '#0f172a', ROJO: '#f87171', AMARILLO: '#fde047', VERDE: '#4ade80' };

/** Grupos de barcos, colores y nombres (los de las apps de AIS). Ro-Ro y portacontenedores no se distinguen por el
 *  tipo AIS: el servidor los deja en carga (server/ais.ts, categoriaBarco). */
type CategoriaBarco = 'roro' | 'carga' | 'contenedor' | 'tanque' | 'pasaje' | 'pesca' | 'servicio' | 'recreo' | 'offshore' | 'militar' | 'otros';
const CATEGORIAS: Array<{ id: CategoriaBarco; nombre: string; relleno: string; borde: string; nota?: string }> = [
  { id: 'roro', nombre: 'Ro-Ro', relleno: '#14737b', borde: '#0b3f44', nota: 'el tipo AIS no lo distingue: va en carga seca' },
  { id: 'carga', nombre: 'Carga seca', relleno: '#8ef08e', borde: '#1d7a1d' },
  { id: 'contenedor', nombre: 'Portacontenedores', relleno: '#ffc61a', borde: '#a8790a', nota: 'el tipo AIS no lo distingue: va en carga seca' },
  { id: 'tanque', nombre: 'Petroleros y tanques', relleno: '#ff2a1a', borde: '#8a0d05' },
  { id: 'pasaje', nombre: 'Pasaje', relleno: '#1a5cff', borde: '#0a2a99' },
  { id: 'pesca', nombre: 'Pesca', relleno: '#f7987a', borde: '#8a3a1e' },
  { id: 'servicio', nombre: 'Servicio', relleno: '#22f0f0', borde: '#0e8080' },
  { id: 'recreo', nombre: 'Recreo', relleno: '#dd33ff', borde: '#7a1a8f' },
  { id: 'offshore', nombre: 'Offshore', relleno: '#2ab3c4', borde: '#12656f' },
  { id: 'militar', nombre: 'Militar', relleno: '#343a40', borde: '#e5484d' },
  { id: 'otros', nombre: 'Sin tipo u otros', relleno: '#94a3b8', borde: '#334155' },
];
const CATEGORIA = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c])) as Record<CategoriaBarco, typeof CATEGORIAS[number]>;

/** Flecha orientada al rumbo (solo números y colores fijos en el HTML); sin rumbo, un punto. */
function flecha(color: string, rumbo: number | null, lado: number, borde = '#0f172a'): L.DivIcon {
  const forma = rumbo === null
    ? `<circle cx="12" cy="12" r="6" fill="${color}" stroke="${borde}" stroke-width="2"/>`
    : `<path d="M12 2 19 21 12 16.5 5 21Z" fill="${color}" stroke="${borde}" stroke-width="1.6" stroke-linejoin="round" transform="rotate(${Math.round(rumbo)} 12 12)"/>`;
  return L.divIcon({ className: '', iconSize: [lado, lado], iconAnchor: [lado / 2, lado / 2], html: `<svg viewBox="0 0 24 24" width="${lado}" height="${lado}" aria-hidden="true">${forma}</svg>` });
}

/** Contenido de un globo hecho con nodos de texto: los datos vienen de fuera y no se interpretan como HTML. */
function globo(titulo: string, lineas: string[]): HTMLElement {
  const caja = document.createElement('div');
  const h = document.createElement('strong');
  h.textContent = titulo;
  caja.appendChild(h);
  for (const linea of lineas.filter(Boolean)) {
    const p = document.createElement('div');
    p.textContent = linea;
    caja.appendChild(p);
  }
  return caja;
}

export default function Mapa({ onIr, config, onGuardar }: { onIr: (p: Pantalla) => void; config: TelemetryConfig; onGuardar: (c: Partial<TelemetryConfig>) => Promise<boolean> }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const grupos = useRef<Record<IdCapa, L.LayerGroup> | null>(null);
  const centrado = useRef(false);
  const [datos, setDatos] = useState<DatosMapa | null>(null);
  const [error, setError] = useState(false);
  // Grupos de barcos que se ven (todos de serie); se recuerda en este navegador
  const [tiposAis, setTiposAis] = useState<Record<CategoriaBarco, boolean>>(() => {
    const todos = Object.fromEntries(CATEGORIAS.map((c) => [c.id, true])) as Record<CategoriaBarco, boolean>;
    try { return { ...todos, ...JSON.parse(localStorage.getItem('sat_mapa_ais_tipos') || '{}') }; } catch { return todos; }
  });
  const ponerTipoAis = (id: CategoriaBarco, si: boolean) => setTiposAis((t) => {
    const n = { ...t, [id]: si };
    try { localStorage.setItem('sat_mapa_ais_tipos', JSON.stringify(n)); } catch { /* solo esta sesión */ }
    return n;
  });
  const [visibles, setVisibles] = useState<Record<IdCapa, boolean>>(() => {
    try {
      return { estacion: true, avisos: true, aprs: true, ais: true, adsb: true, trafico: false, navtex: false, ...JSON.parse(localStorage.getItem('sat_mapa_capas') || '{}') };
    } catch {
      return { estacion: true, avisos: true, aprs: true, ais: true, adsb: true, trafico: false, navtex: false };
    }
  });

  // Crear el mapa una sola vez
  useEffect(() => {
    if (!contenedor.current || mapa.current) return;
    const m = L.map(contenedor.current, { center: [40.2, -3.7], zoom: 6, worldCopyJump: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    }).addTo(m);
    L.control.scale({ imperial: false }).addTo(m);
    grupos.current = { navtex: L.layerGroup(), trafico: L.layerGroup(), ais: L.layerGroup(), adsb: L.layerGroup(), aprs: L.layerGroup(), avisos: L.layerGroup(), estacion: L.layerGroup() };
    mapa.current = m;
    return () => {
      m.remove();
      mapa.current = null;
      grupos.current = null;
    };
  }, []);

  // Datos: al entrar y cada 30 s
  useEffect(() => {
    let vivo = true;
    const cargar = async () => {
      try {
        const r = await customFetch('/api/mapa');
        if (!r.ok) throw new Error(String(r.status));
        const j = await r.json();
        if (vivo) { setDatos(j); setError(false); }
      } catch {
        if (vivo) setError(true);
      }
    };
    cargar();
    const t = setInterval(cargar, 30000);
    return () => { vivo = false; clearInterval(t); };
  }, []);

  // Pintar las capas cuando cambian los datos
  useEffect(() => {
    const m = mapa.current;
    const g = grupos.current;
    if (!m || !g || !datos) return;
    g.estacion.clearLayers();
    g.avisos.clearLayers();
    g.trafico.clearLayers();
    g.aprs.clearLayers();
    g.ais.clearLayers();
    g.adsb.clearLayers();
    g.navtex.clearLayers();

    const e = datos.estacion;
    L.circle([e.lat, e.lon], { radius: e.radioSismosKm * 1000, color: '#38bdf8', weight: 1, dashArray: '6 6', fill: false, interactive: false }).addTo(g.estacion);
    const propio = htmlSimbolo(e.simbolo, 24);
    (propio
      ? L.marker([e.lat, e.lon], { zIndexOffset: 1000, icon: L.divIcon({ className: '', iconSize: [32, 32], iconAnchor: [16, 16], popupAnchor: [0, -14],
          html: `<span style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;border:3px solid #38bdf8;background:rgba(255,255,255,.9)">${propio}</span>` }) })
      : L.circleMarker([e.lat, e.lon], { radius: 8, color: '#0c4a6e', weight: 2, fillColor: '#38bdf8', fillOpacity: 1 }))
      .bindPopup(globo(e.indicativo, [e.gps ? 'Posición del GPS' : 'Posición fija', `Radio de sismos: ${e.radioSismosKm} km`, `Radio de avisos meteo: ${e.radioMeteoKm} km del borde de la zona`]))
      .addTo(g.estacion);

    // Primero los que no se difunden, para que los que sí queden encima
    for (const a of [...datos.avisos].sort((x, y) => Number(x.cumple) - Number(y.cumple))) {
      const color = COLOR_NIVEL[a.gravedad] || COLOR_NIVEL.info;
      const texto = globo(tituloAviso(a), [
        a.titulo,
        `Nivel ${a.gravedad} · ${a.fuente}`,
        vigenciaLegible(a.inicio, a.fin),
        a.cumple ? 'Se difunde desde esta estación' : 'No se difunde desde esta estación',
      ]);
      if (a.zona && a.zona.length >= 3) {
        L.polygon(a.zona, { color, weight: a.cumple ? 3 : 1, fillColor: color, fillOpacity: a.cumple ? 0.35 : 0.15 }).bindPopup(texto).addTo(g.avisos);
      } else {
        L.circleMarker([a.lat, a.lon], { radius: a.cumple ? 10 : 6, color: '#0f172a', weight: 1.5, fillColor: color, fillOpacity: 0.9 }).bindPopup(texto).addTo(g.avisos);
      }
    }

    // APRS: su símbolo; el aro, verde lo oído por radio y violeta lo que llega por Internet; los objetos, cuadrados
    for (const x of datos.aprs || []) {
      const color = x.via === 'RF' ? '#4ade80' : '#c084fc';
      const texto = globo(x.nombre, [
        x.clase === 'estacion' ? '' : `${x.clase === 'objeto' ? 'Objeto' : 'Ítem'} de ${x.origen}`,
        nombreSimbolo(x.simbolo),
        x.comentario,
        `${x.via === 'RF' ? 'Oído por radio' : 'Recibido por APRS-IS'} · ${haceCuanto(x.ultima)}`,
      ]);
      // Con símbolo válido, el de aprs.fi; debajo, un aro del color de la vía (redondo la estación, cuadrado el objeto)
      const simbolo = htmlSimbolo(x.simbolo, 22);
      if (simbolo) {
        const forma = x.clase === 'estacion' ? 'border-radius:50%' : 'border-radius:4px';
        L.marker([x.lat, x.lon], {
          icon: L.divIcon({ className: '', iconSize: [28, 28], iconAnchor: [14, 14], popupAnchor: [0, -12],
            html: `<span style="display:flex;align-items:center;justify-content:center;width:28px;height:28px;${forma};border:2px solid ${color};background:rgba(255,255,255,.85)">${simbolo}</span>` }),
        }).bindPopup(texto).bindTooltip(x.nombre).addTo(g.aprs);
      } else if (x.clase === 'estacion') {
        L.circleMarker([x.lat, x.lon], { radius: 6, color: '#0f172a', weight: 1.5, fillColor: color, fillOpacity: 0.95 }).bindPopup(texto).bindTooltip(x.nombre).addTo(g.aprs);
      } else {
        L.marker([x.lat, x.lon], {
          icon: L.divIcon({ className: '', iconSize: [12, 12], html: `<span style="display:block;width:10px;height:10px;border:1.5px solid #0f172a;background:${color}"></span>` }),
        }).bindPopup(texto).bindTooltip(x.nombre).addTo(g.aprs);
      }
    }

    // AIS (azul) y ADS-B (ámbar): una flecha orientada al rumbo, o un punto si no se conoce
    for (const b of datos.ais || []) {
      const cat = CATEGORIA[b.categoria ?? 'otros'] ?? CATEGORIA.otros;
      if (!tiposAis[cat.id]) continue;
      L.marker([b.lat, b.lon], { icon: flecha(cat.relleno, b.rumbo, 18, cat.borde) })
        .bindPopup(globo(b.nombre || `MMSI ${b.mmsi}`, [
          [cat.nombre, b.clase && b.clase !== cat.nombre ? b.clase : '', b.indicativo, `MMSI ${b.mmsi}`].filter(Boolean).join(' · '),
          [b.sog !== null ? `${b.sog.toFixed(1)} nudos` : '', b.rumbo !== null ? `rumbo ${Math.round(b.rumbo)}°` : ''].filter(Boolean).join(' · '),
          b.destino ? `Destino: ${b.destino}` : '',
          `AIS · ${haceCuanto(b.ultima)}`,
        ]))
        .bindTooltip(b.nombre || String(b.mmsi))
        .addTo(g.ais);
    }
    for (const a of datos.adsb || []) {
      L.marker([a.lat, a.lon], { icon: flecha(a.emergencia ? '#f87171' : '#fbbf24', a.rumbo, 18) })
        .bindPopup(globo(a.vuelo || a.hex, [
          a.emergencia ? `${a.emergencia} (código ${a.squawk})` : '',
          [a.enTierra ? 'En tierra' : a.altitud !== null ? `${Math.round(a.altitud * 0.3048)} m (${a.altitud} ft)` : '', a.velocidad !== null ? `${Math.round(a.velocidad * 1.852)} km/h` : '', a.rumbo !== null ? `rumbo ${Math.round(a.rumbo)}°` : ''].filter(Boolean).join(' · '),
          `ICAO ${a.hex}${a.squawk ? ` · transpondedor ${a.squawk}` : ''}`,
          `ADS-B · ${haceCuanto(a.ultima)}`,
        ]))
        .bindTooltip(a.vuelo || a.hex)
        .addTo(g.adsb);
    }

    for (const i of datos.trafico) {
      L.circleMarker([i.lat, i.lon], { radius: 5, color: '#0f172a', weight: 1, fillColor: COLOR_TRAFICO[i.nivel] || '#94a3b8', fillOpacity: 0.9 })
        .bindPopup(globo(`${i.tipo} · ${i.carretera}`, [[i.poblacion, i.provincia].filter(Boolean).join(', '), i.descripcion, 'DGT']))
        .addTo(g.trafico);
    }

    // Estaciones NAVTEX: rombo; relleno si queda en alcance, hueco si no; más grande si se sigue su letra
    for (const n of datos.navtex || []) {
      const lado = n.seguida ? 18 : 14;
      const icono = L.divIcon({ className: '', iconSize: [lado, lado], iconAnchor: [lado / 2, lado / 2],
        html: `<svg viewBox="0 0 24 24" width="${lado}" height="${lado}" aria-hidden="true"><path d="M12 2 22 12 12 22 2 12Z" fill="${n.enAlcance ? '#2dd4bf' : '#0f172a'}" stroke="${n.enAlcance ? '#0f172a' : '#2dd4bf'}" stroke-width="2.4" stroke-linejoin="round"/></svg>` });
      L.marker([n.lat, n.lon], { icon: icono })
        .bindPopup(globo(`NAVTEX ${n.letra} · ${n.nombre}`, [
          `${n.khz === 4209 ? '4209,5' : n.khz} kHz · ${n.pais}`,
          n.horas.length ? `Emite a las ${n.horas.map((h) => `${h.slice(0, 2)}:${h.slice(2)}`).join(', ')} UTC` : '',
          [n.mn !== null ? `a ${n.mn} millas` : '', n.alcanceMn !== null ? `alcance ${n.alcanceMn} millas` : '', n.mn !== null && n.alcanceMn !== null ? (n.enAlcance ? 'en alcance' : 'fuera de alcance') : ''].filter(Boolean).join(' · '),
          n.seguida ? 'Sus avisos pasan a Avisos' : 'Letra no seguida',
        ]))
        .bindTooltip(`${n.letra} · ${n.nombre}`)
        .addTo(g.navtex);
    }

    if (!centrado.current) {
      m.setView([e.lat, e.lon], 8);
      centrado.current = true;
    }
  }, [datos, tiposAis]);

  // Mostrar u ocultar capas
  useEffect(() => {
    const m = mapa.current;
    const g = grupos.current;
    if (!m || !g) return;
    (Object.keys(g) as IdCapa[]).forEach((id) => {
      if (visibles[id]) g[id].addTo(m);
      else g[id].remove();
    });
    try { localStorage.setItem('sat_mapa_capas', JSON.stringify(visibles)); } catch { /* sin almacenamiento */ }
  }, [visibles, datos]);

  const casilla = (id: IdCapa, nombre: string, cuenta: string) => (
    <label key={id} className="flex items-center gap-2 min-h-[40px] px-3 rounded-full border border-slate-800 text-sm text-slate-200 cursor-pointer whitespace-nowrap">
      <input type="checkbox" id={`capa-${id}`} className="accent-sky-400" checked={visibles[id]} onChange={(ev) => setVisibles((v) => ({ ...v, [id]: ev.target.checked }))} />
      {nombre} <span className="text-slate-400">{cuenta}</span>
    </label>
  );

  return (
    <div className="flex flex-col gap-3" id="pagina-mapa">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-100">Mapa</h1>
        <button
          type="button"
          id="mapa-centrar"
          disabled={!datos}
          onClick={() => datos && mapa.current?.setView([datos.estacion.lat, datos.estacion.lon], 9)}
          className="min-h-[40px] px-4 rounded-lg border border-slate-700 text-sm font-semibold text-slate-200 hover:border-sky-500 disabled:opacity-40 cursor-pointer"
        >
          Centrar en la estación
        </button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Capas del mapa">
        {casilla('estacion', 'Estación', '')}
        {casilla('avisos', 'Avisos', datos ? `· ${datos.avisos.length}` : '')}
        {casilla('trafico', 'Tráfico', datos ? (datos.traficoReal ? `· ${datos.trafico.length}` : '· sin datos reales') : '')}
        {casilla('aprs', 'APRS', datos ? `· ${(datos.aprs || []).length}` : '')}
        {casilla('ais', 'AIS', datos ? `· ${(datos.ais || []).length}` : '')}
        {casilla('adsb', 'ADS-B', datos ? `· ${(datos.adsb || []).length}` : '')}
        {casilla('navtex', 'Estaciones NAVTEX', datos ? ((datos.navtex || []).length ? `· ${(datos.navtex || []).length}` : '· sin receptor') : '')}
      </div>

      {error && <p className="text-sm text-amber-300">No se pudieron cargar los datos del mapa.</p>}
      {visibles.aprs && (
        <p className="text-[13px] text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
          <span>Cada estación con su símbolo APRS; el aro dice por dónde llegó:</span>
          <span><span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-green-400 mr-1.5" />Oído por radio</span>
          <span><span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-purple-400 mr-1.5" />Recibido por APRS-IS</span>
          <span><span aria-hidden="true" className="inline-block h-2.5 w-2.5 bg-slate-400 mr-1.5" />Objetos (cuadrados)</span>
          <span><span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400 mr-1.5" />Aeronaves (ADS-B)</span>
          <span><span aria-hidden="true" className="inline-block h-2.5 w-2.5 rotate-45 bg-teal-400 mr-1.5" />Estaciones NAVTEX (rellenas: en alcance)</span>
        </p>
      )}

      {visibles.ais && (
        <details className="bg-slate-900 border border-slate-800 rounded-xl" id="ais-tipos">
          <summary className="cursor-pointer px-4 py-2.5 text-sm font-semibold text-slate-100 min-h-[44px] flex items-center">
            Barcos por tipo <span className="ml-2 font-normal text-slate-400">· {CATEGORIAS.filter((c) => tiposAis[c.id]).length} de {CATEGORIAS.length} a la vista</span>
          </summary>
          <ul className="px-2 pb-2 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-2">
            {CATEGORIAS.map((c) => {
              const n = (datos?.ais || []).filter((b) => (b.categoria ?? 'otros') === c.id).length;
              return (
                <li key={c.id}>
                  <label className="flex items-center gap-3 rounded-lg px-2 py-1.5 min-h-[44px] cursor-pointer hover:bg-slate-850" title={c.nota || ''}>
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2 19 21 12 16.5 5 21Z" fill={c.relleno} stroke={c.borde} strokeWidth="1.6" strokeLinejoin="round" transform="rotate(45 12 12)" /></svg>
                    <span className="flex-1 text-sm text-slate-100">{c.nombre} <span className="text-slate-400">· {n}</span>{c.nota && <small className="block text-xs text-slate-400">{c.nota}</small>}</span>
                    <input type="checkbox" role="switch" className="h-5 w-9 accent-sky-500 cursor-pointer" checked={tiposAis[c.id]} onChange={(e) => ponerTipoAis(c.id, e.target.checked)} aria-label={`Ver ${c.nombre}`} data-tipo={c.id} />
                  </label>
                </li>
              );
            })}
          </ul>
        </details>
      )}

      <div
        ref={contenedor}
        id="mapa"
        role="application"
        aria-label="Mapa de la estación y sus capas"
        className="w-full rounded-xl border border-slate-800 overflow-hidden bg-slate-900"
        style={{ height: 'min(70vh, 720px)', minHeight: 360 }}
      />


      <p className="text-sm text-slate-400">
        El mapa base se descarga de OpenStreetMap: sin Internet se ven las capas pero no el fondo. Los avisos se detallan en{' '}
        <button type="button" className="text-sky-400 font-semibold cursor-pointer" onClick={() => onIr('avisos')}>Avisos</button>
        {' y las incidencias de carretera en '}
        <button type="button" className="text-sky-400 font-semibold cursor-pointer" onClick={() => onIr('dgt')}>Tráfico</button>.
      </p>
    </div>
  );
}
