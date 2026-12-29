# 农历生日伴侣方位计算与地图可视化工具

一个模块化、可扩展的“农历生日 → 伴侣方位轴线”计算工具。计算内核是纯函数、不依赖 UI；
地图渲染通过可替换的适配器完成，方便以后聚合更多命理算法。

> 免责声明：本功能仅用于传统民俗文化展示和娱乐参考，方位结果不构成现实择偶、迁居、投资或人生决策建议。

## 目录结构

```
命理/
├── src/
│   ├── types.ts                     # 核心类型定义（统一数据结构）
│   ├── index.ts                     # 公共入口
│   ├── lunar/                       # 农历转换 / 月建映射 / 日数计数
│   │   ├── lunarConverter.ts         #   农历校验、月建、闰月识别
│   │   ├── monthBuilder.ts          #   月建映射 + 地支索引
│   │   └── dayCounter.ts            #   从月支数到出生日的落点地支
│   ├── direction/                   # 地支方位 / 对冲
│   │   ├── branchDirection.ts       #   地支 -> 方位名 + 角度
│   │   └── opposite.ts              #   对冲地支
│   ├── geo/                         # 经纬度计算 / 地理编码
│   │   ├── coordinate.ts            #   终点计算 + 经纬度校验
│   │   └── geocoding.ts             #   地名 -> 经纬度（可替换适配器）
│   ├── map/
│   │   └── mapAdapter.ts            #   地图适配器（高德/百度/Leaflet/Mapbox）
│   ├── algorithms/                  # 算法注册器 + 内置算法
│   │   ├── registry.ts              #   注册 / 执行 / 聚合
│   │   └── lunarMonthDayAxis.ts     #   农历月日地支对冲法
│   ├── formatters/
│   │   └── resultFormatter.ts       #   JSON / 文本 / 聚合摘要
│   └── config/
│       └── configManager.ts         #   配置加载与深合并
├── config/default.config.json       # 配置示例
├── tests/                           # 单元测试（node:test）
├── examples/cli.ts                  # 命令行示例
└── public/index.html                # 极简网页演示（Leaflet）
```

## 核心计算规则

1. 农历月序 → 月建地支（正月建寅）：正月=寅 … 十二月=丑。
2. 从月支开始，**初一算第 1 个地支**，顺时针循环数到出生日，得到“落点地支”。
3. 落点地支的对冲地支（相差 6 位）形成一条方位轴线。
4. 十二地支方位（正北 0°，顺时针）：子0 丑30 寅60 卯90 辰120 巳150 午180 未210 申240 酉270 戌300 亥330。
5. 对冲：子↔午、丑↔未、寅↔申、卯↔酉、辰↔戌、巳↔亥。

示例：
- 农历十月初八：月支亥，落点午（正南），对冲子（正北）→ 正南—正北
- 农历三月初三：月支辰，落点午（正南），对冲子（正北）→ 正南—正北

> ⚠️ 注意：需求文档“计算示例 2”（农历十一月二十八 → 落点寅）与核心规则不一致。
> 按“初一=月支本身”的公式（与示例 1、3 一致），十一月二十八落点应为**卯（正东）**而非寅。
> 本项目按一致公式实现；如你确认采用另一种计数约定，请告知，我会调整。

## 可配置项（config/default.config.json）

| 配置 | 说明 | 默认 |
| --- | --- | --- |
| `startFromMonthBranch` | 初一是否从月支本身开始；false=初一从月支的下一个地支开始 | `true` |
| `leapMonthMode` | 闰月处理：`lunarMonthOrder`（按农历月序）/ `solarTerm`（按节气月建，预留扩展） | `lunarMonthOrder` |
| `defaultAxisDistanceKm` | 轴线示意长度（公里），仅用于地图展示 | `50` |
| `mapProvider` | 地图服务：leaflet / amap / baidu / mapbox | `leaflet` |
| `mapLayer` | 图层：standard / satellite / minimal | `standard` |
| `axisStyle` | 轴线颜色/线宽/透明度/箭头 | 见文件 |

## 运行

```bash
# 单元测试
npm test

# 命令行示例（默认输入公历/新历，自动换算农历）
npm run cli -- --solar-year 2020 --solar-month 1 --solar-day 25 --place 北京 --distance 50
# 也可以直接给农历：
npm run cli -- --lunar-year 2020 --lunar-month 10 --lunar-day 8 --place 北京

# 网页演示
# 方式一（推荐）：本地服务器打开（便于高德 Key 绑定 localhost 白名单）
npm run serve
# 然后浏览器访问 http://localhost:8000/index.html
# 方式二：直接双击 public/index.html（需联网加载高德 JS API）
```

> 需要 Node.js 22+（本项目用 Node 原生 TypeScript 类型剥离，无需编译步骤）。

## 经纬度终点计算（示意）

```
end_lat = origin.lat + distance * cos(angle) / R
end_lng = origin.lng + distance * sin(angle) / (R * cos(origin.lat))
```
`angle` 为弧度，`distance` 为公里，`R ≈ 6371 km`。仅用于地图示意，不表达真实距离。

## 地图服务

- 网页演示默认使用**高德地图 JS API**。密钥在 public/amap-config.js（勿提交/勿硬编码到源码）。
- 高德 / 百度 / Mapbox 通过适配器接入，**API Key 一律从环境变量读取，绝不硬编码**：
  - 高德：`AMAP_KEY`
  - 百度：`BAIDU_MAP_KEY`
  - Mapbox：`MAPBOX_TOKEN`
- 出生地支持**文字输入 + 高德联想**；也可**自动获取定位**（浏览器定位）。地理编码失败时允许手动输入经纬度。

## 聚合其他算法（策略 / 注册器模式）

每个算法实现统一接口 `Algorithm`，返回标准化 `CalcResult`：

```ts
import type { Algorithm, CalcResult, AlgorithmInput, AppConfig } from './src/types.ts';

export const baziSpousePalace: Algorithm = {
  id: 'bazi_spouse_palace',
  name: '八字日支配偶宫法',
  version: '0.1.0',
  compute(input: AlgorithmInput, config: AppConfig): CalcResult {
    // ...实现，返回标准化 CalcResult
    return { algorithm_id: 'bazi_spouse_palace', /* ... */ };
  },
};

import { registerAlgorithm } from './src/algorithms/registry.ts';
registerAlgorithm(baziSpousePalace);
```

注册后即可：
- `runAlgorithm('bazi_spouse_palace', input, config)` 单独执行；
- `runAllAlgorithms(input, config)` 全部执行并聚合，自动统计共识轴线 / 冲突轴线。

地图模块支持同时绘制多条不同颜色、不同线型的轴线。

## 测试覆盖

- 农历十月初八 / 三月初三 / 十一月二十八（落点、对冲、轴线）
- 地支角度表、对冲角度相差 180°
- 经纬度终点计算（正北/正东/正南/正西）
- “初一是否从月支本身开始”两种模式
- 闰月输入与异常日期输入
- 地理编码失败时回退手动经纬度
- 配置深合并、完整算法流程、聚合结构、免责声明







## 部署到 GitHub Pages（密钥不泄露）

密钥只存于仓库 **Settings → Secrets and variables → Actions**，部署时由 Actions 注入，不进代码仓库。

1. 在 GitHub 仓库 **Settings → Secrets and variables → Actions** 添加两个 Secret：
   - `AMAP_KEY`（你的高德 JS API Key）
   - `AMAP_SECURITY_CODE`（安全密钥）
2. 仓库 **Settings → Pages → Build and deployment** 选 **GitHub Actions** 作为来源。
3. 提交后自动用 `.github/workflows/deploy.yml` 部署：把密钥生成 `public/amap-config.js` 并发布 `public/` 目录。
4. 部署后访问 `https://<用户名>.github.io/<仓库名>/index.html`。
5. 把该 GitHub 域名加入高德 Key 白名单，地图才能加载。

> 本地开发仍用 `npm run serve`（密钥填在本地 `public/amap-config.js`，该文件已被 `.gitignore` 忽略）。
