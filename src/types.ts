// 核心类型定义：所有算法与模块共享的统一数据结构。

/** 十二地支 */
export type EarthBranch =
  | '子' | '丑' | '寅' | '卯' | '辰' | '巳'
  | '午' | '未' | '申' | '酉' | '戌' | '亥';

/** 农历日期输入 */
export interface LunarDateInput {
  lunarYear: number;
  /** 农历月，1-12 */
  lunarMonth: number;
  /** 农历日，1-30 */
  lunarDay: number;
  /** 是否闰月 */
  isLeapMonth: boolean;
}

/** 出生地 */
export interface Birthplace {
  name: string;
  lat: number;
  lng: number;
}

/** 算法输入 */
export interface AlgorithmInput {
  /** 农历日期（若直接提供） */
  lunar?: LunarDateInput;
  /** 公历(新历)日期；若提供则自动换算为农历后计算 */
  solar?: SolarDate;
  birthplace: Birthplace;
  /** 轴线示意长度（公里），仅用于地图展示 */
  axisDistanceKm?: number;
}

/** 公历(新历)日期 */
export interface SolarDate {
  year: number;
  /** 公历月，1-12 */
  month: number;
  /** 公历日，1-31 */
  day: number;
}

/** 单个地支的方位信息 */
export interface BranchDirection {
  branch: EarthBranch;
  /** 中文方位名，如 "正北" */
  direction: string;
  /** 角度，正北 0°，顺时针，0-359 */
  angle: number;
}

/** 轴线一端端点（含经纬度） */
export interface AxisEndpoint {
  branch: EarthBranch;
  direction: string;
  angle: number;
  endpoint: { lat: number; lng: number };
}

/** 标准计算结果 */
export interface CalcResult {
  algorithm_id: string;
  algorithm_name: string;
  rule_version: string;
  input: {
    lunar_year: number;
    lunar_month: number;
    lunar_day: number;
    is_leap_month: boolean;
    birthplace: { name: string; lat: number; lng: number };
  };
  calculation_steps: string[];
  primary: AxisEndpoint;
  opposite: AxisEndpoint;
  /** 最终方位轴线，如 "正南—正北" */
  axis: string;
  map: {
    center: { name: string; lat: number; lng: number };
    distance_km: number;
  };
  warnings: string[];
}

/** 算法统一接口（策略模式） */
export interface Algorithm {
  id: string;
  name: string;
  version: string;
  /** 计算并返回标准化结果；纯函数，不依赖 UI */
  compute(input: AlgorithmInput, config: AppConfig): CalcResult;
}

/** 聚合结果 */
export interface AggregatedResult {
  results: Array<{ algorithm_id: string; axis: string }>;
  summary: {
    consensus_axes: string[];
    conflicting_axes: string[];
  };
}

/** 应用配置 */
export interface AppConfig {
  /** 初一是否从月支本身开始；false 表示初一从月支的下一个地支开始 */
  startFromMonthBranch: boolean;
  /** 闰月处理模式：lunarMonthOrder=按农历月序；solarTerm=按节气月建（预留扩展） */
  leapMonthMode: 'lunarMonthOrder' | 'solarTerm';
  /** 轴线默认长度（公里） */
  defaultAxisDistanceKm: number;
  /** 地图适配器 */
  mapProvider: 'leaflet' | 'amap' | 'baidu' | 'mapbox';
  /** 地图图层 */
  mapLayer: 'standard' | 'satellite' | 'minimal';
  /** 轴线样式 */
  axisStyle: {
    color: string;
    colorOpposite: string;
    weight: number;
    opacity: number;
    arrow: 'none' | 'forward' | 'both';
  };
}

/** 免责声明 */
export const DISCLAIMER =
  '本功能仅用于传统民俗文化展示和娱乐参考，方位结果不构成现实择偶、迁居、投资或人生决策建议。';

