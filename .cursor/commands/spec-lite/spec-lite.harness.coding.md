# spec-lite.harness.coding

skills: [spec-lite.resolve-feature, spec-lite.render-doc]

在目标仓的 `.cursor/` 下生成或迭代 skills、agents、rules 文件。读取 harness 文档（spec.md + repo-profile.md）与目标仓源码，生成高度贴合上下文的辅助编码配置。可反复调用，每次基于用户描述增量修改。

**产出位置约定：** 直接写入 `{target_repo}/.cursor/` 下三类子目录。文件统一以 `{harness-slug}` 为前缀命名，与手动创建的文件视觉可区分。不在 spec-one 内暂存副本。

## 上下文约束（严格执行）

**spec-one 内只允许读取：**

1. `docs/features/{harness-slug}/`（当前 harness 的全部文档）
2. `docs/constitutions/README.md`（如存在）

**目标仓内可读取：**

3. `{target_repo}` 下的任意代码文件（Agent 自行裁量，不设硬性文件数上限）
4. `{target_repo}/.cursor/` 下已有的 skills/agents/rules 文件

**严禁读取其他 feature 的 `docs/features/` 子目录。**
**严禁修改 `docs/constitutions/` 下的任何文件。**
**严禁触发 harness-analyzer 全量重扫。**

## 入口判断（Entry Guard）

**默认行为：直接执行，不打断用户。**

**必须引入确认的情况（仅以下两种）：**

1. **多 harness 且无法推断目标** → 列出所有 `harness-` 前缀 feature，提示选择
2. **任务估算超出单 Agent 上下文** → 提示拆分迭代

## 步骤

### 1. 确定当前 Harness（harness-slug）

在 `docs/features/` 下枚举目录名以 `harness-` 开头的直接子目录（忽略 `.gitkeep` 等非目录）。

| 情况 | 行为 |
|------|------|
| **0 个** | 报错并中止：`⚠️ 未找到 harness 上下文。请先运行 /spec-lite.harness.new。` |
| **1 个** | 自动选定，输出：`当前 harness：{harness-slug}` |
| **2 个及以上** | 列出每项及 README.md 首行描述；用户选择后继续 |

### 2. 前置检查

读取 `docs/features/{harness-slug}/spec.md`。**若不存在** → 报错并中止：

> ⚠️ 未找到 `docs/features/{harness-slug}/spec.md`。请先运行 `/spec-lite.harness.spec`。

### 3. 加载上下文

按顺序读取（只读）：

1. `docs/features/{harness-slug}/README.md`（问题目标与目标仓元数据）
2. `docs/features/{harness-slug}/spec.md`（目标、验收条件、排除项）
3. `docs/features/{harness-slug}/repo-profile.md`（如存在，静态扫描摘要）
4. `docs/constitutions/README.md`（如存在）

从 README.md 的 `target_repo` 字段提取目标仓绝对路径。**若路径不存在** → 报错：`⚠️ 目标仓路径 {target_repo} 不存在。`

### 4. 深度读取目标仓

基于 repo-profile 和 spec.md 目标，对 `{target_repo}` 选择性深读：

- 优先读取入口文件、核心模块、配置文件
- 读取 `{target_repo}/.cursor/` 下已有 skills/agents/rules（如存在），作为增量基线
- Agent 自行裁量范围，以生成贴合上下文的内容为准

### 5. 询问本次迭代目标

**若已捕获任务描述，跳过本步。**

首次调用（目标仓 `.cursor/` 下无本 harness 生成的文件）：
> 我已加载 harness `{harness-slug}` 的上下文。请描述要生成的内容，或说"开始"按 spec 全量生成。

迭代调用（已有本 harness 生成的文件）：
> 目标仓已有 harness 生成的文件。请描述本次修改或新增内容。

### 6. 推断产出文件集合

Agent 基于 spec.md 目标与验收条件，结合目标仓上下文，推断最佳产出集合。

**生成优先级：** skills > agents > rules。

**文件命名规则：**

| 类型 | 路径 | 说明 |
|------|------|------|
| skill | `{target_repo}/.cursor/skills/{harness-slug}/SKILL.md` | 一个目录含一个 SKILL.md |
| agent | `{target_repo}/.cursor/agents/{harness-slug}.md` | YAML frontmatter + 角色定义 |
| rule | `{target_repo}/.cursor/rules/{harness-slug}.md` | YAML frontmatter + 规则内容 |

需要多个同类型文件时，在 harness-slug 后追加语义后缀（如 `{harness-slug}-api.md`）。

### 7. 生成/修改文件

按 skill `render-doc` 加载对应模板生成内容：

| 文件类型 | doc_type |
|---------|----------|
| skill | `harness-skill` |
| agent | `harness-agent` |
| rule | `harness-rule` |

**写入策略：**

- **新文件**：按模板生成并写入
- **已有本 harness 文件**：基于用户迭代描述增量修改
- **已有手动文件**：可读取作为上下文，可修改以消除冲突或补充内容

### 8. 输出变更摘要

```
✅ 本次迭代完成

目标仓：{target_repo}
变更文件：
  - {文件路径}：{一句话描述变更}

是否继续迭代？（如需调整，描述修改内容；如完成，运行 /spec-lite.feature.merge）
```

## 边界条件

- **docs/features/{harness-slug}/ 不存在** → 报错，提示先运行 `harness.new`
- **spec.md 不存在** → 报错，提示先运行 `harness.spec`（强制前置，不降级）
- **target_repo 路径不存在** → 报错并中止
- **{target_repo}/.cursor/ 不存在** → 首次生成时自动创建所需子目录
- **用户手动修改了已生成文件** → 基于当前文件状态继续迭代
- **docs/constitutions/ 不存在** → 跳过，不报错
