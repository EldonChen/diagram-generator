# feature-readme

`docs/features/{slug}/README.md` 的生成模板。此文件是每个 feature 的元数据入口，由 `spec-lite.feature.new` 创建。

## 模板

```markdown
# Feature: {user_description}

- **slug**: {slug}
- **complexity**: {simple | complex}
- **created**: {YYYY-MM-DD}
- **status**: open

## 描述

{user_description}

## 关键决策

- {decision_1}
- {decision_2}

## 边界约束

- {constraint_1}
- {constraint_2}

## 下一步

{next_step}
```

## 字段说明

| 字段 | 来源 | 规则 |
|------|------|------|
| `{user_description}` | 用户输入的原始描述 | 原样保留，不修改、不翻译 |
| `{slug}` | `resolve-feature` 的 slug 派生输出 | kebab-case；若与已有目录冲突则已自动追加后缀，**不向用户征求确认** |
| `{complexity}` | Agent 根据需求澄清结果判断 | 只允许 `simple` 或 `complex` |
| `{YYYY-MM-DD}` | 当天日期 | ISO 8601 格式 |
| `{decision_N}` | feature.new 澄清阶段的决策 | 只记录对实现方向有约束力的决策，1-4 条；格式 `{主题}: {选择} — {理由}` 或简写 `{选择描述}`；跳过显而易见的选择 |
| `{constraint_N}` | 用户显式声明的约束 | 范围边界、技术约束、兼容性要求等，1-3 条 |
| `{next_step}` | 由 complexity 决定 | 见下方规则 |

## next_step 规则

- **simple** → `运行 /spec-lite.feature.coding 开始编码`
- **complex** → `运行 /spec-lite.feature.spec 生成规格文档`

## 示例：简单 feature

```markdown
# Feature: 给登录页添加 remember me 选项

- **slug**: login-remember-me
- **complexity**: simple
- **created**: 2026-03-10
- **status**: open

## 描述

给登录页添加 remember me 选项

## 关键决策

- 持久化方式: localStorage — cookie 有跨域限制，且本项目无 SSR

## 边界约束

- 仅改前端，不动后端 session 逻辑

## 下一步

运行 /spec-lite.feature.coding 开始编码
```

## 示例：复杂 feature

```markdown
# Feature: 为 spec-lite 创建 skills 系统

- **slug**: skill-system
- **complexity**: complex
- **created**: 2026-03-10
- **status**: open

## 描述

为 spec-lite 创建 skills 系统

## 关键决策

- 模板归属: 模板留在 skill 而非 command — command 只保留步骤流程
- 加载方式: 声明式 skills: 头部 — 无需运行时发现机制

## 边界约束

- 不改变三层目录架构（spec/impl/archive）
- 每个 skill 文件独立可读，不依赖其他 skill

## 下一步

运行 /spec-lite.feature.spec 生成规格文档
```

## 反例

```markdown
# 不要这样写

# Feature: skill-system          ← 错误：标题应使用用户原始描述，不是 slug
# Feature: Create skills system  ← 错误：不应翻译用户的中文描述

- **complexity**: medium          ← 错误：只允许 simple 或 complex
- **status**: in-progress         ← 错误：初始状态固定为 open
- **created**: 3/10/2026          ← 错误：必须使用 ISO 8601 格式

## 关键决策
- Q1 选了 A                       ← 错误：机械搬运 AskQuestion 问答，无信息增量
- Q2 选了 B，Q3 选了 C            ← 错误：应提炼为有约束力的决策描述

## 边界约束
- 做好就行                        ← 错误：不是约束，是废话
- 代码要高质量                    ← 错误：主观不可衡量，不是用户声明的约束
```

## 质量检查点

- [ ] 标题使用用户原始描述（不翻译、不改写）
- [ ] slug 与目录名完全一致
- [ ] complexity 只有 `simple` 或 `complex`
- [ ] created 日期格式为 `YYYY-MM-DD`
- [ ] status 固定为 `open`
- [ ] 关键决策 1-4 条，每条有信息量，无机械问答记录
- [ ] 边界约束 1-3 条，均为用户显式声明的约束
- [ ] next_step 与 complexity 匹配
- [ ] 整个文件不超过 40 行
