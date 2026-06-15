# Gap 生命周期

Phase 3 agent 检测信息缺口（GapReport），编排引擎负责加载、呈现、处理响应和持久化。

## 加载（Phase 3 调度前）

1. 扫描 `docs/blueprints/.gaps/` 下所有 `*-gaps.md` 文件
2. 解析每个文件中的 gap 条目，筛选 `source_command == 当前命令名` 的 deferred gap
3. 将筛选结果序列化为文本，作为 `deferred_gaps` 注入 Phase 3 agent 的 prompt：

```
## 历史 Deferred Gaps（请重新评估）
1. [{severity}] {domain}: {question}
2. ...
```

如果无 deferred gap，跳过此步骤。

## 呈现（Phase 3 完成后）

1. 解析 agent 返回的"信息缺口"章节，提取所有 GapReport
2. 按 severity 降序排列：critical > important > nice_to_have
3. 取 top-3
4. **0 个 gap → 静默跳过**，直接进入最终呈现
5. **>= 1 个 gap → 通过 AskQuestion tool 呈现**：
   - 每个 gap 作为独立题目
   - `prompt` 格式：`{背景说明}\n{问题}`
   - `options`：agent 预生成的 2-3 个选项 + `"跳过，稍后再说"` 兜底选项
   - 词汇与语言遵循 `spec-lite/rules/spec-one.mdc` 提问质量规范；呈现前检查并替换用户未见过的术语

## 响应处理

| 用户选择 | 处理 |
|---------|------|
| 具体选项 | gap.status = `resolved`；答案注入当次命令上下文 + 写入对应 `docs/blueprints/` 文档 |
| "跳过，稍后再说" | gap.status = `deferred` |
| "其他（自定义）" | 追问"请补充说明"，用户自由输入后 gap.status = `resolved` |

答案双写：当次命令上下文注入（供后续处理消费）+ 持久化到 `docs/blueprints/` 对应文档（供下次命令消费）。

## 持久化（响应处理后）

- **deferred gap** → 写入 `docs/blueprints/.gaps/{domain}-gaps.md`（domain 取值：`product` / `tech` / `risk` / `other`）
- **resolved gap** → 从对应文件中删除该条目
- 文件使用 YAML frontmatter + Markdown 列表格式：

```markdown
---
domain: {domain}
updated_at: {ISO timestamp}
---

## Deferred Gaps

### gap-{序号}

- **severity**: {critical/important/nice_to_have}
- **source_command**: {命令名}
- **question**: {问题文本}
- **context**: {背景说明}
- **options**: A) ... | B) ... | C) ...
- **deferred_at**: {ISO timestamp}
```

- 单个文件不超过 50 行。超过时删除最旧的 gap 条目。
- 文件中所有 gap 被清空时删除该文件。

## Deferred gap 重评估结果处理

agent 输出中的"Deferred gap 重评估"小节包含每个历史 gap 的处置结论：
- `[保留]` → gap 进入正常的排序/呈现流程
- `[resolved]` → 从 `docs/blueprints/.gaps/{domain}-gaps.md` 中删除该条目
