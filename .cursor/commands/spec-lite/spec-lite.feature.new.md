# spec-lite.feature.new

skills: [spec-lite.resolve-feature, spec-lite.render-doc, spec-lite.guide-git]

开始一个新 feature。接收一句话描述，派生唯一 slug，创建 `docs/features/{slug}/` 文档目录，并输出分支管理指引。

## 步骤

### 1. 获取 Feature 描述

询问用户：

> 请用一句话描述这个 feature 要实现什么？

若描述为空，重新询问。

### 2. 需求澄清

针对用户一句话描述中的模糊点和关键决策，与用户对齐需求理解。

**必须使用 AskQuestion 工具** 发起多轮**结构化选择题**（与 `spec-lite.feature.spec` 步骤 3 一致）；**禁止**仅用助手自由文本冒充「选择题」、也禁止在未完成本轮澄清前跳到步骤 3 及之后。

**执行方式：**
- 每轮用 AskQuestion 提出 2-3 题，聚焦于：范围边界、行为规则、技术约束、分层/分模块策略等
- 根据上一轮答案推导下一轮 AskQuestion，逐步收敛
- 当所有关键决策点已明确时结束，通常 2-4 轮

**结束条件：** 用户确认需求理解一致，或用户主动说"够了"/"开始"跳过剩余澄清。

**本命令范围内禁止：** 创建或修改 `feat/{slug}/` 下的实现代码；执行 `spec-lite.feature.coding` 中的编码步骤。仅可在全部步骤完成后**文字推荐**用户自行运行下一步命令（如 `/spec-lite.feature.coding`）。

### 3. 派生 Slug

按 skill `resolve-feature`（职责 B）的规则，将用户描述转换为 kebab-case slug，执行唯一性检查。无需向用户确认，直接使用。

### 4. 判断复杂度

Agent 根据需求澄清结果自行判断复杂度，**不询问用户**。

**判断标准：**
- **simple** — 单一职责、单模块修改、无歧义的需求（如"给按钮加颜色"、"修复 typo"）
- **complex** — 涉及多模块/多层交互、存在架构决策、或需求澄清中暴露过分歧点

### 5. 创建 docs/features/{slug}/ 文档

按 skill `render-doc`（doc_type: feature-readme）的模板，直接创建 `docs/features/{slug}/README.md`，无需写入前确认。

### 6. 输出分支管理指引与复杂度推荐

按 skill `guide-git` 场景 1 的模板，输出分支创建命令和下一步提示。

末尾附上复杂度判断结果与推荐的下一步命令：
- **simple** → 推荐 `/spec-lite.feature.coding`
- **complex** → 推荐 `/spec-lite.feature.spec`

**注意：** 本命令不自动执行 git 命令，请用户手动执行。
