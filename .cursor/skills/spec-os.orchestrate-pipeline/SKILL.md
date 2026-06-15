# spec-os.orchestrate-pipeline

自适应 Pipeline 编排引擎。管理策略决策、agent 调度、结果合并、gap 生命周期和 skill 自动发现。

## References

| 文件 | 内容 |
|------|------|
| `references/strategy.md` | 策略决策树（各命令的 FULL / SKIP_GATHER 判定） |
| `references/dispatch.md` | 命令-Agent 调度表 + Token 预算 |
| `references/orchestration.md` | 缓存协议 + 调度协议 + 阶段间合并 + 容错 + 用户交互 |
| `references/gap-lifecycle.md` | Gap 生命周期：加载 / 呈现 / 响应 / 持久化 / 重评估 |
| `references/discovery.md` | Skill 自动发现协议 |

## 使用方式

Parent AI 在执行命令前加载本 skill，按以下顺序引用 references：

1. **strategy.md** — 确定执行策略（FULL / SKIP_GATHER）
2. **discovery.md** — 扫描可用 skill，判定注入范围
3. **dispatch.md** — 查找当前命令的 agent 调度表
4. **orchestration.md** — 执行调度、合并、容错
5. **gap-lifecycle.md** — 处理 Phase 3 的信息缺口

## 通用约束

- 以统一 AI 助手口吻呈现结果（不暴露 agent 分工）
- Gap 问题 <= 3 个，按 severity 排序
- 附行动建议
- 调度 `plan.milestone` / `plan.suggest` / `plan.update` 时：`references/strategy.md` + `dispatch.md` 须与三份 `spec-os.plan.*` command 中的「伪分析红线」「惯性继承红线」一致；若缓存协议与 command 冲突，以 command 为准（见 `orchestration.md` 缓存例外）
