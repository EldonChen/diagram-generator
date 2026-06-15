# spec-os.plan.suggest

从当前 active milestone 的建议任务池中推导可并行启动的 feature，生成 spec-lite.feature.new prompt。只读 milestone，不回写。

## 前置条件

- `docs/blueprints/milestones/` 下存在 status: active 的 milestone 文件

## 输入


| 数据源                                         | 位置                                                         |
| ------------------------------------------- | ---------------------------------------------------------- |
| Active milestone 全文（版本主题、建议任务池、已完成）         | `docs/blueprints/milestones/{version}.md`                  |
| 已有 feature 目录列表                             | `docs/features/`                                           |
| 项目文档状态与 Spec-Code 同步情况                      | `docs/` + `spec-os/` 综合分析                                  |
| 各任务池 item 的代码实现状态（**必须基于实时代码搜索，不可仅依赖文档标注**） | spec-os/ 下 commands/skills/agents/rules 实现文件 + git history |


## 输出规格

输出由三个部分组成，且仅含这三个部分：

**概要（≤ 5 行）**

- 版本号 + 主题
- 任务池实时状态汇总（已完成 / 进行中 / 待启动）
- 关键路径或瓶颈（一句话）

**依赖图**

- mermaid flowchart，节点按实时 status 着色区分
- 标注建议优先新开的 1–3 个节点
- 只展示硬阻塞依赖边
- 图后附一行图例

**可执行 Feature Prompt**

- 对每个硬就绪的任务池 item，输出可粘贴给 `/spec-lite.feature.new` 的 prompt
- 每条 ≤ ~150 汉字：只写目标和边界约束
- 被硬阻塞项在段末一行说明

## 约束

### 惯性继承红线

状态判定与 feature prompt 均须基于实时代码搜索结果生成；禁止照搬 milestone 文件中的标注或任务池描述充当分析结论。

❌ 状态汇总搬运 milestone 标注：
> 任务池 8 条，已完成 3 条，进行中 2 条，待启动 3 条

（数字直接取自 milestone 文件中的历史标注，未经实时代码搜索验证；可能漏计已合入但 milestone 未更新的完成项）

✅ 状态汇总基于实时搜索：
> 任务池 8 条，已完成 4 条（含 pipeline-skip-gather 已合入但 milestone 未标记），进行中 1 条，待启动 3 条

（通过代码搜索发现 milestone 漏标一条完成项，实时修正后输出）

❌ Feature prompt 照搬任务池描述：
> 优化 plan 命令的输出质量

（直接复制任务池 item 的描述列，无具体目标、无边界约束，不可直接粘贴给 feature.new）

✅ Feature prompt 从当前状态推导：
> 治理 plan 系列命令（milestone/suggest/update）输出中的机械搬运：在 commands 文件的约束段嵌入反例红线。边界：仅改 spec-os/commands/，不改 agents/skills。

（从任务池 item 出发，结合实时代码状态推导为含目标和边界的可执行 prompt）

### 交互原则

- 只读操作，不修改任何文件
- 以统一 AI 助手口吻呈现，不暴露内部 agent 分工
- 禁止复述 milestone 全文、禁止输出分析过程

### 边界条件


| 情况                 | 处理                               |
| ------------------ | -------------------------------- |
| 无 active milestone | 中止，提示运行 `spec-os.plan.milestone` |


## 可用的工具


| 类型    | 资源                   | 能力                           |
| ----- | -------------------- | ---------------------------- |
| skill | orchestrate-pipeline | Pipeline 编排、agent 调度、结果合并、容错 |
| skill | resolve-gaps         | 信息缺口检测与结构化提问                 |
| agent | gather-project-state | 文档状态摘要 + Spec-Code 同步检测      |
| agent | code-explore         | 代码级实现状态评估                    |
| agent | planning-expert      | 依赖分析、波次分组、阻塞识别               |
