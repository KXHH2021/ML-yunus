import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig, mergeConfig, DEFAULT_CONFIG } from '../src/config/configManager.ts';

test('loadConfig 缺省字段回退默认值', () => {
  const c = loadConfig({});
  assert.equal(c.startFromMonthBranch, true);
  assert.equal(c.defaultAxisDistanceKm, 50);
  assert.equal(c.axisStyle.color, '#d32f2f');
});

test('loadConfig 覆盖部分字段，深合并 axisStyle', () => {
  const c = loadConfig({ defaultAxisDistanceKm: 100, axisStyle: { color: '#000' } });
  assert.equal(c.defaultAxisDistanceKm, 100);
  assert.equal(c.axisStyle.color, '#000');
  assert.equal(c.axisStyle.weight, 4); // 未覆盖字段保留默认
});

test('mergeConfig 深合并', () => {
  const merged = mergeConfig(DEFAULT_CONFIG, { axisStyle: { weight: 6 } });
  assert.equal(merged.axisStyle.weight, 6);
  assert.equal(merged.axisStyle.opacity, 0.9);
});
