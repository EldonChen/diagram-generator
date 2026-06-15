# spec-lite.init

skills: [spec-lite.render-doc]

初始化 spec-lite 工作流。在当前项目中创建三层目录结构，生成 `docs/constitutions/README.md` 模板。

## 步骤

### 1. 检查 Git 状态

运行 `git status` 确认当前目录是 git 仓库。若不是，输出：

> ⚠️ 当前目录不是 git 仓库。建议先运行 `git init` 并完成首次 commit，以便使用 `feature.new` 给出的分支与工作区指引；未初始化时仍可创建文档目录。

不中断流程，继续创建目录。

### 2. 检查并创建三层目录

依次检查 `docs/constitutions/`、`docs/features/`、`docs/props/` 是否存在：

- 若目录**不存在** → 创建目录
- 若目录**已存在** → 跳过，不报错，不修改

### 3. 检查并创建 docs/constitutions/README.md

- 若 `docs/constitutions/README.md` **不存在** → 按 skill `render-doc`（doc_type: constitution）中的模板创建
- 若文件**已存在** → 跳过，输出提示，不覆盖

### 4. 创建 .gitkeep

若 `docs/features/` 或 `docs/props/` 为空目录，创建 `.gitkeep` 文件以确保 git 能追踪。

### 5. 输出完成信息

```
✅ spec-lite 初始化完成

目录结构：
  docs/constitutions/README.md  ← 知识沉淀层
  docs/features/                ← 进行中的 feature 文档
  docs/props/                   ← 待处理的知识提案

下一步：运行 /spec-lite.feature.new 开始你的第一个 feature。
```

## 幂等性保证

本命令可安全重复执行：已存在的目录和文件不会被修改或覆盖。
