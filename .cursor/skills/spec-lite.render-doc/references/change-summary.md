# change-summary

feature merge 步骤 2 中使用的变更摘要模板。基于代码变更和 feature 文档生成结构化摘要。

## 模板

```markdown
## 变更摘要：{slug}

**实现了什么：**
- {core_feature_1}
- {core_feature_2}

**修改的文件：**
- {file_path_1}：{one_line_description}
- {file_path_2}：{one_line_description}

**验收条件完成情况：**
- [x] {completed_criterion}
- [ ] {incomplete_criterion}
```

## 字段说明

| 字段 | 来源 | 规则 |
|------|------|------|
| `{slug}` | 当前 feature 的 slug | — |
| `{core_feature_N}` | 对代码变更的语义概括 | 用业务语言描述，不是文件名 |
| `{file_path_N}` | 本 feature 变更的代码文件 | 相对于**仓库工作区根**的路径；按 `docs/constitutions/` 的 `arch`/`conventions` 分层（如 `src/components/`、`src/hooks/`、`src/charts/`） |
| `{one_line_description}` | 对该文件变更的一句话描述 | 描述做了什么，不是怎么做的 |
| 验收条件 | `docs/features/{slug}/spec.md` | 若无 spec.md 则跳过此节 |

## 生成逻辑

### 信息来源

1. **本 feature 相关代码** — 以 git 状态与实际文件为准；路径遵循 `docs/constitutions/README.md` 中的分层约定，**禁止**假设仓库根 `feat/{slug}/` 或 `src/features/{slug}/`
2. **`docs/features/{slug}/README.md`** — 了解 feature 的目标描述
3. **`docs/features/{slug}/spec.md`**（若存在） — 对照验收条件

### 摘要原则

- **"实现了什么"** 用业务语言概括，面向人类读者，不是 git diff
- **"修改的文件"** 列出所有新增或修改的文件，每个配一句话说明
- **"验收条件"** 逐条标记完成状态；无 spec.md 时省略整节

## 示例

```markdown
## 变更摘要：skill-system

**实现了什么：**
- 创建 8 个 skill 文件，分 3 层（L1 工具 / L2 模板 / L3 交互）提供可复用的执行知识
- 重构 6 个 command 文件，引入 skills: 声明式头部，移除内联模板

**修改的文件：**
- .cursor/skills/spec-lite.util-slug-derivation/SKILL.md：slug 派生与校验工具
- .cursor/skills/spec-lite.util-feature-resolver/SKILL.md：feature 选择器工具
- .cursor/skills/spec-lite.tpl-feature-readme/SKILL.md：README 生成模板
- .cursor/commands/spec-lite.feature.new.md：引入 skills 声明，移除内联模板
- .cursor/rules/spec-lite.md：新增 skills 约定章节

**验收条件完成情况：**
- [x] .cursor/skills/ 下存在 8 个符合命名规范的 skill 文件
- [x] 6 个 command 文件包含 skills: 声明且内联模板已移除
- [x] command 仍保留完整的高层步骤流程
- [x] rules 文件包含 skills 约定说明
```

## 反例

```markdown
## 变更摘要：skill-system

**实现了什么：**
- 创建了 spec-lite.util-slug-derivation   ← 错误：罗列文件名不是业务语言
- 修改了 feature.new.md 的第 3-15 行              ← 错误：过于技术细节

**修改的文件：**
- 好多文件                                         ← 错误：必须逐一列出
```

## 质量检查点

- [ ] "实现了什么"用业务语言概括，非文件名罗列
- [ ] "修改的文件"逐一列出，每个含一句话描述
- [ ] 若有 spec.md，验收条件逐条标记完成状态
