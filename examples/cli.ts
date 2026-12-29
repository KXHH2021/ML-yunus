// 命令行示例：用户输入公历(新历)日期，自动换算农历后计算方位。
import { runAlgorithm, runAllAlgorithms, toJson, toHumanText, DEFAULT_CONFIG } from '../src/index.ts';

interface Args {
  solarYear?: number; solarMonth?: number; solarDay?: number;
  lunarYear?: number; lunarMonth?: number; lunarDay?: number;
  place: string; lat?: number; lng?: number; distance?: number;
}

function parseArgs(argv: string[]): Args {
  const a: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) { a[argv[i].slice(2)] = argv[i + 1]; i++; }
  }
  return {
    solarYear: a['solar-year'] ? Number(a['solar-year']) : undefined,
    solarMonth: a['solar-month'] ? Number(a['solar-month']) : undefined,
    solarDay: a['solar-day'] ? Number(a['solar-day']) : undefined,
    lunarYear: a['lunar-year'] ? Number(a['lunar-year']) : undefined,
    lunarMonth: a['lunar-month'] ? Number(a['lunar-month']) : undefined,
    lunarDay: a['lunar-day'] ? Number(a['lunar-day']) : undefined,
    place: a['place'] ?? '北京',
    lat: a['lat'] ? Number(a['lat']) : undefined,
    lng: a['lng'] ? Number(a['lng']) : undefined,
    distance: a['distance'] ? Number(a['distance']) : undefined,
  };
}

const CITY: Record<string, { lat: number; lng: number }> = {
  北京: { lat: 39.9042, lng: 116.4074 },
  上海: { lat: 31.2304, lng: 121.4737 },
};

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const city = CITY[opts.place];
  const birthplace = {
    name: opts.place,
    lat: city ? city.lat : (opts.lat ?? 0),
    lng: city ? city.lng : (opts.lng ?? 0),
  };

  const config = DEFAULT_CONFIG;
  const inputBase = {
    birthplace,
    axisDistanceKm: opts.distance ?? config.defaultAxisDistanceKm,
  };

  // 优先使用公历输入
  const input = (opts.solarYear && opts.solarMonth && opts.solarDay)
    ? { ...inputBase, solar: { year: opts.solarYear, month: opts.solarMonth, day: opts.solarDay } }
    : { ...inputBase, lunar: { lunarYear: opts.lunarYear ?? 2020, lunarMonth: opts.lunarMonth ?? 10, lunarDay: opts.lunarDay ?? 8, isLeapMonth: false } };

  const result = runAlgorithm('lunar_month_day_axis', input, config);
  if (!result) { console.error('计算失败'); process.exit(1); }
  console.log(toHumanText(result));
  console.log('\n--- JSON ---');
  console.log(toJson(result));
  const agg = runAllAlgorithms(input, config);
  console.log('\n--- 聚合 ---');
  console.log(JSON.stringify(agg, null, 2));
}

main();
