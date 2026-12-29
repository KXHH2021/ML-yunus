// 地理编码模块：把地名解析为经纬度。支持可替换的编码器适配器，
// 默认使用内置城市表；失败时返回 null，调用方应引导用户手动输入经纬度。

export interface GeocodeResult {
  name: string;
  lat: number;
  lng: number;
}

export interface Geocoder {
  geocode(name: string): Promise<GeocodeResult | null>;
}

/** 内置常用城市坐标表（示例数据，可扩展或替换为在线服务） */
const CITY_TABLE: Record<string, { lat: number; lng: number }> = {
  北京: { lat: 39.9042, lng: 116.4074 },
  上海: { lat: 31.2304, lng: 121.4737 },
  广州: { lat: 23.1291, lng: 113.2644 },
  深圳: { lat: 22.5431, lng: 114.0579 },
  杭州: { lat: 30.2741, lng: 120.1551 },
  成都: { lat: 30.5728, lng: 104.0668 },
  武汉: { lat: 30.5928, lng: 114.3055 },
  西安: { lat: 34.3416, lng: 108.9398 },
  重庆: { lat: 29.5630, lng: 106.5516 },
  南京: { lat: 32.0603, lng: 118.7969 },
  天津: { lat: 39.0842, lng: 117.2010 },
  长沙: { lat: 28.2282, lng: 112.9388 },
};

/** 默认地理编码器：先查内置表，未命中返回 null */
export const defaultGeocoder: Geocoder = {
  async geocode(name: string): Promise<GeocodeResult | null> {
    const hit = CITY_TABLE[name.trim()];
    if (!hit) return null;
    return { name: name.trim(), lat: hit.lat, lng: hit.lng };
  },
};

/** 同步地理编码（用于离线/测试场景） */
export function geocodeSync(name: string, geocoder: Geocoder = defaultGeocoder): Promise<GeocodeResult | null> {
  return geocoder.geocode(name);
}
