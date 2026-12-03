// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// S.A.T.-APRS+ · quién tiene el receptor.
//
// Un SDR solo lo abre un programa a la vez. Navtex (1.11.0) y Wefax (0.8.0) dejan una nota
// mientras tienen uno (/tmp/aprs-lora-plus-sdr/<programa>.<pid>: «sdrplay», «rtlsdr» o «hackrf» y
// el número de serie) y la consola hace lo mismo con su HackRF, para que el que no pueda abrir el
// equipo diga quién puede tenerlo. Es una pista para el aviso, no un bloqueo.

import fs from 'fs';
import path from 'path';

export const DIR_NOTAS_SDR = '/tmp/aprs-lora-plus-sdr';
const PROGRAMA = 'S.A.T.-APRS+';
let miNota = '';

/** La consola tiene ahora un receptor de esa clase. */
export function anotarEquipo(clase: string, serie = '', dir = DIR_NOTAS_SDR, pid = process.pid): void {
  soltarEquipo();
  try {
    fs.mkdirSync(dir, { recursive: true });
    try { fs.chmodSync(dir, 0o1777); } catch { /* la carpeta es de otro usuario: ya la dejó abierta él */ }
    const nota = path.join(dir, `${PROGRAMA}.${pid}`);
    try { fs.unlinkSync(nota); } catch { /* no había */ }
    // «wx»: no escribe a través de un enlace que alguien haya dejado con ese nombre
    fs.writeFileSync(nota, `${clase} ${serie.replace(/[^A-Za-z0-9]/g, '').slice(0, 40)}\n`, { flag: 'wx', mode: 0o644 });
    miNota = nota;
  } catch { miNota = ''; /* solo es una pista: se sigue sin ella */ }
}

/** La soltó. */
export function soltarEquipo(): void {
  if (miNota) { try { fs.unlinkSync(miNota); } catch { /* ya no estaba */ } }
  miNota = '';
}

/** Qué otros programas dicen tener un receptor de esa clase (la nota de un proceso que ya no existe no cuenta). */
export function quienTiene(clase: string, dir = DIR_NOTAS_SDR, proc = '/proc', yo = process.pid): string[] {
  const quien: string[] = [];
  let nombres: string[];
  try { nombres = fs.readdirSync(dir).sort(); } catch { return quien; }
  for (const n of nombres) {
    const punto = n.lastIndexOf('.');
    const pid = n.slice(punto + 1);
    if (punto <= 0 || !/^\d+$/.test(pid) || Number(pid) === yo) continue;
    try {
      if (!fs.statSync(path.join(proc, pid)).isDirectory()) continue;
      const f = path.join(dir, n);
      if (!fs.lstatSync(f).isFile()) continue;
      if (fs.readFileSync(f, 'latin1').slice(0, 100).split(/\s+/)[0] !== clase) continue;
    } catch { continue; }
    // acaba en una página: solo letras y poco más
    const programa = n.slice(0, punto).replace(/[^A-Za-z0-9 +_.-].*/, '').slice(0, 30).trim();
    if (programa && !quien.includes(programa)) quien.push(programa);
  }
  return quien;
}
