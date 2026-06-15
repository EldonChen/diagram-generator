# constitution

`docs/constitutions/README.md` 的初始结构模板。由 `spec-lite.init` 创建，定义知识沉淀层的标准 5 节结构。

## 模板

```markdown
# Constitutions

> 本文件是项目的知识沉淀层。所有内容均来自已完成的 feature，经 `spec-lite.apply-prop` 写入。
> 禁止手动大段修改；可追加，但不删除已有内容。

---

## vision

_（待沉淀）_

---

## personas

_（待沉淀）_

---

## features

_（待沉淀）_

---

## arch

_（待沉淀）_

---

## conventions

_（待沉淀）_
```

## 5 节说明

| 节名 | 用途 | 典型内容 |
|------|------|---------|
| `vision` | 产品愿景与定位 | 一句话描述、目标用户、核心价值 |
| `personas` | 用户角色画像 | 角色名、特征、典型使用场景 |
| `features` | 已交付的功能清单 | 功能名、一句话描述、使用方式 |
| `arch` | 架构决策与技术约定 | 目录结构、技术栈、模块边界 |
| `conventions` | 编码规范与命名约定 | 命名规则、代码风格、API 契约 |

## 行为约束

- **追加优先**：内容只增不删，除非明确的错误修正
- **来源可溯**：每次 apply-prop 写入时附加 `<!-- from: {slug}, {date} -->` 注释
- **结构稳定**：5 个 `## section` 标题不可删除、不可重命名
- **写入通道唯一**：只有 `spec-lite.apply-prop` 可以修改此文件

## 示例：经过多次沉淀后的 constitutions

```markdown
# Constitutions

> 本文件是项目的知识沉淀层。所有内容均来自已完成的 feature，经 `spec-lite.apply-prop` 写入。
> 禁止手动大段修改；可追加，但不删除已有内容。

---

## vision

SaaS 产品，面向中小企业的项目管理工具。
<!-- from: initial-setup, 2026-02-15 -->

---

## personas

- **项目经理**：需要全局视图和进度追踪
- **开发者**：需要任务清单和时间记录
<!-- from: user-roles, 2026-02-20 -->

---

## features

- **欢迎邮件**：用户注册后通过 SendGrid 发送欢迎邮件
<!-- from: welcome-email, 2026-03-01 -->
- **Skills 系统**：8 个 skill 文件为 command 提供可复用模板和工具
<!-- from: skill-system, 2026-03-10 -->

---

## arch

- **.cursor/skills/**：存放 skill 文件，命名 spec-lite.{layer}-{name}/SKILL.md
<!-- from: skill-system, 2026-03-10 -->

---

## conventions

- **Command-Skill 声明**：command 头部使用 skills: [...] 声明依赖
<!-- from: skill-system, 2026-03-10 -->
```

## 质量检查点

- [ ] 包含 5 个标准节，顺序为 vision → personas → features → arch → conventions
- [ ] 每节之间有 `---` 分隔线
- [ ] 头部包含说明性引用块
- [ ] 初始状态每节仅含 `_（待沉淀）_` 占位符
- [ ] 已存在的文件不被覆盖（幂等性）
