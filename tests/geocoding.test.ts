import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultGeocoder } from '../src/geo/geocoding.ts';

test('内置城市表命中', async () => {
  const r = await defaultGeocoder.geocode('北京');
  assert.ok(r);
  assert.equal(r.lat, 39.9042);
});

test('地理编码失败返回 null（触发手动经纬度输入）', async () => {
  const r = await defaultGeocoder.geocode('不存在的城市xyz');
  assert.equal(r, null);
});
