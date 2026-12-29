import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runAlgorithm, runAllAlgorithms, listAlgorithms } from '../src/algorithms/registry.ts';
import { DEFAULT_CONFIG } from '../src/config/configManager.ts';
import { toJson, toHumanText } from '../src/formatters/resultFormatter.ts';
import { DISCLAIMER } from '../src/types.ts';

const input = {
  lunar: { lunarYear: 2020, lunarMonth: 10, lunarDay: 8, isLeapMonth: false },
  birthplace: { name: '北京', lat: 39.9042, lng: 116.4074 },
  axisDistanceKm: 50,
};

test('完整算法：十月初八 落点午 对冲子 轴线正南—正北', () => {
  const res = runAlgorithm('lunar_month_day_axis', input, DEFAULT_CONFIG)!;
  assert.equal(res.primary.branch, '午');
  assert.equal(res.opposite.branch, '子');
  assert.equal(res.axis, '正南—正北');
  assert.equal(res.primary.angle, 180);
  assert.equal(res.opposite.angle, 0);
  assert.equal(res.map.distance_km, 50);
  assert.ok(res.calculation_steps.length > 0);
  assert.equal(res.warnings.length, 0);
});

test('注册器：至少注册一个算法', () => {
  assert.ok(listAlgorithms().length >= 1);
});

test('聚合结果结构', () => {
  const agg = runAllAlgorithms(input, DEFAULT_CONFIG);
  assert.ok(Array.isArray(agg.results));
  assert.ok(Array.isArray(agg.summary.consensus_axes));
  assert.ok(Array.isArray(agg.summary.conflicting_axes));
});

test('格式化输出包含免责声明', () => {
  const res = runAlgorithm('lunar_month_day_axis', input, DEFAULT_CONFIG)!;
  assert.ok(toJson(res).includes('lunar_month_day_axis'));
  assert.ok(toHumanText(res).includes(DISCLAIMER));
});
