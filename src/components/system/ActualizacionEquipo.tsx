// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Sistema · Equipo: actualización de la consola desde la página, como en Navtex, Wefax, el rotor y
// el iGate APRS LoRa+: buscar, avisar, y actualizar a mano o sola dentro de una franja horaria.
import React, { useEffect, useRef, useState } from 'react';
import { Tarjeta } from '../shell/Etiquetas';
import { customFetch } from '../../utils/customFetch';
import { useAdminSession } from '../../utils/session';

export interface EstadoActualizacion {
  estado: 'nada' | 'mirando' | 'aldia' | 'disponible' | 'actualizando' | 'hecho' | 'error';
  instalada: string; commit: string; disponible: string; commitNuevo: string; cambios: number; tocados: number;
  cuando: number | null; mensaje: string; reinicia: boolean; posible: boolean;
  ajustes: { avisar: boolean; automatica: boolean; desde: number; hasta: number };
}

const boton = 'min-h-[44px] px-4 rounded-lg border border-slate-600 text-slate-100 font-semibold cursor-pointer hover:border-slate-400 disabled:opacity-50 disabled:cursor-not-allowed';
const campo = 'min-h-[44px] rounded-lg border border-slate-600 bg-slate-950 px-3 text-slate-100 focus:border-sky-500 focus:outline-none disabled:opacity-50';
const HORAS = Array.from({ length: 24 }, (_, h) => h);
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

/** ¿Hay que avisar de que existe una versión nueva? */
export const hayVersionNueva = (e: EstadoActualizacion | null) => Boolean(e && e.posible && e.ajustes.avisar && e.estado === 'disponible' && e.cambios > 0);

export default function ActualizacionEquipo() {
  const { isAdmin } = useAdminSession();
  const [e, setE] = useState<EstadoActualizacion | null>(null);
  const [fallo, setFallo] = useState('');
  const vioActualizar = useRef(false);

  const leer = () => customFetch('/api/system/update').then((x) => x.ok ? x.json() : null).then((j: EstadoActualizacion | null) => {
    if (!j) return;
    // acabó una actualización que esta página vio en marcha y la consola ha vuelto: se recarga para traer la interfaz nueva
    if (vioActualizar.current && j.estado !== 'actualizando' && j.estado !== 'error') { window.location.reload(); return; }
    if (j.estado === 'actualizando') vioActualizar.current = true;
    if (j.estado === 'error') vioActualizar.current = false;
    setE(j);
  }).catch(() => undefined);   // durante el reinicio la consola no contesta: se sigue preguntando

  const activa = e?.estado === 'mirando' || e?.estado === 'actualizando';
  useEffect(() => { void leer(); }, []);
  useEffect(() => { const t = setInterval(leer, activa || vioActualizar.current ? 3000 : 60_000); return () => clearInterval(t); }, [activa]);

  const pedir = async (que: 'check' | 'install' | 'settings', cuerpo?: unknown) => {
    setFallo('');
    try {
      const x = await customFetch(`/api/system/update/${que}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo ?? {}) });
      const j = await x.json().catch(() => null);
      if (!x.ok) { setFallo(j?.error || 'No se pudo.'); return; }
      if (j) { if (j.estado === 'actualizando') vioActualizar.current = true; setE(j); }
    } catch { setFallo('Sin conexión con la consola.'); }
  };
  const ajustar = (cambio: Partial<EstadoActualizacion['ajustes']>) => { if (e) void pedir('settings', { ...e.ajustes, ...cambio }); };
  const instalar = () => {
    if (window.confirm('Se descargará y compilará la versión nueva, y la consola se reiniciará: deja de contestar unos segundos. ¿Seguir?')) void pedir('install');
  };

  return (
    <Tarjeta aria-label="Actualización" className="flex flex-col gap-3" id="actualizacion-equipo">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-100">Actualización</h2>
        {e && e.posible && <span className={`text-sm font-semibold ${e.estado === 'disponible' ? 'text-amber-300' : e.estado === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
          ● {e.estado === 'disponible' ? 'Hay versión nueva' : e.estado === 'error' ? 'Fallo' : activa ? 'En marcha' : 'Al día'}</span>}
      </div>
      {!e ? <p className="text-sm text-slate-400">Consultando…</p> : (
        <>
          <p className="text-sm text-slate-100">Versión instalada: <b>{e.instalada}</b>{e.commit && <span className="text-slate-400"> ({e.commit})</span>}</p>
          {!e.posible ? (
            <p className="text-sm text-slate-400">Esta instalación no es un clon de git con <code>tools/actualizar.sh</code>: se actualiza a mano.</p>
          ) : (
            <>
              {e.estado === 'mirando' && <p className="text-sm text-amber-300">Mirando en GitHub…</p>}
              {e.estado === 'actualizando' && <p className="text-sm text-amber-300" role="status">Actualizando: {e.mensaje}. No cierre la página; se recarga sola al acabar.</p>}
              {e.estado === 'disponible' && <p className="text-sm text-amber-300">Hay una versión nueva: <b>{e.disponible || '?'}</b> ({e.commitNuevo}) · {e.cambios} {e.cambios === 1 ? 'cambio' : 'cambios'}.</p>}
              {e.estado === 'aldia' && <p className="text-sm text-slate-300">Está al día.{e.cuando ? ` Comprobado el ${new Date(e.cuando).toLocaleString('es-ES')}.` : ''}</p>}
              {e.estado === 'hecho' && <p className="text-sm text-emerald-300">{e.mensaje || `Actualizada a la versión ${e.instalada}.`}</p>}
              {e.estado === 'error' && <p className="text-sm text-red-300" role="alert">No se pudo: {e.mensaje} El detalle está en <code>sat_actualizacion.log</code>.</p>}
              {e.estado === 'nada' && <p className="text-sm text-slate-400">Pulse «Buscar actualización» para mirar si hay una versión nueva.</p>}
              {e.tocados > 0 && <p className="text-sm text-amber-300">Hay {e.tocados} {e.tocados === 1 ? 'archivo del código cambiado' : 'archivos del código cambiados'} a mano: la actualización se niega para no pisarlos.</p>}
              {fallo && <p className="text-sm text-red-300" role="alert">{fallo}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={boton} disabled={!isAdmin || activa} onClick={() => void pedir('check')} id="act-buscar">Buscar actualización</button>
                {(e.estado === 'disponible' || e.estado === 'error') && <button type="button" className={boton} disabled={!isAdmin || activa} onClick={instalar} id="act-ahora">Actualizar ahora</button>}
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-200 min-h-[44px] cursor-pointer">
                <input type="checkbox" className="h-5 w-5" checked={e.ajustes.avisar} disabled={!isAdmin} onChange={(x) => ajustar({ avisar: x.target.checked })} id="act-avisar" />
                Avisar cuando haya una versión nueva
              </label>
              <div className="flex flex-wrap items-end gap-3 text-sm text-slate-400">
                <label className="flex flex-col gap-1">Modo
                  <select className={campo} value={e.ajustes.automatica ? 'auto' : 'manual'} disabled={!isAdmin} onChange={(x) => ajustar({ automatica: x.target.value === 'auto' })} id="act-modo">
                    <option value="manual">Manual</option><option value="auto">Automática</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">Desde las
                  <select className={campo} value={e.ajustes.desde} disabled={!isAdmin || !e.ajustes.automatica} onChange={(x) => ajustar({ desde: Number(x.target.value) })} id="act-desde">
                    {HORAS.map((h) => <option key={h} value={h}>{hh(h)}</option>)}
                  </select>
                </label>
                <label className="flex flex-col gap-1">hasta las
                  <select className={campo} value={e.ajustes.hasta} disabled={!isAdmin || !e.ajustes.automatica} onChange={(x) => ajustar({ hasta: Number(x.target.value) })} id="act-hasta">
                    {HORAS.map((h) => <option key={h} value={h}>{hh(h)}</option>)}
                  </select>
                </label>
              </div>
              <p className="text-xs text-slate-400">
                Con el aviso o el modo automático, la consola mira en GitHub a los dos minutos de arrancar y cada seis horas. En automático instala la versión nueva
                dentro de esa franja (hora local de este equipo, con el reloj en hora) y se reinicia: mientras tanto no contesta ni emite.
                {!e.reinicia && ' Esta consola no corre como servicio de systemd: tras actualizar hay que reiniciarla a mano.'}
                {!isAdmin && ' Buscar, actualizar y cambiar estos ajustes es cosa del administrador.'}
              </p>
            </>
          )}
        </>
      )}
    </Tarjeta>
  );
}
