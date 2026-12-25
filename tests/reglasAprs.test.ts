// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
//
// Reglas de configuración comunes a todos los equipos: tests/datos/rules.tsv es el mismo archivo que vectors/rules.tsv
// de EA7JRS/aprs-core (allí está el formato). Un cambio se hace primero allí.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { comprobarIndicativo, comprobarRuta, explicarRuta, passcodeAprs } from '../server/aprsReglas';
import { aprsPasscode, isValidCallsign } from '../server/aprs';

const casos = fs.readFileSync(path.join(process.cwd(), 'tests/datos/rules.tsv'), 'utf8').split('\n')
  .filter((l) => l && !l.startsWith('#')).map((l) => l.replace(/\r$/, '').split('\t'));
const entrada = (t: string) => (t === '-' ? '' : t.replace(/_/g, ' '));

test('reglas comunes (el mismo archivo que aprs-core)', () => {
  assert.ok(casos.length >= 117);
  const fallos: string[] = [];
  for (const [que, modo, crudo, esperado] of casos) {
    const t = entrada(crudo);
    if (que === 'passcode') {
      if (passcodeAprs(t) !== Number(esperado)) fallos.push(`passcode «${t}»: ${passcodeAprs(t)}, no ${esperado}`);
      if (aprsPasscode(t) !== Number(esperado)) fallos.push(`aprsPasscode «${t}»: ${aprsPasscode(t)}, no ${esperado}`);
    } else if (que === 'call') {
      const v = comprobarIndicativo(t, modo as 'ax25' | 'is');
      if (v !== esperado) fallos.push(`call ${modo} «${t}»: ${v}, no ${esperado}`);
      // lo que sale por radio: el mismo veredicto en la función que usa toda la consola
      if (modo === 'ax25' && isValidCallsign(t) !== (esperado === 'ok')) fallos.push(`isValidCallsign «${t}»: ${isValidCallsign(t)}`);
    } else {
      assert.equal(que, 'path');
      const v = comprobarRuta(t, modo as 'vhf' | 'lora');
      const [nivel, ...resto] = esperado.split(' ');
      if (v.nivel !== nivel) fallos.push(`path ${modo} «${t}»: ${v.nivel} (${v.motivo}), no ${nivel}`);
      for (const kv of resto) {
        const [k, want] = kv.split('=');
        const got = k === 'reason' ? v.motivo : k === 'hops' ? String(v.saltos) : k === 'at' ? (v.en === null ? 'all' : String(v.en)) : '?';
        if (got !== want) fallos.push(`path ${modo} «${t}»: ${k} ${got}, no ${want}`);
      }
      assert.ok(explicarRuta(v, modo as 'vhf' | 'lora').length > 10);
    }
  }
  assert.deepEqual(fallos, []);
});

test('la explicación nombra el elemento', () => {
  assert.match(explicarRuta(comprobarRuta('WIDE1-1,RELAY')), /«RELAY»/);
  assert.match(explicarRuta(comprobarRuta('wide3-3')), /«WIDE3-3» satura/);
  assert.match(explicarRuta(comprobarRuta('WIDE1-1,WIDE2-2', 'lora'), 'lora'), /3 saltos. En LoRa/);
  assert.match(explicarRuta(comprobarRuta('')), /Sin digipeaters/);
  assert.match(explicarRuta(comprobarRuta('WIDE1-1')), /^1 salto: correcta/);
});
