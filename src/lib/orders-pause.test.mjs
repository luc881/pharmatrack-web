// eslint-disable-next-line import/no-unresolved
import assert from 'node:assert/strict';

import { ordersPaused } from './orders-pause.js';

const at = (iso) => new Date(iso);
const site = { orders_paused: true, orders_resume_on: '2027-01-07' };

assert.equal(ordersPaused({}, at('2026-12-24T12:00:00Z')), false);
assert.equal(ordersPaused({ orders_paused: true }, at('2027-03-01T12:00:00Z')), true);
assert.equal(ordersPaused(site, at('2027-01-06T12:00:00Z')), true);
// 6 ene 23:30 en CDMX (05:30 UTC del 7): sigue en pausa
assert.equal(ordersPaused(site, at('2027-01-07T05:30:00Z')), true);
// 7 ene 00:30 en CDMX: abierta
assert.equal(ordersPaused(site, at('2027-01-07T06:30:00Z')), false);
console.log('ok');
