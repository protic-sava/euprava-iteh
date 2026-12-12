import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  buildAvailability,
  checkBookableDate,
  generateSlots,
  isWeekend,
} from '../src/modules/appointments/slots.js';

test('generateSlots creates slots within working hours', () => {
  assert.deepEqual(generateSlots('08:00:00', '09:00:00', 20), ['08:00', '08:20', '08:40']);
});

test('generateSlots skips a slot that would end after closing time', () => {
  assert.deepEqual(generateSlots('08:00', '08:50', 20), ['08:00', '08:20']);
});

test('addDays works across month and year boundaries', () => {
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(addDays('2026-02-28', 1), '2026-03-01');
});

test('isWeekend detects saturday and sunday', () => {
  assert.equal(isWeekend('2026-12-12'), true);
  assert.equal(isWeekend('2026-12-13'), true);
  assert.equal(isWeekend('2026-12-14'), false);
});

test('checkBookableDate rejects today, weekends and dates too far ahead', () => {
  const today = '2026-12-09';
  assert.match(checkBookableDate('2026-12-09', today), /najranije/);
  assert.match(checkBookableDate('2026-12-12', today), /vikendom/);
  assert.match(checkBookableDate('2027-02-01', today), /unapred/);
  assert.equal(checkBookableDate('2026-12-10', today), null);
});

test('buildAvailability subtracts booked appointments from counters', () => {
  const station = { opens_at: '08:00', closes_at: '08:40', slot_minutes: 20, counters: 2 };
  const booked = new Map([
    ['08:00', 2],
    ['08:20', 1],
  ]);
  assert.deepEqual(buildAvailability(station, booked), [
    { time: '08:00', free: 0, available: false },
    { time: '08:20', free: 1, available: true },
  ]);
});
