# harness-rule

`{target_repo}/.cursor/rules/{harness-slug}.md` 的生成模板。为目标仓生成编码规则文件，编码项目的约定与模式，由 `spec-lite.harness.coding` 创建。

## 模板

```markdown
---
description: {rule_description}
globs: {glob_pattern}
---

# {rule_title}

{rule_content}
```

## 字段说明

| 字段 | 来源 | 规则 |
|------|------|------|
| `{rule_description}` | 目标仓上下文 | 1 句话说明规则的作用范围 |
| `{glob_pattern}` | 目标仓目录结构 | 可选；若规则仅针对特定文件类型，填写 glob（如 `src/**/*.ts`）；全局规则留空或省略该字段 |
| `{rule_title}` | 规则主题 | 简洁标题，体现规则约束的领域 |
| `{rule_content}` | 目标仓源码分析 | 具体的编码约定、命名规范、模式要求；使用 `##` 子节或列表组织 |

## 内容生成原则

1. **从代码归纳**：规则内容从目标仓已有代码中提取一致的模式，不凭空编造规范
2. **可执行性**：每条规则应足够具体，让 AI 能据此判断代码是否合规
3. **避免重复**：与 skill 中已覆盖的指引不重叠；rule 侧重"必须/禁止"的硬性约束，skill 侧重"如何操作"的流程指引
4. **glob 精准**：glob 仅在规则确实只适用于特定文件时使用，全局规则不设 glob

## 示例

```markdown
---
description: Express API 路由与控制器的编码约定。
globs: src/routes/**/*.ts, src/controllers/**/*.ts
---

# API Layer Conventions

## 路由定义

- 每个领域一个路由文件，放在 `src/routes/{domain}.ts`
- 路由路径使用 kebab-case：`/user-profiles`，不用 camelCase 或 snake_case
- RESTful 动词映射：GET 查询、POST 创建、PUT 全量更新、PATCH 部分更新、DELETE 删除

## 控制器

- Controller 方法只做请求解析和响应封装，业务逻辑委托给 Service 层
- 统一使用 `src/utils/response.ts` 中的 `success()` 和 `error()` 封装响应
- 异常不在 Controller 中 try-catch，由全局错误中间件统一处理

## 请求校验

- 使用 zod schema 校验请求体，schema 定义在 `src/validators/{domain}.validator.ts`
- 路由参数和查询参数在 Controller 中手动校验
```

## 反例

```markdown
---
description: 编码规范
globs: **/*                           ← 错误：过于宽泛的 glob，等同于全局但增加了噪音
---

# 代码规范

- 写好代码                            ← 错误：不可执行，不是具体约束
- 使用 TypeScript                     ← 错误：描述现状而非约束
- 遵循 RESTful 最佳实践               ← 错误：泛化描述，未具体到本项目的约定
```

## 体量约束

**建议行数：15-50 行。** frontmatter 计入行数。超过 50 行时按子领域拆分为多个 rule 文件（如 `{harness-slug}-api.md`、`{harness-slug}-testing.md`）。

## 质量检查点

- [ ] frontmatter 含 `description`；`globs` 仅在针对特定文件时填写
- [ ] 规则内容从目标仓实际代码归纳，非通用编程规范
- [ ] 每条规则足够具体，AI 可据此判断合规性
- [ ] 与同 harness 生成的 skill 内容不重叠
- [ ] 超过 50 行时已拆分为多个 rule 文件
- [ ] 行数在 15-50 行之间
