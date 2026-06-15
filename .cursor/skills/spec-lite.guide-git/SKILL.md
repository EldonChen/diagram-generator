# spec-lite.guide-git

Git 分支管理操作指引模板。spec-lite 不自动执行 git 命令，只输出操作指引供用户手动执行。

## 安全规则（强制）

1. **不自动执行**：AI 不得通过 Shell 工具执行任何 git 命令，除非用户明确要求
2. **只输出指引**：所有 git 操作以文本形式输出，由用户复制执行
3. **不假设默认分支名**：指引中统一写 `main`；若仓库使用 `master` 或其它默认分支，由用户在执行命令时自行替换

## 场景 1：feature.new — 分支与工作区

在 `spec-lite.feature.new` 完成 feature 文档创建后使用。spec-lite **以「单克隆 + feature 分支」为默认心智模型**，**不**要求使用 `git worktree`；若团队用 worktree 或多克隆并行，可照同一分支名与目录约定自行映射。

**工作区约定（与 command 一致）：**

- 在**当前仓库克隆**上执行：`git checkout -b feat/{slug}`（或切换到已存在的同名分支）
- 实现代码按 `docs/constitutions/` 中的 `arch` 分层写入（如 `src/components/`、`src/domain/`、`src/charts/`）；Git 分支名仍为 `feat/{slug}`
- 文档始终在 `docs/features/{slug}/`，由 feature.* 命令维护

### 输出模板

```
✅ Feature `{slug}` 已创建

执行以下命令创建 feature 分支：

  git checkout -b feat/{slug}

下一步：
{next_step}
```

### 变量说明

| 变量 | 来源 |
|------|------|
| `{slug}` | 当前 feature 的 slug |
| `{next_step}` | 由 complexity 决定：simple → `运行 /spec-lite.feature.coding`，complex → `运行 /spec-lite.feature.spec` |

### 示例

```
✅ Feature `skill-system` 已创建

执行以下命令创建 feature 分支：

  git checkout -b feat/skill-system

下一步：
运行 /spec-lite.feature.spec
```

### 边界条件

- **Git 仓库无 commit** → 追加警告：`⚠️ 当前仓库没有任何 commit，请先 commit 后再执行上方命令。`
- **同名分支已存在** → 追加警告：`⚠️ 分支 feat/{slug} 已存在。请用 git checkout feat/{slug} 切换到该分支，或选择其他 slug。`

## 场景 2：feature.merge — 合并、删分支与可选清理目录

在 `spec-lite.feature.merge` 完成 prop 生成和 feature 文档清理后使用。

### 输出模板

```
✅ Feature `{slug}` merge 准备完成

请执行以下 git 命令完成合并：

  # 切换到默认分支（下文以 main 为例；若为 master 请替换）
  git checkout main

  # 合并 feature 分支
  git merge feat/{slug}

  # 删除已合并的 feature 分支（可选）
  git branch -d feat/{slug}

  # （可选）若曾在仓库内使用 feat/{slug}/ 作为实现目录且不再需要，可手动删除
  # rm -rf feat/{slug}

docs/props/{slug}.md 已创建，待后续运行 /spec-lite.apply-prop 沉淀到 docs/constitutions/。
```

### 示例

```
✅ Feature `skill-system` merge 准备完成

请执行以下 git 命令完成合并：

  # 切换到主分支
  git checkout main

  # 合并 feature 分支
  git merge feat/skill-system

  # 删除已合并的 feature 分支（可选）
  git branch -d feat/skill-system

  # rm -rf feat/skill-system

docs/props/skill-system.md 已创建，待后续运行 /spec-lite.apply-prop 沉淀到 docs/constitutions/。
```

### 边界条件

- **默认分支不是 main** → 模板已注明由用户将 `checkout`/`merge` 目标替换为实际默认分支名

## 反例

```
# 不要这样做

git checkout -b feat/skill-system   ← 错误：AI 直接执行了 git 命令
                                        应该只输出文本指引

✅ Feature merge 完成，代码已自动合并  ← 错误：AI 不应声称已完成 git 操作
                                         应该明确标注"请执行以下命令"
```

## 质量检查点

- [ ] 所有 git 命令以文本形式输出，未通过 Shell 执行
- [ ] slug 替换正确，无遗漏的 `{slug}` 占位符
- [ ] 包含清晰的步骤注释（# 切换到主分支 等）
- [ ] 边界条件已检查并在必要时输出警告
- [ ] 明确告知用户"下一步"操作
