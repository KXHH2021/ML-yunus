// 农历转换模块：负责农历日期的校验、农历月序到月建的映射，以及公历<->农历的转换。
// 计算内核为纯函数，不依赖 UI。
//
// 农历年数据表采用业界通用的 LUNAR_INFO 编码（1900-2100），
// 每一位编码该月天数（1=30天，0=29天），低 4 位编码闰月月份（0=无闰月）。
// 该表被广泛用于公历/农历互转，为标准参考数据。

import type { EarthBranch, LunarDateInput } from '../types.ts';

const LUNAR_INFO: number[] = [
  0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2, //1900-1909
  0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977, //1910-1919
  0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970, //1920-1929
  0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950, //1930-1939
  0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557, //1940-1949
  0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0, //1950-1959
  0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0, //1960-1969
  0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6, //1970-1979
  0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570, //1980-1989
  0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x055c0,0x0ab60,0x096d5,0x092e0, //1990-1999
  0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5, //2000-2009
  0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930, //2010-2019
  0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530, //2020-2029
  0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45, //2030-2039
  0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0, //2040-2049
  0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0, //2050-2059
  0x092e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4, //2060-2069
  0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0, //2070-2079
  0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160, //2080-2089
  0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252, //2090-2099
  0x0d520, //2100
];

/** 农历年对应的公历年份索引（1900-2100） */
function lunarYearIndex(year: number): number {
  const i = year - 1900;
  if (i < 0 || i >= LUNAR_INFO.length) {
    throw new Error(`暂不支持的农历年份：${year}（仅支持 1900-2100）`);
  }
  return i;
}

/** 获取某农历年的闰月月份（0 表示无闰月） */
export function leapMonthOfYear(year: number): number {
  const info = LUNAR_INFO[lunarYearIndex(year)];
  return info & 0xf;
}

/** 获取某农历年某月的天数（29 或 30） */
export function monthDaysOfYear(year: number, month: number, isLeap: boolean): number {
  const info = LUNAR_INFO[lunarYearIndex(year)];
  if (isLeap) {
    // 闰月天数：bit16（0x10000）表示闰月大小
    const leap = info & 0xf;
    if (month !== leap) return 0; // 非法：闰月必须与闰月月份一致
    return (info & 0x10000) ? 30 : 29;
  }
  // 普通月：bit 0x8000 >> (month-1)
  const bit = 0x8000 >> (month - 1);
  return (info & bit) ? 30 : 29;
}

/** 校验农历日期，返回警告列表（空数组表示合法） */
export function validateLunarDate(lunar: LunarDateInput): string[] {
  const warnings: string[] = [];
  if (!Number.isInteger(lunar.lunarYear) || lunar.lunarYear < 1900 || lunar.lunarYear > 2100) {
    warnings.push(`农历年份 ${lunar.lunarYear} 超出支持范围（1900-2100）`);
  }
  if (!Number.isInteger(lunar.lunarMonth) || lunar.lunarMonth < 1 || lunar.lunarMonth > 12) {
    warnings.push(`农历月份 ${lunar.lunarMonth} 非法（应为 1-12）`);
  }
  if (!Number.isInteger(lunar.lunarDay) || lunar.lunarDay < 1 || lunar.lunarDay > 30) {
    warnings.push(`农历日 ${lunar.lunarDay} 非法（应为 1-30）`);
  }
  if (lunar.isLeapMonth) {
    const leap = Number.isInteger(lunar.lunarYear) ? leapMonthOfYear(lunar.lunarYear) : 0;
    if (leap === 0) {
      warnings.push(`${lunar.lunarYear} 年没有闰月`);
    } else if (leap !== lunar.lunarMonth) {
      warnings.push(`${lunar.lunarYear} 年的闰月是 ${leap} 月，不是 ${lunar.lunarMonth} 月`);
    }
  }
  return warnings;
}

/** 农历日期是否合法（含真实天数校验） */
export function isValidLunarDate(lunar: LunarDateInput): boolean {
  if (validateLunarDate(lunar).length > 0) return false;
  if (!Number.isInteger(lunar.lunarYear) || lunar.lunarYear < 1900 || lunar.lunarYear > 2100) return false;
  const days = monthDaysOfYear(lunar.lunarYear, lunar.lunarMonth, lunar.isLeapMonth);
  if (days === 0) return false;
  return lunar.lunarDay <= days;
}

/** 一个农历年总天数（供 solarToLunar 使用） */
function yearDaysOfLunar(year: number): number {
  let sum = 0;
  for (let m = 1; m <= 12; m++) sum += monthDaysOfYear(year, m, false);
  const leap = leapMonthOfYear(year);
  if (leap > 0) sum += monthDaysOfYear(year, leap, true);
  return sum;
}

/**
 * 公历(新历) -> 农历。
 * 基于 1900-01-31（农历1900正月初一）起算，逐农历年/月扣减。
 * 采用标准农历年数据表，1900-2100 范围内精确。
 */
export function solarToLunar(
  solarYear: number,
  solarMonth: number,
  solarDay: number,
): LunarDateInput {
  const base = Date.UTC(1900, 0, 31);
  const target = Date.UTC(solarYear, solarMonth - 1, solarDay);
  let offset = Math.round((target - base) / 86400000);

  let year = 1900;
  while (year < 2101 && offset >= yearDaysOfLunar(year)) {
    offset -= yearDaysOfLunar(year);
    year++;
  }

  const leap = leapMonthOfYear(year);
  const order: Array<{ m: number; leap: boolean }> = [];
  for (let m = 1; m <= 12; m++) order.push({ leap: false, m });
  if (leap > 0) order.splice(leap, 0, { leap: true, m: leap });

  let month = 1;
  let isLeap = false;
  for (const item of order) {
    const days = monthDaysOfYear(year, item.m, item.leap);
    if (offset < days) {
      month = item.m;
      isLeap = item.leap;
      break;
    }
    offset -= days;
  }

  return {
    lunarYear: year,
    lunarMonth: month,
    lunarDay: offset + 1,
    isLeapMonth: isLeap,
  };
}

/** 农历月序（1-12）-> 月建地支（正月建寅） */
export function monthBranchOfLunarMonth(month: number): EarthBranch {
  const branches: EarthBranch[] = ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'];
  const idx = ((month - 1) % 12 + 12) % 12;
  return branches[idx];
}
