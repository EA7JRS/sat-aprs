// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Vectores APRS comunes a todos los equipos: tests/datos/aprs.tsv es el mismo archivo que vectors/aprs.tsv de
// EA7JRS/aprs-core (allí está el formato). Un cambio se hace primero allí.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { leerPosicionAprs } from '../server/aprsPosicion';
import { leerMensajeAprs } from '../server/radio/mensajes';
import { analizarTrama, tipoTrama } from '../server/radio/tramas';

// Lo que S.A.T.-APRS+ no lee de una trama: los campos meteorológicos, la ambigüedad y la capacidad de mensajería.
const NO_SE_LEE = new Set(['wdir', 'wind', 'gust', 'temp', 'hum', 'press', 'rain', 'amb', 'msgcap']);
const TIPO: Record<string, string> = {
  posicion: 'pos', mice: 'mice', meteo: 'wx', objeto: 'object', item: 'item', mensaje: 'msg', boletin: 'bulletin',
  estado: 'status', telemetria: 'telem', otro: 'other',
};
const ORIGEN = 'EA7ZZZ';

test('vectores APRS comunes (el mismo archivo que aprs-core)', () => {
  const casos = fs.readFileSync(path.join(process.cwd(), 'tests/datos/aprs.tsv'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t'));
  assert.ok(casos.length >= 58);
  const fallos: string[] = [];
  for (const [nombre, destino, crudo, esperado] of casos) {
    const info = crudo.replace(/\\x([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
    const p = leerPosicionAprs(ORIGEN, destino, info), m = leerMensajeAprs(info);
    const campo = (n: string) => analizarTrama(`${ORIGEN}>${destino}:${info}`, null).campos.find((c) => c.nombre === n)?.valor;
    const analogico = campo('Valores analógicos')?.split(' · ')[0];
    const lee = (k: string): string | number | undefined => {
      switch (k) {
        case 'type': {
          if (m?.acuse) return m.acuse;
          const t = tipoTrama(ORIGEN, destino, info);
          if (t === 'terceros') return p ? 'pos' : 'other';
          return !p && ['mice', 'objeto', 'item'].includes(t) ? 'other' : TIPO[t];
        }
        case 'text': return (m ? m.texto : p ? p.comentario : campo('Estado'))?.replace(/ /g, '_') ?? '';
        case 'src': return p?.origen;
        case 'to': return m?.para;
        case 'id': return m?.id;
        case 'ackid': return m?.acuseDe;
        case 'name': return p?.nombre.replace(/ /g, '_');
        case 'killed': return p?.baja ? 1 : 0;
        case 'sym': return p?.simbolo;
        case 'mice': return p?.estadoMicE;
        case 'emergency': return p?.emergencia ? 1 : 0;
        case 'lat': return p?.lat;
        case 'lon': return p?.lon;
        case 'course': return p?.rumbo;
        case 'speed': return p?.velocidadKmh;
        case 'alt': return p?.altitudM;
        case 'phgkm': return p?.phg?.alcanceKm;
        case 'tseq': return p?.telemetria?.seq ?? (campo('Secuencia') ? Number(campo('Secuencia')) : undefined);
        case 'ta1': return p?.telemetria?.analog[0] ?? (analogico ? Number(analogico) : undefined);
        default: assert.fail(`clave desconocida: ${k}`);
      }
    };
    const TOL: Record<string, number> = { lat: 0.00002, lon: 0.00002, speed: 1, alt: 1, phgkm: 1 };
    for (const par of esperado.split(' ')) {
      const i = par.indexOf('='), k = par.slice(0, i), quiere = par.slice(i + 1);
      if (NO_SE_LEE.has(k)) continue;
      let v = lee(k);
      // Aquí el norte es 0 (en el aire y en aprs-core, 360), y una estación parada no lleva velocidad
      if (k === 'course' && v === 0 && quiere === '360') v = 360;
      if (k === 'speed' && v === undefined && quiere === '0') v = 0;
      const ok = quiere === '-' ? v === undefined : typeof v === 'number' ? Math.abs(v - Number(quiere)) <= (TOL[k] ?? 0) + 1e-9 : v === quiere;
      if (!ok) fallos.push(`${nombre}: ${k} = ${v}, se esperaba ${quiere}`);
    }
  }
  assert.deepEqual(fallos, []);
});

test('PHGR: tasa de balizas y barra', () => {
  const lee = (c: string) => leerPosicionAprs(ORIGEN, 'APRS', `=3352.00S/15112.00E#${c}`)!.phg!;
  assert.equal(lee('PHG51324/').balizasHora, 4);
  assert.equal(lee('PHG5132A/').balizasHora, 10);
  assert.equal(lee('PHG51324 m').balizasHora, undefined);
  assert.equal(lee('PHG5132').rumbo, 90);
});

test('un mensaje con acuse incluido confirma el nuestro', async () => {
  const { Mensajeria } = await import('../server/radio/mensajes');
  const m = new Mensajeria(() => 'EA7JRS');
  assert.ok(m.redactar('EA7ZZZ', 'Hola').ok);
  assert.equal(m.recibir('EA7ZZZ', ':EA7JRS   :Buenas{7}1', 'RF')?.info, ':EA7ZZZ   :ack7');
  assert.equal(m.enviados[0].estado, 'recibido');
  assert.equal(m.recibidos[0].texto, 'Buenas');
});
