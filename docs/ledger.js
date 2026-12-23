// Standalone teaching model. All balances are in grams and cents.
'use strict';

function createStation(opening) {
  const fields = ['grams', 'cash', 'card'];
  function amount(value) {
    return Number.isSafeInteger(value) && value >= 0;
  }
  if (!fields.every(k => amount(opening[k]))) throw new Error('Invalid opening balance');
  const initial = Object.freeze({grams: opening.grams, cash: opening.cash, card: opening.card});
  const events = [];

  function balance() {
    return events.reduce((b, e) => ({
      grams: b.grams + e.grams, cash: b.cash + e.cash, card: b.card + e.card
    }), initial);
  }

  function add(event) {
    const before = balance();
    if (!fields.every(k => amount(before[k] + event[k]))) {
      throw new Error('Balance out of range');
    }
    events.push(Object.freeze(event));
  }

  function post({id, grams, total, cash, card}) {
    if (typeof id !== 'string' || !id.trim() || ![grams, total, cash, card].every(amount)
        || !grams || !total || cash + card !== total) {
      throw new Error('Check quantity and payment split');
    }
    const prior = events.find(e => e.id === id && e.kind === 'sale');
    if (prior) {
      if (prior.grams !== -grams || prior.cash !== cash || prior.card !== card) {
        throw new Error('Receipt already used for different values');
      }
      return 'replay';
    }
    if (balance().grams < grams) throw new Error('Insufficient stock');
    add({id, kind: 'sale', grams: -grams, cash, card});
    return 'posted';
  }

  function reverse(id) {
    const source = events.find(e => e.id === id && e.kind === 'sale');
    if (!source) throw new Error('Unknown receipt');
    if (events.some(e => e.id === id && e.kind === 'reversal')) return 'replay';
    add({id, kind: 'reversal', grams: -source.grams, cash: -source.cash, card: -source.card});
    return 'reversed';
  }

  return {post, reverse, balance, history: () => events.slice()};
}

if (typeof module !== 'undefined') module.exports = {createStation};
