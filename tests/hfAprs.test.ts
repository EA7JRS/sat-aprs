// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Plan de canales de HF APRS y la relación dial<->centro<->tonos: tests/datos/hf_aprs.tsv es el mismo archivo que
// vectors/hf_aprs.tsv de EA7JRS/aprs-core. Un cambio se hace primero allí.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { dialHfAprsHz, centroHfAprsHz, BANDAS_HF_APRS } from '../server/radio/aprsHf';

test('HF APRS: dial<->centro y canales (el mismo plan que aprs-core)', () => {
  // la tabla de canales, dial en kHz (USB)
  const b30 = BANDAS_HF_APRS.find((c) => c.banda === '30 m')!;
  assert.equal(b30.khz, 10147.6);
  assert.ok(b30.estandar);
  assert.equal(BANDAS_HF_APRS.find((c) => c.banda === '40 m')!.khz, 7047.6);
  assert.equal(BANDAS_HF_APRS.find((c) => c.banda === '20 m')!.khz, 14099.6);
  assert.ok(!BANDAS_HF_APRS.find((c) => c.banda === '17 m')!.estandar);

  // la relación dial<->centro con el par de tonos (Hz)
  assert.equal(dialHfAprsHz(10149300), 10147600);
  assert.equal(dialHfAprsHz(10149300, 2100, 2300), 10147100);
  assert.equal(centroHfAprsHz(10147600), 10149300);
  assert.equal(dialHfAprsHz(10149300, 1600, 1800, false), 10151000);

  // los vectores de conformidad de aprs-core
  const casos = fs.readFileSync(path.join(process.cwd(), 'tests/datos/hf_aprs.tsv'), 'utf8')
    .split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t'));
  assert.ok(casos.length >= 9);
  for (const c of casos) {
    const [centro, lo, hi, usb, dial] = [Number(c[0]), Number(c[1]), Number(c[2]), c[3] === '1', Number(c[4])];
    assert.equal(dialHfAprsHz(centro, lo, hi, usb), dial, `dial ${c[0]} ${c[1]}/${c[2]} usb=${c[3]}`);
    assert.equal(centroHfAprsHz(dial, lo, hi, usb), centro, `centro desde ${c[4]}`);
  }
});
