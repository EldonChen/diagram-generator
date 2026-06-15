# spec-lite.feature.test

skills: [spec-lite.resolve-feature]

为当前 feature 生成单元测试、变更说明文档和用户验收指南。支持 `--all` 参数为整个项目生成单元测试。

## 参数

| 参数 | 说明 |
|------|------|
| `--all` | 忽略 feature 上下文，为整个项目的业务代码生成单元测试 |

## 模式判断

- 携带 `--all` → **全局模式**（仅执行步骤 5）
- 未携带 `--all` → **Feature 模式**（执行步骤 1-4）

---

## Feature 模式

### 1. 确定当前 Feature

按 skill `resolve-feature`（职责 A）的算法，确定当前操作的目标 feature。

### 2. 为增量代码生成单元测试

读取 `feat/{slug}/`（默认实现目录）中新增或修改的代码文件，为其生成单元测试：

- 测试文件放在 `feat/{slug}/` 对应测试目录（遵循项目现有测试约定）
- 若项目无测试约定，按语言惯例放置（`__tests__/`、`*_test.go`、`*.spec.ts` 等）
- 覆盖范围：公开接口、边界条件、错误路径
- 遵循 `docs/constitutions/README.md` 中的测试约定（如存在）

生成后输出：

```
✅ 已生成单元测试

测试文件：
  - {test_file_1}：覆盖 {被测模块}
  - {test_file_2}：覆盖 {被测模块}
```

### 3. 生成变更说明文档

在 `docs/features/{slug}/` 中创建 `changes.md`，从功能和架构两个层面说明主要变更：

```markdown
# 变更说明：{slug}

## 功能变更
- {功能点}：{用户可感知的行为变化}

## 架构变更
- {决策}：{设计动机与影响的模块}

## 影响范围
- 新增：{文件/模块列表}
- 修改：{文件/模块列表}
- 依赖变化：{新增/移除的依赖，或"无"}
```

**原则：**
- 面向功能和架构，不深入代码实现细节
- 功能变更描述用户可感知的行为；架构变更描述设计决策和模块关系
- 若 `docs/features/{slug}/changes.md` 已存在，**直接覆盖**

### 4. 生成用户验收指南

在 `docs/features/{slug}/` 中创建 `acceptance-guide.md`，为用户或 QA 提供可操作的验收步骤：

```markdown
# 验收指南：{slug}

## 前置条件
- {环境/数据/配置要求}

## 验收场景

### 场景 1：{场景名称}
**操作步骤：**
1. {具体操作}
2. {具体操作}

**预期结果：**
- {可观测的结果}

## 已知限制
- {当前版本的排除项或限制}
```

**原则：**
- 步骤具体、可操作，面向非技术用户
- 基于 `spec.md` 的验收条件生成（如存在），否则从 README.md 和代码推断
- 若 `docs/features/{slug}/acceptance-guide.md` 已存在，**直接覆盖**

### Feature 模式完成输出

```
✅ feature.test 完成：{slug}

生成内容：
  - 单元测试：{N} 个测试文件
  - docs/features/{slug}/changes.md
  - docs/features/{slug}/acceptance-guide.md

下一步：
  - 运行测试：{测试命令}
  - 继续编码：/spec-lite.feature.coding
  - 准备合并：/spec-lite.feature.merge
```

---

## 全局模式（--all）

### 5. 为整个项目生成单元测试

扫描项目源代码（排除 `docs/features/`、`docs/props/`、`docs/constitutions/`、`node_modules/`、`.git/` 等非业务目录），为缺少测试的文件生成单元测试。

1. 从 `docs/constitutions/README.md` 或现有测试文件推断测试框架和约定
2. 扫描业务代码文件，过滤已有测试覆盖的
3. 为未覆盖文件生成测试，放在项目现有测试目录结构中

完成后输出：

```
✅ 全局单元测试生成完成

新增测试文件：
  - {test_file}：覆盖 {模块}

统计：{N} 个文件已有测试 | {M} 个新增 | {K} 个跳过
```

## 上下文约束

**Feature 模式：**
- 只允许读取 `docs/features/{slug}/`、`feat/{slug}/`、`docs/constitutions/README.md`
- 严禁读取其他 feature 的 `docs/features/` 子目录
- 严禁修改 `docs/constitutions/`

**全局模式：**
- 可读取整个项目代码
- 严禁修改 `docs/constitutions/`

## 边界条件

- **Feature 模式无 open feature** → 报错，提示先运行 `feature.new`
- **feat/{slug}/ 不存在** → 报错，提示先运行 `feature.coding`（或在本仓库创建该目录并放入实现代码）
- **feat/{slug}/ 无增量代码** → 跳过测试生成，仍生成 changes.md 和 acceptance-guide.md
- **项目无测试框架** → Agent 按语言惯例选定框架并在输出中声明假定，**不**额外弹窗确认
- **`--all` 且无业务代码** → 输出提示，无需操作
