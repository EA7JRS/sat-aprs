// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
import test from 'node:test';
import assert from 'node:assert/strict';
import { categoriaBarco } from '../server/ais';

test('grupos de barcos por el tipo AIS', () => {
  const c = (t: number | undefined) => categoriaBarco(t);
  assert.equal(c(30), 'pesca');
  assert.equal(c(35), 'militar');
  assert.equal(c(36), 'recreo'); assert.equal(c(37), 'recreo');
  assert.equal(c(33), 'offshore');
  for (const t of [31, 32, 34, 50, 51, 52, 53, 54, 55, 58]) assert.equal(c(t), 'servicio', String(t));
  assert.equal(c(40), 'pasaje'); assert.equal(c(69), 'pasaje');
  assert.equal(c(70), 'carga'); assert.equal(c(79), 'carga');   // Ro-Ro y portacontenedores no se distinguen: carga
  assert.equal(c(80), 'tanque'); assert.equal(c(89), 'tanque');
  assert.equal(c(0), 'otros'); assert.equal(c(undefined), 'otros'); assert.equal(c(20), 'otros'); assert.equal(c(99), 'otros');
});
