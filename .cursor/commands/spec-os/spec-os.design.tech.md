# spec-os.design.tech

skills: [spec-os.orchestrate-pipeline, spec-os.render-doc, spec-os.resolve-gaps]

技术架构设计：技术栈建议 / 架构模式 / 模块边界。

## 前置条件

- `docs/blueprints/` 存在，否则提示先运行 `spec-os.init`
- `docs/constitutions/` 不存在或 vision 缺失时，执行空项目检测（见下方 Pipeline 策略），由检测结果决定降级或中止

## Pipeline 策略

按 spec-os.orchestrate-pipeline 的 design.tech 决策树：

**空项目检测（优先于其他规则）：**

同时满足以下两条件时，强制使用 SKIP_GATHER（空项目模式）：
1. vision 缺失：`docs/constitutions/` 不存在 / 目录下无 .md 文件 / `## Vision` 节不存在或内容为占位符（`_（待沉淀）_`）/ 节内无实质条目
2. 项目无实质内容：仓库根目录下不存在实质性代码文件或目录（`src/`、`app/`、`lib/`、`package.json`、`go.mod`、`requirements.txt` 等）

条件满足 → 输出 `[SKIP_GATHER] vision missing, gather-project-state skipped`，进入 SKIP_GATHER（空项目模式）路径。

**其余规则（优先级从高到低）：**

- **SKIP_GATHER（空项目模式）**：上方空项目检测满足时
- **SKIP_GATHER（缓存模式）**：双缓存均存在且未过期 → 跳过 Phase 1，Phase 2 agent 直接读文档
- **FULL**：首次调用，或 `docs/blueprints/.cache/gather-project-state.md` / `docs/blueprints/.cache/code-explore.md` 任一缺失或过期
- **中止**：空项目检测未满足（vision 存在但不完整、或项目有实质内容）且 constitutions 无有效内容 → 提示先运行 `spec-os.design.overview`

## FULL 路径

### 1. Phase 1: Gather（2 agents 并行）

在同一回复中发送 **2 个 Task tool 调用**（并行）：

> **spec-os.gather-project-state**（subagent_type: `spec-os.gather-project-state`, model: fast, readonly: true）
> - prompt: "读取项目状态，输出结构化摘要"
> - 输出：项目状态摘要（constitutions + blueprints + milestone + 代码库 + spec-code 同步）

> **spec-os.code-explore**（subagent_type: `explore`, model: fast, readonly: true）
> - prompt: 将 agent 定义中的完整指令作为 prompt，附加"扫描当前仓库代码库"
> - 输出：代码库全面扫描摘要（目录树 + 依赖图 + 代码模式 + 技术栈）

合并：将两个 agent 输出压缩为单一上下文（原文 20-30%），传递给所有 Phase 2 agent。

### 2. Phase 2: Analyze + Synthesize（3 agents 并行 → 1 agent 综合）

**Step 2a — 在同一回复中发送 2 个 Task tool 调用**（并行）：

> **spec-os.tech-expert**（subagent_type: `spec-os.tech-expert`, model: fast, readonly: true）
> - prompt: agent 定义指令 + Phase 1 压缩摘要
> - 输出：技术栈约束 + 推荐方案 + 架构模式 + 模块边界 + 技术风险

> **spec-os.quality-expert**（subagent_type: `spec-os.quality-expert`, model: fast, readonly: true）
> - prompt: "mode=coverage" + Phase 1 压缩摘要
> - 输出：覆盖度 + Spec-Code 偏差

合并：提取关键结论，矛盾点保留并标注。

**Step 2b — tech-expert 综合输出（1 个 Task 调用）：**

> **spec-os.tech-expert**（subagent_type: `spec-os.tech-expert`, model: fast, readonly: false）
> - prompt: agent 定义指令 + Phase 1 压缩摘要 + Step 2a 合并结果 + 指令"综合输出，加载 render-doc skill"
> - 若 `docs/blueprints/tech/analysis.md` 已存在 → 读取后附加到 prompt 中，指示增量更新
> - 输出：analysis.md 草稿（五节结构，按 spec-os.render-doc 模板）

### 3. Phase 3: Validate + Interview

调度 1 个 Task：

> **spec-os.quality-expert**（subagent_type: `spec-os.quality-expert`, readonly: true）
> - prompt: "mode=validate+gaps" + Phase 2 合并结果（analysis.md 草稿 + 覆盖度 + 分析结论）+ deferred gaps（如有，按 orchestrate-pipeline Gap 加载协议）
> - 验证维度增加：技术方案与产品需求匹配度、架构风险覆盖、模块边界合理性
> - Gap domain 侧重 `tech`，gap 检测遵循 `spec-os.resolve-gaps` skill 规范

### 4. 呈现 + 确认

合并结果，统一口吻呈现（不暴露 agent 细节）：

1. **代码库现状**：当前结构、技术栈、关键模式
2. **技术栈建议**：推荐方案及理由
3. **架构模式**：架构选型 + 模块边界
4. **风险与待决**：技术风险清单

呈现后，使用 **AskQuestion** 弹出选择题框：

- 主问题：`请选择下一步操作`
- 选项：`确认并写入` / `调整方案` / `先回答信息缺口`
- 如有 gap 问题：每个 gap 作为独立选择题，当场通过 AskQuestion 询问，答案即时融入 analysis.md

**用户响应：**
- 确认 → 写入 `docs/blueprints/tech/analysis.md`，进入步骤 5
- 调整 → 重跑 Phase 2b+3，用户反馈作额外输入
- 回答 gap → 答案融入上下文后重跑 Phase 2b+3

### 5. arch 节写入（`docs/constitutions/`）

用户确认 analysis.md 后：

1. 读取 `## arch` 节：单体 `README.md` 时从该文件读取；若 `README.md` 仅为索引则读取 `docs/constitutions/arch.md`
2. **arch 节仅含占位** → 从 analysis.md 提取核心结论（技术栈 + 架构模式，<= 5 条），直接追加到 arch 节
3. **arch 节已有内容** → 生成 `docs/props/arch.md`，由 `spec-lite.apply-prop` 后续消费

## SKIP_GATHER 路径

**情况 A — 缓存模式（双缓存存在且未过期）：**

1. 从 `docs/blueprints/.cache/gather-project-state.md` 和 `docs/blueprints/.cache/code-explore.md` 读取缓存
2. 以缓存内容作为 Phase 2 的输入，其余步骤同 FULL 路径

**情况 B — 空项目模式（vision 缺失且项目无实质内容）：**

1. 输出：`[SKIP_GATHER] vision missing, gather-project-state skipped`
2. 跳过 gather-project-state（无缓存读取）
3. 启动 code-explore（降级）：仅扫描根目录结构（ls 级别），跳过深度代码分析
4. 以 code-explore 轻量输出作为 Phase 2 的项目上下文，其余步骤同 FULL 路径

## 边界条件

| 情况 | 处理 |
|------|------|
| docs/constitutions/ 为空 | 执行空项目检测：vision 缺失且无实质内容 → SKIP_GATHER（空项目模式）；否则中止，提示运行 `spec-os.design.overview` |
| docs/blueprints/ 不存在 | 中止，提示运行 `spec-os.init` |
| 无代码库（纯设计阶段） | code-explore agent 返回"无代码库"，Phase 2 仅基于文档分析 |
| docs/blueprints/tech/analysis.md 已存在 | 始终增量更新：读取已有内容传入 tech-expert 综合输出，合并后覆写 |
| 多数 agent 失败 > 50% | 中止并报告 |
