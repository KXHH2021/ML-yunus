// 日数计数模块：从月支开始，按十二地支顺时针数到出生日，得到落点地支。
import type { EarthBranch } from '../types.ts';
import { branchIndex, BRANCH_ORDER } from './monthBuilder.ts';

export interface DayCountOptions {
  /** 初一是否从月支本身开始；false 表示初一从月支的下一个地支开始 */
  startFromMonthBranch: boolean;
}

/**
 * 计算落点地支。
 * 规则：从月支开始，初一算第 1 个地支，顺时针循环数到出生日。
 * 落点索引 = (月支索引 + (日 - 1)) mod 12（默认模式）。
 */
export function landingBranch(monthBranch: EarthBranch, day: number, options: DayCountOptions): EarthBranch {
  if (!Number.isInteger(day) || day < 1 || day > 30) {
    throw new Error(`农历日非法：${day}`);
  }
  const base = branchIndex(monthBranch);
  const offset = options.startFromMonthBranch ? day - 1 : day;
  const idx = ((base + offset) % 12 + 12) % 12;
  return BRANCH_ORDER[idx];
}

/** 生成可读的计算过程文本 */
export function buildDayCountSteps(monthBranch: EarthBranch, day: number, options: DayCountOptions): string[] {
  const steps: string[] = [];
  steps.push(`月支为 ${monthBranch}（索引 ${branchIndex(monthBranch)}）`);
  steps.push(
    options.startFromMonthBranch
      ? `初一对应月支 ${monthBranch} 本身，从月支开始顺时针数到第 ${day} 个地支`
      : `初一从月支 ${monthBranch} 的下一个地支开始，从月支之后数到第 ${day} 个地支`,
  );
  const landing = landingBranch(monthBranch, day, options);
  steps.push(`落点地支为 ${landing}`);
  return steps;
}
