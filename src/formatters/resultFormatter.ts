// 结果格式化模块：把标准化结果转成 JSON / 人类可读文本 / 聚合摘要。
import type { AggregatedResult, CalcResult } from '../types.ts';
import { DISCLAIMER } from '../types.ts';

export function toJson(result: CalcResult): string {
  return JSON.stringify(result, null, 2);
}

export function toHumanText(result: CalcResult): string {
  const lines: string[] = [];
  lines.push(`算法：${result.algorithm_name}（规则版本 ${result.rule_version}）`);
  lines.push(`农历：${result.input.lunar_year}年${result.input.is_leap_month ? '闰' : ''}${result.input.lunar_month}月${result.input.lunar_day}日`);
  lines.push(`月支：${(result.calculation_steps[0] ?? '').replace('月支为 ', '')}`);
  lines.push(`落点地支：${result.primary.branch}（${result.primary.direction}，${result.primary.angle}°）`);
  lines.push(`对冲地支：${result.opposite.branch}（${result.opposite.direction}，${result.opposite.angle}°）`);
  lines.push(`最终方位轴线：${result.axis}`);
  lines.push('计算过程：');
  for (const s of result.calculation_steps) lines.push(`  - ${s}`);
  if (result.warnings.length) {
    lines.push('提示：');
    for (const w of result.warnings) lines.push(`  - ${w}`);
  }
  lines.push(DISCLAIMER);
  return lines.join('\n');
}

export function aggregateSummaryText(agg: AggregatedResult): string {
  const lines: string[] = [];
  lines.push('各算法结果：');
  for (const r of agg.results) lines.push(`  - ${r.algorithm_id}: ${r.axis}`);
  lines.push(`共识轴线：${agg.summary.consensus_axes.length ? agg.summary.consensus_axes.join('、') : '无'}`);
  lines.push(`冲突轴线：${agg.summary.conflicting_axes.length ? agg.summary.conflicting_axes.join('、') : '无'}`);
  return lines.join('\n');
}
