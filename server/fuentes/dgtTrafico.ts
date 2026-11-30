// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// S.A.T.-APRS+ · Incidencias de tráfico de la DGT como eventos.
//
// La DGT (eTraffic / DATEX II, infocar.dgt.es) ya se descarga en server.ts; aquí
// sus incidencias se convierten en Evento[] para emitirlas como objetos APRS: los
// accidentes cercanos a la estación, pensado para REMER. El radio y la gravedad
// mínima los aplica la política de emisión, no esta función.
// Datos oficiales de la DGT (información pública de seguridad vial).

import type { Evento, Gravedad } from '../core/evento';

export interface IncidenciaDgt {
  tipo: string;            // ACCIDENTE, RETENCIÓN, OBRAS, METEOROLÓGICA...
  carretera?: string;
  provincia?: string;
  poblacion?: string;
  fecha?: string;
  descripcion?: string;
  nivel?: string;          // VERDE | AMARILLO | ROJO | NEGRO
  latitud: number;
  longitud: number;
  causa?: string;
  sentido?: string;
}

const GRAVEDAD: Record<string, Gravedad> = { VERDE: 'info', AMARILLO: 'amarillo', ROJO: 'naranja', NEGRO: 'rojo' };

/** ¿Es un accidente? La DGT usa «ACCIDENTE», a veces con texto extra. */
export function esAccidente(tipo: string | undefined | null): boolean {
  return /accidente/i.test(String(tipo ?? ''));
}

// Hash corto y estable (FNV-1a) para identificar la incidencia por su contenido:
// la DGT reasigna el id en cada descarga, así que el objeto no debe depender de él.
function hash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36).toUpperCase().padStart(7, '0').slice(-7);
}

/**
 * Incidencias de la DGT como eventos. Con `soloAccidentes` (de serie) deja fuera
 * obras, retenciones y demás, que se quedan para la pantalla. Cada accidente lleva
 * una identidad y un nombre de objeto APRS **estables** (del contenido), para no
 * duplicarlo ni «moverlo» en el mapa entre descargas.
 */
export function eventosTraficoDgt(
  incidencias: IncidenciaDgt[],
  opciones: { soloAccidentes?: boolean } = {},
  ahora: number = Date.now(),
): Evento[] {
  const soloAcc = opciones.soloAccidentes !== false;
  const fuera = new Map<string, Evento>();
  for (const i of incidencias ?? []) {
    const lat = Number(i.latitud), lon = Number(i.longitud);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;     // sin coordenadas no hay objeto
    if (soloAcc && !esAccidente(i.tipo)) continue;
    const clave = `${i.tipo}|${i.carretera ?? ''}|${lat.toFixed(3)}|${lon.toFixed(3)}|${i.fecha ?? ''}`;
    const h = hash(clave);
    const id = `dgt-trafico-${h}`;
    const t = i.fecha ? Date.parse(i.fecha) : NaN;
    const inicio = Number.isFinite(t) ? t : ahora;
    const gravedad = GRAVEDAD[String(i.nivel ?? '').toUpperCase()] ?? (esAccidente(i.tipo) ? 'naranja' : 'info');
    const donde = [i.carretera, i.poblacion].filter(Boolean).join(' ').trim() || i.provincia || 'Carretera';
    const que = esAccidente(i.tipo) ? 'Accidente' : (i.tipo || 'Incidencia');
    const sentido = i.sentido && !/ambos/i.test(i.sentido) ? ` sent. ${i.sentido}` : '';
    fuera.set(id, {
      id, tipo: 'trafico', gravedad,
      titulo: donde.slice(0, 60),
      detalle: `${que}${sentido}`.trim(),
      nombre: `TR${h}`,                 // nombre de objeto APRS estable (≤ 9 car.)
      lat, lon, inicio,
      fuente: 'DGT', real: true,
    });
  }
  return [...fuera.values()];
}
