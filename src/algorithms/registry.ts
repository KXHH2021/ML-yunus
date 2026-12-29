// 算法注册器：统一注册、查询、执行与聚合多个方位算法。
import type { Algorithm, AlgorithmInput, AggregatedResult, AppConfig, CalcResult } from '../types.ts';
import { lunarMonthDayAxisAlgorithm } from './lunarMonthDayAxis.ts';

const registry = new Map<string, Algorithm>();

/** 注册一个算法（重复 id 会被覆盖） */
export function registerAlgorithm(algo: Algorithm): void {
  registry.set(algo.id, algo);
}

/** 获取算法 */
export function getAlgorithm(id: string): Algorithm | undefined {
  return registry.get(id);
}

/** 列出全部已注册算法 */
export function listAlgorithms(): Algorithm[] {
  return Array.from(registry.values());
}

/** 执行单个算法 */
export function runAlgorithm(id: string, input: AlgorithmInput, config: AppConfig): CalcResult | null {
  const algo = registry.get(id);
  if (!algo) return null;
  return algo.compute(input, config);
}

/** 执行全部已注册算法并聚合 */
export function runAllAlgorithms(input: AlgorithmInput, config: AppConfig): AggregatedResult {
  const results = listAlgorithms().map((algo) => {
    const res = algo.compute(input, config);
    return { algorithm_id: algo.id, axis: res.axis };
  });

  // 聚合：相同轴线视为共识，不同轴线视为冲突
  const axisCount = new Map<string, number>();
  for (const r of results) axisCount.set(r.axis, (axisCount.get(r.axis) ?? 0) + 1);
  const consensus = Array.from(axisCount.entries()).filter(([, n]) => n > 1).map(([a]) => a);
  const conflicting = Array.from(axisCount.keys()).filter((a) => !consensus.includes(a));

  return { results, summary: { consensus_axes: consensus, conflicting_axes: conflicting } };
}

// 注册内置算法
registerAlgorithm(lunarMonthDayAxisAlgorithm);
