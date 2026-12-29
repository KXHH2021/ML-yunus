// 对冲计算模块：取落点地支的对冲地支（相差 6 位）。
import type { EarthBranch } from '../types.ts';
import { BRANCH_ORDER, branchIndex } from '../lunar/monthBuilder.ts';

/** 对冲关系表 */
export const OPPOSITE_MAP: Record<EarthBranch, EarthBranch> = {
  子: '午', 丑: '未', 寅: '申', 卯: '酉', 辰: '戌', 巳: '亥',
  午: '子', 未: '丑', 申: '寅', 酉: '卯', 戌: '辰', 亥: '巳',
};

export function oppositeBranch(branch: EarthBranch): EarthBranch {
  const i = branchIndex(branch);
  return BRANCH_ORDER[(i + 6) % 12];
}

export function isOpposite(a: EarthBranch, b: EarthBranch): boolean {
  return OPPOSITE_MAP[a] === b;
}
