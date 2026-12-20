// QA-001 / R-02, R-03: the bakery is closed on Saturday. Production, attendance and stock-movement
// entries dated Saturday are refused; when today is Saturday those forms open on Friday.
const test = require('node:test');
const assert = require('node:assert/strict');
const KPI = require('../js/kpi.js');
const CONFIG = require('../js/config.js');

const SHIFT = CONFIG.defaultSettings.shift;
const WD = CONFIG.workDays;
const opts = (extended) => ({ extended, workDays: WD, shortDay: CONFIG.shortDay });
const SAT = '2026-12-19';
const FRI = '2026-12-18';
const SUN = '2026-12-13';

test('R-03: a Saturday date is refused (production, attendance, stock movement) with a sentence that the bakery is closed on Saturday', () => {
  const msg = KPI.closedDayError(SAT, WD);
  assert.equal(typeof msg, 'string');
  assert.match(msg, /המאפייה סגורה בשבת/);
});

test('R-03 neighbours: Friday and Sunday are not refused as closed days', () => {
  assert.equal(KPI.closedDayError(FRI, WD), null);
  assert.equal(KPI.closedDayError(SUN, WD), null);
  assert.equal(KPI.closedDayError('2026-12-17', WD), null);
});

test('R-02/R-06 neighbours: Friday allows up to 360 minutes (361 is over), Sunday up to 720', () => {
  assert.equal(KPI.dayMinutes(SHIFT, FRI, opts(true)), 360);
  assert.ok(361 > KPI.dayMinutes(SHIFT, FRI, opts(true)));
  assert.equal(KPI.dayMinutes(SHIFT, SUN, opts(true)), 720);
  assert.equal(KPI.dayMinutes(SHIFT, SUN, opts(false)), 600);
});

test('R-03: when today is Saturday the entry forms open on the Friday before (360 minutes, 6 hours)', () => {
  const d = KPI.entryDate(SAT, WD);
  assert.equal(d, FRI);
  assert.equal(KPI.dayMinutes(SHIFT, d, opts(false)), 360);
  assert.equal(KPI.dayMinutes(SHIFT, d, opts(false)) / 60, 6);
});

test('R-03 neighbours: on a work day the entry forms open on today', () => {
  assert.equal(KPI.entryDate(FRI, WD), FRI);
  assert.equal(KPI.entryDate(SUN, WD), SUN);
  assert.equal(KPI.entryDate('2026-12-20', WD), '2026-12-20');
});
