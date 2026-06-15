# spec-lite.feature.merge

skills: [spec-lite.resolve-feature, spec-lite.render-doc, spec-lite.guide-git]

完成 feature 开发后的收尾操作：生成变更摘要、创建知识提案（prop）、清理 docs/features/ 文档，输出 git 操作指引。

## 上下文约束

**只读取以下内容：**
- `docs/features/{slug}/`（当前 feature 的全部文档）

**严禁修改 `docs/constitutions/`。**  
**不执行任何 git 命令，只输出操作指引。**

## 步骤

### 1. 确定当前 Feature

按 skill `resolve-feature`（职责 A）的算法，确定当前操作的目标 feature。

### 2. 生成变更摘要

按 skill `render-doc`（doc_type: change-summary）的模板，读取代码和 feature 文档，生成变更摘要。

展示摘要，不等待确认，直接进入下一步。

### 3. 生成 Prop 草稿

按 skill `render-doc`（doc_type: prop）的模板和目标节推断规则，生成 `docs/props/{slug}.md` 草稿。

展示草稿，不等待确认，直接进入下一步。

### 4. 确认执行

用一次 AskQuestion 收集所有需要用户决策的事项：

- **删除 docs/features/{slug}/**：始终包含，列出将被删除的文件清单
- **覆盖 docs/props/{slug}.md**：仅当该文件已存在时追加此选项

示例（prop 文件不存在时）：

```
以下操作需要你的确认：

1. 删除 docs/features/{slug}/（含 README.md、spec.md 等）

确认执行？（yes/no）
```

示例（prop 文件已存在时）：

```
以下操作需要你的确认：

1. 删除 docs/features/{slug}/（含 README.md、spec.md 等）
2. 覆盖已有的 docs/props/{slug}.md

确认执行？（yes/no）
```

等待用户输入 **yes** 后执行删除和写入。输入其他内容则中止，保留现状。

### 5. 执行删除与写入

用户确认后：
1. 删除 `docs/features/{slug}/` 目录
2. 将 prop 草稿写入 `docs/props/{slug}.md`

### 6. 输出 Git 操作指引

按 skill `guide-git` 场景 2 的模板，输出合并到主干、删除 feature 分支及**可选**清理本地 `feat/{slug}/` 目录的指引。

## 边界条件

- **docs/features/{slug}/ 不存在** → 报错，feature 已经是 merged 状态
- **用户回答 no** → 中止全部操作，保留现状，不删除也不写入 prop
