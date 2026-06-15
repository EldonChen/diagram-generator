# 编排协议

缓存、调度、合并、容错和用户交互的执行规则。

## 缓存协议

调度 agent 前，对可缓存 agent 检查 `docs/blueprints/.cache/{agent-name}.md`：

1. 获取 `docs/constitutions/`、`docs/blueprints/`（排除 `.cache/`）的最新文件修改时间，以及 `git log -1 --format=%ct` 的最新提交时间戳，取三者最大值作为 source_mtime
2. 缓存存在且 `source_mtime` >= 当前 source_mtime → 使用缓存，跳过调度
3. 否则 → 正常调度，完成后写入缓存

可缓存 agent：`gather-project-state`、`quality-expert`、`planning-expert`、`code-explore`。

### 缓存文件格式

`docs/blueprints/.cache/{agent-name}.md`：YAML frontmatter 含 `cached_at`（ISO）、`source_mtime`、`agent`、`summary`，正文为 agent 完整输出。

### 缓存写入

agent 完成后，parent 执行：
1. 将 agent 完整输出写入正文
2. 从完整输出中提取 `summary`（<=300 字高层结论：关键发现 + 状态判断 + 风险点），写入 frontmatter

### 缓存读取（跨命令摘要注入）

缓存命中时，parent 根据调用场景选择注入粒度：
- **同命令复用**（如 design.tech SKIP_GATHER）→ 读取完整正文，按「阶段间合并」规则压缩后注入
- **跨命令复用**（如其它命令复用 design.* 产生的缓存）→ 仅读取 frontmatter `summary`，作为上下文前置段注入下游 agent prompt，**跳过该 agent 的调度**
- **例外（plan 契约）**：`spec-os.plan.suggest` 与 `spec-os.plan.update` 中，`code-explore` **不得**因跨命令缓存摘要注入而跳过本轮调度——须满足对应 command 之「实时代码搜索」红线。`gather-project-state` 仍可按上文缓存协议跳过。

> 用户可删除 `docs/blueprints/.cache/` 强制刷新。

## 调度协议

同一 Phase 内的 agent 通过**一次消息中的多个 Task tool 调用**并行启动。每个 Task 设置：
- `subagent_type`: agent 定义中的 name
- `prompt`: 任务指令 + 前序 Phase 的合并摘要
- `model` / `readonly`: 遵循 agent 定义

Agent 自行读取所需文档，parent 不预读也不裁剪上下文。

## 阶段间合并

每 Phase 完成后：
1. 收集所有 agent 返回
2. 提取关键结论（去重、合并），矛盾点两者保留并标注
3. 压缩为下一 Phase 输入（原文 20-30%）

## 容错

| 情况 | 处理 |
|------|------|
| 单个 agent 失败 | 标记维度"缺失"，继续合并 |
| 多数失败 > 50% | 中止，报告并建议重试 |
| 空结果 | 等同"无发现"，合并中标注 |

## 用户交互

所有需要用户决策的场景，使用 **AskQuestion tool** 弹出选择题框，避免让用户在对话框自由输入来做选择：

- **确认/调整** → 单选题：确认方案 / 调整范围 / 回答缺口问题
- **Gap 问题** → 每个缺口作为独立题目，`prompt` 含背景说明 + 问题，`options` 含 agent 建议选项 + "跳过，稍后再说"
- **"其他"追问** → 用户选"其他（自定义）"后，以自由文本追问获取答案
- **边界条件选择** → 如"规划新版本 vs 迭代当前"，使用单选题

## 最终呈现

- 以统一 AI 助手口吻呈现（不暴露 agent 分工）
- Gap 问题 <= 3 个，按 severity 排序
- 附行动建议
