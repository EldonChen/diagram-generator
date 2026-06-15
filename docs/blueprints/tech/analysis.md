# Technical Analysis

- **command**: design.tech
- **created**: 2026-06-15
- **updated**: 2026-06-15
- **status**: confirmed

## 代码库现状

> **注**：下列「初始快照」为 `design.tech` 首次分析时（v1.0 实施前）的记录；v1.0 里程碑完成后，实现已落地，详见 `docs/constitutions/README.md` 的 `features` / `arch` 节。

**初始快照（2026-06-15，实施前）：**

项目基于 **TanStack Start** 脚手架，当时为占位首页，**功能实现覆盖率 0%**。

| 维度 | 现状（实施前） |
|------|------|
| 运行时 | Bun（`bun.lock`） |
| 前端 | React 19 + TypeScript |
| 路由/框架 | TanStack Router + TanStack Start |
| 构建 | Vite 8 |
| 样式 | Tailwind CSS 4；shadcn 已配置（`components.json`），**未安装任何 UI 组件** |
| 状态 | `@tanstack/react-store` 在依赖中，**未使用** |
| 源码规模 | `src/` 约 6 个文件（`routes/`、`router.tsx`、`lib/utils.ts`） |
| 缺失能力 | 无图表/几何、无存储层、无导出库、无 IndexedDB 封装 |

**v1.0 实施后（当前）：** 双栏编辑器、三种结构图、IndexedDB 持久化、PNG/SVG 导出、撤销重做等已按 `docs/constitutions/` 落地；源码按 `src/components/`、`src/hooks/`、`src/charts/`、`src/domain/` 等分层组织。

产品目标（`docs/blueprints/overview/index.md`）：本地优先 Web App、双栏 Live Editor、金字塔/漏斗/循环三种参数化结构图、自定义字体与调色板、PNG/SVG 导出、单项目多图表、IndexedDB/localStorage 持久化、无后端。

**已确认的技术决策（本轮）：**

| 决策 | 结论 |
|------|------|
| 渲染宿主 | TanStack Start，编辑器路由 **全 client-only** |
| PNG 导出 | **html-to-image**（从 SVG DOM 快照） |
| 循环图布局 | **可变段数 + 等角自动分布**（PDCA 为视觉参考，非独立类型） |
| 漏斗模式 | **文档插图模式**（等高层级 + 文案，非数据比例漏斗） |
| 图表库策略 | **不采用整包统计图表库**；采用 **自研 SVG + D3 几何工具链** |

---

## 技术栈建议

### 渲染引擎选型（D3 生态深度调研）

本产品属于**文档结构插图**（参数化文案 + 样式），不是数据可视化。调研结论：**没有「开箱即用」的金字塔/漏斗/循环三合一库**；应分层引入「几何计算」而非「图表成品」。

#### 库对比矩阵

| 库 | 提供什么 | 循环图 | 漏斗图 | 金字塔 | 代码量节省 | React 契合 | 推荐 |
|----|----------|--------|--------|--------|------------|------------|------|
| **d3-shape** | `pie`/`arc`/`area` 路径生成器 | ★★★ 等角分段 | ★ 需自写梯形堆叠 | ★ 需自写梯形堆叠 | 中（~30% 几何） | 需薄封装 | ✅ **核心依赖** |
| **@visx/shape** + **@visx/group** | d3-shape 的 React 声明式包装 | ★★★ | ★★ | ★★ | 中高（免手写 path） | ★★★ | ✅ **推荐** |
| **@visx/text** | SVG 文本测量与渲染 | 标签布局 | 层内文案 | 层内文案 | 中（标签） | ★★★ | ✅ 可选 |
| **@visx/scale** | 线性/带宽比例尺 | 低 | 层宽计算 | 层宽计算 | 低 | ★★★ | 可选 |
| **d3-funnel** | 完整漏斗 SVG（含 `inverted` 金字塔模式） | ✗ | ★★★ 成品 | ★★ `inverted:true` | 漏斗极高 | ✗ 命令式 API | ⚠️ **仅参考，不引入** |
| **ECharts / Recharts / Nivo** | 统计图表全家桶 | ✗ | 数据比例漏斗 | ✗ | 误导性「快」 | 中 | ❌ 不推荐 |
| **Mermaid** | 语法驱动图 | 部分 | 部分 | 部分 | — | ✗ | ❌ 与 Live Editor 冲突 |
| **d3-hierarchy** | 树形布局 | ✗ | ✗ | △ 节点树非插图金字塔 | 低 | 需封装 | ❌ 模型不匹配 |
| **d3-labeler** / **d3-force** | 标签防重叠 | 段外标签 | 长文案 | 长文案 | 中（v2） | 旧插件 | ⏳ v2 按需 |
| **Layer Cake / LayerChart** | Svelte 图表框架 | — | — | — | — | ✗ Svelte | ❌ 技术栈不符 |

#### 为何不引入 d3-funnel（尽管它「很省事」）

[d3-funnel](https://github.com/jakezatecky/d3-funnel) 支持 `chart.inverted: true` 做倒金字塔、`block.dynamicHeight: false` 做等高层，看似覆盖漏斗+金字塔。但：

1. **命令式 DOM**：`new D3Funnel('#el').draw(data, options)` 直接操作容器，与 React 受控组件 / TanStack Store 双向同步困难。
2. **定制字体/调色板**：选项为全局 `label.fontFamily` 等，难映射到右侧「逐层控件」。
3. **Live Editor**：改参需销毁重绘，无法细粒度绑定单个 `<path>` / `<text>`。
4. **包体**：捆绑完整 D3 选择器生态（~1.7MB unpacked），而 `d3-shape` 仅数 KB 级。

**结论**：阅读其实现作为梯形布局参考，**几何逻辑吸收到 `domain/geometry/funnel.ts`**，不直接依赖。

#### 为何不引入整包图表库

- 统计库漏斗按**数值比例**算宽度；产品要**等宽层级 + 文案**（文档插图模式）。
- 循环图需**可变段数等角**；无主流库提供「PDCA 式环形 + 参数面板」一体方案。
- 导出要求 **SVG 为真源**；ECharts 等 SVG 导出可控性弱于自管 DOM。

#### 最终渲染技术栈

| 层面 | 推荐方案 | 替代方案 | 选择理由 |
|------|---------|---------|---------|
| 语言 | TypeScript | — | 全项目已选型；几何与模型需强类型 |
| 框架 | TanStack Start + React 19（client-only 编辑器） | Vite 纯 SPA | 沿用脚手架；编辑器/持久化/导出不跑 SSR |
| 几何引擎 | **d3-shape**（`pie`, `arc`, `area`） | 纯手写 SVG path | 循环图等角分段成熟；漏斗/金字塔梯形路径可复用 `area` 生成器 |
| React 绘图层 | **@visx/shape@next** + **@visx/group** | 手写 `<path d={...}>` | 声明式 React，免 d3-selection；v4 alpha 支持 React 19 |
| 文本 | **@visx/text**（v1） | 原生 `<text>` | 后续长标签测量；v1 可先原生 text |
| 状态 | TanStack Store | Zustand | 依赖已存在；project / charts / ui 分 slice |
| 持久化 | IndexedDB（**idb**）+ localStorage | Dexie | 项目+图表走 IDB；主题/面板宽度/最近项目走 LS |
| PNG 导出 | **html-to-image** | canvg | 已确认；从同一 SVG DOM 快照 |
| SVG 导出 | 序列化 `SVGElement` / `outerHTML` | — | 与预览同源 |
| UI 控件 | shadcn/ui | Radix 裸用 | 已配置；控制面板按需 `bunx shadcn add` |
| 构建 | Vite 8 + Bun | — | 与现状一致 |

技术约束：

- **[硬] 无后端**：数据仅存浏览器（constitutions vision）
- **[硬] SVG 为唯一渲染真源**：PNG 必须派生自同一 DOM，禁止双管线
- **[硬] 三种参数化结构图**：非通用绘图引擎，非统计图表
- **[硬] 单项目多图表**：数据模型须含 `Project` → `Chart[]`
- **[软] 几何层无 React 依赖**：便于单测与未来 Slidev 复用（见架构节）

兼容性：

- **OK**：React 19 + Vite 8 + Tailwind 4
- **WARN**：`@visx/*@next` 为 alpha，需锁定版本并在 CI 跑 `bun run build`
- **WARN**：`html-to-image` + 自定义 Web 字体 → 导出前 `document.fonts.ready`

### 各图表类型的几何实现要点

| 类型 | 几何策略 | d3/visx 用法 | 自研部分 |
|------|----------|--------------|----------|
| **循环图** | N 段等角扇区 + 可选内环 | `d3.pie().sort(null).padAngle()` + `d3.arc()`；visx `Pie`/`Arc` | 段标签径向定位、配色绑定 |
| **漏斗图** | 自上而下等宽梯形堆叠 | `d3.area` 或四点梯形 path | 层文案居中、层间距、圆角（可选） |
| **金字塔** | 自下而上变窄梯形（漏斗 `inverted` 几何） | 与漏斗共用 `computeTrapezoidStack()` | 层级数量、对齐方式 |

**预估代码量**（相对纯手写 SVG）：

- 无库：~800–1200 行几何+渲染
- d3-shape + visx：~500–800 行（**节省约 30–40%**，主要省在 arc/area 与 React 绑定）

---

## 架构模式

**推荐模式：分层 Monolith + 可抽取 Core 包（为 Slidev 预留）**

本地优先、无后端、单页编辑器适合前端分层单体。关键设计：**`domain/` 与 `render/` 不依赖 React**，未来可被 Vue/Slidev 复用。

```
┌─────────────────────────────────────────────────────────────┐
│  diagram-generator (TanStack Start App)                      │
│  ┌─────────────┐  ┌──────────────────┐  ┌─────────────────────┐ │
│  │ routes      │  │ components/      │  │ persistence (idb)   │ │
│  │ (client)    │→ │ editor, home     │→ │ export              │ │
│  └─────────────┘  │ charts, hooks    │  └─────────────────────┘ │
│                    │ store            │                            │
│                    └──────┬───────┘                            │
│                           ▼                                    │
│              ┌────────────────────────┐                        │
│              │ @diagram-generator/core │  ← 未来 npm workspace │
│              │ models + geometry +     │                        │
│              │ renderToSvgString()     │                        │
│              └────────────────────────┘                        │
└─────────────────────────────────────────────────────────────┘
         │ 导出 PNG/SVG                    │ 未来
         ▼                                   ▼
   Markdown / Notion / PPT          Slidev MDC / Vue 组件
```

**模块边界：**

| 模块 | 职责 | 依赖 | 接口 |
|------|------|------|------|
| `routes` | 页面壳、client-only 边界 | `components/editor`, `components/home`, `components/ui` | `/`, `/editor` |
| `components/editor` | 双栏 Live Editor、图切换、导出触发 | `store`, `charts`, `components/ui`, `hooks`, `export`, `persistence` | `EditorShell` |
| `components/home` | 冷启动入口、最近项目卡片 | `persistence` | `HomeEntry` |
| `charts` | 三类型注册表、控制面板 schema | `domain/*`, `render/svg`, `store` | `ChartTypeRegistry`, control-panel schemas |
| `hooks` | 编辑器快捷键等横切逻辑 | `store` | `useEditorUndoRedoShortcuts` |
| `domain/models` | `Project`, `Chart`, `Style`, `Layer`；Zod 校验 | — | 纯 TS 类型 + schema |
| `domain/geometry` | 布局计算（梯形堆叠、等角弧、标签框） | `domain/models`, `d3-shape` | `computeLayout(chart): Geometry` |
| `render/svg` | React SVG 组件 | `domain/geometry`, `@visx/shape` | `<ChartSvg spec={...} />` |
| `render/svg-string` | 无 React 的 SVG 字符串输出 | `domain/geometry` | `renderToSvgString(chart): string` |
| `store` | 当前项目、选中图、脏标记、undo（v2） | `domain/models` | TanStack Store slices |
| `persistence` | IndexedDB CRUD、schema 版本迁移 | `domain/models` | `loadProject()`, `saveProject()` |
| `export` | PNG/SVG 下载 | `render/svg` | `exportPng()`, `exportSvg()` |
| `ui` | shadcn 封装（`components/ui`） | — | button、input、popover、slider 等 |

**依赖方向：** `routes` → `components` / `hooks` / `charts` → (`store` | `render` | `persistence` | `export`) → `domain` → `d3-shape`；**domain 不依赖 React**。

**目录结构（建议）：**

```
src/
├── domain/
│   ├── models/          # Project, Chart, schemas
│   └── geometry/        # pyramid.ts, funnel.ts, cycle.ts
├── render/
│   ├── svg/             # React 组件
│   └── svg-string/      # 纯函数 SVG 输出（预留）
├── charts/              # ChartTypeRegistry、control-panel schemas
├── components/
│   ├── editor/          # EditorShell、ChartPreview、ControlPanel 等
│   ├── home/            # HomeEntry
│   └── ui/              # shadcn 基础组件
├── hooks/               # 自定义 React hooks
├── persistence/
├── export/
├── store/
└── routes/
```

### Slidev 生态集成可行性

**结论：可行，建议分阶段；v1 不阻塞 Slidev，但架构上预留 Core 包。**

Slidev 是 **Vue** 原生（[组件文档](https://sli.dev/guide/component)），本项目是 **React**。二者不直接共享组件，但可通过以下路径集成：

| 阶段 | 方式 | 用户体验 | 工作量 | v1 |
|------|------|----------|--------|-----|
| **0. 导出嵌入** | 在 App 导出 PNG/SVG，手动插入 Slidev 幻灯片 | 静态图，不可编辑 | 零 | ✅ 默认 |
| **1. Core 包** | 抽取 `@diagram-generator/core`（models + geometry + `renderToSvgString`） | — | 中 | 架构预留 |
| **2a. Vue 展示组件** | Slidev `components/Diagram.vue` 接收 JSON props，调用 core 输出 SVG | MDC：`:Diagram{type="funnel" :spec='{...}'}` | 中 | v1.5+ |
| **2b. React 桥接** | [slidev-addon-react](https://github.com/Ygilany/slidev-addon-react) + 只读 React 渲染组件 | `<React is="DiagramFunnel" :spec="..." />` | 中高 | v1.5+ |
| **3. 深度集成** | Slidev 插件：从 IndexedDB/JSON 文件加载项目图表 | 演讲稿内可参数化 | 高 | v2 |

**MDC 语法**（`mdc: true`）适用于 **Vue 组件**，例如：

```markdown
:Diagram{type="cycle" :layers='["Plan","Do","Check","Act"]'}
```

实现路径：Vue 组件内部调用 `@diagram-generator/core` 的 `renderToSvgString()`，**不依赖** diagram-generator Web App 运行时。

**不推荐**：在 Slidev 内 iframe 嵌入本地 `localhost:3000` 编辑器——依赖开发服务器、离线差、导出链路复杂。

**与产品愿景一致性**：Slidev 用户正是「写演示文档的 Alex」；集成增强渠道，不改变本地优先主产品形态。

---

## 模块边界

### 数据模型（单项目多图）

```typescript
interface Project {
  id: string
  name: string
  charts: Chart[]
  style: GlobalStyle        // 默认字体、调色板
  updatedAt: number
}

interface Chart {
  id: string
  type: 'pyramid' | 'funnel' | 'cycle'
  layers: Layer[]           // 金字塔/漏斗：有序层级；循环：段列表
  style: ChartStyle         // 覆盖全局
}

interface Layer {
  id: string
  label: string
  color?: string
}
```

- **IndexedDB**：`projects` object store，value = `Project` JSON
- **localStorage**：`ui.theme`, `ui.panelWidth`, `ui.lastProjectId`, `palette.presets`

### 通信与渲染流水线

1. 用户在右侧控件修改 → `store` action → 更新 `Chart` 不可变副本
2. `domain/geometry` 重算 → `Geometry`（path d、text anchor）
3. `render/svg` 重渲染 `<svg>`（visx 组件或 path）
4. 防抖后 `persistence.saveProject()`
5. 导出：`exportSvg` 序列化当前 SVG；`exportPng` 对同一 DOM 调用 `html-to-image`

### 图表类型插件契约

```typescript
interface ChartTypeDefinition {
  type: Chart['type']
  defaultLayers: () => Layer[]
  controlPanel: ComponentType
  computeLayout: (chart: Chart, size: Size) => Geometry
  RenderSvg: ComponentType<{ geometry: Geometry; style: ChartStyle }>
}
```

新增图表类型 = 注册一个 `ChartTypeDefinition`，不修改 editor 核心。

### Client-only 边界

以下模块仅浏览器执行，路由级 `clientOnly` 或动态 `import()`：

- `persistence`（IndexedDB）
- `export`（DOM 快照）
- `components/editor`、`components/home` 全文

---

## 风险与待决

| # | Severity | 风险 | 说明 | 缓解策略 |
|---|----------|------|------|---------|
| 1 | critical | 字体 PNG 导出失真 | Web 字体在 html-to-image 时可能回退 | 导出前 `document.fonts.ready`；v1 优先系统/Web 安全字体列表 |
| 2 | important | PNG/SVG 视觉不一致 | 双管线漂移 | SVG 为唯一真源；PNG 仅 DOM 快照；加快照对比测试 |
| 3 | important | IndexedDB schema 迁移 | 模型演进破坏旧数据 | 显式 `schemaVersion` + `migrate()`；破坏性变更前提示 |
| 4 | important | @visx@next alpha 稳定性 | React 19 支持在 alpha 通道 | 锁定版本；几何核心仍依赖稳定的 `d3-shape` |
| 5 | important | 循环图可变段数标签拥挤 | 段数多时径向文案重叠 | v1 限制最大段数（如 12）；v2 引入 d3-labeler |
| 6 | low | Slidev 集成范围蔓延 | Vue/React 双栈维护 | v1 仅导出嵌入；Core 包稳定后再做 Vue 组件 |
| 7 | low | shadcn 组件未安装 | 控制面板开发受阻 | 按需 `bunx shadcn@latest add` slider、input、popover |
| 8 | low | TanStack `latest` 依赖 | 版本漂移 | 锁定 minor 版本 |

待确认项：

- [待确认] v1 自定义字体：仅 Web 安全字体列表，还是支持用户上传（影响导出与 Slidev 嵌入）
- [待确认] v1 是否支持 PWA 离线安装
- [待确认] undo/redo 范围（store 历史栈深度）
- [待确认] 单项目图表数量上限
- [待确认] Slidev 集成优先级：v1.5 Vue 组件 vs 仅导出工作流

---

## 依赖清单（v1 拟引入）

```json
{
  "dependencies": {
    "d3-shape": "^3.x",
    "@visx/shape": "next",
    "@visx/group": "next",
    "idb": "^8.x",
    "html-to-image": "^1.x",
    "zod": "^3.x"
  }
}
```

可选 v1.5：`@visx/text@next`、Slidev 侧 `@diagram-generator/core` workspace 包。

---

## 实施顺序建议

1. **domain/models** + Zod schema + 内存 fixture
2. **domain/geometry/cycle**（d3 pie/arc，验证最多）
3. **render/svg** 循环图 + 左侧预览
4. **domain/geometry/funnel** + **pyramid**（共用梯形堆叠）
5. **components/editor** 双栏壳 + shadcn 控件
6. **store** + **persistence**（idb）
7. **export** PNG/SVG
8. 单项目多图列表 UX
9. （可选）抽取 `@diagram-generator/core` → Slidev Vue 组件 POC
