# spec-lite.sync-doc

skills: [spec-lite.sync-doc]

全局对比当前代码与文档（尤其是 `docs/constitutions/`，入口为 `README.md`，索引模式下含各主题子文件）的一致性，并在安全前提下以"代码为真相"同步文档内容（sync-doc）。

## 上下文与权限约束

- **只读范围（差异分析阶段）**：
  - 整个代码仓库中的代码文件（排除 `docs/`、`.cursor/` 等明显非代码目录，具体由子 agent 控制）。
  - `docs/constitutions/README.md`；若该文件仅为索引（链向各主题子文件），则须同时读取 `docs/constitutions/*.md` 中的实质章节参与对比。
- **写入范围（同步阶段）**：
  - 仅当满足前置条件（`docs/props/` 为空）且用户明确确认后，才允许**直接修改** constitutions 中与低风险项对应的局部文本（`README.md` 或具体子文件，依 `docLocation` 而定），不得改写索引结构或增删子文件链接。
- **与既有规则的关系**：
  - 保持 `docs/props/` → `docs/constitutions/` 的常规沉淀路径（通过 `/spec-lite.apply-prop`）。
  - 本命令在 `docs/props/` 为空时，作为一个**特例入口**直接修正文档中的明显过时信息。

## 步骤

### 1. 前置安全检查

1. 检查 `docs/props/` 目录下是否存在任何 `.md` 文件：
   - **若存在**：
     - 输出：
       - `⚠️ 检测到未合入的 props（docs/props/*.md）。`
       - `请先运行 /spec-lite.apply-prop 处理这些提案后，再执行 /spec-lite.sync-doc。`
     - 终止本次命令，不做任何进一步操作。
   - **若不存在**：继续。
2. 检查 `docs/constitutions/README.md` 是否存在：
   - **不存在** → 提示用户先运行 `/spec-lite.init` 初始化文档结构，然后结束。
   - **存在** → 继续。

### 2. 调用子 agent 执行差异分析

调用子 agent `spec-lite.diff-code-and-docs`，以只读方式扫描代码与文档：

- **输入参数建议**：
  - `docPath`: 主入口 `docs/constitutions/README.md`（子 agent 须自行判断是否索引格式，并在索引模式下展开读取链接子文件）
  - `codeRoots`: 仓库根目录（由子 agent 自行排除 `docs/`、`.cursor/`、`node_modules/` 等目录）
  - `mode`: `"docFromCode"`
  - `strategy`: 参考 skill `sync-doc` 中定义的低/高风险判定规则
- **预期输出结构（供命令消费）**：
  - `summary`：整体统计信息（差异总数、低/高风险数量等）
  - `items[]`：每个差异项至少包含：
    - `id`: 差异项唯一标识
    - `type`: 差异类型（如 `api-signature` / `config-flag` / `arch-principle` / `naming-convention` 等）
    - `riskLevel`: `low` / `high`（由子 agent + strategy 决定）
    - `docLocation`: 在 constitutions 中的大致定位信息（文件路径 + 章节 + 若干行上下文）
    - `docExcerpt`: 原始文档片段
    - `codeExcerpt`: 相关代码片段或结构化描述
    - `suggestedDocPatch`: 针对文档的建议修改（可为语义描述或近似 diff）

### 3. 按风险级别组织差异报告

1. 使用 skill `sync-doc` 将子 agent 返回的差异结果渲染为 Markdown 报告，分为：
   - **低风险差异（可考虑自动同步）**
   - **高风险差异（仅报告，不自动改动）**
2. 报告内容至少包括：
   - 总体统计（低/高风险数量）
   - 每类差异的简要列表（包含 `id`、`type`、简短说明）
   - 若干代表性 diff 示例（含 `docExcerpt` / `codeExcerpt` / `suggestedDocPatch`）

命令应先输出该报告全文，供用户复制或另存。

### 4. 提供安全同步选项（低风险项）

在报告输出后，针对**低风险差异**提供一次性批量同步选项：

1. 若 `summary.lowRiskCount == 0`：
   - 输出：`未检测到可自动同步的低风险差异。本次仅输出差异报告。`
   - 结束命令。
2. 若存在低风险差异：
   - 向用户说明自动同步的边界：
     - 仅修改 constitutions 中与低风险项对应的局部文本（由 `docLocation` 指向的具体 `.md` 文件）。
     - 不会改动任何代码文件。
     - 不会改动高风险差异对应的段落。
   - 输出拟进行的修改预览（可分条展示，每条至少包含 `id`、相关章节标题、简短说明）。
   - 询问用户确认：
     - 文案示例：
       - `是否应用上述 {N} 条低风险同步到 docs/constitutions/ 对应文件？（yes/no）`

### 5. 应用文档同步（可选）

仅在用户明确回答 `yes` 时：

1. 根据 `items[]` 中标记为低风险的差异以及其 `suggestedDocPatch`，在内存中构造对目标 constitutions 文件（可为 `README.md` 或某子文件）的修改方案。
2. 写入更新后的对应文件。
3. 输出最终结果摘要：
   - 已应用的差异编号列表（按 `id` 展示）。
   - 仍需人工处理的高风险差异数量，并建议后续处理方式：
     - 例如：`为某类大改动新开 feature`、`手动编辑文档并通过 feature.merge → props.apply 流程沉淀` 等。

若用户回答 `no` 或其他内容：

- 不进行任何写入操作，仅保留报告输出。

## 边界条件

- `docs/props/` 中有未处理的 `.md`：
  - 必须中止命令执行，不做任何差异分析或文档写入。
- `docs/constitutions/README.md` 不存在：
  - 提示先运行 `/spec-lite.init`，然后结束。
- 子 agent 未能返回结构化结果或执行失败：
  - 输出错误信息与可能原因（如代码体量过大、扫描超时等），建议用户缩小范围或稍后重试。
- 若用户多次运行 `/spec-lite.sync-doc`：
  - 每次都从当前代码与当前文档状态重新分析，不假设两次运行之间没有手动改动。

## 与子 agent 的关系

- 本命令负责：
  - 前置检查（docs/props/ 空 / docs/constitutions/ 存在）。
  - 调用 `spec-lite.diff-code-and-docs` 并消费其结果。
  - 输出人类可读的差异报告。
  - 在用户确认后，对 constitutions 目标文件执行有限的自动同步。
- 子 agent `spec-lite.diff-code-and-docs` 负责：
  - 在给定的代码与文档范围内执行高质量的差异分析。
  - 根据 `sync-doc` 的规则为每个差异项标记风险等级与类型。
  - 返回可被本命令直接消费的结构化结果。

