# spec-os.idea

skills: [spec-os.render-doc]

随时捕获并细化灵感。通过多轮对话将模糊想法结构化，记录到 backlog 中供后续版本规划参考。

## 前置条件

- `docs/blueprints/milestones/` 存在，否则提示先运行 `spec-os.init`

## 步骤

### 1. 接收 idea 描述

若用户在命令后附带了描述文本 → 直接使用。
若无 → 询问：

> 请用一句话描述你的 idea：

### 2. 多轮细化

围绕用户的 idea 进行 2-3 轮追问，逐步明确结构化字段。

**第 1 轮：动机与背景**

使用 AskQuestion 提供选项式引导：

- 这个 idea 是为了解决什么问题？（选项：体验痛点 / 功能缺失 / 效率提升 / 架构优化 / 其他）
- 是什么触发了这个想法？（选项：使用中发现 / 用户反馈 / 竞品启发 / 技术趋势 / 其他）

**第 2 轮：预期效果**

- 实现后期望看到什么变化？（开放回答）
- 主要受益者是谁？（选项：终端用户 / 开发者自身 / 团队协作 / 系统可维护性 / 其他）

**第 3 轮（按需）：优先级与范围**

仅在前两轮信息不足以判断优先级时进行：

- 紧迫度如何？（选项：下个版本必须做 / 近期值得考虑 / 远期愿景 / 不确定）
- 可能涉及哪些已有模块？（AI 基于 idea 内容预判，列为选项供确认）

**提前结束：** 用户在任意轮次说"够了"/"记录吧"/"就这样" → 跳过剩余轮次，用已有信息生成摘要。

### 3. 生成结构化摘要

将用户输入整合为以下字段（按 skill `spec-os.render-doc` 的 idea 条目模板）：

| 字段 | 来源 |
|------|------|
| 描述 | 用户原始描述 + 细化内容的精炼一句话 |
| 动机/背景 | 第 1 轮追问结果 |
| 预期效果 | 第 2 轮追问结果 |
| 优先级建议 | 第 3 轮结果，或 AI 基于上下文建议（标注"AI 建议"） |
| tags | AI 基于 idea 内容自动生成（如 experience, architecture, coverage） |
| 创建日期 | 当天日期 YYYY-MM-DD |

向用户展示摘要：

```
📋 Idea 摘要：

**{精炼描述}**
- 动机：{动机}
- 预期效果：{效果}
- 优先级：{优先级}
- tags：{tags}

确认记录，还是需要调整？
```

使用 AskQuestion：`确认记录` / `我要修改`。
修改 → 用户补充后重新生成摘要。

### 4. 写入 backlog.md

按 skill `spec-os.render-doc` 的模板，将 idea 追加到 `docs/blueprints/milestones/backlog.md`。

- backlog.md 不存在 → 按模板创建（含文件头 + 第一条 idea）
- backlog.md 已存在 → 追加到 `## Ideas` 节末尾，自增序号

### 5. 输出确认

```
✅ Idea 已记录到 docs/blueprints/milestones/backlog.md

当前 backlog 共 {n} 条 idea。
下次运行 /spec-os.plan.milestone 时，这些 idea 会作为候选池推导的输入源之一。
```

## 边界条件

| 情况 | 处理 |
|------|------|
| docs/blueprints/milestones/ 不存在 | 中止，提示运行 `spec-os.init` |
| backlog.md 不存在 | 自动创建 |
| 用户一句话已非常完整 | 第 1 轮追问后若信息充分，可跳过后续轮次 |
| 用户说"够了" | 立即用已有信息生成摘要 |
| idea 与某个 active milestone 候选池 item 明显重合 | 提示用户该 milestone 已有类似候选，建议确认是增强还是新 idea |
