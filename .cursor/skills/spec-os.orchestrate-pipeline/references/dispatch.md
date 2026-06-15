# 命令-Agent 调度表

## plan.milestone（新版本规划）

| Phase | Agent | Model | RO | 说明 |
|-------|-------|-------|----|------|
| 1 | spec-os.gather-project-state | fast | ✓ | 项目状态摘要 |
| 2a | spec-os.quality-expert (mode=coverage) | fast | ✓ | 覆盖度 + 缺口 |
| 2a | spec-os.planning-expert | fast | ✓ | 依赖 DAG + 并行组 |
| 2b | spec-os.planning-expert (综合输出) | fast | ✗ | 生成版本计划 |
| 3 | spec-os.quality-expert (mode=validate+gaps) | inherit | ✓ | 验证 + 缺口检测 |

## plan.milestone（方向变更）

| Phase | Agent | Model | RO | 说明 |
|-------|-------|-------|----|------|
| 1 | spec-os.gather-project-state | fast | ✓ | 项目状态 |
| 2 | spec-os.product-expert (focus=impact) | inherit | ✓ | 影响分析 |
| 3 | spec-os.quality-expert (mode=validate+gaps) | inherit | ✓ | 验证影响 |

## plan.suggest（缓存感知）

| Phase | Agent | Model | RO | 说明 |
|-------|-------|-------|----|------|
| 2a | spec-os.gather-project-state | fast | ✓ | 偏差检测（缓存命中时跳过，注入 summary） |
| 2a | spec-os.code-explore | fast | ✓ | feature 代码实现状态评估（缓存命中时跳过，注入 summary） |
| 2b | spec-os.planning-expert | fast | ✓ | 依赖 DAG + 就绪列表 + 并行组 |

> Parent 在 Phase 2 前读取 milestone、枚举 `docs/features/` 子目录名，组装 `project_snapshot`。`code-explore` **每轮须实际调度**（与 `spec-os.plan.suggest`「惯性继承红线」及 `strategy.md` 一致），不得以缓存跳过。Phase 3 省略（纯分析命令，无 gap 问题）。

## design.overview（FULL）

| Phase | Agent | Model | RO | 说明 |
|-------|-------|-------|----|------|
| 1 | spec-os.gather-project-state | fast | ✓ | 项目状态摘要 |
| 2a | spec-os.product-expert (focus=vision) | fast | ✓ | 产品愿景提炼（独立先行） |
| 2b | spec-os.product-expert (focus=scope) | fast | ✓ | 系统边界（并行） |
| 2b | spec-os.product-expert (focus=personas) | fast | ✓ | 用户画像（条件并行） |
| 2b | spec-os.product-expert (focus=success-metrics) | fast | ✓ | 成功指标（条件并行） |
| 2c | spec-os.product-expert (综合输出) | fast | ✗ | 综合文档 |
| 3 | spec-os.quality-expert (mode=validate+gaps) | inherit | ✓ | 验证 + 缺口检测 |

> Phase 2a 必须先完成，其输出作为 Phase 2b 所有实例的输入。Phase 2b 的 personas 和 success-metrics 按自适应 Focus 规则决定是否调度。

## design.overview（SKIP_GATHER）

| Phase | Agent | Model | RO | 说明 |
|-------|-------|-------|----|------|
| 2a | spec-os.product-expert (focus=vision) | fast | ✓ | 用缓存 summary 输入 |
| 2b | spec-os.product-expert (focus=scope) | fast | ✓ | 用缓存 summary 输入 |
| 2b | spec-os.product-expert (focus=*) | fast | ✓ | 按自适应规则（条件） |
| 2c | spec-os.product-expert (综合输出) | fast | ✗ | 综合文档 |
| 3 | spec-os.quality-expert (mode=validate+gaps) | inherit | ✓ | 验证 |

> SKIP_GATHER 时，parent 从 gather-project-state 缓存读取 summary，注入 Phase 2a agent prompt 作为上下文前置段。

## design.tech（FULL）

| Phase | Agent | Model | RO | 说明 |
|-------|-------|-------|----|------|
| 1 | spec-os.gather-project-state | fast | ✓ | 项目状态摘要 |
| 1 | spec-os.code-explore | fast | ✓ | 代码库全面扫描 |
| 2a | spec-os.tech-expert | fast | ✓ | 技术栈 + 架构模式 + 模块边界 + 风险 |
| 2a | spec-os.quality-expert (mode=coverage) | fast | ✓ | 覆盖度 + Spec-Code 偏差 |
| 2b | spec-os.tech-expert (综合输出) | fast | ✗ | 生成 analysis.md 草稿 |
| 3 | spec-os.quality-expert (mode=validate+gaps) | inherit | ✓ | 验证 + 技术 gap 检测 |

## design.tech（SKIP_GATHER）

| Phase | Agent | Model | RO | 说明 |
|-------|-------|-------|----|------|
| 2a | spec-os.tech-expert | fast | ✓ | 技术栈 + 架构模式（用缓存 summary 输入） |
| 2a | spec-os.quality-expert (mode=coverage) | fast | ✓ | 覆盖度（用缓存 summary 输入） |
| 2b | spec-os.tech-expert (综合输出) | fast | ✗ | 生成 analysis.md 草稿 |
| 3 | spec-os.quality-expert (mode=validate+gaps) | inherit | ✓ | 验证 + 技术 gap 检测 |

> SKIP_GATHER 时，parent 从 gather-project-state + code-explore 缓存读取 summary，注入 Phase 2a agent prompt 作为上下文前置段。

## Token 预算

### plan.suggest

| 组件 | 预算 |
|------|------|
| Phase 2 | 20K（2 agents × 10K，含实时 status 映射 + 动态波次） |
| 合并（parent） | 6K |
| **总计** | **26K** |

### plan.milestone

| 组件 | 预算 |
|------|------|
| Phase 1 | 8K |
| Phase 2 | 24K（3 agents × 8K） |
| Phase 3 | 8K |
| 合并（parent） | 10K |
| **总计** | **50K** |

### design.overview

| 组件 | 预算 |
|------|------|
| Phase 1 | 8K |
| Phase 2a | 8K（1 agent） |
| Phase 2b | 16K（2-3 agents × 8K，压缩后 16K） |
| Phase 2c | 10K（synthesis） |
| Phase 3 | 8K |
| 合并（parent） | 10K |
| **总计（FULL）** | **50K** |
| **总计（SKIP_GATHER）** | **42K** |

### design.tech

| 组件 | 预算 |
|------|------|
| Phase 1 | 12K（2 agents: gather 8K + code-explore 8K，压缩后 12K） |
| Phase 2a | 24K（3 agents × 8K） |
| Phase 2b | 10K（synthesis） |
| Phase 3 | 8K |
| 合并（parent） | 10K |
| **总计（FULL）** | **50K**（Phase 1 压缩限制总量） |
| **总计（SKIP_GATHER）** | **42K** |
