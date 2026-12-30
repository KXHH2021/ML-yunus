# AGENTS.md — 命理测算（开发约定）

本项目是「传统民俗文化」系列网页工具，包含两个已上线功能：
1. **小六壬占卜**（`public/xiao-liu-ren.html`）：单页 HTML + 原生 JS，独立运行，不依赖 TS 内核。
2. **农历生日 → 伴侣方位轴线**（`public/partner-direction.html` + `src/`）：模块化命理计算内核 + 高德地图可视化。

目标：便于以后聚合更多命理算法（八字配偶宫法等），同时保持计算逻辑可独立测试。

## 技术栈与运行

- 纯 TypeScript，**不引入打包器/编译步骤**：用 Node 原生类型剥离运行（Node 22+，本项目用 Node 26 验证）。
- 运行脚本加 `--experimental-strip-types`，文件后缀 `.ts`，ESM 模块。
- 引入第三方库（高德 JS API 等）只在浏览器 HTML 中通过 CDN `<script>` 加载；Node 侧代码保持零依赖。
- 包管理：`package.json` 的 `scripts`：`test`=node --test；`cli`=运行 examples/cli.ts。
- **小六壬页是纯原生 HTML+JS，不引入外部大库**，不接入 TS 内核，内联逻辑自洽。

## 目录约定

```
src/
  types.ts        # 所有共享类型 + DISCLAIMER 常量（唯一类型出口）
  index.ts        # 公共入口，re-export 核心 API
  lunar/          # 农历转换 / 月建映射 / 日数计数（纯函数）
  direction/      # 地支方位 / 对冲（纯函数）
  geo/            # 经纬度计算 / 地理编码（可替换适配器）
  map/            # 地图渲染适配器（只接收标准化数据，不参与命理计算）
  algorithms/     # 算法注册器 + 各算法实现（策略模式）
  formatters/     # 结果 JSON/文本/聚合摘要
  config/         # 配置加载与深合并
config/default.config.json  # 配置示例
tests/           # node:test 单测（*.test.ts）
examples/        # CLI 与新增算法示例
public/
  index.html             # 首页：功能入口导航
  xiao-liu-ren.html      # 小六壬占卜（独立单页）
  partner-direction.html # 伴侣方位地图页
  amap-config.js         # 高德密钥（本地，被 .gitignore 忽略）
  amap-config.example.js # 密钥模板（提交）
```

## 功能一：小六壬占卜（`public/xiao-liu-ren.html`）

- 单页 HTML + 原生 JS，无外部依赖，可直接双击/部署打开。
- **实时时钟**：北京时间（公历）+ 农历年月日；按经纬度算**真太阳时**并换算十二时辰（子1…亥12），三块分开展示。
- **真太阳时** = 北京时间 + 经度时差（每度 4 分钟）+ 均时差，再按时辰分界（子时 23:00–00:59）严格换算。
- **定位**：点击「自动获取经纬度」按钮调用浏览器地理位置；失败提示重试，不提供手动输入。
- **起课**：点击「默念完毕，开始起课」才排盘（绝不自动起卦）；点击瞬间锁定当时的农历月、日、真太阳时辰。
- **起课算法**：宫位固定 `1大安、2留连、3速喜、4赤口、5小吉、6空亡`；从大安起正月按月数 → 落点起日 → 落点按时辰序号继续数，落宫即结果。
  `落宫索引 = ((月-1) + 日-1 + 时辰序号-1) mod 6`（月从大安起，正月=大安）。
- 结果区显示起课依据（农历月日、真太阳时辰）、落宫名称、通用/感情/办事通俗解读，附娱乐免责声明。

## 功能二：农历生日 → 伴侣方位轴线（`src/` + `public/partner-direction.html`）

### 输入约定（公历优先）

- 用户**只需输入公历(新历)日期**，由 `solarToLunar()` 自动换算为农历后代入算法；`AlgorithmInput` 同时支持 `solar` 与 `lunar`（优先 solar）。
- `solarToLunar` 在 `src/lunar/lunarConverter.ts`，基于内置农历数据表（1900-2100）。
- ⚠️ 该转换对绝大多数日期准确，**个别历史年份（如 1993-1997 区间）可能有 1-2 天误差**，属娱乐参考；新增/校验时注意此限制。

### 核心规则（勿随意改动，除非用户确认）

1. 月建映射：正月=寅、二月=卯 … 十二月=丑（`monthBranchOfLunarMonth`）。
2. 落点：从月支开始，**初一算第 1 个地支**，顺时针循环数到出生日。
   `落点索引 = (月支索引 + 日 - 1) mod 12`（默认模式）。
3. 对冲：相差 6 位（子↔午、丑↔未、寅↔申、卯↔酉、辰↔戌、巳↔亥）。
4. 地支角度（正北 0° 顺时针）：子0 丑30 寅60 卯90 辰120 巳150 午180 未210 申240 酉270 戌300 亥330。
5. ⚠️ 需求文档「计算示例 2」（十一月二十八→寅）与核心规则不一致，已按一致公式实现为**卯**。
   **新增/修改算法前先跟用户确认计数约定，不要擅自采用文档示例的另一种约定。**

### 架构约定

- 计算逻辑必须是**纯函数**，不依赖 UI；地图模块只接收标准化 `CalcResult` 并绘制。
- 每个算法实现统一接口 `Algorithm`（`id/name/version/compute`），`compute` 返回标准化 `CalcResult`。
- 新算法：`registerAlgorithm(algo)` 注册后自动进入 `runAllAlgorithms()` 聚合（共识/冲突轴线）。
- 地图服务做成可替换适配器；高德/百度/Mapbox 的 API Key **只从环境变量或独立配置文件读取，绝不硬编码到业务源码**。
  网页演示用高德：密钥放在 public/amap-config.js（window.AMAP_KEY / window.AMAP_SECURITY_CODE），
  index.html 加载它并动态注入高德 JS API；Node 侧适配器从环境变量 AMAP_KEY 读取。
  （`AMAP_KEY` / `BAIDU_MAP_KEY` / `MAPBOX_TOKEN`），默认用 Leaflet+OSM。
- 地理编码失败必须允许手动输入经纬度，不要抛错中断。
- 规则全部可配置（`AppConfig`）：初一是否从月支开始、闰月模式、轴线长度、图层、轴线样式。

### 数据结构

统一返回 `CalcResult`（见 `src/types.ts`），字段：`algorithm_id / rule_version / input /
calculation_steps / primary / opposite / axis / map / warnings`。聚合结构 `AggregatedResult`
含 `results[]` 与 `summary{consensus_axes, conflicting_axes}`。

## 测试约定

- 用 `node:test` + `node:assert/strict`，文件放 `tests/*.test.ts`，`npm test` 运行。
- 至少覆盖：三个示例（落点/对冲/轴线）、地支角度表、对冲 180°、经纬度终点计算、
  「初一是否从月支开始」两种模式、闰月与异常日期、地理编码失败回退。
- 新增算法必须补对应单测。

## 免责声明（必须保留）

页面与接口返回中都要显示：
`本功能仅用于传统民俗文化展示和娱乐参考，方位结果不构成现实择偶、迁居、投资或人生决策建议。`
（常量 `DISCLAIMER` 在 `src/types.ts`，格式化输出已自动附带。）

## 网页演示约定

- `public/index.html` 内联 JS 需与 `src/` 纯函数逻辑保持一致；改内核时同步更新演示。
- 内联脚本改动后，用 `node --check` 校验语法（提取 `<script>` 内容检查）。

## 部署与密钥（踩坑记录，勿再犯）

- 地图密钥（高德 AMAP_KEY / AMAP_SECURITY_CODE）**绝不硬编码、绝不提交到仓库**。
  本地放 `public/amap-config.js`（被 `.gitignore` 忽略），GitHub 上用 **仓库 Secret**
  （Settings → Secrets and variables → Actions，名 `AMAP_KEY` / `AMAP_SECURITY_CODE`）存放。
- **GitHub Pages 只允许一个部署工作流**。曾同时存在两个工作流：
  - `.github/workflows/deploy.yml`：部署时注入 Secret 生成 `amap-config.js`（正确）。
  - `.github/workflows/static.yml`：直接上传仓库 `public/`，**不会生成密钥文件**。
  两者都在 push 时触发，后完成者覆盖站点 → 线上发布的是**无 Key 版本** → 高德脚本加载失败，
  页面卡在「等待高德脚本加载…（AMap 未定义）」。**已删除 static.yml，只保留 deploy.yml。**
- 新增功能只改业务代码时，**不要新增/启用第二个发布工作流**，避免再次覆盖密钥注入。
- 修改密钥后：到 Actions 手动运行一次 **Deploy to GitHub Pages**，让线上重新生成带 Key 的部署。
- 排查地图加载失败：先看 F12 控制台高德返回 JSON 的 `infocode`：
  - `10006 INVALID_USER_DOMAIN` = Key 的**域名白名单**没加当前访问域名（本地服务器用 `localhost`）。
  - `10001 INVALID_USER_KEY` 等 = Key 本身无效/类型不对。
- 本地双击打开（`file://`）时高德白名单常不放行，属正常现象；用本地服务器（`http://localhost`）或加白名单解决。
