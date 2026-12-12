import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidJmbg, jmbgControlDigit } from '../src/utils/jmbg.js';

test('control digit is calculated by the modulo 11 rule', () => {
  const first12 = '010199071000';
  const digit = jmbgControlDigit(first12);
  assert.ok(digit >= 0 && digit <= 9);
  assert.equal(isValidJmbg(first12 + digit), true);
});

test('jmbg with a wrong control digit is rejected', () => {
  const first12 = '150399571014';
  const digit = jmbgControlDigit(first12);
  assert.equal(isValidJmbg(first12 + ((digit + 1) % 10)), false);
});

test('jmbg must have exactly 13 digits', () => {
  assert.equal(isValidJmbg('123'), false);
  assert.equal(isValidJmbg('12345678901234'), false);
  assert.equal(isValidJmbg('01019907100a0'), false);
  assert.equal(isValidJmbg(undefined), false);
});

test('jmbg with an impossible date is rejected', () => {
  const first12 = '321399071000';
  assert.equal(isValidJmbg(first12 + jmbgControlDigit(first12)), false);
});
