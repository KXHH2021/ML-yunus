// 示例：如何新增一个方位算法（策略模式 + 注册器）。
// 只需实现统一接口并注册，地图与聚合层即可自动支持。
import type { Algorithm, AlgorithmInput, AppConfig, CalcResult } from '../src/types.ts';
import { registerAlgorithm, runAlgorithm, runAllAlgorithms } from '../src/algorithms/registry.ts';
import { DEFAULT_CONFIG } from '../src/config/configManager.ts';
import type { AxisEndpoint } from '../src/types.ts';
import { branchDirection } from '../src/direction/branchDirection.ts';
import { destinationPoint } from '../src/geo/coordinate.ts';

// 1) 实现统一接口，返回标准化 CalcResult
export const baziSpousePalace: Algorithm = {
  id: 'bazi_spouse_palace',
  name: '八字日支配偶宫法',
  version: '0.1.0',
  compute(input: AlgorithmInput, config: AppConfig): CalcResult {
    const { birthplace } = input;
    // 示例：以出生地正南-正北为配偶宫轴线（占位实现，实际可按日支配偶宫规则计算）
    const primary = branchDirection('午');
    const opposite = branchDirection('子');
    const distanceKm = input.axisDistanceKm ?? config.defaultAxisDistanceKm;
    const center = { lat: birthplace.lat, lng: birthplace.lng };

    const mk = (b: '午' | '子'): AxisEndpoint => ({
      branch: b,
      direction: branchDirection(b).direction,
      angle: branchDirection(b).angle,
      endpoint: destinationPoint(center, branchDirection(b).angle, distanceKm),
    });

    return {
      algorithm_id: 'bazi_spouse_palace',
      algorithm_name: '八字日支配偶宫法',
      rule_version: '0.1.0',
      input: {
        lunar_year: input.lunar.lunarYear,
        lunar_month: input.lunar.lunarMonth,
        lunar_day: input.lunar.lunarDay,
        is_leap_month: input.lunar.isLeapMonth,
        birthplace: { name: birthplace.name, lat: birthplace.lat, lng: birthplace.lng },
      },
      calculation_steps: ['示例算法：以日支配偶宫规则确定配偶方位轴线'],
      primary: mk('午'),
      opposite: mk('子'),
      axis: '正南—正北',
      map: { center: { name: birthplace.name, lat: center.lat, lng: center.lng }, distance_km: distanceKm },
      warnings: ['此算法为示例占位实现，请替换为真实八字日支配偶宫规则'],
    };
  },
};

// 2) 注册
registerAlgorithm(baziSpousePalace);

// 3) 使用：单算法执行 或 全部聚合
const input: AlgorithmInput = {
  lunar: { lunarYear: 1990, lunarMonth: 5, lunarDay: 15, isLeapMonth: false },
  birthplace: { name: '北京', lat: 39.9042, lng: 116.4074 },
  axisDistanceKm: 50,
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const single = runAlgorithm('bazi_spouse_palace', input, DEFAULT_CONFIG);
  console.log('单算法：', single?.axis);
  const agg = runAllAlgorithms(input, DEFAULT_CONFIG);
  console.log('聚合结果：', JSON.stringify(agg, null, 2));
}
