// node --test src/lib/is-navidad.test.mjs
import test from 'node:test';
// eslint-disable-next-line import/no-unresolved -- módulo de Node
import assert from 'node:assert';

import { isNavidad } from './is-navidad.js';

test('del 1 de diciembre al 10 de enero en hora de México (UTC-6), cualquier año', () => {
  assert.strictEqual(isNavidad(new Date('2026-12-01T05:59:59Z'), ''), false); // 30 nov 23:59
  assert.strictEqual(isNavidad(new Date('2026-12-01T06:00:00Z'), ''), true);
  assert.strictEqual(isNavidad(new Date('2028-01-01T06:00:00Z'), ''), true); // cruza el año
  assert.strictEqual(isNavidad(new Date('2028-01-11T05:59:59Z'), ''), true); // 10 ene 23:59
  assert.strictEqual(isNavidad(new Date('2028-01-11T06:00:00Z'), ''), false);
  assert.strictEqual(isNavidad(new Date('2027-07-15T12:00:00Z'), ''), false);
});

test('NAVIDAD manda sobre la fecha', () => {
  assert.strictEqual(isNavidad(new Date('2026-07-01T12:00:00Z'), 'on'), true);
  assert.strictEqual(isNavidad(new Date('2026-12-24T12:00:00Z'), 'off'), false);
});
