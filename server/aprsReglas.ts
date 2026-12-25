// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// S.A.T.-APRS+ · Reglas de configuración comunes a todos los equipos: passcode de APRS-IS, si un indicativo vale y qué
// pide una ruta de digipeaters (paradigma New-N, aprs.org/fix14439.html). La referencia es aprs_rules.c de
// EA7JRS/aprs-core; esto es la misma lógica, y tests/datos/rules.tsv son los casos que pasan todas las versiones.
// Un cambio se hace primero allí. Funciones puras: las usan el servidor y la interfaz.

/** Mayúsculas solo de la a a la z: toUpperCase() convierte también «ı» y «ſ» en I y S. */
export function mayus(s: string): string {
  return s.replace(/[a-z]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 32));
}
/** Sin los espacios y tabuladores de alrededor (trim() quita más cosas). */
export function recorta(s: string): string {
  return s.replace(/^[ \t]+|[ \t]+$/g, '');
}
const esLetra = (c: string) => c >= 'A' && c <= 'Z';
const esCifra = (c: string) => c >= '0' && c <= '9';
const todos = (s: string, f: (c: string) => boolean) => { for (const c of s) if (!f(c)) return false; return true; };
const alguno = (s: string, f: (c: string) => boolean) => { for (const c of s) if (f(c)) return true; return false; };

/** Passcode de APRS-IS de un indicativo: sin espacios alrededor, en mayúsculas y hasta el primer guion (sin SSID). */
export function passcodeAprs(indicativo: string): number {
  const texto = recorta(String(indicativo));
  const guion = texto.indexOf('-');
  const base = mayus(recorta(guion < 0 ? texto : texto.slice(0, guion)));
  let h = 0x73e2;
  for (let i = 0; i < base.length; i++) h ^= (base.charCodeAt(i) & 0xff) << (i % 2 === 0 ? 8 : 0);
  return h & 0x7fff;
}

/** Un SSID de AX.25: de 0 a 15 y sin cero delante; -1 si no lo es. */
function ssidAx25(s: string): number {
  if (s.length === 1 && esCifra(s)) return Number(s);
  if (s.length === 2 && s[0] === '1' && s[1] >= '0' && s[1] <= '5') return Number(s);
  return -1;
}

export type VeredictoIndicativo = 'ok' | 'empty' | 'nocall' | 'chars' | 'short' | 'long' | 'form' | 'ssid';
/**
 * ¿Vale como indicativo de estación? Lo primero que se cumpla, en ese orden. `ssid`: 'ax25' de 0 a 15 (lo que sale
 * por radio en AX.25); 'is' una o dos letras o cifras (usuario de APRS-IS y tramas de texto de LoRa).
 */
export function comprobarIndicativo(indicativo: string, ssid: 'ax25' | 'is' = 'ax25'): VeredictoIndicativo {
  const s = mayus(recorta(String(indicativo)));
  const guion = s.indexOf('-');
  const base = guion < 0 ? s : s.slice(0, guion);
  if (!base) return 'empty';
  if (base === 'NOCALL' || base === 'N0CALL') return 'nocall';
  if (!todos(base, (c) => esLetra(c) || esCifra(c))) return 'chars';
  if (base.length < 3) return 'short';
  if (base.length > 6) return 'long';
  if (!alguno(base, esLetra) || !alguno(base, esCifra)) return 'form';
  if (guion < 0) return 'ok';
  const q = s.slice(guion + 1);
  if (ssid === 'ax25') return ssidAx25(q) >= 0 ? 'ok' : 'ssid';
  return q.length >= 1 && q.length <= 2 && todos(q, (c) => esLetra(c) || esCifra(c)) ? 'ok' : 'ssid';
}

export type NivelRuta = 'ok' | 'note' | 'warn' | 'bad';
export type MotivoRuta = 'none' | 'limit' | 'wide1' | 'big' | 'over' | 'syntax' | 'internet' | 'old' | 'nohop' | 'nover' | 'many';
export interface VeredictoRuta {
  /** vale / vale, con una observación / carga la red / no funciona */
  nivel: NivelRuta;
  /** El primero de ese nivel: los elementos en su orden y luego la ruta entera. */
  motivo: MotivoRuta;
  /** El elemento del que habla, desde 0 (sin contar los vacíos); null si es la ruta entera. */
  en: number | null;
  /** Digipeaters por los que puede pasar. 0 si la ruta no funciona. */
  saltos: number;
  /** Los elementos, en mayúsculas y sin vacíos. */
  elementos: string[];
}
const NIVEL: Record<MotivoRuta, NivelRuta> = {
  none: 'ok', limit: 'note', wide1: 'note', big: 'warn', over: 'warn',
  syntax: 'bad', internet: 'bad', old: 'bad', nohop: 'bad', nover: 'bad', many: 'bad',
};
const ORDEN: NivelRuta[] = ['ok', 'note', 'warn', 'bad'];

/** Un elemento en mayúsculas: qué le pasa, los saltos que pide y si es WIDE1-N. */
function elemento(e: string): [MotivoRuta, number, boolean] {
  const guion = e.indexOf('-');
  const base = guion < 0 ? e : e.slice(0, guion);
  if (base.length < 1 || base.length > 6 || !todos(base, (c) => esLetra(c) || esCifra(c))) return ['syntax', 1, false];
  let ssid = 0;
  if (guion >= 0) { ssid = ssidAx25(e.slice(guion + 1)); if (ssid < 0) return ['syntax', 1, false]; }
  if (base === 'TCPIP' || base === 'TCPXX' || (base.length === 3 && base.startsWith('QA') && esLetra(base[2]))) return ['internet', 1, false];
  if (base === 'NOGATE' || base === 'RFONLY') return ['none', 0, false];
  if (base === 'RELAY' || base === 'WIDE' || base === 'TRACE') return ['old', 1, false];
  // un alias y una cifra, «WIDE2» o «SP3»: la cifra es n y el SSID los saltos que quedan, N
  const alias = base.slice(0, -1), ultima = base[base.length - 1];
  if (!(base.length >= 2 && ultima >= '1' && ultima <= '7' && todos(alias, esLetra))) return ['none', 1, false];
  const n = Number(ultima);
  if (alias === 'TRACE') return ['old', 1, false];
  if (alias !== 'WIDE') return ['none', ssid || 1, false];
  if (!ssid) return ['nohop', 0, n === 1];
  if (ssid > n) return ['nover', ssid, n === 1];
  return [n > 2 ? 'big' : 'none', ssid, n === 1];
}

/** Qué pide una ruta escrita en un ajuste («WIDE1-1,WIDE2-1»; vacía, sin digipeaters). VHF admite 3 saltos; LoRa, 2. */
export function comprobarRuta(ruta: string, medio: 'vhf' | 'lora' = 'vhf'): VeredictoRuta {
  const limite = medio === 'lora' ? 2 : 3;
  let motivo: MotivoRuta = 'none', en: number | null = null;
  const hallado = (m: MotivoRuta, donde: number | null) => {
    if (ORDEN.indexOf(NIVEL[m]) > ORDEN.indexOf(NIVEL[motivo])) { motivo = m; en = donde; }
  };
  const elementos: string[] = [];
  let saltos = 0, tarde: number | null = null;
  for (const trozo of String(ruta).split(',')) {
    const e = mayus(recorta(trozo));
    if (!e) continue;
    const [m, h, wide1] = elemento(e);
    hallado(m, elementos.length);
    if (wide1 && elementos.length && tarde === null) tarde = elementos.length;
    saltos = Math.min(saltos + h, 99);
    elementos.push(e);
  }
  if (elementos.length > 8) hallado('many', null);
  if (saltos > limite) hallado('over', null);
  else if (saltos === limite && medio !== 'lora') hallado('limit', null);
  if (tarde !== null) hallado('wide1', tarde);
  const nivel = NIVEL[motivo as MotivoRuta];
  return { nivel, motivo, en, saltos: nivel === 'bad' ? 0 : saltos, elementos };
}

/** El veredicto de una ruta, en una frase para la pantalla. */
export function explicarRuta(v: VeredictoRuta, medio: 'vhf' | 'lora' = 'vhf'): string {
  const e = v.en !== null ? `«${v.elementos[v.en]}»` : '';
  const limite = medio === 'lora' ? 2 : 3;
  switch (v.motivo) {
    case 'none': return v.saltos === 0 ? 'Sin digipeaters: solo le oye quien le reciba directamente.'
      : `${v.saltos} ${v.saltos === 1 ? 'salto' : 'saltos'}: correcta.`;
    case 'limit': return `${v.saltos} saltos: para sitios remotos. En carretera basta WIDE1-1,WIDE2-1; una estación fija, WIDE2-2 o menos.`;
    case 'wide1': return 'WIDE1-1 solo funciona como primer elemento.';
    case 'big': return `${e} satura la red: hoy no se usa nada por encima de WIDE2-2.`;
    case 'over': return medio === 'lora'
      ? `Pide ${v.saltos} saltos. En LoRa basta WIDE1-1: cada salto de más repite el paquete en un canal lento y compartido.`
      : `Pide ${v.saltos} saltos: más de ${limite} solo carga el canal de los demás.`;
    case 'syntax': return `${e} no es un indicativo ni un alias con SSID de 0 a 15.`;
    case 'internet': return `${e} es de APRS-IS, no de radio.`;
    case 'old': return `${e} es del paradigma antiguo (RELAY, WIDE, TRACE): los digipeaters ya no lo repiten. Use WIDE1-1,WIDE2-1.`;
    case 'nohop': return `${e} no pide ningún salto: falta el SSID (WIDE2-1).`;
    case 'nover': return `En ${e} el SSID es mayor que n: en WIDEn-N, N no puede pasar de n.`;
    case 'many': return 'Más de 8 digipeaters no caben en una trama.';
  }
}
