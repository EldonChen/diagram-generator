# harness-skill

`{target_repo}/.cursor/skills/{harness-slug}/SKILL.md` 的生成模板。为目标仓生成贴合其技术栈与代码模式的 Cursor skill 文件，由 `spec-lite.harness.coding` 创建。

## 模板

```markdown
# {skill_title}

{skill_description}

## 适用场景

{when_to_use}

## 指引

{instructions}

## 参考文件

{reference_files}
```

## 字段说明

| 字段 | 来源 | 规则 |
|------|------|------|
| `{skill_title}` | spec.md 目标 + 目标仓上下文 | 动宾短语，描述 skill 帮助开发者做什么（如"Navigate Module Boundaries"） |
| `{skill_description}` | spec.md + repo-profile | 1-2 句话说明 skill 的作用与适用范围 |
| `{when_to_use}` | spec.md 目标 | 列出 2-4 个触发场景，每条以 `- ` 开头 |
| `{instructions}` | 目标仓源码分析 | 基于目标仓的实际模式和约定，提供具体操作指引；分多个 `###` 子节或编号步骤均可 |
| `{reference_files}` | repo-profile + 目标仓源码 | 列出该 skill 涉及的关键文件路径，格式 `- \`{path}\`：{一句话说明}`；2-6 条 |

## 内容生成原则

1. **从代码提取，非凭空编造**：指引中的模式、命名、路径必须来自目标仓的实际代码
2. **具体胜于抽象**：写 `service 文件放在 src/services/，命名为 {domain}.service.ts`，不写"遵循项目约定"
3. **聚焦高频操作**：优先覆盖开发者日常最常做的事（新增模块、修改接口、添加测试等）
4. **适配技术栈**：使用目标仓的框架/语言术语，不使用通用描述

## 示例

```markdown
# Navigate Express API Routes

帮助开发者在 Express 项目中新增或修改 API 路由，遵循现有分层结构。

## 适用场景

- 新增 REST API 端点
- 修改现有路由的请求/响应结构
- 添加路由级中间件

## 指引

### 路由文件结构

路由定义在 `src/routes/` 下，按领域分文件：

- `src/routes/users.ts` — 用户相关端点
- `src/routes/orders.ts` — 订单相关端点

每个路由文件导出一个 `Router` 实例，在 `src/app.ts` 中挂载。

### 新增端点步骤

1. 在对应的 `src/routes/{domain}.ts` 中添加路由定义
2. 在 `src/controllers/{domain}.controller.ts` 中实现处理函数
3. 在 `src/services/{domain}.service.ts` 中添加业务逻辑
4. 在 `src/validators/{domain}.validator.ts` 中添加请求校验（使用 zod）

### 命名约定

- 路由路径：kebab-case（`/user-profiles`）
- Controller 方法：camelCase（`getUserProfile`）
- Service 方法：camelCase，与 Controller 同名

## 参考文件

- `src/routes/users.ts`：路由定义范例
- `src/controllers/users.controller.ts`：Controller 范例
- `src/services/users.service.ts`：Service 层范例
- `src/app.ts`：路由挂载入口
```

## 反例

```markdown
# Coding Helper                        ← 错误：标题过于泛化，无法体现目标仓特征
# 帮助你写代码                          ← 错误：应使用英文标题

## 指引
遵循最佳实践编写代码。              ← 错误：没有具体内容，未基于目标仓实际模式
请查看项目文档了解更多。              ← 错误：推诿式描述，skill 本身应包含关键信息

## 参考文件
- 所有源码文件                        ← 错误：应列出具体路径，不是泛指
```

## 体量约束

**建议行数：30-80 行。** 超过 80 行时精简参考文件列表或合并指引子节。不足 30 行通常说明指引过于笼统，应补充具体模式。

## 质量检查点

- [ ] 标题为动宾短语，体现目标仓特征
- [ ] 指引中的路径、命名、模式均来自目标仓实际代码
- [ ] 参考文件 2-6 条，每条为真实存在的文件路径
- [ ] 不含泛化建议（如"遵循最佳实践"）
- [ ] 不含目标仓中不存在的文件或模式
- [ ] 行数在 30-80 行之间
