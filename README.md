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








