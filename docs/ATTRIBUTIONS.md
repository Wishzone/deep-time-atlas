# 图片与资料来源

## 地球影像

`dist/assets/earth.jpg` 使用 NASA 的 **2002 Blue Marble** 卫星合成影像。

- 机构：NASA Earth Observatory / NASA Goddard Space Flight Center。
- 署名：Reto Stöckli、Robert Simmon。
- 来源：[The Blue Marble — True Color Global Imagery at 1 km Resolution](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/)。

页面“资料来源与阅读说明”中的影像署名由 `dist/app.js` 加入。构建离线单文件时，同一图片会被内嵌到 HTML 中。页面中的时间图形和示意插画用于解释尺度，不是古代环境的实测影像。

## 科学内容的来源位置

数据以来源资料为依据进行中文概述，具体证据与年代适用范围保留在对应条目中。阅读网站时，可以从“资料来源与阅读说明”或条目详情打开原始链接。

| 文件 | 内容与来源字段 |
| --- | --- |
| `dist/data.js` | 历史事件、基础年代与通用资料；条目的 `source` 及 `sources` 列表 |
| `dist/event-details.js` | 事件出现标志、观测或化石证据、年代解释及补充来源 |
| `dist/geology-details.js` | 地层界线、正式界线与数值年龄的区别，以及 ICS 参考链接 |
| `dist/ice-data.js` | 主要冰川历史章节、近期气候时段及其来源 |
| `dist/climate-data.js` | 主轴气候区间、代表年代范围和参考文献 |
| `dist/life-context.js` | 各气候时期的生命与区域生态背景，以及支持这些说明的资料 |
| `dist/app.js` | 汇总页面阅读指南与地球图片署名 |

主要资料包括 NASA、USGS、国际地层委员会（ICS）、Smithsonian、英国自然历史博物馆、NOAA、美国国家公园管理局、IPCC，以及条目中列明的研究论文。

地质年代沿用本项目注明的 [ICS 2024/12 国际年代地层表](https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf)。它是本版本明确采用的参考版本；后续研究或地层表修订不自动改变仓库内的数据。

以上署名和资料索引不构成本项目的软件许可证，也不改变所引用资料各自的使用条件。本仓库目前未指定软件开源许可证。
