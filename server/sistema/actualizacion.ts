// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Sistema · Actualización desde la consola, como en Navtex, Wefax, el rotor y el iGate APRS LoRa+:
// mirar en GitHub si hay versión nueva, avisar, y actualizar a mano o sola dentro de una franja horaria.
//
// Aquí no hace falta nada con privilegios: el código es del mismo usuario que ejecuta la consola. Ese
// usuario trae la versión nueva y la compila (tools/actualizar.sh --sin-reiniciar, que hace copia de
// seguridad y vuelve atrás si la compilación falla) y, al acabar, la consola termina su proceso:
// systemd (Restart=always) la arranca ya con la versión nueva.
import { execFile, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export interface AjustesActualizacion { avisar: boolean; automatica: boolean; desde: number; hasta: number }
export const AJUSTES_DE_SERIE: AjustesActualizacion = { avisar: true, automatica: false, desde: 3, hasta: 5 };

export type EstadoPaso = 'nada' | 'mirando' | 'aldia' | 'disponible' | 'actualizando' | 'hecho' | 'error';
export interface EstadoActualizacion {
  estado: EstadoPaso;
  instalada: string; commit: string;
  disponible: string; commitNuevo: string; cambios: number; tocados: number;
  cuando: number | null;            // unix ms de la última vez que se miró
  mensaje: string;                  // por qué falló, o el paso en curso
  reinicia: boolean;                // ¿la arranca systemd sola tras actualizar?
  posible: boolean;                 // ¿es un clon de git con el actualizador?
}

export const PRIMERA_MS = 120_000;        // la primera mirada, a los dos minutos de arrancar
export const CADA_MS = 6 * 3600_000;      // y luego cada seis horas

/** ¿La hora local está dentro de [desde, hasta)? Puede cruzar la medianoche; con las dos iguales no hay franja. */
export function enFranja(hora: number, desde: number, hasta: number): boolean {
  if (!(hora >= 0 && hora <= 23) || desde === hasta) return false;
  return desde < hasta ? hora >= desde && hora < hasta : hora >= desde || hora < hasta;
}

/** Ajustes limpios a partir de lo que llegue (del archivo o de la página): lo que no vale conserva lo anterior. */
export function ajustesValidos(x: unknown, antes: AjustesActualizacion = AJUSTES_DE_SERIE): AjustesActualizacion {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const hora = (v: unknown, d: number) => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 23 ? v : d;
  return {
    avisar: typeof o.avisar === 'boolean' ? o.avisar : antes.avisar,
    automatica: typeof o.automatica === 'boolean' ? o.automatica : antes.automatica,
    desde: hora(o.desde, antes.desde),
    hasta: hora(o.hasta, antes.hasta)
  };
}

export interface Agenda { arranque: number; ultima: number; intentado: string }

/** ¿Toca mirar sola? */
export function tocaMirar(a: Agenda, s: AjustesActualizacion, ahora: number): boolean {
  if (!s.avisar && !s.automatica) return false;
  return a.ultima === 0 ? ahora - a.arranque >= PRIMERA_MS : ahora - a.ultima >= CADA_MS;
}

/** ¿Toca instalar sola? Solo en automático, con versión nueva, sin archivos tocados, dentro de la franja,
 *  con el reloj en hora y nunca dos veces la misma versión. */
export function tocaInstalar(a: Agenda, s: AjustesActualizacion, e: EstadoActualizacion, ahora: number): boolean {
  if (!s.automatica || e.estado !== 'disponible' || e.cambios <= 0 || e.tocados > 0) return false;
  if (!e.commitNuevo || e.commitNuevo === a.intentado) return false;
  const d = new Date(ahora);
  if (d.getFullYear() < 2024) return false;
  return enFranja(d.getHours(), s.desde, s.hasta);
}

const versionDe = (texto: string) => /"version"\s*:\s*"([^"]+)"/.exec(texto)?.[1] ?? '';

function git(dir: string, args: string[], ms = 20_000): Promise<string> {
  return new Promise((ok, mal) => {
    execFile('git', ['-C', dir, ...args], { timeout: ms, env: { ...process.env, HOME: process.env.HOME || dir, GIT_TERMINAL_PROMPT: '0' } },
      (err, out, errOut) => err ? mal(new Error(String(errOut || err.message).trim().split('\n').pop() || 'git')) : ok(String(out).trim()));
  });
}

export class Actualizador {
  readonly archivo: string;
  readonly registro: string;
  ajustes: AjustesActualizacion = { ...AJUSTES_DE_SERIE };
  agenda: Agenda = { arranque: Date.now(), ultima: 0, intentado: '' };
  estado: EstadoActualizacion;
  private ocupado = false;

  /** dir: la carpeta de la consola (un clon de git). alAcabar: se llama cuando hay que reiniciar el proceso. */
  constructor(readonly dir: string, instalada: string, private alAcabar: () => void = () => undefined, readonly rama = 'main') {
    this.archivo = path.join(dir, 'sat_actualizacion.json');
    this.registro = path.join(dir, 'sat_actualizacion.log');
    const posible = fs.existsSync(path.join(dir, '.git')) && fs.existsSync(path.join(dir, 'tools', 'actualizar.sh'));
    this.estado = { estado: 'nada', instalada, commit: '', disponible: '', commitNuevo: '', cambios: 0, tocados: 0, cuando: null, mensaje: '',
      reinicia: Boolean(process.env.INVOCATION_ID), posible };
    try {
      const j = JSON.parse(fs.readFileSync(this.archivo, 'utf8'));
      this.ajustes = ajustesValidos(j?.ajustes);
      if (typeof j?.intentado === 'string') this.agenda.intentado = j.intentado.slice(0, 40);
      // lo que quedó de una actualización que acabó reiniciando la consola
      if (j?.ultimo && typeof j.ultimo === 'object' && (j.ultimo.estado === 'hecho' || j.ultimo.estado === 'error')) {
        this.estado.estado = j.ultimo.estado;
        this.estado.mensaje = String(j.ultimo.mensaje || '').slice(0, 300);
      }
    } catch { /* sin archivo: ajustes de serie */ }
  }

  private guardar(ultimo?: { estado: EstadoPaso; mensaje: string }) {
    const datos = { ajustes: this.ajustes, intentado: this.agenda.intentado, ...(ultimo ? { ultimo } : {}) };
    try { fs.writeFileSync(this.archivo, JSON.stringify(datos, null, 2), 'utf8'); } catch { /* sin disco no hay más que hacer */ }
  }

  ver() { return { ...this.estado, ajustes: this.ajustes }; }

  ponerAjustes(x: unknown) { this.ajustes = ajustesValidos(x, this.ajustes); this.guardar(); return this.ver(); }

  /** Mira en GitHub; no cambia nada en la carpeta. */
  async comprobar(): Promise<void> {
    if (this.ocupado || !this.estado.posible) return;
    this.ocupado = true;
    this.agenda.ultima = Date.now();
    const e = this.estado;
    e.estado = 'mirando'; e.mensaje = '';
    try {
      await git(this.dir, ['fetch', '--quiet', 'origin', this.rama], 120_000);
      e.commit = await git(this.dir, ['rev-parse', '--short=7', 'HEAD']);
      e.commitNuevo = await git(this.dir, ['rev-parse', '--short=7', `origin/${this.rama}`]);
      e.cambios = Number(await git(this.dir, ['rev-list', '--count', `HEAD..origin/${this.rama}`])) || 0;
      e.disponible = versionDe(await git(this.dir, ['show', `origin/${this.rama}:package.json`]));
      const tocado = await git(this.dir, ['status', '--porcelain', '--untracked-files=no']);
      e.tocados = tocado ? tocado.split('\n').length : 0;
      e.estado = e.cambios > 0 ? 'disponible' : 'aldia';
    } catch (err) {
      e.estado = 'error';
      e.mensaje = `No se pudo consultar GitHub: ${(err as Error).message}`.slice(0, 300);
    }
    e.cuando = Date.now();
    this.ocupado = false;
  }

  /** Trae la versión nueva y la compila; si todo va bien, pide reiniciar la consola. */
  instalar(): boolean {
    if (this.ocupado || !this.estado.posible) return false;
    this.ocupado = true;
    const e = this.estado;
    e.estado = 'actualizando'; e.mensaje = 'descargando y compilando (puede tardar unos minutos)';
    this.agenda.intentado = e.commitNuevo;
    this.guardar();
    let salida: number;
    try { salida = fs.openSync(this.registro, 'w'); } catch { salida = -1; }
    const hijo = spawn('sh', [path.join(this.dir, 'tools', 'actualizar.sh'), '--sin-reiniciar', '--rama', this.rama], {
      cwd: this.dir, stdio: ['ignore', salida >= 0 ? salida : 'ignore', salida >= 0 ? salida : 'ignore'],
      env: { ...process.env, HOME: process.env.HOME || this.dir }
    });
    const fin = (codigo: number | null, fallo?: string) => {
      if (salida >= 0) { try { fs.closeSync(salida); } catch { /* ya cerrado */ } salida = -1; }
      this.ocupado = false;
      if (codigo === 0) {
        e.estado = 'hecho'; e.mensaje = e.reinicia ? 'Compilada: la consola se reinicia.' : 'Compilada. Reinicie la consola a mano para usarla.';
        this.guardar({ estado: 'hecho', mensaje: '' });
        if (e.reinicia) setTimeout(this.alAcabar, 1500);
      } else {
        let cola = fallo || '';
        try { cola = cola || fs.readFileSync(this.registro, 'utf8').trim().split('\n').filter((l) => /FALLO|modificados a mano|No se puede/.test(l)).pop() || ''; } catch { /* sin registro */ }
        e.estado = 'error'; e.mensaje = (cola || `el actualizador acabó con el código ${codigo}`).slice(0, 300);
        this.guardar({ estado: 'error', mensaje: e.mensaje });
      }
    };
    hijo.on('error', (err) => fin(null, `no se pudo lanzar el actualizador: ${err.message}`));
    hijo.on('exit', (codigo) => fin(codigo));
    return true;
  }

  /** Un paso de la agenda (cada 30 s): mira o instala si toca. */
  async paso(ahora = Date.now()): Promise<'nada' | 'mirar' | 'instalar'> {
    if (!this.estado.posible || this.ocupado) return 'nada';
    if (tocaMirar(this.agenda, this.ajustes, ahora)) { await this.comprobar(); return 'mirar'; }
    if (tocaInstalar(this.agenda, this.ajustes, this.estado, ahora)) {
      console.log(`[ACTUALIZACIÓN] Automática: ${this.estado.commit} -> ${this.estado.commitNuevo} (v${this.estado.disponible})`);
      return this.instalar() ? 'instalar' : 'nada';
    }
    return 'nada';
  }
}
