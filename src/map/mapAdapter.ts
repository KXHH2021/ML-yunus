// 地图渲染模块：只接收标准化结果并绘制，不参与命理计算。
// 通过可替换的适配器支持 高德/百度/Leaflet/Mapbox，API Key 一律来自环境变量。

export interface MapStyleOptions {
  layer: 'standard' | 'satellite' | 'minimal';
  distanceKm: number;
  color: string;
  colorOpposite: string;
  weight: number;
  opacity: number;
  arrow: 'none' | 'forward' | 'both';
}

export interface MapAdapter {
  /** 在容器中初始化地图 */
  init(container: HTMLElement, center: { lat: number; lng: number }): void;
  /** 绘制一条方位轴线 */
  drawAxis(primary: { branch: string; direction: string; angle: number; endpoint: { lat: number; lng: number } },
           opposite: { branch: string; direction: string; angle: number; endpoint: { lat: number; lng: number } },
           style: MapStyleOptions): void;
  /** 清除所有轴线 */
  clearAxes(): void;
  /** 导出当前地图截图（返回 dataURL 或 null） */
  exportImage(): string | null;
}

/** 地图适配器工厂：provider 决定使用哪种地图服务 */
export function getMapAdapter(provider: string): MapAdapter {
  switch (provider) {
    case 'leaflet':
      return createLeafletAdapter();
    case 'amap':
      return createAmapAdapter();
    case 'baidu':
      return createBaiduAdapter();
    case 'mapbox':
      return createMapboxAdapter();
    default:
      throw new Error(`不支持的地图服务：${provider}`);
  }
}

// 高德/百度/Mapbox 适配器：API Key 从环境变量读取，不硬编码。
function createAmapAdapter(): MapAdapter {
  const key = getEnv('AMAP_KEY');
  if (!key) throw new Error('缺少环境变量 AMAP_KEY');
  return {
    init() { /* 浏览器端实现：动态加载高德 JS API */ },
    drawAxis() {},
    clearAxes() {},
    exportImage() { return null; },
  };
}
function createBaiduAdapter(): MapAdapter {
  const key = getEnv('BAIDU_MAP_KEY');
  if (!key) throw new Error('缺少环境变量 BAIDU_MAP_KEY');
  return {
    init() {}, drawAxis() {}, clearAxes() {}, exportImage() { return null; },
  };
}
function createMapboxAdapter(): MapAdapter {
  const key = getEnv('MAPBOX_TOKEN');
  if (!key) throw new Error('缺少环境变量 MAPBOX_TOKEN');
  return {
    init() {}, drawAxis() {}, clearAxes() {}, exportImage() { return null; },
  };
}

function getEnv(name: string): string | undefined {
  if (typeof process !== 'undefined' && process.env) return process.env[name];
  return undefined;
}

// Leaflet 适配器在浏览器环境动态加载（避免 Node 环境报错）
function createLeafletAdapter(): MapAdapter {
  let map: any = null;
  const layerGroup: any[] = [];
  return {
    init(container: HTMLElement, center: { lat: number; lng: number }) {
      // 延迟加载 leaflet，仅在浏览器可用时执行
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        // @ts-ignore
        const L = (window as any).L;
        map = L.map(container).setView([center.lat, center.lng], 10);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap',
        }).addTo(map);
      };
      document.head.appendChild(script);
    },
    drawAxis(primary: any, opposite: any, style: MapStyleOptions) {
      if (!map) return;
      // @ts-ignore
      const L = (window as any).L;
      const line = L.polyline(
        [[primary.endpoint.lat, primary.endpoint.lng], [opposite.endpoint.lat, opposite.endpoint.lng]],
        { color: style.color, weight: style.weight, opacity: style.opacity },
      ).addTo(map);
      layerGroup.push(line);
    },
    clearAxes() {
      layerGroup.forEach((l) => l.remove());
      layerGroup.length = 0;
    },
    exportImage() { return null; },
  };
}
