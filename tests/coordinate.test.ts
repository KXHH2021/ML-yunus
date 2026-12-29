import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destinationPoint, isValidLatLng } from '../src/geo/coordinate.ts';

test('正北 0°：终点纬度增加，经度不变', () => {
  const p = destinationPoint({ lat: 0, lng: 0 }, 0, 100);
  assert.ok(p.lat > 0);
  assert.ok(Math.abs(p.lng) < 1e-9);
});

test('正东 90°：终点经度增加，纬度不变', () => {
  const p = destinationPoint({ lat: 0, lng: 0 }, 90, 100);
  assert.ok(p.lng > 0);
  assert.ok(Math.abs(p.lat) < 1e-9);
});

test('正南 180°：终点纬度减小', () => {
  const p = destinationPoint({ lat: 40, lng: 116 }, 180, 50);
  assert.ok(p.lat < 40);
});

test('正西 270°：终点经度减小', () => {
  const p = destinationPoint({ lat: 40, lng: 116 }, 270, 50);
  assert.ok(p.lng < 116);
});

test('经纬度校验', () => {
  assert.equal(isValidLatLng(0, 0), true);
  assert.equal(isValidLatLng(91, 0), false);
  assert.equal(isValidLatLng(0, 181), false);
  assert.equal(isValidLatLng(NaN, 0), false);
});
