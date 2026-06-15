# 策略决策树

各命令的执行策略判定。

## 策略-阶段映射

| 策略 | 执行阶段 | 说明 |
|------|---------|------|
| FULL | Phase 1 → 2 → 3 | Gather → Analyze+Synthesize → Validate |
| SKIP_GATHER | Phase 2 → 3 | 跳过 Gather，agent 直接读文档 |

## plan.milestone

```
首次调用（无 milestone 文件）→ FULL
有新信息（`docs/constitutions/` 或 `docs/blueprints/` 更新）→ FULL
无新信息 → SKIP_GATHER
```

## design.overview

```
首次调用（无 docs/blueprints/overview/ 目录）→ FULL
重复调用 + 用户选"全部重来" → FULL
重复调用 + 用户选"深化/修改" → SKIP_GATHER
gather-project-state 缓存存在且未过期 → SKIP_GATHER
否则 → FULL
```

## design.tech

```
双缓存均存在（gather-project-state.md + code-explore.md）
  且 source_mtime 均 >= 当前 source_mtime → SKIP_GATHER
否则 → FULL
```

## plan.suggest

`spec-os.plan.suggest` 要求状态汇总与 Feature Prompt **基于实时代码搜索**（见 command「惯性继承红线」）。因此：

```
Parent：读取 active milestone，枚举 docs/features/ 直接子目录名（open feature slug），组装 project_snapshot
gather-project-state：可按缓存协议命中则跳过并注入 summary；未命中则调度并回写缓存
code-explore：每轮均须调度，不得以缓存命中或跨命令摘要注入而跳过（见 orchestration.md 例外）；须覆盖 spec-os/ 下与任务池相关的 commands/skills/agents/rules 以支撑完成度判定
planning-expert：在 Phase 2b 合并前两路输出
```

> plan.suggest 不单独跑 Phase 1；Phase 2a 的上述分工即承担 command 所要求的「实时代码搜索」职责。

## plan.update

```
Phase 2 的 gather-project-state 走缓存查找：
  缓存命中 → 跳过调度，summary 注入 planning-expert
  缓存未命中 → 正常调度并回写缓存
code-explore（Phase 1 完成状态检测）始终调度，不走缓存（需实时判断候选池 status）
```
