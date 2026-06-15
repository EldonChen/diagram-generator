# Backlog: 未规划 Ideas

> 通过 `/spec-os.idea` 记录的灵感与想法。
> 下次运行 `/spec-os.plan.milestone` 时会提示 review 这些 idea。

## Ideas

### 编辑器增加返回首页入口

- **动机**：v1.0 使用中发现 — `/editor` 进入后无法返回 `/` 项目入口，编辑闭环缺少导航回退，体验痛点
- **预期效果**：EditorShell 顶栏或侧栏提供「返回首页」按钮，点击后导航至 `/`，不丢失已持久化的图表数据
- **优先级**：下个版本
- **tags**：experience, navigation, editor-shell
- **创建日期**：2026-06-15

### 新建图表支持选择漏斗图与循环图

- **动机**：使用中发现 — `ChartList` 新建入口仅默认创建 `pyramid`，漏斗图与循环图无显式创建入口；与 G2「三种 type 可创建」的验收预期存在体验落差
- **预期效果**：新建图表时可选择 `pyramid` / `funnel` / `cycle`（如下拉、类型选择器或分类型按钮），创建后控制面板与预览匹配所选类型
- **优先级**：下个版本
- **tags**：experience, chart-list, G2, chart-type
- **创建日期**：2026-06-15

### 金字塔图顶层应渲染为三角形

- **动机**：使用中发现 — 金字塔第一层几何应为尖顶三角形，当前 `trapezoid-stack` 算法使顶层也呈现梯形，视觉与「金字塔」语义不符
- **预期效果**：`pyramid` 类型且仅一层或最顶层 segment 渲染为三角形（尖顶），其余层保持梯形堆叠；`funnel` 不受影响
- **优先级**：下个版本
- **tags**：geometry, pyramid, rendering, visual-correctness
- **创建日期**：2026-06-15

### 简化数据模型：去掉 Project 仅保留 Chart

- **动机**：使用中发现 / 架构优化 — 当前 `Project` + 多 `Chart` 层级对自用场景过重；用户期望以单张图表为管理单元，减少项目概念与首页「最近项目」心智负担
- **预期效果**：持久化、store、首页与编辑器以 `Chart` 为顶层实体（如图表库列表）；IndexedDB 存多张独立 Chart，localStorage 存 `lastChartId` 等偏好；移除或降级 `Project` 包装层
- **优先级**：下个版本（架构变更，需评估与 `persistence/`、`editor-store` 的迁移范围）
- **tags**：architecture, data-model, persistence, simplification
- **创建日期**：2026-06-15

### Live Editor 支持源码模式与控制面板模式切换

- **动机**：功能缺失 / 效率提升 — v1 仅提供 schema 驱动控制面板编辑，无法直接查看或批量修改图表数据结构；路线图 v2.0 已规划「源码导出」，用户希望进一步在编辑器内以 JSON 源码形式读写，兼顾精确编辑与实时预览
- **预期效果**：各图表类型（pyramid / funnel / cycle）提供结构大体统一、基于 JSON 的源码表示（与 `domain/models` 对齐或可序列化）；`/editor` 右栏通过 Tab 在「控制面板」与「源码」间切换；源码模式下仍保留左侧 Live Preview，编辑 JSON 后预览随 store 更新（含校验错误提示）
- **优先级**：近期考虑（AI 建议：与 v2.0「源码导出 + 标签智能布局」同主题，范围大于纯导出，宜在 v1.5 体验债还清后纳入）
- **tags**：source-mode, json, live-editor, dual-mode, v2, developer-experience
- **创建日期**：2026-06-15

### 预览区点击选中并联动控制面板高亮

- **动机**：体验痛点 / 效率提升 — 多图层图表（金字塔/漏斗/循环各段）在控制面板中逐项定位成本高；缺少预览与配置项之间的视觉对应关系
- **预期效果**：在左侧 Live Preview 点击某一图层/段（segment）时，该元素显示描边聚焦态，右侧控制面板自动滚动并高亮对应配置项（如层标签、颜色、数值）；点击预览背景或再次点击同一元素时取消选中与高亮；选中状态不入 undo 栈
- **优先级**：近期考虑（AI 建议：依赖 SVG 元素可点击命中与 `layer.id` 映射，宜在控制面板与渲染层稳定后作为编辑器体验增强纳入）
- **tags**：experience, selection, live-preview, control-panel, bidirectional-sync, editor-ux
- **创建日期**：2026-06-15

### 图表文字区点击即编辑并支持 Markdown

- **动机**：体验痛点 / 效率提升 — 层标签等文字目前仅在右侧控制面板 Input 中编辑，与预览区割裂；长文案无法使用加粗、换行等轻量格式，编辑效率低于「所见即所得」
- **预期效果**：预览区内文字区域（如图层标签、标题文案）支持点击后进入就地编辑态；输入内容按 Markdown 子集解析（如 `**粗体**`、换行、链接等，具体语法范围待规划时界定）并在预览与导出（SVG/PNG）中一致渲染；失焦或 Enter 确认后写回 store 并退出编辑态
- **优先级**：近期考虑（AI 建议：与 v2.0「标签智能布局」及 backlog「预览选中联动」相关，涉及 SVG 文本渲染与导出一致性，宜在标签基础交互稳定后纳入）
- **tags**：inline-edit, markdown, labels, live-preview, text-rendering, export-consistency, v2
- **创建日期**：2026-06-15

### 借鉴 Figma 拆分左侧面板与右侧属性面板

- **动机**：体验痛点 / 架构优化 — 当前右侧 `ControlPanel` 将图表列表、项目样式、图层字段与类型控件混在一栏，信息密度高、职责不清；使用中发现难以快速定位某一图层及其属性
- **预期效果**：编辑器布局由「预览 + 单右栏」调整为「左面板 + 中央预览 + 右属性面板」三栏结构。左面板仿 Figma：顶部为可编辑项目名，下方为当前图表 layers 平铺列表；选中 layer 时在预览区高亮对应元素。右面板为属性面板：仅在有选中 layer（或图表级选中态）时展示该对象全部可编辑属性与内容；未选中时显示图表级或空态引导
- **优先级**：近期考虑（AI 建议：涉及 `EditorShell` 布局重构与 `ChartList`/控制面板职责拆分，宜与 backlog「预览选中联动」一并规划；若采纳「去掉 Project 层级」idea，左栏顶部文案需改为图表名或库列表）
- **tags**：editor-ux, figma-inspired, layout, layers-panel, properties-panel, selection, editor-shell
- **创建日期**：2026-06-15

### 分层细化可编辑属性（画布 / 图表 / 图层 / 文字）

- **动机**：功能缺失 / 体验痛点 — v1 控制面板字段偏少（层标签、颜色、段数等），无法满足版式与样式精细调节；竞品（如 Figma）按对象层级暴露属性，当前模型与 UI 均未覆盖画布、图表几何参数、图层描边、文字排版等维度
- **预期效果**：按选中对象层级扩展可编辑属性并在属性面板（或等价 UI）中分组展示：**画布** — 宽高、背景色、padding 等；**图表（diagram）** — 类型相关的元属性（如金字塔层间距、底边长度、漏斗开口比例等，随 `Chart.type` 变化）；**图层（layer）** — 填充色、描边宽度与颜色等；**文字** — 字体、基准字号、颜色、行高、加粗、删除线等。属性变更写回 store/模型后 Live Preview 与导出一致更新；需在 `domain/models` 与 `controlPanelSchema` 中扩展对应字段
- **优先级**：近期考虑（AI 建议：依赖几何层支持图表级参数、渲染层消费新样式字段；宜与「Figma 拆分属性面板」「预览选中联动」同版本规划，部分能力可与 G5 已实现的 globalStyle/字体上传复用或下沉到 layer/text 级）
- **tags**：properties, schema, canvas, diagram-meta, layer-style, typography, domain-models, control-panel, v2
- **创建日期**：2026-06-15
