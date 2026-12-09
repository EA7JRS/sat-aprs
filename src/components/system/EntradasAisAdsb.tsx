// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Sistema · Conectividad: estado y ajuste de las entradas AIS (UDP / TCP) y ADS-B (SBS por TCP).
// Antes estaba al pie del mapa.
import React, { useEffect, useState } from 'react';
import { TelemetryConfig } from '../../types';
import { customFetch } from '../../utils/customFetch';
import { useAdminSession } from '../../utils/session';

interface EstadoEntradas {
  ais: { activo: boolean; udpPuerto: number; udpEscuchando: boolean; udpError: string; tcp: { estado: string; destino: string; detalle: string }; sentencias: number; barcos: number };
  adsb: { activo: boolean; estado: string; destino: string; detalle: string; mensajes: number; aeronaves: number };
}

const campo = 'min-h-[40px] w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 text-slate-100 text-sm';

/** Estado y ajuste de las entradas AIS y ADS-B. */
export default function EntradasAisAdsb({ config, onGuardar }: { config: TelemetryConfig; onGuardar: (c: Partial<TelemetryConfig>) => Promise<boolean> }) {
  const session = useAdminSession();
  const [estado, setEstado] = useState<EstadoEntradas | null>(null);
  const [v, setV] = useState({
    aisEnabled: config.aisEnabled !== false, aisUdpPort: String(config.aisUdpPort ?? 10110), aisTcpHost: config.aisTcpHost ?? '', aisTcpPort: String(config.aisTcpPort || ''),
    adsbEnabled: config.adsbEnabled !== false, adsbHost: config.adsbHost ?? '127.0.0.1', adsbPort: String(config.adsbPort ?? 30003),
  });
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    const leer = () => customFetch('/api/enlaces').then((r) => r.json()).then((j) => { if (vivo) setEstado(j); }).catch(() => {});
    leer();
    const t = setInterval(leer, 10000);
    return () => { vivo = false; clearInterval(t); };
  }, []);

  const guardar = async () => {
    setMensaje('Guardando…');
    const ok = await onGuardar({
      aisEnabled: v.aisEnabled, aisUdpPort: Number(v.aisUdpPort) || 0, aisTcpHost: v.aisTcpHost.trim(), aisTcpPort: Number(v.aisTcpPort) || 0,
      adsbEnabled: v.adsbEnabled, adsbHost: v.adsbHost.trim(), adsbPort: Number(v.adsbPort) || 0,
    });
    setMensaje(ok ? 'Guardado.' : 'No se pudo guardar.');
  };

  const ais = estado?.ais;
  const adsb = estado?.adsb;
  const textoAis = !ais ? '…' : !ais.activo ? 'Apagada'
    : ais.udpError ? `Error en el puerto UDP ${ais.udpPuerto}: ${ais.udpError}`
    : `${ais.udpEscuchando ? `Escuchando en UDP ${ais.udpPuerto}` : 'Sin puerto UDP'}${ais.tcp.destino ? ` · TCP ${ais.tcp.destino}: ${ais.tcp.estado}` : ''} · ${ais.sentencias} sentencias, ${ais.barcos} barcos`;
  const textoAdsb = !adsb ? '…' : !adsb.activo ? 'Apagada'
    : `${adsb.destino || 'Sin servidor'}: ${adsb.estado}${adsb.estado === 'desconectado' && adsb.detalle ? ` (${adsb.detalle})` : ''} · ${adsb.mensajes} mensajes, ${adsb.aeronaves} aeronaves`;

  const texto = (clave: 'aisUdpPort' | 'aisTcpHost' | 'aisTcpPort' | 'adsbHost' | 'adsbPort', rotulo: string, numerico = false) => (
    <label className="flex flex-col gap-1 text-xs text-slate-400">
      {rotulo}
      <input className={campo} inputMode={numerico ? 'numeric' : 'text'} value={v[clave]} onChange={(e) => setV((x) => ({ ...x, [clave]: e.target.value }))} />
    </label>
  );

  return (
    <details open className="bg-slate-900 border border-slate-800 rounded-xl" id="mapa-entradas">
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-100 min-h-[44px]">
        Entradas AIS y ADS-B <span className="font-normal text-slate-400">· {ais?.barcos ?? 0} barcos, {adsb?.aeronaves ?? 0} aeronaves</span>
      </summary>
      <div className="px-4 pb-4 grid gap-5 md:grid-cols-2">
        <div className="flex flex-col gap-2.5">
          <label className="flex items-center gap-2 text-slate-100 font-semibold">
            <input type="checkbox" className="accent-sky-400" checked={v.aisEnabled} onChange={(e) => setV((x) => ({ ...x, aisEnabled: e.target.checked }))} /> AIS
          </label>
          <p className="text-[13px] text-slate-400" id="estado-ais">{textoAis}</p>
          <div className="grid grid-cols-3 gap-2.5">
            {texto('aisUdpPort', 'Puerto UDP', true)}
            {texto('aisTcpHost', 'Servidor TCP (opcional)')}
            {texto('aisTcpPort', 'Puerto TCP', true)}
          </div>
          <p className="text-[13px] text-slate-400">AIS-catcher: <code className="font-mono text-slate-300">-u 127.0.0.1 {v.aisUdpPort || '10110'}</code>. Admite cualquier fuente de sentencias NMEA (!AIVDM).</p>
        </div>
        <div className="flex flex-col gap-2.5">
          <label className="flex items-center gap-2 text-slate-100 font-semibold">
            <input type="checkbox" className="accent-sky-400" checked={v.adsbEnabled} onChange={(e) => setV((x) => ({ ...x, adsbEnabled: e.target.checked }))} /> ADS-B
          </label>
          <p className="text-[13px] text-slate-400" id="estado-adsb">{textoAdsb}</p>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-2">{texto('adsbHost', 'Servidor')}</div>
            {texto('adsbPort', 'Puerto', true)}
          </div>
          <p className="text-[13px] text-slate-400">Puerto SBS (BaseStation) de readsb o dump1090; normalmente el 30003.</p>
        </div>
        <div className="md:col-span-2 flex flex-wrap items-center gap-3">
          <button type="button" id="entradas-guardar" onClick={guardar} disabled={!session.isAdmin} title={session.isAdmin ? '' : 'Solo el administrador'} className="min-h-[40px] px-4 rounded-lg bg-sky-400 text-slate-950 font-bold disabled:opacity-40 cursor-pointer">Guardar</button>
          {mensaje && <span className="text-[13px] text-slate-300">{mensaje}</span>}
        </div>
      </div>
    </details>
  );
}
