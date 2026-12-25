// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// S.A.T.-APRS+ · Lectura de la posición de una trama APRS recibida.
//
// Entiende los formatos con posición del protocolo: posición sin comprimir y
// comprimida (con o sin hora), objetos, ítems, Mic-E y tramas de terceros.
// Funciones puras: sirven para situar en el mapa lo que se oye por RF o llega
// de APRS-IS. No decide nada sobre retransmisión.

import { phgRangeMiles } from './formulas/radio';

export interface PosicionAprs {
  /** Estación que emite, o nombre del objeto/ítem. */
  nombre: string;
  /** Quién lo emitió (igual que `nombre` salvo en objetos e ítems). */
  origen: string;
  clase: 'estacion' | 'objeto' | 'item';
  lat: number;
  lon: number;
  /** Tabla y código del símbolo APRS (2 caracteres). */
  simbolo: string;
  comentario: string;
  /** true si el objeto o ítem se da de baja: hay que quitarlo del mapa. */
  baja: boolean;
  /** Rumbo (grados verdaderos) y velocidad, si la trama los lleva y se mueve. */
  rumbo?: number;
  velocidadKmh?: number;
  /** Altitud en metros, de «/A=» (pies) o del campo Mic-E «xxx}». */
  altitudM?: number;
  /** Estado Mic-E legible (Off Duty…Emergency, Custom-n o Unknown), solo en tramas Mic-E. */
  estadoMicE?: string;
  /** true si la estación declara emergencia: Mic-E código 000 o la palabra «EMERGENCY» en el comentario. */
  emergencia?: boolean;
  /** Telemetría base-91 del comentario (APRS 1.2, «|ss…|»): secuencia, hasta 5 analógicos y los 8 bits digitales. */
  telemetria?: { seq: number; analog: number[]; bits?: number };
  /** Extensión PHG / PHGR de una estación fija. */
  phg?: Phg;
}

/** Potencia (W), altura sobre el terreno (pies), ganancia (dB), rumbo de la antena (null = omnidireccional) y alcance. */
export interface Phg { potenciaW: number; alturaPies: number; gananciaDb: number; rumbo: number | null; alcanceKm: number; balizasHora?: number }

/**
 * «PHGphgd» tras el símbolo (APRS 1.0.1, cap. 7). El quinto carácter es la tasa de balizas por hora (0-9, A-Z) solo si
 * le sigue «/»: es lo que distingue el PHGR (aprs.org/aprs12/probes.txt); sin barra, es el comienzo del comentario.
 * La barra separadora se quita, salvo que sea la de «/A=».
 */
const RE_PHG = /^PHG(\d)([0-~])(\d)(\d)(?:([0-9A-Z])(?=\/))?(?:\/(?!A=-?\d))?/;
const RE_CSE = /^\d{3}\/\d{3}/;

function leerPhg(resto: string): Phg | undefined {
  const m = RE_PHG.exec(resto.replace(RE_CSE, ''));
  if (!m) return undefined;
  const potenciaW = Number(m[1]) ** 2, alturaPies = 10 * 2 ** (m[2].charCodeAt(0) - 48), gananciaDb = Number(m[3]), d = Number(m[4]);
  return {
    potenciaW, alturaPies, gananciaDb, rumbo: d >= 1 && d <= 8 ? d * 45 : null,
    alcanceKm: Math.min(20000, phgRangeMiles(potenciaW, alturaPies, gananciaDb) * 1.609344),
    ...(m[5] ? { balizasHora: parseInt(m[5], 36) } : {}),
  };
}

const enRango = (lat: number, lon: number) =>
  Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && !(lat === 0 && lon === 0);

function limpiarComentario(texto: string): string {
  return texto
    .replace(RE_CSE, '')                     // rumbo/velocidad
    .replace(RE_PHG, '')                     // potencia-altura-ganancia (y la tasa del PHGR)
    .replace(/^RNG\d{4}/, '')
    .replace(/^DFS\d{4}(?:\/(?!A=-?\d))?/, '')             // fuerza-altura-ganancia-directividad del omni DF (APRS 1.0.1)
    .replace(/\/A=-?\d{5,6}/, '')            // altitud
    .replace(/\|[!-{]{4,}\|/, '')            // telemetría base91
    .replace(/![!-{ ]{3}!/, '')              // precisión extra (DAO)
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

interface Cruda {
  lat: number; lon: number; simbolo: string; resto: string;
  rumbo?: number; velocidadKmh?: number; altitudM?: number; estadoMicE?: string; emergencia?: boolean;
}

const PIE_M = 0.3048;

/**
 * «!DAO!» (APRS 1.1, aprs.org/aprs12/datum.txt): afina la posición con un dígito más de
 * minuto en latitud y longitud. Datum en mayúscula = dígito 0-9 (milésimas de minuto);
 * en minúscula = base-91 ((char−33)·1,1·0,0001′). Se suma a la magnitud de cada coordenada.
 */
function aplicarDao(lat: number, lon: number, resto: string): { lat: number; lon: number } {
  const m = /!([A-Za-z])([!-{ ])([!-{ ])!/.exec(resto);
  if (!m) return { lat, lon };
  const d = m[1];
  let addLatMin: number, addLonMin: number;
  if (d >= 'A' && d <= 'Z') {
    const a = m[2].charCodeAt(0) - 48, o = m[3].charCodeAt(0) - 48;   // dígitos ASCII '0'..'9'
    if (a < 0 || a > 9 || o < 0 || o > 9) return { lat, lon };
    addLatMin = a * 0.001; addLonMin = o * 0.001;
  } else if (d >= 'a' && d <= 'z') {
    addLatMin = (m[2].charCodeAt(0) - 33) * 1.1 * 0.0001;
    addLonMin = (m[3].charCodeAt(0) - 33) * 1.1 * 0.0001;
  } else return { lat, lon };
  return { lat: lat + Math.sign(lat || 1) * addLatMin / 60, lon: lon + Math.sign(lon || 1) * addLonMin / 60 };
}

/** Telemetría base-91 del comentario (APRS 1.2): «|ss a1 … a5 bb|», cada par = (c1−33)·91+(c2−33). */
function leerTelemetriaBase91(resto: string): PosicionAprs['telemetria'] {
  const m = /\|([!-{]{2}(?:[!-{]{2}){1,6})\|/.exec(resto);
  if (!m) return undefined;
  const pares: number[] = [];
  for (let i = 0; i + 1 < m[1].length; i += 2) pares.push((m[1].charCodeAt(i) - 33) * 91 + (m[1].charCodeAt(i + 1) - 33));
  const seq = pares.shift()!;
  const analog = pares.slice(0, 5);
  const bits = pares.length > 5 ? pares[5] : undefined;   // 6º par = los 8 bits digitales (0..255)
  return { seq, analog, ...(bits !== undefined ? { bits } : {}) };
}

const NUDO_KMH = 1.852;
/** Rumbo y velocidad válidos (en nudos) o nada: parado o sin dato no cuenta como movimiento. */
function movimiento(rumbo: number, nudos: number): { rumbo?: number; velocidadKmh?: number } {
  if (!Number.isFinite(rumbo) || !Number.isFinite(nudos) || nudos <= 0 || nudos > 2000 || rumbo < 0 || rumbo > 360) return {};
  return { rumbo: rumbo % 360, velocidadKmh: Math.round(nudos * NUDO_KMH * 10) / 10 };
}

/** «DDMM.hhN/DDDMM.hhW-...» (19 caracteres); los espacios de ambigüedad cuentan como cero. */
function sinComprimir(t: string): Cruda | null {
  const m = /^([0-9 ]{4}\.[0-9 ]{2})([NS])(.)([0-9 ]{5}\.[0-9 ]{2})([EW])(.)/i.exec(t);
  if (!m) return null;
  const a = m[1].replace(/ /g, '0');
  const b = m[4].replace(/ /g, '0');
  if (Number(a.slice(2)) >= 60 || Number(b.slice(3)) >= 60) return null;
  let lat = parseInt(a.slice(0, 2), 10) + parseFloat(a.slice(2)) / 60;
  let lon = parseInt(b.slice(0, 3), 10) + parseFloat(b.slice(3)) / 60;
  if (m[2].toUpperCase() === 'S') lat = -lat;
  if (m[5].toUpperCase() === 'W') lon = -lon;
  if (!enRango(lat, lon)) return null;
  // Extensión de datos «rumbo/velocidad» (grados/nudos) justo tras el símbolo; en una estación meteorológica («_») es viento
  const ext = m[6] === '_' ? null : /^(\d{3})\/(\d{3})/.exec(t.slice(19));
  return { lat, lon, simbolo: m[3] + m[6], resto: t.slice(19), ...(ext ? movimiento(Number(ext[1]), Number(ext[2])) : {}) };
}

const base91 = (s: string) => [...s].reduce((n, c) => n * 91 + (c.charCodeAt(0) - 33), 0);

/** Posición comprimida: tabla, 4 de latitud, 4 de longitud, código, 2 de datos y tipo (13 caracteres). */
function comprimida(t: string): Cruda | null {
  if (t.length < 13 || !/^[/\\A-Za-j]/.test(t) || !/^[!-{]{8}$/.test(t.slice(1, 9))) return null;
  const lat = 90 - base91(t.slice(1, 5)) / 380926;
  const lon = -180 + base91(t.slice(5, 9)) / 190463;
  if (!enRango(lat, lon)) return null;
  // Bytes «cs»: con c entre «!» y «z» son rumbo (×4°) y velocidad (1,08^s − 1 nudos)
  const c = t.charCodeAt(10) - 33;
  const v = t.charCodeAt(11) - 33;
  const tipo = t.charCodeAt(12) - 33;
  // El byte de tipo dice qué son: con GGA (bits 3-4 = 10) llevan la altitud, 1,002^cs pies
  if (t[10] !== ' ' && c >= 0 && c <= 90 && v >= 0 && v <= 90 && ((tipo >> 3) & 3) === 2) {
    return { lat, lon, simbolo: t[0] + t[9], resto: t.slice(13), altitudM: Math.round(Math.pow(1.002, c * 91 + v) * PIE_M) };
  }
  // En una estación meteorológica («_») el rumbo y la velocidad son los del viento
  const mov = t[9] !== '_' && t[10] !== ' ' && c >= 0 && c <= 89 && v >= 0 ? movimiento(c * 4, Math.pow(1.08, v) - 1) : {};
  return { lat, lon, simbolo: t[0] + t[9], resto: t.slice(13), ...mov };
}

const posicion = (t: string): Cruda | null => (/^[0-9 ]/.test(t) ? sinComprimir(t) : comprimida(t));

/** Mic-E: la latitud viaja en el destino y el resto en el campo de información. */
function micE(destino: string, info: string): Cruda | null {
  const d = destino.split('-')[0];
  if (d.length !== 6 || info.length < 9) return null;
  const cifras: number[] = [];
  for (const c of d) {
    if (c >= '0' && c <= '9') cifras.push(c.charCodeAt(0) - 48);
    else if (c >= 'A' && c <= 'J') cifras.push(c.charCodeAt(0) - 65);
    else if (c >= 'P' && c <= 'Y') cifras.push(c.charCodeAt(0) - 80);
    else if (c === 'K' || c === 'L' || c === 'Z') cifras.push(0); // ambigüedad
    else return null;
  }
  let lat = cifras[0] * 10 + cifras[1] + (cifras[2] * 10 + cifras[3] + (cifras[4] * 10 + cifras[5]) / 100) / 60;
  if (!(d[3] >= 'P' && d[3] <= 'Z')) lat = -lat;
  const mas100 = d[4] >= 'P' && d[4] <= 'Z';
  const oeste = d[5] >= 'P' && d[5] <= 'Z';

  // Un byte fuera de lo que admite la norma es una trama dañada: no se sitúa
  const [b1, b2, b3] = [1, 2, 3].map((i) => info.charCodeAt(i));
  if (b1 < 38 || b1 > 127 || b2 < 38 || b2 > 97 || b3 < 28 || b3 > 127) return null;
  let grados = b1 - 28;
  if (mas100) grados += 100;
  if (grados >= 180 && grados <= 189) grados -= 80;
  else if (grados >= 190 && grados <= 199) grados -= 190;
  let minutos = info.charCodeAt(2) - 28;
  if (minutos >= 60) minutos -= 60;
  const centesimas = info.charCodeAt(3) - 28;
  if (grados < 0 || grados > 179 || minutos < 0 || minutos > 59 || centesimas < 0 || centesimas > 99) return null;
  let lon = grados + (minutos + centesimas / 100) / 60;
  if (oeste) lon = -lon;
  if (!enRango(lat, lon)) return null;
  // Tras el símbolo puede ir el tipo de equipo (>, ], `, ') y la altitud «xxx}» (base-91, −10000 m)
  let cola = info.slice(9).replace(/^[>\]`']/, '');
  let altitudM: number | undefined;
  const alt = /^([!-{])([!-{])([!-{])\}/.exec(cola);
  if (alt) {
    altitudM = (alt[1].charCodeAt(0) - 33) * 8281 + (alt[2].charCodeAt(0) - 33) * 91 + (alt[3].charCodeAt(0) - 33) - 10000;
    cola = cola.slice(4);
  }
  // Velocidad (nudos) y rumbo en los tres bytes siguientes a la longitud
  const sp = info.charCodeAt(4) - 28;
  const dc = info.charCodeAt(5) - 28;
  const se = info.charCodeAt(6) - 28;
  let nudos = sp * 10 + Math.floor(dc / 10);
  let rumbo = (dc % 10) * 100 + se;
  if (nudos >= 800) nudos -= 800;
  if (rumbo >= 400) rumbo -= 400;
  return { lat, lon, simbolo: info[8] + info[7], resto: cola, ...movimiento(rumbo, nudos), ...(altitudM !== undefined ? { altitudM } : {}), ...estadoMicE(destino) };
}

const MICE_STD: Record<number, string> = { 7: 'Off Duty', 6: 'En Route', 5: 'In Service', 4: 'Returning', 3: 'Committed', 2: 'Special', 1: 'Priority' };
const MICE_CUSTOM: Record<number, string> = { 7: 'Custom-0', 6: 'Custom-1', 5: 'Custom-2', 4: 'Custom-3', 3: 'Custom-4', 2: 'Custom-5', 1: 'Custom-6' };

/**
 * Estado Mic-E (APRS 1.0.1 cap. 10): los tres primeros caracteres del destino dan tres bits.
 * Código 000 = Emergency; 111 = Off Duty. A-K marca mensaje personalizado, P-Z estándar; mezcla = desconocido.
 */
function estadoMicE(destino: string): { estadoMicE: string; emergencia: boolean } {
  let code = 0, hayStd = false, hayCustom = false;
  for (let i = 0; i < 3; i++) {
    const c = destino[i];
    let bit = 0;
    if (c >= 'A' && c <= 'K') { bit = 1; hayCustom = true; }
    else if (c >= 'P' && c <= 'Z') { bit = 1; hayStd = true; }
    code = (code << 1) | bit;
  }
  if (code === 0) return { estadoMicE: 'Emergency', emergencia: true };
  const estadoMicE = hayCustom && hayStd ? 'Unknown' : hayCustom ? MICE_CUSTOM[code] : MICE_STD[code];
  return { estadoMicE, emergencia: false };
}

/**
 * Posición contenida en una trama APRS, o null si la trama no lleva posición
 * (mensajes, boletines, telemetría, estado...).
 */
export function leerPosicionAprs(origen: string, destino: string, info: string, nivel = 0): PosicionAprs | null {
  if (!info || !origen) return null;
  const emisor = origen.trim().toUpperCase();
  const tipo = info[0];
  const hecha = (c: Cruda | null, nombre = emisor, clase: PosicionAprs['clase'] = 'estacion', baja = false): PosicionAprs | null => {
    if (!c) return null;
    const { lat, lon } = aplicarDao(c.lat, c.lon, c.resto);
    const altFt = /\/A=(-?\d{5,6})/.exec(c.resto);
    const altitudM = c.altitudM !== undefined ? c.altitudM : altFt ? Math.round(parseInt(altFt[1], 10) * PIE_M) : undefined;
    const telemetria = leerTelemetriaBase91(c.resto);
    const phg = leerPhg(c.resto);
    return {
      nombre, origen: emisor, clase, lat, lon, simbolo: c.simbolo, comentario: limpiarComentario(c.resto), baja,
      ...(c.rumbo !== undefined && c.velocidadKmh !== undefined ? { rumbo: c.rumbo, velocidadKmh: c.velocidadKmh } : {}),
      ...(altitudM !== undefined ? { altitudM } : {}),
      ...(c.estadoMicE !== undefined ? { estadoMicE: c.estadoMicE, emergencia: c.emergencia || /\bEMERGENCY\b/.test(c.resto) } : {}),
      ...(c.estadoMicE === undefined && /\bEMERGENCY\b/.test(c.resto) ? { emergencia: true } : {}),
      ...(telemetria ? { telemetria } : {}),
      ...(phg ? { phg } : {}),
    };
  };

  switch (tipo) {
    case '!':
    case '=':
      return hecha(posicion(info.slice(1)));
    case '/':
    case '@':
      return hecha(posicion(info.slice(8)));
    case ';': {
      // ;NOMBRE___*DDHHMMz + posición
      if (info.length < 18) return null;
      const nombre = info.slice(1, 10).trimEnd();
      const marca = info[10];
      if (!nombre || (marca !== '*' && marca !== '_')) return null;
      return hecha(posicion(info.slice(18)), nombre, 'objeto', marca === '_');
    }
    case ')': {
      // )NOMBRE! + posición (nombre de 3 a 9 caracteres)
      const m = /^\)([^!_]{3,9})([!_])/.exec(info);
      if (!m) return null;
      return hecha(posicion(info.slice(m[0].length)), m[1].trimEnd(), 'item', m[2] === '_');
    }
    case '`':
    case "'":
    case '\x1c':
    case '\x1d':
      return hecha(micE(destino.trim().toUpperCase(), info));
    case '}': {
      // Trama de terceros: }ORIGEN>DESTINO,RUTA:info
      if (nivel > 0) return null; // un solo nivel
      const m = /^\}([^>\s]+)>([^,:\s]+)[^:]*:([\s\S]+)$/.exec(info);
      return m ? leerPosicionAprs(m[1], m[2], m[3], nivel + 1) : null;
    }
    case '$':
      return hecha(nmea(info));
    default:
      return null;
  }
}

/**
 * Trama GPS en crudo ($--RMC o $--GGA), solo con posición válida. No lleva símbolo: se dibuja como un punto. De RMC salen
 * la velocidad (nudos) y, si se mueve, el rumbo verdadero; de GGA, la altitud sobre el mar. Las mismas reglas que
 * `aprs_fmt.c` de aprs-core (lo que lee Dire Wolf).
 */
function nmea(info: string): Cruda | null {
  const f = info.split('*')[0].split(','), tipo = f[0].slice(3);
  const i = tipo === 'RMC' ? 3 : tipo === 'GGA' ? 2 : 0;
  if (!i) return null;
  const estado = f[i === 3 ? 2 : 6];
  if (!estado || estado === 'V' || estado === '0') return null; // sin posición fija
  const grados = (t: string | undefined, n: number): number => {
    if (!t || !new RegExp(`^\\d{${n + 2}}(\\.\\d+)?$`).test(t) || Number(t.slice(n)) >= 60) return NaN;
    return Number(t.slice(0, n)) + Number(t.slice(n)) / 60;
  };
  const numero = (t: string | undefined): number => (t && /^-?\d{0,6}(\.\d*)?$/.test(t) && /\d/.test(t) ? Number(t) : NaN);
  const lat = grados(f[i], 2) * (f[i + 1] === 'S' ? -1 : 1), lon = grados(f[i + 2], 3) * (f[i + 3] === 'W' ? -1 : 1);
  if (!enRango(lat, lon)) return null;
  const cruda: Cruda = { lat, lon, simbolo: '//', resto: '' };
  if (i === 3) {
    const nudos = numero(f[7]), rumbo = numero(f[8]);
    if (nudos >= 0 && nudos < 5000 && Math.round(nudos * NUDO_KMH) > 0) { // parado no cuenta como movimiento
      cruda.velocidadKmh = Math.round(nudos * NUDO_KMH * 10) / 10;
      if (rumbo >= 0 && rumbo <= 360) cruda.rumbo = Math.round(rumbo) % 360;
    }
  } else {
    const m = numero(f[9]);
    if (m > -1000 && m < 99999) cruda.altitudM = m < 0 ? -Math.round(-m) : Math.round(m);
  }
  return cruda;
}
