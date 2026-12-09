// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Símbolos APRS del juego de aprs.fi (github.com/hessu/aprs-symbols, Heikki Hannikainen OH7LZB, sobre los
// de WA8LMF, G4IDE y KH4G; licencias por símbolo en public/aprs-symbols/COPYRIGHT.md). Tres hojas de
// 16 × 6 símbolos de 48 px: 0 = tabla primaria «/», 1 = alternativa «\», 2 = caracteres superpuestos,
// todas en el orden «!» (0x21) … «~» (0x7E). Una tabla 0-9 / A-Z es un superpuesto: el símbolo de la
// tabla alternativa con ese carácter encima (APRS-Symbols.pdf de WB2OSZ, que usa estos mismos dibujos).

import { esSuperpuesto } from '../../server/core/simbolosAprs';

export interface Celda { hoja: 0 | 1 | 2; col: number; fila: number }
export interface Simbolo { base: Celda; encima: Celda | null }

const COLUMNAS = 16;

function celda(hoja: 0 | 1 | 2, c: string): Celda | null {
  const n = c.charCodeAt(0) - 33;
  if (!(n >= 0 && n <= 93)) return null;
  return { hoja, col: n % COLUMNAS, fila: Math.floor(n / COLUMNAS) };
}

/** «/>» → coche; «\\-» → casa (HF); «D&» → pasarela con una D encima. null si no es un símbolo válido. */
export function simboloAprs(texto: string | null | undefined): Simbolo | null {
  if (!texto || texto.length < 2) return null;
  const tabla = texto[0], codigo = texto[1];
  const base = celda(tabla === '/' ? 0 : 1, codigo);
  if (!base) return null;
  const superpuesto = esSuperpuesto(tabla);
  if (tabla !== '/' && tabla !== '\\' && !superpuesto) return null;
  return { base, encima: superpuesto ? celda(2, tabla) : null };
}

/** Recorte de la hoja como fondo CSS, al tamaño pedido (las hojas son de 48 px por símbolo). */
export function estiloCelda(c: Celda, lado: number): string {
  return `background-image:url(/aprs-symbols/aprs-symbols-48-${c.hoja}.png);background-size:${COLUMNAS * lado}px ${6 * lado}px;`
    + `background-position:-${c.col * lado}px -${c.fila * lado}px;background-repeat:no-repeat`;
}

/** HTML del símbolo (con su superpuesto) para un marcador de Leaflet; '' si no hay símbolo válido. */
export function htmlSimbolo(texto: string | null | undefined, lado: number): string {
  const s = simboloAprs(texto);
  if (!s) return '';
  const capa = (c: Celda) => `<span style="position:absolute;inset:0;${estiloCelda(c, lado)}"></span>`;
  return `<span style="position:relative;display:block;width:${lado}px;height:${lado}px">${capa(s.base)}${s.encima ? capa(s.encima) : ''}</span>`;
}
