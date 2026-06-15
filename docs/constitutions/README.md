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

_（待沉淀）_

---

## arch

- 分层前端单体：TanStack Start（编辑器 client-only）+ React 19 + TanStack Store
- 渲染：SVG 为唯一真源；几何层 `d3-shape` + React 层 `@visx/shape`；PNG 经 `html-to-image` 从 DOM 快照
- 持久化：IndexedDB（`idb`）存 Project/Chart；localStorage 存 UI 偏好；单项目多图表数据模型
- 模块：`domain/`（无 React）→ `render/svg` → `features/editor`；图表类型插件化注册
- 生态预留：抽取 `@diagram-generator/core` 后可对接 Slidev MDC Vue 组件；v1 以 PNG/SVG 导出嵌入为主
<!-- from: design.tech, 2026-06-15 -->

---

## conventions

_（待沉淀）_
