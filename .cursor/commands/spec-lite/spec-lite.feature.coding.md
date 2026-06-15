# spec-lite.feature.coding

skills: [spec-lite.resolve-feature]

## 上下文约束（严格执行）

在整个命令执行期间，**只允许读取以下内容：**

1. `docs/features/{slug}/`（当前 feature 的全部文档）
2. `docs/constitutions/README.md`（如存在）

**严禁修改 `docs/constitutions/` 下的任何文件。**

## 入口判断（Entry Guard）

在执行步骤 1 之前，Agent 按以下规则决定是否需要暂停等待用户输入。

**默认行为：直接执行，不打断用户。** 适用场景：
- 用户调用命令时已附带任务描述
- `docs/features/` 下只有 1 个 open feature 且任务范围明确

**必须引入确认的情况（仅以下两种，其余一律直接进入步骤 1）：**

1. **多 feature 且无法推断目标**  
   `docs/features/` 下存在 2 个及以上 open feature，且命令参数、当前分支名、最近编辑文件等上下文均无法确定目标 feature  
   → 列出所有 open feature，提示用户选择，选定后继续执行步骤 1

2. **任务估算超出单 Agent 上下文**  
   Agent 根据任务描述判断：需修改 5 个以上独立文件，或横跨 3 个以上模块  
   → 提示用户确认是否预先拆分为多次迭代，待用户确认后继续

## 步骤

### 1. 确定当前 Feature

按 skill `resolve-feature`（职责 A）的算法，确定当前操作的目标 feature。

### 2. 加载上下文

按顺序读取（只读，不修改）：
1. `docs/features/{slug}/README.md`（feature 目标）
2. `docs/features/{slug}/spec.md`（如存在，验收条件和排除项）
3. `docs/constitutions/README.md`（如存在，了解现有架构约定和命名规范）

### 3. 询问本次迭代目标

**若入口判断阶段已捕获到任务描述，跳过本步，直接进入步骤 4。**

若是首次调用（无已捕获描述）：
> 我已加载 feature `{slug}` 的上下文。请描述本次要实现的具体内容，或直接说"开始"按照 spec 全量实现。

### 4. 生成/修改代码

- 遵循 `docs/constitutions/README.md` 中的 `arch` 和 `conventions` 约定（如存在）
- 遵循 `docs/features/{slug}/spec.md` 中的验收条件（如存在）

### 5. 输出变更摘要

完成后输出：

```
✅ 本次迭代完成

变更文件：
  - {文件路径}：{一句话描述变更}

是否继续迭代？（如需调整，描述修改内容；如完成，运行 /spec-lite.feature.merge）
```

## 边界条件

- **docs/features/{slug}/ 不存在** → 报错，提示先运行 `feature.new`
- **`feat/{slug}/` 目录不存在** → 于首次编码时在仓库根下**创建** `feat/{slug}/` 再写入代码，并在变更摘要中说明；**禁止**要求用户执行 `git worktree add`
- **用户手动修改了代码** → 基于当前文件状态继续迭代，不假设代码与上次输出一致
- **docs/constitutions/ 不存在** → 跳过，不报错
