'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createStation} = require('../docs/ledger.js');

const opening = {grams: 120000, cash: 25000, card: 0};
const sale = {id: 'DEMO-01', grams: 7500, cash: 9000, card: 18000, total: 27000};
const sold = {grams: 112500, cash: 34000, card: 18000};

test('only the cash portion enters the drawer', () => {
  const station = createStation(opening);
  assert.equal(station.post(sale), 'posted');
  assert.deepEqual(station.balance(), sold);
});

test('a lost response can be retried without another stock or payment entry', () => {
  const station = createStation(opening);
  station.post(sale);
  assert.equal(station.post({...sale}), 'replay');
  assert.equal(station.history().length, 1);
  assert.deepEqual(station.balance(), sold);
});

test('a changed quantity cannot reuse a receipt', () => {
  const station = createStation(opening);
  station.post(sale);
  assert.throws(() => station.post({...sale, grams: 7501}), /different values/);
  assert.deepEqual(station.balance(), sold);
});

test('an invalid split or fractional cent leaves no partial record', () => {
  const station = createStation(opening);
  for (const cash of [8999, 9000.5, -1]) {
    assert.throws(() => station.post({...sale, cash, card: cash===8999 ? 18000 : sale.total-cash}));
  }
  assert.deepEqual(station.history(), []);
  assert.equal(station.post(sale), 'posted');
});

test('the next sale cannot consume stock already sold', () => {
  const station = createStation({...opening, grams: sale.grams});
  station.post(sale);
  assert.throws(() => station.post({...sale, id: 'DEMO-02'}), /Insufficient/);
  assert.equal(station.balance().grams, 0);
});

test('a correction retains both entries and repeated requests stay harmless', () => {
  const station = createStation(opening);
  station.post(sale);
  assert.equal(station.reverse(sale.id), 'reversed');
  assert.equal(station.reverse(sale.id), 'replay');
  assert.equal(station.post(sale), 'replay');
  assert.deepEqual(station.history().map(e => e.kind), ['sale','reversal']);
  assert.deepEqual(station.balance(), opening);
});

test('independent stations can record the same local receipt number', () => {
  const a = createStation(opening);
  const b = createStation(opening);
  a.post(sale);
  assert.throws(() => b.reverse(sale.id), /Unknown/);
  assert.deepEqual(b.balance(), opening);
  assert.equal(b.post(sale), 'posted');
  a.reverse(sale.id);
  assert.deepEqual(b.balance(), sold);
});
