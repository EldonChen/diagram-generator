# spec-lite.harness.new

skills: [spec-lite.harness-analyzer, spec-lite.render-doc, spec-lite.resolve-feature, spec-lite.guide-git]

新建一个 harness：澄清问题目标 → 识别目标仓 → 全量静态扫描 → 落盘到 `docs/features/{harness-slug}/`，为后续 harness 子命令建立持久化仓库上下文基座。

## 步骤

### 1. 获取问题目标

询问用户：

> 请用一句话描述：你想用这个 harness 解决什么问题？
> （例如："了解这个仓库的技术栈以便接手维护"、"为 my-project 生成 feature 规格"）

若描述为空，重新询问。

### 2. 需求澄清

针对问题目标的模糊点，通过 AskQuestion 工具发起 1-2 轮结构化选择题，聚焦于：
- 分析深度与目标仓类型（外部仓库 vs. 当前工作区）
- 后续用途（harness.spec 生成规格 / harness.coding 辅助编码）

**结束条件：** 关键决策点已明确，或用户说"够了"/"开始"跳过。

**禁止：** 在本步骤执行扫描或创建任何文件。

### 3. 识别目标仓路径

**若用户在步骤 2 已明确提供路径：** 直接使用。

**若未提供，检测当前工作区（cwd）：**

按 skill `harness-analyzer` Phase 2 的 monorepo 检测规则判断：
- **非 monorepo** → target_path = cwd，不询问用户
- **monorepo / 多仓** → 通过 AskQuestion 列出所有检测到的子仓（路径 + 简要描述），等待用户选择

### 4. 派生 Slug

从问题目标提取关键词（规则同 skill `resolve-feature` 职责 B），强制加 `harness-` 前缀：

```
harness-{kebab-case描述}
```

对 `docs/features/` 执行唯一性检查，冲突时自动追加 `-2`、`-3`。无需向用户确认。

### 5. 调用 harness-analyzer

按 skill `harness-analyzer` 的 5 个 Phase 对 target_path 执行全量静态扫描。

**落盘路径覆盖（重要）：** repo-profile.md 写入 `docs/features/{harness-slug}/repo-profile.md`，
而非 skill 默认的 `{target_path}/.harness/repo-profile.md`。**目标仓不写入任何文件。**

**Phase 优先级（基于问题目标）：**

| 问题目标关注点 | Phase 优先级调整 |
|---|---|
| 技术栈 / 依赖 | Phase 3 深度优先（读取全部 manifest） |
| 入口点 / 架构 | Phase 4–5 深度优先 |
| 无特殊关注 | 5 个 Phase 均衡执行 |

### 6. 创建 README.md

按 skill `render-doc`（doc_type: `harness-readme`）的模板，**直接写入**
`docs/features/{harness-slug}/README.md`，无需确认。

### 7. 输出摘要与分支指引

完成后输出：

```
✅ Harness `{harness-slug}` 已创建

目标仓：{target_path}（{depth_hint}）
技术栈：{top-3 tech_stack，格式：Name@version，逗号分隔}
生成文件：
  - docs/features/{harness-slug}/README.md
  - docs/features/{harness-slug}/repo-profile.md

执行以下命令创建 harness 分支：
  git checkout -b feat/{harness-slug}

下一步：
  运行 /spec-lite.harness.spec 生成针对该仓的详细规格
  或运行 /spec-lite.harness.coding 直接开始辅助编码
```

## 边界条件

- **target_path 不存在** → 报错：`⚠️ 路径 {path} 不存在，请提供有效的目标仓路径。`
- **docs/features/ 不存在** → 报错，提示先运行 `/spec-lite.init`
- **harness-analyzer 无法识别任何技术栈** → 仍完成落盘，摘要中标注 `技术栈：未能识别（见 repo-profile.md）`
- **Git 仓库无 commit** → 追加警告：`⚠️ 当前仓库没有任何 commit，请先 commit 后再执行分支命令。`
