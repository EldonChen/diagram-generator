# Overview 文档渲染

`docs/blueprints/overview/index.md` 的模板与综合规则。

## 模板

```markdown
# Product Overview

- **command**: design.overview
- **created**: {YYYY-MM-DD}
- **status**: {draft | confirmed}

## 产品愿景

**问题空间**
{用户面临的核心问题，1-3 句}

**价值主张**
{产品如何解决问题，差异化优势，1-3 句}

**产品形态**
{CLI / Web App / Mobile / API / Library / 其他 + 一句话说明}

## 用户画像

### {Persona 名称}（主要）
- **角色**: {一句话}
- **目标**: {列表}
- **痛点**: {列表}
- **典型场景**: {1-2 句}

### {Persona 名称}（次要，如有）
{同上}

> 若无 personas 分析输入，此节写"待 design.overview 补充 personas focus 后填充"。

## 系统边界

| 类别 | 内容 |
|------|------|
| Must（必做） | {核心功能列表} |
| Won't（不做） | {明确排除项} |
| 外部依赖 | {集成的外部系统/服务} |
| 待确认 | {灰色地带项} |

## 成功指标

| 类型 | 指标 | 定义 |
|------|------|------|
| 核心 | {指标} | {定义} |
| 先行 | {指标} | {定义} |

> 若无 success-metrics 分析输入，此节写"待 design.overview 补充 success-metrics focus 后填充"。

## 风险与待决

| # | Severity | 风险 | 说明 |
|---|----------|------|------|
| 1 | {critical/important/low} | {风险名} | {说明} |

待确认项：
- [待确认] {需要用户决策的事项}
```

## 字段说明

| 字段 | 来源 | 规则 |
|------|------|------|
| `{YYYY-MM-DD}` | 当天日期 | ISO 8601 |
| `{status}` | 命令流程状态 | synthesize 产出为 `draft`，用户确认后改为 `confirmed` |
| 产品愿景 | product-expert(vision) | 事实性提炼，不含建议 |
| 用户画像 | product-expert(personas) | 可选，无输入时留占位 |
| 系统边界 | product-expert(scope) | Must/Won't/依赖/待确认 |
| 成功指标 | product-expert(success-metrics) | 可选，无输入时留占位 |
| 风险与待决 | 所有分析结果合并 | severity 降序 |

## 综合规则

### 输入

- Phase 1 项目状态摘要
- product-expert 的 focus 输出（vision 必有，scope 必有，personas / success-metrics 可选）

### 首次生成

1. 以 vision 分析为骨架，确定文档主线
2. 整合 scope 分析的系统边界，形成"做什么/不做什么"清晰表述
3. 如有 personas 输出，整合为用户画像节
4. 如有 success-metrics 输出，整合为成功指标节
5. 识别分析间的矛盾，保留双方观点并标注 `[待确认]`
6. 按上述模板输出

### 增量更新

- 逐节对比，新增追加、推翻更新并标注 `[更新于 {日期}]`、未提及保留

### constitutions 写入建议

在文档末尾追加分隔节（供 parent 提取，不含在最终 blueprints 文档中）：

```
---
## _constitutions 写入建议_
### vision 节（<= 5 条）
- {结论 1}
### personas 节（<= 3 条）
- {结论 1}
```

## 体量约束

**目标行数: 60-100 行。** 超过 150 行时压缩：
1. Persona 限 2 个（主要 + 次要）
2. Must/Won't 各限 8 项
3. 风险表限 6 行
4. 删除重复描述

## 质量检查点

- [ ] 包含五个 section（愿景、画像、边界、指标、风险）
- [ ] 愿景节基于 vision 分析，非编造
- [ ] 系统边界含 Must + Won't + 外部依赖
- [ ] 可选节（画像/指标）无输入时有占位说明
- [ ] 矛盾点标注 `[待确认]`
- [ ] 总行数 <= 150
- [ ] 输出上限: 1500 tokens
