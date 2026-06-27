# Diagram Generator

面向文档作者的轻量结构图生成器。在浏览器中通过参数化 Live Editor 快速制作金字塔、漏斗、循环三种结构图，数据仅存本地，可导出 PNG / SVG 嵌入文档。

## 功能概览

- **三种结构图**：金字塔（pyramid）、漏斗（funnel）、循环（cycle，支持可变段数，最多 12 段）
- **双栏 Live Editor**：左侧实时预览，右侧 schema 驱动的控制面板
- **单项目多图表**：同一写作任务内管理多张图，支持新建、切换、重命名、删除
- **本地优先**：项目与图表数据存于 IndexedDB，界面偏好存于 localStorage，无需账号与后端
- **样式定制**：项目级调色板与默认字体；图表级覆盖；支持上传 `.woff2` / `.ttf` 自定义字体
- **导出**：一键导出 SVG 或 PNG，便于插入 Word、Notion、幻灯片等
- **撤销 / 重做**：`Ctrl+Z` / `Ctrl+Shift+Z`，按图表独立维护历史栈（深度 20）
- **自动保存**：编辑约 300ms 防抖后写回本地存储

## 技术栈

| 类别 | 选型 |
|------|------|
| 框架 | [TanStack Start](https://tanstack.com/start) + React 19 |
| 路由 | [TanStack Router](https://tanstack.com/router)（文件路由，`/`、`/editor` 均为 client-only） |
| 状态 | [TanStack Store](https://tanstack.com/store) |
| 几何 | [d3-shape](https://github.com/d3/d3-shape) |
| 渲染 | [@visx/shape](https://airbnb.io/visx/docs/shape) + [@visx/group](https://airbnb.io/visx/docs/group)（SVG 为唯一渲染真源） |
| 持久化 | [idb](https://github.com/jakearchibald/idb)（IndexedDB） |
| 导出 | [html-to-image](https://github.com/bubkoo/html-to-image)（PNG 从预览 DOM 快照） |
| 校验 | [Zod](https://zod.dev/) |
| 样式 | Tailwind CSS 4 + [shadcn/ui](https://ui.shadcn.com/) |
| 构建 / 包管理 | Vite 8 + [Bun](https://bun.sh/) |

## 快速开始

### 环境要求

- [Bun](https://bun.sh/)（推荐，与仓库 `bun.lock` 一致）

### 安装与运行

```bash
bun install
bun run dev
```

开发服务器默认在 [http://localhost:3000](http://localhost:3000) 启动。

### 构建与预览

```bash
bun run build
bun run preview
```

### 测试与代码质量

```bash
bun run test      # Vitest 单元测试
bun run lint      # ESLint
bun run format    # Prettier + ESLint 自动修复
bun run check     # Prettier 格式检查
```

## 使用说明

1. 打开首页 `/`，继续编辑最近项目或新建项目
2. 进入 `/editor` 双栏编辑器
3. 顶栏 **Chart list** 可新建、切换、重命名或删除图表
4. 右侧面板调整层级文案、颜色与图表参数；**Global style** 设置项目级字体与调色板
5. 顶栏 **Export SVG** / **Export PNG** 下载当前预览图

> **说明**：当前版本面向单人本地使用，不提供团队协作、云端同步或 AI 生图。漏斗图为文档插图模式（等高层级 + 文案），非按数值比例的数据漏斗。

## 项目结构

```
src/
├── domain/           # 领域模型与几何计算（无 React 依赖）
│   ├── models/       # Project、Chart、Layer、Style（Zod schema）
│   └── geometry/     # computeLayout：金字塔 / 漏斗 / 循环布局
├── render/svg/       # React SVG 图表组件
├── charts/           # 图表类型注册表与控制面板 schema
├── components/
│   ├── editor/       # EditorShell、预览、控制面板、图表列表
│   ├── home/         # 首页入口
│   └── ui/           # shadcn 基础组件
├── store/            # editor-store、按图表的 undo/redo
├── persistence/      # IndexedDB 项目存储、字体、UI 偏好
├── export/           # SVG / PNG 导出
├── style/            # 样式解析与 @font-face 注入
├── hooks/            # 编辑器快捷键等
└── routes/           # TanStack Router 页面路由
```

依赖方向：`routes` → `components` / `charts` → `store` / `render` / `persistence` / `export` → `domain`。

更完整的产品与架构说明见 [`docs/constitutions/README.md`](docs/constitutions/README.md)。

## 开发说明

- **新增 shadcn 组件**（示例）：

  ```bash
  pnpm dlx shadcn@latest add button
  ```

- **路由生成**：修改 `src/routes/` 后如需更新路由树，可执行 `bun run generate-routes`
- **测试约定**：与实现同目录的 `*.test.ts` / `*.test.tsx`；`domain` 层含往返与非法输入测试
- **循环图段数上限**：`CYCLE_SEGMENT_LIMIT = 12`，定义于 `src/components/editor/constants.ts`

## 产品边界

| 会做 | 不做 |
|------|------|
| 本地优先 Web App | 团队协作与共享 |
| 三种参数化结构图 | 通用自由绘图 / 白板 |
| PNG / SVG 导出 | v1 的 PPTX / PDF / 源码导出 |
| 单项目多图表 | SaaS 账号与云端同步 |
| 自定义字体与配色 | AI 一键成图 |

## 相关文档

- [产品概览](docs/blueprints/overview/index.md)
- [技术分析](docs/blueprints/tech/analysis.md)
- [版本规划](docs/blueprints/milestones/)

## License

尚未指定开源许可证。
