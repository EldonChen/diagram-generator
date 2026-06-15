# spec-lite.harness.spec

skills: [spec-lite.resolve-feature, spec-lite.render-doc, spec-lite.interview-spec]

为 harness 上下文生成轻量规格文档（`docs/features/{harness-slug}/spec.md`）。流程与 `spec-lite.feature.spec` 同构，但 **仅**针对名称以 `harness-` 开头的 feature 目录；落盘使用 `doc_type: harness-spec`（见 `spec-lite.render-doc` → `references/harness-spec.md`）。可选参阅 **harness-readme** 模板：`spec-lite/skills/spec-lite.render-doc/references/harness-readme.md`（理解 README 字段含义，非必读全文）。

## 步骤

### 1. 确定当前 Harness（harness-slug）

在 `docs/features/` 下枚举**直接子目录**中、目录名以 **`harness-`** 前缀开头的项（忽略 `.gitkeep` 等非目录）。

| 情况 | 行为 |
|------|------|
| **0 个** | 报错并中止：`⚠️ 未找到 harness 上下文。请先运行 /spec-lite.harness.new。` |
| **1 个** | 自动选定该目录名为 `{harness-slug}`，并输出确认：`当前 harness：{harness-slug}` |
| **2 个及以上** | 列出每项及 `docs/features/{slug}/README.md` 中 `# Feature:` 或首行描述；用户输入序号后得到 `{harness-slug}` |

**不**对非 `harness-` 前缀的目录使用本命令（与 `resolve-feature` 全量列表区分：此处为前缀过滤后的子集）。

### 2. 读取上下文

**必读：**

- `docs/features/{harness-slug}/README.md`（harness 问题目标与元数据）
- `docs/constitutions/README.md`（如存在）

**可选（若存在则读取）：**

- `docs/features/{harness-slug}/repo-profile.md`（静态扫描摘要）

**严禁读取其他 feature 的 `docs/features/` 子目录**（当前 `{harness-slug}` 除外）。

**轻量补读（可选）：** 当 README/repo-profile 不足以支撑追问时，可对**目标仓**追加只读文件以补全上下文。**不在此命令中写死路径白名单**；由 Agent **自行裁量**选择最少必要文件，并自持约束：例如单次会话**最多额外 5 个文件**、单文件**建议 ≤400 行**（超出则摘要或跳过）。**禁止**在本命令中触发 `harness-analyzer` **全量** Phase 重扫；与 `harness.new` 边界分明。

### 3. 需求深化追问

按 skill `interview-spec` 的策略，围绕 README 中的模糊点进行多轮结构化追问；并**显式覆盖 harness 维度**（融入选择题与决策记录，不必单独成章）：

- **产出文件集合**：相对 `docs/features/{harness-slug}/` 与目标仓，规格要约束哪些落盘物 / 引用关系
- **冲突策略**：与既有 `repo-profile`、README 或其它文档冲突时的优先规则
- **刷新语义**：再次运行本命令时，哪些内容以本轮追问为准、`spec.md` 是否整体覆盖

**执行方式：**

- 通过 AskQuestion 工具以结构化选择题与用户对齐
- 每轮题量：初期广覆盖（3-5 题），后期收敛（1-2 题）
- Agent 自判终止：目标、验收条件、排除项三维度及上述 harness 维度无高影响缺口时停止

追问收集的决策保留在内存中，作为步骤 4 的输入。

### 4. 生成并写入 spec.md

按 skill `render-doc`（**doc_type: harness-spec**）的模板和约束，结合步骤 3 的决策，**直接写入** `docs/features/{harness-slug}/spec.md`。

若已存在 `spec.md`，**直接覆盖**（以本轮追问与模板为准）；用户需保留旧版时请自行在仓库中备份。

**禁止：** 展示全文后等待「是否确认」类交互；**禁止：** 询问是否覆盖。

### 5. 输出下一步

```
✅ docs/features/{harness-slug}/spec.md 已写入（{行数} 行）

下一步：运行 /spec-lite.harness.coding 开始辅助编码。
```

如需继续细化需求，可再次运行本命令刷新 spec.md。

## 边界条件

- **本命令不实现** `spec-lite.harness.coding` / `spec-lite.harness.merge` 的行为（仅提示下一步）。
- **禁止**在本命令执行路径中运行 `harness-analyzer` 全量扫描；仅允许步骤 2 所述有限文件只读。
