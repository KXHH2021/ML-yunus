// 公共入口：导出核心模块，便于聚合其他算法。
export type {
  SolarDate,
  Algorithm, AlgorithmInput, AppConfig, AggregatedResult, AxisEndpoint,
  Birthplace, BranchDirection, CalcResult, EarthBranch, LunarDateInput,
} from './types.ts';
export { DISCLAIMER } from './types.ts';

export {
  solarToLunar,
  validateLunarDate, isValidLunarDate, monthBranchOfLunarMonth,
  leapMonthOfYear, monthDaysOfYear,
} from './lunar/lunarConverter.ts';
export { monthBranch, branchIndex, BRANCH_ORDER } from './lunar/monthBuilder.ts';
export { landingBranch, buildDayCountSteps } from './lunar/dayCounter.ts';
export { branchDirection, BRANCH_DIRECTIONS } from './direction/branchDirection.ts';
export { oppositeBranch, isOpposite, OPPOSITE_MAP } from './direction/opposite.ts';
export { destinationPoint, isValidLatLng, EARTH_RADIUS_KM, validateBirthplace } from './geo/coordinate.ts';
export { defaultGeocoder, geocodeSync } from './geo/geocoding.ts';
export { registerAlgorithm, getAlgorithm, listAlgorithms, runAlgorithm, runAllAlgorithms } from './algorithms/registry.ts';
export { lunarMonthDayAxisAlgorithm } from './algorithms/lunarMonthDayAxis.ts';
export { toJson, toHumanText, aggregateSummaryText } from './formatters/resultFormatter.ts';
export { DEFAULT_CONFIG, loadConfig, mergeConfig } from './config/configManager.ts';
export { getMapAdapter } from './map/mapAdapter.ts';
export type { MapAdapter, MapStyleOptions } from './map/mapAdapter.ts';



