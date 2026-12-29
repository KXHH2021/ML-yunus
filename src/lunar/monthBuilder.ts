// 月建映射模块：根据农历月序得到月建地支（正月建寅）。
import type { EarthBranch } from '../types.ts';
import { monthBranchOfLunarMonth } from './lunarConverter.ts';

/** 月建地支：正月=寅 ... 十二月=丑 */
export function monthBranch(month: number): EarthBranch {
  return monthBranchOfLunarMonth(month);
}

/** 地支在十二支序列中的索引（子=0 ... 亥=11） */
export const BRANCH_ORDER: EarthBranch[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

export function branchIndex(branch: EarthBranch): number {
  const i = BRANCH_ORDER.indexOf(branch);
  if (i < 0) throw new Error(`未知地支：${branch}`);
  return i;
}
