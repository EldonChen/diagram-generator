# Idea 文档渲染

`docs/blueprints/milestones/backlog.md` 的文件模板与单条 idea 条目模板。由 `spec-os.idea` 命令使用。

## 文件模板（backlog.md 首次创建时）

```markdown
# Backlog: 未规划 Ideas

> 通过 `/spec-os.idea` 记录的灵感与想法。
> 下次运行 `/spec-os.plan.milestone` 时会提示 review 这些 idea。

## Ideas

{idea 条目}
```

## 单条 Idea 条目模板

```markdown
### {精炼描述}

- **动机**：{动机/背景}
- **预期效果**：{预期效果}
- **优先级**：{优先级建议}
- **tags**：{tags}
- **创建日期**：{YYYY-MM-DD}
```

## 字段说明

| 字段 | 来源 | 规则 |
|------|------|------|
| `{精炼描述}` | AI 整合 | 一句话，不超过 30 字，概括 idea 核心 |
| `{动机/背景}` | 细化第 1 轮 | 1-2 句话，说明为什么要做 |
| `{预期效果}` | 细化第 2 轮 | 1-2 句话，说明做了会怎样 |
| `{优先级建议}` | 用户选择或 AI 建议 | 三选一：`下个版本` / `近期考虑` / `远期愿景`；AI 建议时标注"（AI 建议）" |
| `{tags}` | AI 基于 idea 内容自动生成 | 逗号分隔标签，用于 `plan.milestone` 推导时的主题匹配 |
| `{YYYY-MM-DD}` | 当天日期 | ISO 8601 |

## 追加规则

向已有 backlog.md 追加时：

1. 读取文件，找到 `## Ideas` 节
2. 在 `## Ideas` 节末尾追加新条目（条目间空一行）

## 移除规则（由 plan.milestone 触发）

当 idea 被纳入某个 milestone 后：

1. 从 backlog.md 中删除对应条目
2. 若删除后 `## Ideas` 节为空，保留文件头和空节

## 质量检查点

- [ ] 文件头包含说明文字和 `## Ideas` 节
- [ ] 精炼描述不超过 30 字
- [ ] 优先级仅三个合法值 + 可选"（AI 建议）"后缀
- [ ] tags 为逗号分隔的标签列表
- [ ] 创建日期为 ISO 8601 格式
- [ ] 条目间空一行
