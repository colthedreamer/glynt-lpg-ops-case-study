'use strict';

const byId = id => document.getElementById(id);
const opening = {grams: 120000, cash: 25000, card: 0};
const refill = {id: 'DEMO-01', grams: 7500, cash: 9000, card: 18000, total: 27000};
const prompts = [
  ['Start with the opening float',
    'The drawer has R250.00. Of the R270.00 sale, only the R90.00 paid in cash should enter the drawer.', 'Post sale'],
  ['Sale recorded. The reply was lost.',
    'Stock fell by 7.50 kg. The till received R90.00 in cash and recorded R180.00 by card. Try sending the same receipt again.', 'Retry sale'],
  ['Same receipt, same balances.',
    'The retry matched the original sale. No second entry was added. Now reverse the transaction and watch the history.', 'Reverse sale'],
  ['Opening balances restored.',
    'The reversal offsets the original stock and payment movements. Both entries remain visible below, so a reviewer can trace the correction.', 'Start again']
];
const kg = n => (n / 1000).toFixed(2) + ' kg';
const rand = n => 'R' + (n / 100).toFixed(2);
const delta = (n, format) => (n < 0 ? '−' : '+') + format(Math.abs(n));
let station, stage;

function render() {
  const {grams, cash, card} = station.balance();
  byId('mass').textContent = kg(grams);
  byId('cash').textContent = rand(cash);
  byId('card').textContent = rand(card);
  const history = station.history();
  const body = byId('rows');
  body.replaceChildren();
  if (!history.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = 4;
    cell.textContent = 'Post the sale to see its first entry.';
  }
  for (const e of history) {
    const row = body.insertRow();
    const name = e.kind === 'sale' ? 'Sale' : 'Reversal';
    for (const value of [name, delta(e.grams, kg), delta(e.cash, rand), delta(e.card, rand)]) {
      row.insertCell().textContent = value;
    }
  }
  byId('count').textContent = history.length + (history.length === 1 ? ' ledger entry' : ' ledger entries');
  document.querySelectorAll('.steps span').forEach((s, i) => s.classList.toggle('on', i <= stage));
  ['title', 'detail', 'cta'].forEach((key, i) => { byId(key).textContent = prompts[stage][i]; });
}

function reset() {
  station = createStation(opening);
  stage = 0;
  render();
}

byId('reset').addEventListener('click', reset);
byId('advance').addEventListener('click', () => {
  if (stage === 3) return reset();
  const result = stage === 2 ? station.reverse(refill.id) : station.post(refill);
  if (result !== ['posted', 'replay', 'reversed'][stage]) throw new Error('Unexpected receipt state');
  stage += 1;
  render();
});
reset();
