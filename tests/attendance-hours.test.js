// QA-003 / R-15: attendance hours are 0 to 16. An in-range value that is not a multiple of half an
// hour is rounded on save to the nearest half hour, half up. Out-of-range values are refused
// ("שעות: בין 0 ל-16") before rounding, so 16.2 and 16.5 are refused.
const test = require('node:test');
const assert = require('node:assert/strict');
const KPI = require('../js/kpi.js');

test('R-15: in-range hours off the half hour are rounded to the nearest half hour, half up (7.25 -> 7.5, 7.1 -> 7.0, 7.75 -> 8.0)', () => {
  assert.equal(KPI.roundAttendanceHours(7.25), 7.5);
  assert.equal(KPI.roundAttendanceHours(7.1), 7);
  assert.equal(KPI.roundAttendanceHours(7.75), 8);
  assert.equal(KPI.roundAttendanceHours('7.25'), 7.5, 'the form passes the input value as a string');
});

test('R-15 neighbours: 9.5, 0 and 16 are saved unchanged', () => {
  assert.equal(KPI.roundAttendanceHours(9.5), 9.5);
  assert.equal(KPI.roundAttendanceHours(0), 0);
  assert.equal(KPI.roundAttendanceHours(16), 16);
  assert.equal(KPI.roundAttendanceHours('10'), 10);
});

test('R-15 neighbours: 16.2, 16.5, 17, -1 and an empty value are refused (null), before rounding', () => {
  for (const v of [16.2, 16.5, 17, -1, -0.2, '', null, undefined]) {
    assert.equal(KPI.roundAttendanceHours(v), null, `${v} should be refused`);
  }
});
