// 配置管理模块：加载默认配置并与用户配置合并（深合并）。
import type { AppConfig } from '../types.ts';

export const DEFAULT_CONFIG: AppConfig = {
  startFromMonthBranch: true,
  leapMonthMode: 'lunarMonthOrder',
  defaultAxisDistanceKm: 50,
  mapProvider: 'leaflet',
  mapLayer: 'standard',
  axisStyle: {
    color: '#d32f2f',
    colorOpposite: '#1565c0',
    weight: 4,
    opacity: 0.9,
    arrow: 'both',
  },
};

/** 深合并两个配置对象 */
export function mergeConfig(base: AppConfig, override: Partial<AppConfig>): AppConfig {
  return {
    ...base,
    ...override,
    axisStyle: { ...base.axisStyle, ...(override.axisStyle ?? {}) },
  };
}

/** 从 JSON 对象加载配置，缺省字段回退到默认值 */
export function loadConfig(raw: unknown): AppConfig {
  if (raw == null || typeof raw !== 'object') return DEFAULT_CONFIG;
  const obj = raw as Partial<AppConfig>;
  return mergeConfig(DEFAULT_CONFIG, obj);
}
