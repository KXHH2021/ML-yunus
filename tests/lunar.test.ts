import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateLunarDate, isValidLunarDate, monthBranchOfLunarMonth, leapMonthOfYear } from '../src/lunar/lunarConverter.ts';

test('月建映射：正月建寅 ... 十二月建丑', () => {
  const expect: Record<number, string> = {
    1: '寅', 2: '卯', 3: '辰', 4: '巳', 5: '午', 6: '未',
    7: '申', 8: '酉', 9: '戌', 10: '亥', 11: '子', 12: '丑',
  };
  for (const [m, b] of Object.entries(expect)) {
    assert.equal(monthBranchOfLunarMonth(Number(m)), b);
  }
});

test('非法日期：月份越界、日越界、闰月不存在', () => {
  assert.ok(validateLunarDate({ lunarYear: 2000, lunarMonth: 13, lunarDay: 1, isLeapMonth: false }).length > 0);
  assert.ok(validateLunarDate({ lunarYear: 2000, lunarMonth: 1, lunarDay: 31, isLeapMonth: false }).length > 0);
  assert.ok(validateLunarDate({ lunarYear: 2000, lunarMonth: 1, lunarDay: 5, isLeapMonth: true }).length > 0); // 2000 无闰月
  assert.equal(isValidLunarDate({ lunarYear: 2000, lunarMonth: 13, lunarDay: 1, isLeapMonth: false }), false);
});

test('闰月校验：2020 年闰四月', () => {
  assert.equal(leapMonthOfYear(2020), 4);
  assert.equal(isValidLunarDate({ lunarYear: 2020, lunarMonth: 4, lunarDay: 15, isLeapMonth: true }), true);
  assert.ok(validateLunarDate({ lunarYear: 2020, lunarMonth: 5, lunarDay: 15, isLeapMonth: true }).length > 0); // 闰月应是四月
});

