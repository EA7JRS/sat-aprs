// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
import test from 'node:test';
import assert from 'node:assert/strict';
import { htmlSimbolo, simboloAprs } from '../src/utils/simboloAprs';
import { nombreSimbolo } from '../server/core/simbolosAprs';

test('símbolos APRS: tabla, celda y superpuesto', () => {
  assert.deepEqual(simboloAprs('/>'), { base: { hoja: 0, col: 13, fila: 1 }, encima: null });      // coche: '>' = 0x3E → 29
  assert.deepEqual(simboloAprs('/!'), { base: { hoja: 0, col: 0, fila: 0 }, encima: null });
  assert.deepEqual(simboloAprs('/~'), { base: { hoja: 0, col: 13, fila: 5 }, encima: null });      // el último: 93
  assert.deepEqual(simboloAprs('\\-'), { base: { hoja: 1, col: 12, fila: 0 }, encima: null });
  assert.deepEqual(simboloAprs('D&'), { base: { hoja: 1, col: 5, fila: 0 }, encima: { hoja: 2, col: 3, fila: 2 } });   // pasarela con D
  assert.deepEqual(simboloAprs('1#')?.encima, { hoja: 2, col: 0, fila: 1 });                        // digipeater con 1
  assert.equal(simboloAprs('k>'), null);          // superpuesto no válido: solo 0-9 y A-Z
  assert.equal(simboloAprs('a#'), null);
  assert.equal(simboloAprs('/'), null);
  assert.equal(simboloAprs('/ '), null);          // código fuera de «!» … «~»
  assert.equal(simboloAprs(undefined), null);
  assert.equal(htmlSimbolo('?x', 24), '');
  assert.match(htmlSimbolo('/>', 24), /aprs-symbols-48-0\.png.*background-size:384px 144px.*background-position:-312px -24px/);
});

test('símbolos APRS: nombres según la tabla de WB2OSZ', () => {
  assert.equal(nombreSimbolo('/>'), 'Coche');
  assert.equal(nombreSimbolo('/_'), 'Estación meteorológica');
  assert.equal(nombreSimbolo('\\!'), 'Emergencia');
  assert.equal(nombreSimbolo('\\Q'), 'Terremoto');
  assert.match(nombreSimbolo('I&'), /^Pasarela .*, con «I» encima$/);
  assert.equal(nombreSimbolo('/{'), 'Sin asignar (tabla primaria)');
  assert.equal(nombreSimbolo('a&'), '');
  assert.equal(nombreSimbolo('/'), '');
});
