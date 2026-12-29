// 经纬度计算模块：根据中心点、方位角、距离计算终点。
// 注意：地图绘制仅用于示意，不要求精确表达真实距离。
import type { Birthplace } from '../types.ts';

export const EARTH_RADIUS_KM = 6371;

export interface LatLng {
  lat: number;
  lng: number;
}

export function isValidLatLng(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) && Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 &&
    lng >= -180 && lng <= 180
  );
}

/**
 * 根据方位角与距离计算终点（示意公式）。
 * angle 为角度（正北 0°，顺时针），distance 为公里。
 * 终点纬度 = origin.lat + distance*cos(angle) / R
 * 终点经度 = origin.lng + distance*sin(angle) / (R * cos(lat))
 */
export function destinationPoint(origin: LatLng, angleDeg: number, distanceKm: number): LatLng {
  if (!isValidLatLng(origin.lat, origin.lng)) {
    throw new Error(`无效的经纬度：${origin.lat}, ${origin.lng}`);
  }
  const angle = (angleDeg * Math.PI) / 180;
  const dLat = (distanceKm * Math.cos(angle)) / EARTH_RADIUS_KM;
  const cosLat = Math.cos((origin.lat * Math.PI) / 180);
  const dLng = (distanceKm * Math.sin(angle)) / (EARTH_RADIUS_KM * (cosLat === 0 ? 1 : cosLat));
  return {
    lat: origin.lat + dLat,
    lng: origin.lng + dLng,
  };
}

/** 校验出生地经纬度，返回警告列表 */
export function validateBirthplace(birthplace: Birthplace): string[] {
  const warnings: string[] = [];
  if (!isValidLatLng(birthplace.lat, birthplace.lng)) {
    warnings.push(`出生地经纬度无效：${birthplace.lat}, ${birthplace.lng}`);
  }
  return warnings;
}
