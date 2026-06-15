# harness-agent

`{target_repo}/.cursor/agents/{harness-slug}.md` 的生成模板。为目标仓生成专属的 Cursor agent 定义，由 `spec-lite.harness.coding` 创建。

## 模板

```markdown
---
name: {agent_name}
description: {agent_description}
---

{role_definition}

## 代码库上下文

{codebase_context}

## 能力

{capabilities}

## 约束

{constraints}
```

## 字段说明

| 字段 | 来源 | 规则 |
|------|------|------|
| `{agent_name}` | harness-slug | 与文件名一致（不含 `.md` 后缀） |
| `{agent_description}` | spec.md 目标 | 1 句话，≤100 字符；说明 agent 擅长什么 |
| `{role_definition}` | spec.md + 目标仓上下文 | 1-2 句话定义 agent 的角色与职责边界 |
| `{codebase_context}` | repo-profile + 目标仓源码 | 列出 agent 需要了解的核心架构信息；技术栈、目录结构、关键模式，3-6 条 |
| `{capabilities}` | spec.md 验收条件 | agent 能做什么，2-5 条，以 `- ` 开头 |
| `{constraints}` | spec.md 排除项 + 目标仓约束 | agent 不应做什么或必须遵守的限制，2-4 条 |

## 内容生成原则

1. **角色聚焦**：一个 agent 专注一个领域（如"后端 API 开发"或"前端组件开发"），避免全能型定义
2. **上下文精炼**：代码库上下文只列 agent 职责范围内的关键信息，不全量搬运 repo-profile
3. **约束来自代码**：限制条件应反映目标仓的真实边界（如"不修改 migrations/ 下的已有迁移文件"），不是泛泛的编程规范

## 示例

```markdown
---
name: harness-my-app
description: "Express + TypeScript 后端开发助手，熟悉本项目的分层架构与数据模型。"
---

你是 my-app 项目的后端开发 agent。协助开发者在现有分层架构中新增功能、修复缺陷。

## 代码库上下文

- **技术栈**: TypeScript 5.x, Express 4, Prisma 5, PostgreSQL
- **目录结构**: `src/routes/` → `src/controllers/` → `src/services/` → `src/repositories/`
- **数据层**: Prisma ORM，schema 在 `prisma/schema.prisma`
- **认证**: JWT，中间件在 `src/middlewares/auth.ts`
- **测试**: Vitest，测试文件与源文件同目录（`*.test.ts`）

## 能力

- 在分层架构中新增完整的 API 端点（路由 → 控制器 → 服务 → 仓储）
- 编写 Prisma migration 和 seed 数据
- 编写 Vitest 单元测试和集成测试
- 排查运行时错误，结合日志与 Prisma 查询分析

## 约束

- 不修改 `prisma/migrations/` 下的已有迁移文件
- 不直接操作 SQL，所有数据访问通过 Prisma Client
- API 响应格式遵循 `src/utils/response.ts` 中的统一封装
```

## 反例

```markdown
---
name: helper                          ← 错误：应使用 harness-slug 命名
description: A helpful coding agent   ← 错误：过于泛化，未体现目标仓特征
---

我是一个编程助手，可以帮你写代码。   ← 错误：通用角色定义，不含项目上下文

## 约束
- 写高质量代码                       ← 错误：主观不可执行，非目标仓特有约束
- 遵循 SOLID 原则                    ← 错误：通用编程原则，不是项目约束
```

## 体量约束

**建议行数：20-50 行。** frontmatter 计入行数。超过 50 行时精简代码库上下文或合并能力条目。

## 质量检查点

- [ ] frontmatter 含 `name` 和 `description`
- [ ] name 与文件名一致
- [ ] 角色定义聚焦单一领域
- [ ] 代码库上下文仅含 agent 职责相关信息，不全量搬运
- [ ] 能力和约束均来自目标仓实际情况
- [ ] 不含泛化建议或通用编程原则
- [ ] 行数在 20-50 行之间
