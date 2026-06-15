# harness-spec

`docs/features/{harness-slug}/spec.md` 的生成模板。与 `feature-spec` **同构五节**，用于 harness 上下文的轻量规格；体量上限较 feature-spec 放宽。

## 模板

```markdown
# Spec: {harness_description}

## 目标

- {goal_1}
- {goal_2}
- {goal_3}

## 关键决策

- {decision_topic}: {choice} — {rationale}

## 边界约束

- {constraint_1}
- {constraint_2}

## 验收条件

- [ ] {criterion_1}
- [ ] {criterion_2}
- [ ] {criterion_3}
- [ ] {criterion_4}

## 排除项

- {exclusion_1}
- {exclusion_2}
```

## 字段说明

| 字段 | 规则 |
|------|------|
| `{harness_description}` | 来自 `docs/features/{harness-slug}/README.md` 的用户描述（harness 问题目标） |
| `{goal_N}` | 具体、可验证的目标，1-3 条 |
| `{decision_topic}: {choice} — {rationale}` | harness.spec 阶段的设计取舍，1-4 条 |
| `{constraint_N}` | 用户显式声明的范围边界、技术约束等，1-3 条 |
| `{criterion_N}` | 独立可验证的验收条件，3-6 条 |
| `{exclusion_N}` | 明确不做的事，1-3 条 |

## Harness 专属追问映射（写入关键决策 / 验收条件时参考）

追问需覆盖（与 `interview-spec` 三维度结合）：**产出文件集合**（相对 `docs/features/{harness-slug}/` 与目标仓的约定）、**冲突策略**（与既有文档或扫描结果冲突时优先谁）、**刷新语义**（再次运行本命令时哪些段落以追问为准、是否覆盖）。不必单独成章，融入五节即可。

## 体量约束

**硬性限制：文件总行数 ≤ 80 行（含空行）。**

超出时按 `feature-spec` reference 中的压缩策略同类执行（合并、扁平化、精简条目），优先保留可验收的约束与清单句。

## 质量检查点

- [ ] 文件总行数 ≤ 80
- [ ] 五节齐全：目标、关键决策、边界约束、验收条件、排除项
- [ ] 目标与验收可对应；排除项有信息量
- [ ] 不含实现方案细节（how），只定义 what 与完成标准
