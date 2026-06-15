# spec-os.route-command

混合路由引擎：将用户自然语言意图映射到 spec-os / spec-lite 子命令。

## 输入

- `user_input`: 用户在 `/spec-os` 后附带的自然语言文本（可为空）
- `project_state`: 由 command 步骤 1 产出的项目状态快照

## 输出

- `route_result`: 包含 `target_command`、`confidence`（high/medium/low）、`hint`、`params`

## 路由策略：三级瀑布

```
用户输入 → Level 1: 关键字快速匹配
         → Level 2: LLM 语义理解（Level 1 无匹配时）
         → Level 3: 状态推荐引擎（用户输入为空，或 Level 1+2 均低置信度时）
```

---

## Level 1: 关键字匹配

对 `user_input` 执行大小写不敏感 + 中英文关键字扫描。命中任一关键字即返回 `confidence: high`。

| 关键字（任一命中） | 目标命令 | 内联提示 |
|-------------------|---------|---------|
| `init`, `初始化`, `setup`, `开始项目` | `spec-os.init` | 创建 constitutions + blueprints 目录 |
| `overview`, `产品设计`, `愿景`, `vision`, `personas`, `画像`, `系统边界` | `spec-os.design.overview` | 全局产品设计：vision / personas / 边界 |
| `tech`, `技术`, `架构`, `stack`, `选型`, `模块` | `spec-os.design.tech` | 技术栈 / 架构模式 / 模块边界 |
| `ux`, `交互`, `用户流`, `页面`, `wireframe`, `线框` | `spec-os.design.ux` | 用户流程 / 页面地图 |
| `deep`, `深入`, `纵深`, `深度分析` | `spec-os.design.deep` | 对指定方面进行深入分析（需附带 aspect） |
| `milestone`, `版本`, `规划`, `路线图`, `roadmap` | `spec-os.plan.milestone` | 版本规划 + 功能列表 + 依赖关系 |
| `pivot`, `方向变更`, `改方向`, `不做了`, `砍掉` | `spec-os.plan.milestone` | 触发方向变更流程（params: intent_type=pivot） |
| `suggest`, `建议`, `推荐`, `下一个`, `可以做什么`, `feature 发现` | `spec-os.plan.suggest` | 从 milestone 提取可并行启动的 feature |
| `feature`, `新功能`, `新需求`, `做一个` | `spec-lite.feature.new` | 开始一个新 feature |
| `coding`, `编码`, `写代码`, `实现`, `继续写` | `spec-lite.feature.coding` | 生成或迭代 feature 代码 |
| `spec`, `规格`, `需求文档`, `spec.md` | `spec-lite.feature.spec` | 生成 feature 规格文档 |
| `test`, `测试`, `单测`, `验收` | `spec-lite.feature.test` | 生成测试 + 变更说明 |
| `merge`, `合并`, `收尾`, `完成` | `spec-lite.feature.merge` | 完成 feature，生成知识提案 |
| `apply`, `沉淀`, `prop`, `知识` | `spec-lite.apply-prop` | 将提案写入 constitutions |
| `sync`, `同步`, `校准`, `文档同步` | `spec-lite.sync-doc` | 对比代码与文档差异 |
| `idea`, `灵感`, `想法`, `点子`, `记个想法`, `我有个idea` | `spec-os.idea` | 捕获并细化灵感，记录到 backlog |
| `help`, `帮助`, `命令列表`, `怎么用` | `spec-os.help` | 展示命令参考和推荐工作流 |

### 多命中消歧

若同时命中多条规则：
1. 取匹配关键字数最多的命令
2. 仍平局 → 优先 spec-os 命令（设计/规划优先于实现）
3. 仍平局 → 降级为 `confidence: medium`，列出候选供用户选择

---

## Level 2: LLM 语义理解

Level 1 无匹配时，AI 基于以下判断框架推理用户意图：

| 意图信号 | 目标命令 |
|---------|---------|
| 描述了一个产品想法、想解决什么问题 | `spec-os.design.overview`（将用户文本作为产品描述传入） |
| 提到具体技术方案或选型疑问 | `spec-os.design.tech` |
| 描述了一个具体功能点 | `spec-lite.feature.new`（将用户文本作为 feature 描述传入） |
| 表达"接下来做什么"、"项目进展" | Level 3 状态推荐引擎 |
| 完全无法判断 | Level 3 状态推荐引擎 |

LLM 路由输出 `confidence: medium`，除非意图非常明确（如完整的产品描述）则可为 `confidence: high`。

---

## Level 3: 状态推荐引擎

基于 `project_state` 推断项目所处阶段，给出下一步建议。

### 状态决策树

按优先级**从高到低**评估，首个命中即返回：

```
1. docs/constitutions/ 不存在
   → spec-os.init
   → "项目尚未初始化"

2. constitutions/README.md ## vision 仅含占位符
   → spec-os.design.overview
   → "已初始化，但缺少产品愿景"

3. docs/blueprints/overview/ 不存在
   → spec-os.design.overview
   → "有基础文档，但尚未做全局产品设计"

4. docs/blueprints/tech/ 不存在 且 constitutions ## arch 仅含占位符
   → spec-os.design.tech
   → "产品设计已完成，建议进行技术架构设计"

5. docs/blueprints/milestones/ 不存在 或 无 active milestone
   → spec-os.plan.milestone
   → "设计已就绪，建议规划版本"

6. 有 active milestone 且 docs/features/ 为空（无活跃 feature）
   → spec-os.plan.suggest
   → "有版本规划，建议获取可启动的 feature 列表"

7. docs/features/ 有活跃 feature
   → spec-lite.feature.coding
   → "有进行中的 feature: {slug}，建议继续编码"

8. docs/props/ 有待处理提案
   → spec-lite.apply-prop
   → "有 {n} 个知识提案待沉淀"

9. 以上均不命中（项目状态健康，所有流程已走完）
   → spec-os.plan.suggest
   → "项目状态良好，建议查看是否有新 feature 可启动"
```

Level 3 输出 `confidence: low`（推荐性质，非用户明确意图）。

---

## 输出格式

### confidence: high

```
→ 路由到 `{target_command}`
💡 {hint}
```

直接执行目标命令，不询问确认。将 `user_input` 中排除关键字后的剩余文本作为 `params` 传入。

### confidence: medium

```
🤔 识别到可能的意图，建议执行：

  /{target_command}  — {hint}

是否执行？或输入其他命令。
```

等待用户确认后执行。

### confidence: low（状态推荐）

```
📍 当前项目状态

{state_summary}

💡 建议下一步：

  /{target_command}  — {hint}

也可以直接输入你想做的事，或运行 /spec-os.help 查看所有命令。
```

展示状态摘要 + 推荐，等待用户选择。

---

## 质量检查点

- [ ] Level 1 关键字表覆盖所有已注册命令
- [ ] 多命中时有明确消歧规则
- [ ] Level 2 不发明不存在的命令
- [ ] Level 3 决策树覆盖从全新项目到成熟项目的全生命周期
- [ ] 输出格式区分三种置信度，交互方式不同
- [ ] params 正确传递用户文本到目标命令
