# Constitutions

> 本文件是项目的知识沉淀层。所有内容均来自已完成的 feature，经 `spec-lite.apply-prop` 写入。
> 禁止手动大段修改；可追加，但不删除已有内容。

---

## vision

- 本地优先、单人使用的 Web App，为文档作者提供三种参数化结构图（金字塔、漏斗、循环）
- 核心价值：轻量、快速出图、样式可控、数据仅存浏览器
- 产品形态：双栏 Live Editor + 本地持久化 + 导出 PNG/SVG（v1）；源码导出延后
- 明确非团队协作 SaaS，非通用绘图工具，非 AI 生成平台
- 一句话定位：面向文档作者的轻量三类型结构图生成器
<!-- from: design.overview, 2026-06-15 -->

---

## personas

- **Alex（主要）**：独立文档作者，自写方案/培训/报告，需快速嵌入文档的结构图
- 核心诉求：参数化编辑、品牌样式、本地保存、PNG/SVG 导出；单项目内管理多张图
- 不服务：团队协作、多账号 SaaS、需 AI 一键成图的设计用户
<!-- from: design.overview, 2026-06-15 -->

---

## features

- **项目数据模型**：`Project` 含 id、name、charts 数组、可选 `globalStyle` 与 ISO 时间戳；单项目内管理多张结构图
- **三种结构图类型**：`Chart.type` 为 `pyramid` / `funnel` / `cycle`；每张图含 id、name、layers 及可选 `ChartStyle`
- **图层实体**：`Layer` 含 id、label、可选正数 `value` 与 `color`
- **几何布局**：`computeLayout(chart)` 生成 `Geometry`（含 `layerId`、SVG `path`、标签锚点 `centroid`）；cycle 等角可变段数；pyramid/funnel 共用梯形堆叠
- **三种结构图 SVG 渲染**：`src/render/svg/` 独立组件 + `ChartTypeRegistry` 映射 type → 组件 + `controlPanelSchema`
- **编辑器（`/editor`）**：client-only 双栏 Live Editor——左预览、右控制面板；控制面板由 schema 驱动，修改后预览约 300ms 内同步
- **项目内图表列表**：顶栏 `ChartList` 支持新建/切换/重命名/删除；切换后预览与面板展示对应 `Chart`，编辑互不串扰
- **冷启动与自动保存**：mount 时从 IDB 水合 `lastProjectId` 对应 Project，无记录则创建默认项目；编辑 debounce 300ms 写回；恢复 `panelWidth`
- **首页入口（`/`）**：展示最近项目卡片或新建引导，导航至 `/editor`；v1 仅单个 `lastProjectId`，无项目列表
- **SVG/PNG 导出**：顶栏 Export 按钮；SVG 序列化预览区（图形 + 标签层）；PNG 经 `html-to-image`，导出前 `document.fonts.ready`
- **样式定制（G5）**：项目级调色板/默认字体；图表级覆盖；支持 `.woff2`/`.ttf` 上传，刷新后字体仍可用
- **撤销/重做**：Ctrl+Z / Ctrl+Shift+Z；按 `chartId` 独立栈，深度 20；切换图表不入栈
- **循环图段数上限（v1）**：cycle 类型控制面板最多 12 段，达上限禁用增段并提示
<!-- from: domain-models, domain-geometry, render-charts, editor-store, chart-list-ux, editor-persistence, home-entry, export-charts, style-customization, undo-redo, cycle-segment-limit, 2026-06-15 -->

---

## arch

- 分层前端单体：TanStack Start（编辑器 client-only）+ React 19 + TanStack Store
- 渲染：SVG 为唯一真源；几何层 `d3-shape` + React 层 `@visx/shape` + `@visx/group`；PNG 经 `html-to-image` 从 DOM 快照
- **P0 依赖栈**：`d3-shape`、`@visx/shape`、`@visx/group`、`zod`、`idb`、`html-to-image`；几何计算与 React 组件层分离
- 持久化：IndexedDB（`idb`）存 Project/Chart（`schemaVersion: 1`）；localStorage 存 `panelWidth`、`lastProjectId`；校验委托 `domain/models` 的 parse/serialize
- 模块分层：`domain/models` → `domain/geometry` → `render/svg` → `charts/`（类型注册表）→ `components/editor`（UI）→ `store/`；`persistence/`、`export/`、`style/` 为横切模块
- **domain 层**：`src/domain/` 零 React；Zod 为运行时真源，类型由 `z.infer` 派生
- **Store**：`editor-store` 持有 `Project` + `activeChartId`；`hydrateEditorFromPersistence` 冷启动；`chart-history.ts` 管理 per-chart undo 栈
- **编辑器路由**：`/editor` 与 `/` 均 `ssr: false`；页面组件在 `src/components/editor/`、`src/components/home/`，由 `src/routes/` 薄引用
- **导出**：`src/export/` 提供 `exportSvg`/`exportPng`；预览区 `data-export-target` 含图形 SVG 与标签叠加层
- **字体管线**：上传二进制 → IDB `fonts` store + `@font-face` 注入；`resolveChartStyle` 合并项目默认与图表覆盖
- 生态预留：抽取 `@diagram-generator/core` 后可对接 Slidev MDC Vue 组件；v1 以 PNG/SVG 导出嵌入为主
<!-- from: design.tech, p0-core-deps, domain-models, domain-geometry, persistence-core, editor-shell, editor-store, chart-list-ux, editor-persistence, export-charts, style-customization, undo-redo, 2026-06-15 -->

---

## conventions

- **包管理器**：Bun（`bun.lock`）；新增依赖通过 `bun add` 并提交 lockfile
- **@visx 版本**：`@visx/shape@4.0.0-alpha.18`、`@visx/group@4.0.0` 锁定具体版本，升级须单独评估
- **实现目录**：UI 组件置于 `src/components/`（按页面/域分子目录，如 `editor/`、`home/`）；自定义 hooks 置于 `src/hooks/`；图表类型注册表置于 `src/charts/`；领域/持久化/store 等于 `src/{layer}/`；**禁止**在仓库根 `feat/` 或 `src/features/{spec-slug}/` 下按 spec-lite slug 堆放代码
- **单元测试**：与实现同目录，`*.test.ts` / `*.test.tsx`；vitest glob 为 `src/**/*.test.{ts,tsx}`；jsdom + `src/test/setup.ts`
- **domain 测试**：`fixtures/` 放示例数据；往返测试覆盖 parse → serialize → parse 及非法输入拒绝
- **Store API**：`setChartField`、`updateLayer`、`setChartLayers`、`createChart`、`switchChart` 等；组件用 `useStore(editorStore, selector)` 订阅
- **图表列表**：`createChart()` 默认 `pyramid`；`canDeleteChart()` 在仅剩一张图时禁止删除；重命名支持双击或 ✎ 内联编辑
- **循环段数上限**：`CYCLE_SEGMENT_LIMIT = 12` 定义于 `src/components/editor/constants.ts`；仅在 ControlPanel UI 层拦截，不改 geometry/schema
- **Undo/redo**：写操作走 `updateActiveChartWithHistory`；`undoChart`/`redoChart` 对外暴露；项目级操作（切图、增删图）不入栈
- **持久化边界**：`src/persistence/` 禁止 import React/store；v1 不提供 `deleteProject`、项目枚举、多 Tab 同步
- **编辑器壳边界**：layout/feature 迭代优先复用 `EditorShell` 组装，不在 shell 层复制 chart 状态
<!-- from: p0-core-deps, domain-models, domain-geometry, editor-shell, editor-store, persistence-core, chart-list-ux, cycle-segment-limit, undo-redo, 2026-06-15 -->
