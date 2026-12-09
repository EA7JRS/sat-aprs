// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Sistema · Conectividad: todo lo que la consola recibe o envía por TCP / UDP, en un solo sitio,
// como la pestaña Conectividad de la WebUI del iGate APRS LoRa+: el estado de cada enlace, el
// servidor APRS-IS y el KISS de Direwolf, las entradas AIS y ADS-B y la salida NMEA 2000.
import React, { useState } from 'react';
import { TelemetryConfig } from '../types';
import { useAdminSession } from '../utils/session';
import { Tarjeta } from '../components/shell/Etiquetas';
import EnlacesEquipo from '../components/system/EnlacesEquipo';
import EntradasAisAdsb from '../components/system/EntradasAisAdsb';

const campo = 'min-h-[40px] w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-slate-100 text-sm';

/** Servidor APRS-IS (aprsc propio o de la red) y puerto KISS TCP de Direwolf. */
function AprsIsKiss({ config, onGuardar }: { config: TelemetryConfig; onGuardar: (c: Partial<TelemetryConfig>) => Promise<boolean> }) {
  const session = useAdminSession();
  const [v, setV] = useState({ serverIp: config.serverIp ?? '', aprscPort: String(config.aprscPort ?? 14580), kissTcpPort: String(config.kissTcpPort ?? 8001) });
  const [mensaje, setMensaje] = useState<string | null>(null);
  const puerto = (x: string) => { const n = Number(x); return Number.isInteger(n) && n > 0 && n < 65536; };
  const valido = v.serverIp.trim() !== '' && puerto(v.aprscPort) && puerto(v.kissTcpPort);
  const guardar = async () => {
    setMensaje('Guardando…');
    const ok = await onGuardar({ serverIp: v.serverIp.trim(), aprscPort: Number(v.aprscPort), kissTcpPort: Number(v.kissTcpPort) });
    setMensaje(ok ? 'Guardado.' : 'No se pudo guardar.');
  };
  const texto = (clave: 'serverIp' | 'aprscPort' | 'kissTcpPort', rotulo: string, numerico = false) => (
    <label className="flex flex-col gap-1 text-xs text-slate-400">
      {rotulo}
      <input className={campo} id={`con-${clave}`} inputMode={numerico ? 'numeric' : 'text'} value={v[clave]} onChange={(e) => setV((x) => ({ ...x, [clave]: e.target.value }))} />
    </label>
  );
  return (
    <Tarjeta aria-label="APRS-IS y KISS" className="flex flex-col gap-3" id="con-aprsis">
      <h2 className="text-lg font-semibold text-slate-100">APRS-IS y KISS de Direwolf</h2>
      <div className="grid gap-2.5 sm:grid-cols-[2fr_1fr_1fr]">
        {texto('serverIp', 'Servidor APRS-IS')}
        {texto('aprscPort', 'Puerto APRS-IS', true)}
        {texto('kissTcpPort', 'Puerto KISS TCP (Direwolf)', true)}
      </div>
      <p className="text-[13px] text-slate-400">
        El servidor APRS-IS al que se conecta la consola (el aprsc de este equipo o uno de la red; puerto 14580 de serie). El indicativo y el
        passcode con que se identifica están en Sistema → Estación APRS. El KISS TCP es el de Direwolf en este mismo equipo (8001 de serie).
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" id="con-aprsis-guardar" onClick={guardar} disabled={!session.isAdmin || !valido}
          title={session.isAdmin ? (valido ? '' : 'Revise el servidor y los puertos (1 a 65535)') : 'Solo el administrador'}
          className="min-h-[40px] px-4 rounded-lg bg-sky-500 text-slate-950 font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">Guardar</button>
        {mensaje && <span className="text-[13px] text-slate-300">{mensaje}</span>}
      </div>
    </Tarjeta>
  );
}

export default function Conectividad({ config, onGuardar, nmea2000 }: {
  config: TelemetryConfig;
  onGuardar: (c: Partial<TelemetryConfig>) => Promise<boolean>;
  /** La tarjeta de la salida NMEA 2000 (la monta App, que tiene los avisos de la consola). */
  nmea2000: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-slate-100">Conectividad</h1>
      <p className="text-sm text-slate-400">Todo lo que la consola recibe o envía por TCP o UDP: el estado de cada enlace y dónde se ajusta.</p>
      <EnlacesEquipo />
      <AprsIsKiss config={config} onGuardar={onGuardar} />
      <EntradasAisAdsb config={config} onGuardar={onGuardar} />
      {nmea2000}
    </div>
  );
}
