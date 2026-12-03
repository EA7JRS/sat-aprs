// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { anotarEquipo, quienTiene, soltarEquipo } from '../server/radio/sdrEnUso';

test('quién tiene el receptor: notas de Navtex y Wefax, y la de la consola', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'sdr-en-uso-'));
  const notas = path.join(base, 'notas'), proc = path.join(base, 'proc');
  fs.mkdirSync(proc);
  assert.deepEqual(quienTiene('hackrf', notas, proc), []);                       // sin carpeta: nadie
  // la consola deja la suya y no se cuenta a sí misma
  fs.mkdirSync(path.join(proc, '7000'));
  anotarEquipo('hackrf', '0000-abc', notas, 7000);
  assert.equal(fs.readFileSync(path.join(notas, 'S.A.T.-APRS+.7000'), 'utf8'), 'hackrf 0000abc\n');
  assert.deepEqual(quienTiene('hackrf', notas, proc, 7000), []);
  assert.deepEqual(quienTiene('hackrf', notas, proc, 1), ['S.A.T.-APRS+']);      // otro programa sí la ve
  // otros programas, vivos o no
  for (const pid of ['4001', '4003']) fs.mkdirSync(path.join(proc, pid));
  fs.writeFileSync(path.join(notas, 'Wefax.4001'), 'hackrf 123\n');
  fs.writeFileSync(path.join(notas, 'Wefax.4002'), 'hackrf 123\n');              // su proceso ya no existe
  fs.writeFileSync(path.join(notas, 'Navtex.4003'), 'sdrplay 24020AC370\n');
  fs.writeFileSync(path.join(notas, '<b>x.4001'), 'hackrf 1\n');                 // nada raro llega a la página
  fs.writeFileSync(path.join(notas, 'sinpid'), 'hackrf 1\n');
  assert.deepEqual(quienTiene('hackrf', notas, proc, 7000), ['Wefax']);
  assert.deepEqual(quienTiene('sdrplay', notas, proc, 7000), ['Navtex']);
  assert.deepEqual(quienTiene('rtlsdr', notas, proc, 7000), []);
  soltarEquipo();
  assert.equal(fs.existsSync(path.join(notas, 'S.A.T.-APRS+.7000')), false);
  fs.rmSync(base, { recursive: true, force: true });
});
