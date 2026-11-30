// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
// Tráfico de la DGT: incidencias -> Evento -> objeto/boletín APRS, y filtrado por cercanía.
import test from 'node:test';
import assert from 'node:assert/strict';
import { IncidenciaDgt, esAccidente, eventosTraficoDgt } from '../server/fuentes/dgtTrafico';
import { boletinAprs, nombreObjeto, objetoAprs } from '../server/core/aprsAvisos';
import { Politica, distanciaKm, evaluar } from '../server/core/reglas';

const SEVILLA = { lat: 37.3891, lon: -5.9845 };
const AHORA = Date.UTC(2026, 10, 30, 12, 0, 0);
const HORA = 3600_000;

const politica: Politica = {
  radioKm: 25, gravedadMinima: 'info', vigenciaMs: 2 * HORA,
  antelacionMs: HORA, repetirCadaMs: 30 * 60_000, boletin: false,
};

function inc(extra: Partial<IncidenciaDgt> = {}): IncidenciaDgt {
  return {
    tipo: 'ACCIDENTE', carretera: 'A-4', provincia: 'Sevilla', poblacion: 'Dos Hermanas',
    fecha: new Date(AHORA - 10 * 60_000).toISOString(), descripcion: 'Accidente con vehículo volcado',
    nivel: 'ROJO', latitud: 37.28, longitud: -5.93, sentido: 'Cádiz', ...extra,
  };
}

test('esAccidente reconoce la palabra con texto extra y mayúsculas', () => {
  assert.equal(esAccidente('ACCIDENTE'), true);
  assert.equal(esAccidente('Accidente múltiple'), true);
  assert.equal(esAccidente('OBRAS'), false);
  assert.equal(esAccidente(undefined), false);
});

test('solo accidentes de serie; descarta obras y lo que no tiene coordenadas', () => {
  const ev = eventosTraficoDgt([
    inc(),
    inc({ tipo: 'OBRAS', nivel: 'AMARILLO' }),
    inc({ latitud: NaN, longitud: NaN }),
  ], {}, AHORA);
  assert.equal(ev.length, 1);
  assert.equal(ev[0].tipo, 'trafico');
  assert.equal(ev[0].fuente, 'DGT');
  assert.equal(ev[0].real, true);
  assert.equal(ev[0].gravedad, 'naranja');         // ROJO de la DGT -> naranja (NEGRO sería rojo)
});

test('niveles de la DGT a gravedad', () => {
  const g = (nivel: string) => eventosTraficoDgt([inc({ nivel })], {}, AHORA)[0].gravedad;
  assert.equal(g('VERDE'), 'info');
  assert.equal(g('AMARILLO'), 'amarillo');
  assert.equal(g('ROJO'), 'naranja');
  assert.equal(g('NEGRO'), 'rojo');
});

test('con soloAccidentes:false entran también obras y retenciones', () => {
  const ev = eventosTraficoDgt([inc({ tipo: 'OBRAS' }), inc({ tipo: 'RETENCIÓN' })], { soloAccidentes: false }, AHORA);
  assert.equal(ev.length, 2);
  assert.equal(ev[0].detalle, 'OBRAS sent. Cádiz');
});

test('identidad y nombre de objeto estables entre descargas (no dependen del id de la DGT)', () => {
  const a = eventosTraficoDgt([inc()], {}, AHORA)[0];
  const b = eventosTraficoDgt([inc()], {}, AHORA + HORA)[0];   // misma incidencia, otra descarga
  assert.equal(a.id, b.id);
  assert.equal(a.nombre, b.nombre);
  assert.ok(a.nombre!.startsWith('TR'));
  assert.ok(a.nombre!.length <= 9);
});

test('objeto APRS: símbolo de coche de la tabla primaria y nombre propio estable', () => {
  const ev = eventosTraficoDgt([inc()], {}, AHORA)[0];
  const trama = objetoAprs('EA7JRS', ev, AHORA)!;
  assert.ok(trama.startsWith('EA7JRS>'));
  assert.equal(nombreObjeto(ev).trimEnd(), ev.nombre);
  // ;NOMBRE____*DDHHMMz<lat>/<lon>>  -> tabla '/', código '>'
  const m = trama.match(/:;(.{9})\*\d{6}z(.+)$/);
  assert.ok(m, 'formato de objeto');
  assert.ok(m![2].includes('/') && m![2].includes('>'), 'símbolo de coche /> ');
});

test('cercanía: dentro del radio emite, fuera no (misma estación móvil)', () => {
  const ev = eventosTraficoDgt([inc()], {}, AHORA)[0];
  const cerca = evaluar(ev, politica, SEVILLA, AHORA);
  assert.equal(cerca.emitir, true);
  assert.ok(cerca.distanciaKm! < 25);
  assert.ok(Math.abs(cerca.distanciaKm! - distanciaKm(SEVILLA, { lat: 37.28, lon: -5.93 })) < 0.01);

  const lejos = evaluar(ev, politica, { lat: 43.26, lon: -2.93 }, AHORA);  // Bilbao
  assert.equal(lejos.emitir, false);
  assert.equal(lejos.motivo, 'fuera del radio de la estación');
});

test('boletín opcional con distancia', () => {
  const ev = eventosTraficoDgt([inc()], {}, AHORA)[0];
  const bln = boletinAprs('EA7JRS', ev, 12);
  assert.ok(bln.includes('TRAFICO'));
  assert.ok(bln.includes('a 12km'));
});
