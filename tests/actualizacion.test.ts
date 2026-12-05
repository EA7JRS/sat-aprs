// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (c) 2026 Manuel - EA7JRS
// Actualización desde la consola: franja, agenda y comprobación contra un repositorio de pega (sin red).
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Actualizador, AJUSTES_DE_SERIE, CADA_MS, PRIMERA_MS, ajustesValidos, enFranja, tocaInstalar, tocaMirar, type EstadoActualizacion } from '../server/sistema/actualizacion';

test('franja horaria', () => {
  assert.ok(enFranja(3, 3, 5) && enFranja(4, 3, 5));
  assert.ok(!enFranja(5, 3, 5) && !enFranja(2, 3, 5));
  assert.ok(enFranja(23, 22, 2) && enFranja(1, 22, 2));            // cruza la medianoche
  assert.ok(!enFranja(2, 22, 2) && !enFranja(12, 22, 2));
  assert.ok(!enFranja(3, 3, 3) && !enFranja(24, 0, 23) && !enFranja(-1, 0, 23));
});

test('ajustes: solo lo que vale', () => {
  assert.deepEqual(ajustesValidos(null), AJUSTES_DE_SERIE);
  assert.deepEqual(ajustesValidos({ avisar: false, automatica: true, desde: 22, hasta: 25 }), { avisar: false, automatica: true, desde: 22, hasta: 5 });
  assert.deepEqual(ajustesValidos({ desde: '4', automatica: 'si', hasta: 1.5 }), AJUSTES_DE_SERIE);
  assert.deepEqual(ajustesValidos({ hasta: 7 }, { avisar: false, automatica: true, desde: 1, hasta: 2 }), { avisar: false, automatica: true, desde: 1, hasta: 7 });
});

test('cuándo mirar', () => {
  const a = { arranque: 1000, ultima: 0, intentado: '' };
  assert.ok(!tocaMirar(a, AJUSTES_DE_SERIE, 1000 + 60_000));
  assert.ok(tocaMirar(a, AJUSTES_DE_SERIE, 1000 + PRIMERA_MS));
  assert.ok(!tocaMirar(a, { ...AJUSTES_DE_SERIE, avisar: false }, 1e12));
  assert.ok(tocaMirar(a, { ...AJUSTES_DE_SERIE, avisar: false, automatica: true }, 1e12));
  a.ultima = 5000;
  assert.ok(!tocaMirar(a, AJUSTES_DE_SERIE, 5000 + CADA_MS - 1));
  assert.ok(tocaMirar(a, AJUSTES_DE_SERIE, 5000 + CADA_MS));
});

test('cuándo instalar sola', () => {
  const a = { arranque: 0, ultima: 0, intentado: '' };
  const s = { avisar: true, automatica: true, desde: 3, hasta: 5 };
  const e: EstadoActualizacion = { estado: 'disponible', instalada: '1.0.0', commit: 'aaaaaaa', disponible: '1.1.0', commitNuevo: 'bbbbbbb', cambios: 2, tocados: 0, cuando: 1, mensaje: '', reinicia: true, posible: true };
  const a_las = (h: number) => new Date(2026, 11, 5, h, 30).getTime();
  assert.ok(tocaInstalar(a, s, e, a_las(3)));
  assert.ok(!tocaInstalar(a, s, e, a_las(12)));                                   // fuera de la franja
  assert.ok(!tocaInstalar(a, { ...s, automatica: false }, e, a_las(3)));          // modo manual
  assert.ok(!tocaInstalar(a, s, { ...e, estado: 'aldia', cambios: 0 }, a_las(3)));
  assert.ok(!tocaInstalar(a, s, { ...e, tocados: 1 }, a_las(3)));                 // archivos tocados a mano
  assert.ok(!tocaInstalar(a, s, { ...e, estado: 'error' }, a_las(3)));
  assert.ok(!tocaInstalar(a, s, e, new Date(1970, 0, 1, 3, 30).getTime()));       // reloj sin poner
  assert.ok(!tocaInstalar({ ...a, intentado: 'bbbbbbb' }, s, e, a_las(3)));       // no insiste con la misma
  assert.ok(tocaInstalar({ ...a, intentado: 'bbbbbbb' }, s, { ...e, commitNuevo: 'ccccccc' }, a_las(3)));
});

test('comprobar contra un repositorio de pega', async (t) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'sat-act-'));
  t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const g = (cwd: string, ...a: string[]) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'init.defaultBranch=main', ...a], { cwd, stdio: 'pipe' });
  const origen = path.join(d, 'origen'), clon = path.join(d, 'clon');
  fs.mkdirSync(path.join(origen, 'tools'), { recursive: true });
  g(origen, 'init', '-q');
  const version = (v: string) => { fs.writeFileSync(path.join(origen, 'package.json'), `{\n  "name": "x",\n  "version": "${v}"\n}\n`); g(origen, 'add', '-A'); g(origen, 'commit', '-q', '-m', v); };
  fs.writeFileSync(path.join(origen, 'tools', 'actualizar.sh'), '#!/bin/sh\nexit 0\n');
  version('1.0.0');
  g(d, 'clone', '-q', origen, clon);

  const u = new Actualizador(clon, '1.0.0');
  assert.equal(u.estado.posible, true);
  await u.comprobar();
  assert.equal(u.estado.estado, 'aldia');
  assert.equal(u.estado.cambios, 0);
  version('1.1.0');
  await u.comprobar();
  assert.deepEqual([u.estado.estado, u.estado.cambios, u.estado.disponible, u.estado.tocados], ['disponible', 1, '1.1.0', 0]);
  assert.notEqual(u.estado.commit, u.estado.commitNuevo);
  assert.match(fs.readFileSync(path.join(clon, 'package.json'), 'utf8'), /1\.0\.0/);      // mirar no cambia nada
  fs.appendFileSync(path.join(clon, 'package.json'), '\n');
  await u.comprobar();
  assert.equal(u.estado.tocados, 1);

  // los ajustes se guardan y vuelven
  u.ponerAjustes({ automatica: true, desde: 22 });
  const v = new Actualizador(clon, '1.0.0');
  assert.deepEqual(v.ajustes, { avisar: true, automatica: true, desde: 22, hasta: 5 });

  // una carpeta que no es un clon: no se puede, y no hace nada
  const w = new Actualizador(d, '1.0.0');
  assert.equal(w.estado.posible, false);
  assert.equal(await w.paso(Date.now() + CADA_MS), 'nada');
  assert.equal(w.instalar(), false);

  // instalar lanza el actualizador y cuenta cómo acabó (aquí uno de pega; sin systemd no se reinicia sola)
  delete process.env.INVOCATION_ID;
  const x = new Actualizador(clon, '1.0.0');
  await x.comprobar();
  assert.equal(x.instalar(), true);
  assert.equal(x.estado.estado, 'actualizando');
  assert.equal(x.instalar(), false);                                                   // no dos a la vez
  for (let i = 0; i < 100 && x.estado.estado === 'actualizando'; i++) await new Promise((r) => setTimeout(r, 50));
  assert.equal(x.estado.estado, 'hecho');
  assert.equal(x.agenda.intentado, x.estado.commitNuevo);
  fs.writeFileSync(path.join(clon, 'tools', 'actualizar.sh'), '#!/bin/sh\necho "FALLO: la compilación ha fallado. Se vuelve a la v1.0.0"\nexit 1\n');
  assert.equal(x.instalar(), true);
  for (let i = 0; i < 100 && x.estado.estado === 'actualizando'; i++) await new Promise((r) => setTimeout(r, 50));
  assert.equal(x.estado.estado, 'error');
  assert.match(x.estado.mensaje, /la compilación ha fallado/);

  // sin origen (como sin red): lo dice
  fs.rmSync(origen, { recursive: true, force: true });
  await u.comprobar();
  assert.equal(u.estado.estado, 'error');
  assert.match(u.estado.mensaje, /No se pudo consultar GitHub/);
});
