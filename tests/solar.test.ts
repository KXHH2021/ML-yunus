import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solarToLunar } from '../src/lunar/lunarConverter.ts';

test('公历 -> 农历：2020-01-25 = 农历2020正月初一', () => {
  const r = solarToLunar(2020, 1, 25);
  assert.equal(r.lunarYear, 2020);
  assert.equal(r.lunarMonth, 1);
  assert.equal(r.lunarDay, 1);
  assert.equal(r.isLeapMonth, false);
});

test('公历 -> 农历：2025-01-29 = 农历2025正月初一', () => {
  const r = solarToLunar(2025, 1, 29);
  assert.equal(r.lunarYear, 2025);
  assert.equal(r.lunarMonth, 1);
  assert.equal(r.lunarDay, 1);
});

test('公历 -> 农历：2020-05-23 = 农历2020闰四月初一', () => {
  const r = solarToLunar(2020, 5, 23);
  assert.equal(r.lunarYear, 2020);
  assert.equal(r.lunarMonth, 4);
  assert.equal(r.lunarDay, 1);
  assert.equal(r.isLeapMonth, true);
});

test('公历 -> 农历：2014-01-31 = 农历2014正月初一', () => {
  const r = solarToLunar(2014, 1, 31);
  assert.equal(r.lunarYear, 2014);
  assert.equal(r.lunarMonth, 1);
  assert.equal(r.lunarDay, 1);
});

test('公历 -> 农历：2023-01-22 = 农历2023正月初一', () => {
  const r = solarToLunar(2023, 1, 22);
  assert.equal(r.lunarYear, 2023);
  assert.equal(r.lunarMonth, 1);
  assert.equal(r.lunarDay, 1);
});

test('公历 -> 农历：2024-02-10 = 农历2024正月初一', () => {
  const r = solarToLunar(2024, 2, 10);
  assert.equal(r.lunarYear, 2024);
  assert.equal(r.lunarMonth, 1);
  assert.equal(r.lunarDay, 1);
});
