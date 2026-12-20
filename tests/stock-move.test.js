// QA-002 / R-31: an out or scrap movement that takes an item's current stock below 0 is refused.
const test = require('node:test');
const assert = require('node:assert/strict');
const KPI = require('../js/kpi.js');
const Seed = require('../js/seed.js');

// Same data as the ticket: Reset on 2026-12-19 leaves white flour at exactly 2725 kg.
const TODAY = '2026-12-19';
const s = Seed.demoState(TODAY);
const flour = s.items.find((i) => i.id === 'i-flour');
const check = (type, qty) => KPI.stockShortfall(flour, s.stockMoves, s.productionLogs, TODAY, 1, type, qty);

test('seed: white flour stock today is 2725 (ticket precondition)', () => {
  assert.equal(KPI.itemStock(flour, s.stockMoves, s.productionLogs, TODAY, 1), 2725);
});

test('R-31: a stock-out that leaves less than 0 (2725.5 of 2725) is refused and reports the stock', () => {
  assert.equal(check('out', 2725.5), 2725);
});

test('R-31: a waste (scrap) movement that leaves less than 0 (2726 of 2725) is refused', () => {
  assert.equal(check('scrap', 2726), 2725);
});

test('R-31 edge: a stock-out that leaves exactly 0 is accepted', () => {
  assert.equal(check('out', 2725), null);
  assert.equal(check('scrap', 2725), null);
});

test('R-31 neighbours: a regular stock-out and a stock-in of any quantity are accepted', () => {
  assert.equal(check('out', 10), null);
  assert.equal(check('in', 1000000), null);
});

test('R-31 edge: decimal stock that reaches exactly 0 is accepted despite float rounding', () => {
  const item = { id: 'x' };
  const moves = [
    { itemId: 'x', date: '2026-12-01', type: 'in', qty: 0.3 },
    { itemId: 'x', date: '2026-12-02', type: 'out', qty: 0.1 },
  ];
  assert.equal(KPI.stockShortfall(item, moves, [], TODAY, 1, 'out', 0.2), null);
  assert.ok(KPI.stockShortfall(item, moves, [], TODAY, 1, 'out', 0.21) != null);
});
