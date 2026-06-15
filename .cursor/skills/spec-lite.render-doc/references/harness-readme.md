# harness-readme

`docs/features/{harness-slug}/README.md` 的生成模板。记录 harness 的问题目标与目标仓快照，由 `spec-lite.harness.new` 创建。

## 模板

```markdown
# Harness: {problem_description}

- **slug**: {slug}
- **target_repo**: {target_path}
- **depth_hint**: {depth_hint}
- **created**: {YYYY-MM-DD}
- **status**: open

## 问题目标

{problem_description}

## 目标仓摘要

- **技术栈**: {top_tech_stack}
- **仓库类型**: {depth_hint}
- **主入口**: {entry_point_summary}

## 关键决策

- {decision_1}
- {decision_2}

## 下一步

运行 /spec-lite.harness.spec 生成针对该仓的详细规格
或运行 /spec-lite.harness.coding 直接开始辅助编码
```

## 字段说明

| 字段 | 来源 | 规则 |
|------|------|------|
| `{problem_description}` | 用户步骤 1 输入 | 原样保留，不翻译、不改写 |
| `{slug}` | 步骤 4 派生 | `harness-{kebab-case}`，与目录名完全一致 |
| `{target_path}` | 步骤 3 识别 | 绝对路径；monorepo 时为用户选定的子仓路径 |
| `{depth_hint}` | `RepoProfile.dir_structure.depth_hint` | `single_package` / `monorepo` / `monolith` |
| `{top_tech_stack}` | `RepoProfile.tech_stack` | 取 confidence ≥ medium 的前 3 项，格式：`Name@version`，逗号分隔；全为 unknown 时写"未能识别" |
| `{entry_point_summary}` | `RepoProfile.entry_points[0]` | 格式：`{path}（{type}）`；无入口点时**省略整行** |
| `{decision_N}` | 步骤 2 澄清阶段 | 1-3 条有约束力的决策；无决策时省略整节 |

## 示例

```markdown
# Harness: 了解这个仓库的技术栈以便接手维护

- **slug**: harness-repo-onboarding
- **target_repo**: /Users/alice/projects/my-app
- **depth_hint**: single_package
- **created**: 2026-04-08
- **status**: open

## 问题目标

了解这个仓库的技术栈以便接手维护

## 目标仓摘要

- **技术栈**: TypeScript@5.x, React@18, Vite@5
- **仓库类型**: single_package
- **主入口**: src/main.tsx（server）

## 关键决策

- 分析深度: 全量快照 — 后续将用于 harness.coding 辅助编码

## 下一步

运行 /spec-lite.harness.spec 生成针对该仓的详细规格
或运行 /spec-lite.harness.coding 直接开始辅助编码
```

## 反例

```markdown
# Harness: harness-repo-onboarding     ← 错误：标题应使用用户原始问题描述，不是 slug
# Harness: Understand Repo Tech Stack  ← 错误：不应翻译用户的中文描述

- **depth_hint**: single               ← 错误：值必须是 single_package / monorepo / monolith
- **status**: analyzing               ← 错误：初始状态固定为 open

## 目标仓摘要
- **技术栈**: 很多技术                 ← 错误：应列出具体名称@版本，不是模糊描述
- **主入口**: （无）                   ← 错误：无入口点时应省略整行，不留空占位
```

## 质量检查点

- [ ] 标题使用用户原始问题描述（不翻译、不改写）
- [ ] slug 含 `harness-` 前缀，与目录名完全一致
- [ ] target_repo 为绝对路径
- [ ] top_tech_stack 仅含 confidence ≥ medium 的条目；全 unknown 时写"未能识别"
- [ ] 无入口点时 `主入口` 行整行省略（不留 `（无）` 占位）
- [ ] 关键决策：无有约束力决策时整节省略
- [ ] 整个文件不超过 40 行
