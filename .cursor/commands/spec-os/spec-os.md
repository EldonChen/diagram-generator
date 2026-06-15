# spec-os

skills: [spec-os.route-command]

智能入口命令。扫描项目状态，将自然语言意图路由到 spec-os / spec-lite 子命令。

## 用法

- `/spec-os` — 无参数：展示项目状态摘要 + 推荐下一步
- `/spec-os <自然语言>` — 有参数：路由到匹配的子命令

## 步骤

### 1. 深度状态扫描

依次执行以下检测，组装 `project_state` 快照：

**1a. 目录存在性**

| 检测项 | 方法 |
|--------|------|
| `docs/constitutions/` | 目录是否存在 |
| `docs/constitutions/README.md` | 文件是否存在 |
| `docs/blueprints/` | 目录是否存在 |
| `docs/blueprints/overview/` | 目录是否存在 |
| `docs/blueprints/tech/` | 目录是否存在 |
| `docs/blueprints/milestones/` | 目录是否存在 |
| `docs/features/` | 目录是否存在 |
| `docs/props/` | 目录是否存在 |

**1b. 内容检测**

| 检测项 | 方法 |
|--------|------|
| constitutions.vision | 读取 README.md，`## vision` 节是否仅含 `_（待沉淀）_` |
| constitutions.personas | 同上，`## personas` 节 |
| constitutions.features | 同上，`## features` 节 |
| constitutions.arch | 同上，`## arch` 节 |
| active_milestone | 扫描 `docs/blueprints/milestones/*.md`，查找 `status: active` |
| milestone_progress | 从 active milestone 的功能列表统计 done/total |
| active_features | 列出 `docs/features/` 下所有子目录名 |
| pending_props | 列出 `docs/props/` 下所有 `.md` 文件（排除 `.gitkeep`） |
| pending_gaps | 检查 `docs/blueprints/.gaps/` 是否有文件 |

**1c. Git 状态**

| 检测项 | 方法 |
|--------|------|
| git_clean | `git status --porcelain` 输出是否为空 |
| active_worktrees | `git worktree list` 中非主 worktree 的条目 |

### 2. 路由决策

按 skill `spec-os.route-command` 的三级瀑布执行路由：

- **用户有输入** → Level 1（关键字）→ Level 2（LLM 语义）→ Level 3（状态推荐）
- **用户无输入** → 直接进入 Level 3（状态推荐）

### 3. 按置信度输出

#### confidence: high — 直接执行

读取并执行目标命令文件，将 `params` 作为命令参数传入。输出开头附带一行路由提示：

```
→ 路由到 /{target_command}
💡 {hint}

---
{目标命令的正常执行输出}
```

#### confidence: medium — 确认后执行

使用 AskQuestion 展示路由建议：

```
prompt: "识别到可能的意图：{hint}。是否执行？"
options:
  - "执行 /{target_command}"
  - "查看所有命令（/spec-os.help）"
  - "我想做别的（请描述）"
```

- 用户确认 → 读取并执行目标命令
- 查看所有命令 → 执行 `spec-os.help`
- 做别的 → 等待用户重新输入

#### confidence: low — 状态摘要 + 推荐

输出项目状态摘要和推荐：

```
📍 当前项目状态

{phase_label}

| 维度 | 状态 |
|------|------|
| 文档基础 | {constitutions_status} |
| 产品设计 | {overview_status} |
| 技术架构 | {tech_status} |
| 版本规划 | {milestone_status} |
| 活跃 Feature | {features_status} |
| 知识提案 | {props_status} |
| Git | {git_status} |

💡 建议下一步：

  /{target_command}  — {hint}

也可以直接描述你想做的事，或运行 /spec-os.help 查看所有命令。
```

**phase_label 规则：**

| 项目阶段 | 标签 |
|---------|------|
| 未初始化 | 🌱 项目尚未初始化 |
| 已初始化，设计阶段 | 🎨 设计阶段 |
| 设计完成，规划阶段 | 📋 规划阶段 |
| 有 milestone，开发阶段 | 🔨 开发阶段 |
| 有待沉淀提案 | 📦 沉淀阶段 |
| 全部完成 | ✅ 里程碑进展良好 |

**状态值规则：**

| 维度 | 有 | 无/空 |
|------|-----|------|
| 文档基础 | ✅ constitutions + blueprints 已创建 | ❌ 未初始化 |
| 产品设计 | ✅ overview 已完成 | ⬜ 待设计 |
| 技术架构 | ✅ tech 已完成 | ⬜ 待设计 |
| 版本规划 | ✅ {version}（{done}/{total} 完成） | ⬜ 无 milestone |
| 活跃 Feature | 🔄 {slug1}, {slug2}... | ⬜ 无 |
| 知识提案 | 📄 {n} 个待处理 | ⬜ 无 |
| Git | ✅ 工作区干净 / ⚠️ 有未提交变更 | — |

## 边界条件

| 情况 | 处理 |
|------|------|
| 用户输入就是某个完整命令名（如"init"或"plan.milestone"） | Level 1 直接命中，confidence: high |
| 用户输入包含产品描述（如"我想做一个番茄钟"） | Level 2 路由到 `design.overview`，将描述作为参数传入 |
| 用户输入包含 feature 描述（如"给登录页加验证码"） | Level 2 路由到 `spec-lite.feature.new`，将描述作为参数传入 |
| 多个 active milestone | 使用最近创建的 |
| docs/ 目录完全不存在 | 等同"未初始化"，推荐 `spec-os.init` |
| Git 仓库不存在 | git 状态标记为"非 git 仓库"，不影响路由 |
