// 算法：农历月日地支对冲法（核心算法，策略模式实现）。
import type { Algorithm, AlgorithmInput, AppConfig, CalcResult, AxisEndpoint } from '../types.ts';
import { validateLunarDate, isValidLunarDate, monthBranchOfLunarMonth, solarToLunar } from '../lunar/lunarConverter.ts';
import { landingBranch, buildDayCountSteps } from '../lunar/dayCounter.ts';
import { branchDirection } from '../direction/branchDirection.ts';
import { oppositeBranch } from '../direction/opposite.ts';
import { destinationPoint, validateBirthplace } from '../geo/coordinate.ts';
import { branchIndex } from '../lunar/monthBuilder.ts';

export const lunarMonthDayAxisAlgorithm: Algorithm = {
  id: 'lunar_month_day_axis',
  name: '农历月日地支对冲法',
  version: '1.0.0',
  compute(input: AlgorithmInput, config: AppConfig): CalcResult {
    const warnings: string[] = [];
    // 支持直接输入公历(新历)：自动换算为农历后再计算
    let lunar = input.lunar;
    if (!lunar && input.solar) {
      lunar = solarToLunar(input.solar.year, input.solar.month, input.solar.day);
      warnings.push(`已按公历 ${input.solar.year}-${input.solar.month}-${input.solar.day} 自动换算为农历 ${lunar.lunarYear}年${lunar.isLeapMonth ? '闰' : ''}${lunar.lunarMonth}月${lunar.lunarDay}日`);
    }
    if (!lunar) {
      warnings.push('缺少农历或公历日期输入');
    }
    const { birthplace } = input;

    if (!lunar) {
      return {
        algorithm_id: 'lunar_month_day_axis',
        algorithm_name: '农历月日地支对冲法',
        rule_version: '1.0.0',
        input: {
          lunar_year: 0, lunar_month: 0, lunar_day: 0, is_leap_month: false,
          birthplace: { name: birthplace.name, lat: birthplace.lat, lng: birthplace.lng },
        },
        calculation_steps: [],
        primary: { branch: '子', direction: '正北', angle: 0, endpoint: { lat: birthplace.lat, lng: birthplace.lng } },
        opposite: { branch: '午', direction: '正南', angle: 180, endpoint: { lat: birthplace.lat, lng: birthplace.lng } },
        axis: '—',
        map: { center: { name: birthplace.name, lat: birthplace.lat, lng: birthplace.lng }, distance_km: input.axisDistanceKm ?? config.defaultAxisDistanceKm },
        warnings,
      };
    }

    // 1) 校验农历日期
    warnings.push(...validateLunarDate(lunar));
    if (!isValidLunarDate(lunar)) {
      warnings.push('农历日期不存在或非法，无法计算');
    }

    // 2) 校验出生地经纬度
    warnings.push(...validateBirthplace(birthplace));

    const monthBranch = monthBranchOfLunarMonth(lunar.lunarMonth);
    const daySteps = buildDayCountSteps(monthBranch, lunar.lunarDay, {
      startFromMonthBranch: config.startFromMonthBranch,
    });
    const landing = landingBranch(monthBranch, lunar.lunarDay, {
      startFromMonthBranch: config.startFromMonthBranch,
    });
    const opposite = oppositeBranch(landing);

    const primaryDir = branchDirection(landing);
    const oppositeDir = branchDirection(opposite);

    const distanceKm = input.axisDistanceKm ?? config.defaultAxisDistanceKm;
    const center = { lat: birthplace.lat, lng: birthplace.lng };

    const primaryEndpoint: AxisEndpoint = {
      branch: landing,
      direction: primaryDir.direction,
      angle: primaryDir.angle,
      endpoint: destinationPoint(center, primaryDir.angle, distanceKm),
    };
    const oppositeEndpoint: AxisEndpoint = {
      branch: opposite,
      direction: oppositeDir.direction,
      angle: oppositeDir.angle,
      endpoint: destinationPoint(center, oppositeDir.angle, distanceKm),
    };

    // 闰月提示
    if (lunar.isLeapMonth) {
      if (config.leapMonthMode === 'lunarMonthOrder') {
        warnings.push('当前为闰月，采用“按农历月序”规则计算（闰月沿用所闰月份的地支）');
      } else {
        warnings.push('当前为闰月，采用“按节气月建”规则计算（预留扩展模式）');
      }
    }

    const calculationSteps = [
      ...daySteps,
      `落点方位：${primaryDir.direction}（${primaryDir.angle}°）`,
      `对冲地支：${opposite}（${oppositeDir.direction}，${oppositeDir.angle}°）`,
      `最终方位轴线：${primaryDir.direction}—${oppositeDir.direction}`,
    ];

    return {
      algorithm_id: 'lunar_month_day_axis',
      algorithm_name: '农历月日地支对冲法',
      rule_version: '1.0.0',
      input: {
        lunar_year: lunar.lunarYear,
        lunar_month: lunar.lunarMonth,
        lunar_day: lunar.lunarDay,
        is_leap_month: lunar.isLeapMonth,
        birthplace: { name: birthplace.name, lat: birthplace.lat, lng: birthplace.lng },
      },
      calculation_steps: calculationSteps,
      primary: primaryEndpoint,
      opposite: oppositeEndpoint,
      axis: `${primaryDir.direction}—${oppositeDir.direction}`,
      map: {
        center: { name: birthplace.name, lat: center.lat, lng: center.lng },
        distance_km: distanceKm,
      },
      warnings,
    };
  },
};


