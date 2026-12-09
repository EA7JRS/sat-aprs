// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Botones de la cabecera, los mismos y en el mismo orden que en Navtex, Wefax y el
// rotor: pantalla completa, configuración (con el aviso de versión nueva) y aspecto
// (un solo menú: automático, claro, oscuro y nocturno con sus colores, más el modo de
// emergencia y cuándo es de noche en el automático).
import React, { useEffect, useRef, useState } from 'react';
import { Clock, Eye, Maximize, Minimize, Moon, Settings, Siren, Sun, SunMoon } from 'lucide-react';
import { COLORES_TACTICO, ColorTactico, TemaElegido } from '../../utils/tema';

export interface AspectoProps {
  tema: TemaElegido;
  onTema: (t: TemaElegido) => void;
  colorTactico: ColorTactico;
  onColorTactico: (c: ColorTactico) => void;
  emergencia: boolean;
  onEmergencia: (v: boolean) => void;
  /** Automático: true = por el sol en la posición de la estación; false = horario fijo. */
  autoSolar: boolean;
  onAutoSolar: (v: boolean) => void;
  horaInicio: number;
  horaFin: number;
  onHoras: (inicio: number, fin: number) => void;
}

const redondo = 'inline-flex items-center justify-center min-w-[40px] h-10 px-2.5 rounded-full border cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400';
const normal = 'bg-slate-900 border-slate-700 text-slate-300 hover:text-slate-100 hover:border-emerald-500';
const activo = 'bg-emerald-500/15 border-emerald-500 text-emerald-300';

const MODOS: Array<{ id: TemaElegido; nombre: string; nota?: string; Icono: typeof Sun }> = [
  { id: 'auto', nombre: 'Automático', nota: 'claro de día y oscuro de noche', Icono: SunMoon },
  { id: 'claro', nombre: 'Claro', Icono: Sun },
  { id: 'oscuro', nombre: 'Oscuro', Icono: Moon },
  { id: 'tactico', nombre: 'Nocturno', nota: 'baja luminosidad, conserva la visión nocturna; elija el color', Icono: Eye },
];

const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

/** Pantalla completa: no sale en los navegadores que no la tienen (iPhone). */
export function BotonPantallaCompleta() {
  const [completa, setCompleta] = useState(false);
  const hay = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false;
  useEffect(() => {
    const al = () => setCompleta(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', al);
    return () => document.removeEventListener('fullscreenchange', al);
  }, []);
  if (!hay) return null;
  const alternar = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void document.documentElement.requestFullscreen().catch(() => {});
  };
  const texto = completa ? 'Salir de pantalla completa' : 'Pantalla completa';
  return (
    <button type="button" onClick={alternar} className={`${redondo} ${completa ? activo : normal}`} title={texto} aria-label={texto} aria-pressed={completa} id="btn-pantalla-completa">
      {completa ? <Minimize size={17} /> : <Maximize size={17} />}
    </button>
  );
}

/** Configuración (Ajustes → Configuración), con un punto ámbar si hay versión nueva y el aviso está encendido. */
export function BotonConfiguracion() {
  const [versionNueva, setVersionNueva] = useState('');
  useEffect(() => {
    const mirar = () => fetch('/api/system/update').then((x) => (x.ok ? x.json() : null))
      .then((j) => setVersionNueva(j && j.posible && j.ajustes?.avisar && j.estado === 'disponible' && j.cambios > 0 ? String(j.disponible || '?') : ''))
      .catch(() => undefined);
    void mirar();
    const t = setInterval(mirar, 600_000);
    return () => clearInterval(t);
  }, []);
  const texto = versionNueva ? `Configuración · hay una versión nueva (${versionNueva}): Sistema → Equipo → Actualización` : 'Configuración';
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent('navigate-to-tab', { detail: { tab: 'engineering' } }))}
      className={`${redondo} ${normal} relative`}
      title={texto}
      aria-label={versionNueva ? `Configuración. Hay una versión nueva: ${versionNueva}` : 'Configuración'}
      id="btn-settings"
    >
      <Settings size={17} />
      {versionNueva && <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-amber-400" id="aviso-version" aria-hidden="true" />}
    </button>
  );
}

/** Aspecto: un menú con los colores, el táctico, el modo de emergencia y el ajuste del automático. */
export function BotonAspecto(p: AspectoProps) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  // El menú se coloca bajo el botón sin salirse de la pantalla (en el móvil el botón no está en el borde)
  const [sitio, setSitio] = useState<React.CSSProperties>({});
  const colocar = () => {
    const r = boton.current?.getBoundingClientRect();
    if (!r) return;
    const ancho = Math.min(288, window.innerWidth - 32);
    const izquierda = Math.max(16, Math.min(r.right - ancho, window.innerWidth - 16 - ancho));
    setSitio({ position: 'fixed', top: r.bottom + 8, left: izquierda, width: ancho });
  };
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false); };
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false); };
    const cerrar = () => setAbierto(false);
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', tecla);
    window.addEventListener('resize', cerrar);
    window.addEventListener('scroll', cerrar, true);
    return () => {
      document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', tecla);
      window.removeEventListener('resize', cerrar); window.removeEventListener('scroll', cerrar, true);
    };
  }, [abierto]);

  const actual = MODOS.find((m) => m.id === p.tema) ?? MODOS[0];
  const Icono = p.emergencia ? Siren : actual.Icono;
  const texto = `Aspecto: ${p.emergencia ? 'emergencia' : actual.nombre.toLowerCase()}`;
  const elegir = (t: TemaElegido) => { p.onEmergencia(false); p.onTema(t); };

  return (
    <div className="relative" ref={caja} id="aspecto">
      <button
        type="button"
        ref={boton}
        onClick={() => { if (!abierto) colocar(); setAbierto(!abierto); }}
        className={`${redondo} ${p.emergencia ? 'bg-red-950 border-red-500 text-red-400' : abierto ? activo : normal}`}
        title={texto}
        aria-label={texto}
        aria-haspopup="true"
        aria-expanded={abierto}
        id="btn-aspecto"
      >
        <Icono size={17} />
      </button>
      {abierto && (
        <div role="menu" style={sitio} className="z-50 max-h-[calc(100vh-120px)] overflow-y-auto rounded-xl border border-slate-700 bg-slate-950 p-1.5 shadow-2xl text-slate-100" id="aspecto-menu">
          {MODOS.map((m) => {
            const elegido = !p.emergencia && p.tema === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="menuitemradio"
                aria-checked={elegido}
                onClick={() => { elegir(m.id); if (m.id !== 'tactico' && m.id !== 'auto') setAbierto(false); }}
                className={`flex w-full flex-wrap items-center gap-2.5 rounded-lg px-2.5 py-2 min-h-[40px] text-left text-[15px] cursor-pointer ${elegido ? 'bg-emerald-500/15 shadow-[inset_3px_0_0_#34d399]' : 'hover:bg-slate-900'}`}
                data-modo={m.id}
              >
                <m.Icono size={16} className="text-slate-400" />
                <span>{m.nombre}</span>
                {m.nota && <small className="basis-full -mt-1 ml-[26px] text-xs text-slate-400">{m.nota}</small>}
              </button>
            );
          })}

          {p.tema === 'tactico' && !p.emergencia && (
            <div className="px-2.5 pb-2 pt-1 flex flex-wrap gap-1.5" role="group" aria-label="Color del modo nocturno">
              {COLORES_TACTICO.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => p.onColorTactico(c.id)}
                  aria-pressed={p.colorTactico === c.id}
                  className={`min-h-[32px] rounded-full border px-2.5 text-[13px] cursor-pointer ${p.colorTactico === c.id ? 'border-emerald-500' : 'border-slate-700'}`}
                  style={{ background: c.fondo, color: c.texto }}
                >
                  {c.nombre}
                </button>
              ))}
            </div>
          )}

          {p.tema === 'auto' && !p.emergencia && (
            <div className="mx-1 mb-1 rounded-lg border border-slate-800 p-2 text-[13px] space-y-2">
              <div className="flex gap-1.5" role="group" aria-label="Cuándo es de noche">
                <button type="button" onClick={() => p.onAutoSolar(true)} aria-pressed={p.autoSolar}
                  className={`flex-1 min-h-[32px] rounded-full border px-2 inline-flex items-center justify-center gap-1 cursor-pointer ${p.autoSolar ? activo : normal}`}>
                  <Sun size={13} /> Por el sol
                </button>
                <button type="button" onClick={() => p.onAutoSolar(false)} aria-pressed={!p.autoSolar}
                  className={`flex-1 min-h-[32px] rounded-full border px-2 inline-flex items-center justify-center gap-1 cursor-pointer ${!p.autoSolar ? activo : normal}`}>
                  <Clock size={13} /> Por horario
                </button>
              </div>
              {p.autoSolar ? (
                <p className="text-xs text-slate-400">Orto y ocaso en la posición de la estación (GPS o posición fija).</p>
              ) : (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <label className="flex items-center gap-1">Noche de
                    <select value={p.horaInicio} onChange={(e) => p.onHoras(Number(e.target.value), p.horaFin)} className="min-h-[32px] rounded-lg border border-slate-700 bg-slate-900 px-1.5 text-slate-100" aria-label="Empieza la noche">
                      {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hh(h)}</option>)}
                    </select>
                  </label>
                  <label className="flex items-center gap-1">a
                    <select value={p.horaFin} onChange={(e) => p.onHoras(p.horaInicio, Number(e.target.value))} className="min-h-[32px] rounded-lg border border-slate-700 bg-slate-900 px-1.5 text-slate-100" aria-label="Acaba la noche">
                      {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hh(h)}</option>)}
                    </select>
                  </label>
                </div>
              )}
            </div>
          )}

          <div className="my-1 border-t border-slate-800" />
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={p.emergencia}
            onClick={() => { p.onEmergencia(!p.emergencia); setAbierto(false); }}
            className={`flex w-full flex-wrap items-center gap-2.5 rounded-lg px-2.5 py-2 min-h-[40px] text-left text-[15px] cursor-pointer ${p.emergencia ? 'bg-red-950 text-red-300 shadow-[inset_3px_0_0_#ef4444]' : 'hover:bg-slate-900'}`}
            data-modo="emergencia"
          >
            <Siren size={16} className={p.emergencia ? 'text-red-400' : 'text-slate-400'} />
            <span>Emergencia</span>
            <small className="basis-full -mt-1 ml-[26px] text-xs text-slate-400">{p.emergencia ? 'activo: pulse para volver al color elegido' : 'fondo carmesí y aviso en toda la consola'}</small>
          </button>
        </div>
      )}
    </div>
  );
}
