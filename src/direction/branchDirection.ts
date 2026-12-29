// 地支方位模块：地支 -> 中文方位名 + 角度（正北 0°，顺时针）。
import type { EarthBranch, BranchDirection } from '../types.ts';

/** 十二地支方位表：子=0°, 丑=30°, 寅=60°, ... 亥=330° */
export const BRANCH_DIRECTIONS: Record<EarthBranch, BranchDirection> = {
  子: { branch: '子', direction: '正北', angle: 0 },
  丑: { branch: '丑', direction: '北偏东', angle: 30 },
  寅: { branch: '寅', direction: '东偏北', angle: 60 },
  卯: { branch: '卯', direction: '正东', angle: 90 },
  辰: { branch: '辰', direction: '东偏南', angle: 120 },
  巳: { branch: '巳', direction: '南偏东', angle: 150 },
  午: { branch: '午', direction: '正南', angle: 180 },
  未: { branch: '未', direction: '南偏西', angle: 210 },
  申: { branch: '申', direction: '西偏南', angle: 240 },
  酉: { branch: '酉', direction: '正西', angle: 270 },
  戌: { branch: '戌', direction: '西偏北', angle: 300 },
  亥: { branch: '亥', direction: '北偏西', angle: 330 },
};

export function branchDirection(branch: EarthBranch): BranchDirection {
  const d = BRANCH_DIRECTIONS[branch];
  if (!d) throw new Error(`未知地支：${branch}`);
  return { ...d };
}
