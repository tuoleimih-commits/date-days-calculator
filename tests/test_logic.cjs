const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const context = {};
vm.createContext(context);
vm.runInContext(fs.readFileSync('logic.js', 'utf8'), context);
const { todayIso, diffDays, addDays, weekday, summarizeDiff } = context.DateTool;

test('counts days between two dates, including leap day and year boundary', () => {
  assert.equal(diffDays('2026-12-11', '2026-12-25'), 14);
  assert.equal(diffDays('2024-02-28', '2024-03-01'), 2);
  assert.equal(diffDays('2026-12-31', '2027-01-01'), 1);
  assert.equal(diffDays('2026-12-11', '2026-12-11'), 0);
});

test('negative results mean the end date is earlier', () => {
  assert.equal(diffDays('2026-12-25', '2026-12-11'), -14);
  assert.equal(summarizeDiff('2026-12-25', '2026-12-11').direction, 'before');
});

test('adds and subtracts days across month, year, and leap-year edges', () => {
  assert.equal(addDays('2026-12-11', 30), '2027-01-10');
  assert.equal(addDays('2026-12-11', -11), '2026-11-30');
  assert.equal(addDays('2027-02-28', 1), '2027-03-01');
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
  assert.equal(addDays('2026-12-11', 0), '2026-12-11');
});

test('reports Chinese weekday names', () => {
  assert.equal(weekday('2026-12-11'), '星期五');
  assert.equal(weekday('2026-12-13'), '星期日');
  assert.equal(weekday('2024-02-29'), '星期四');
});

test('summarizes a date range into weeks and leftover days', () => {
  assert.deepEqual(JSON.parse(JSON.stringify(summarizeDiff('2026-12-11', '2026-12-25'))), {
    days: 14, absoluteDays: 14, weeks: 2, remainderDays: 0,
    fromWeekday: '星期五', toWeekday: '星期五', direction: 'after'
  });
  assert.equal(summarizeDiff('2026-12-25', '2026-12-11').weeks, 2);
});

test('todayIso uses local calendar date and rejects an invalid clock value', () => {
  assert.equal(todayIso(new Date(2026, 11, 11, 23, 30)), '2026-12-11');
  assert.throws(() => todayIso(new Date('nope')), /今天/);
});

test('rejects malformed or impossible dates and non-integer day counts', () => {
  assert.throws(() => diffDays('2026/12/11', '2026-12-25'), /YYYY-MM-DD/);
  assert.throws(() => diffDays('2026-12-11', '2026-02-30'), /不存在/);
  assert.throws(() => diffDays('2026-12-11', '2026-13-01'), /不存在/);
  assert.throws(() => addDays('2026-12-11', 1.5), /整數/);
  assert.throws(() => addDays(null, 1), /YYYY-MM-DD/);
});
