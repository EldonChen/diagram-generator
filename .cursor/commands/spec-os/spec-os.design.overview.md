# spec-os.design.overview

skills: [spec-os.orchestrate-pipeline, spec-os.render-doc, spec-os.resolve-gaps, spec-os.analyze-competitor]

全局产品设计：以 gap-driven 访谈为主线，提炼愿景、用户画像与系统边界。

## 前置条件

- `docs/blueprints/` 须已存在；否则中止并提示先运行 `spec-os.init`。

## 步骤

### 0. 检测调用模式

检查 `docs/blueprints/overview/` 是否存在：

- **不存在** → 视为首次调用，进入步骤 1。
- **已存在** → 视为重复调用，进入步骤 0b。

**步骤 0b：重复调用**

使用 AskQuestion 单选：

```
prompt: "已有 overview 设计。请选择操作："
options:
  - "深化某方面（指定 focus，走增量 Pipeline）"
  - "修改某部分（携带修改意图重跑 synthesize）"
  - "全部重来（清空 overview/ 后跑完整 Pipeline）"
```

### 1. 收集用户输入

**1a. 产品描述**

结合项目名称与用户当前输入，推断最可能的业务意图，用选择题引导确认；若仍不足以界定产品，再以开放式问题追问「要做什么系统、为谁服务」。

**1b. 意图对话**

**跳过条件：** `constitutions/vision` 已有实质内容（判定与步骤 2「空项目检测」中 vision 缺失的反面一致：vision 文件存在、内容非占位符 `_（待沉淀）_`、且至少含一条实质条目）。满足则跳过本步，直接进入步骤 2。

否则，对照 `{product_desc}` 与完整产品愿景所需信息，识别缺口。愿景信息应覆盖：**为谁 → 解决什么问题 → 预期带来什么收益**。

通过 AskQuestion 补齐缺口，并探测用户偏好（产品形态、技术栈倾向、优先功能）；出现明确倾向时再追问确认。对话轮次不限，以缺口闭合为终止条件。

若用户明确表示跳过意图对话：记 `{intent_context} = 用户未提供意图上下文`，继续后续步骤。

对话结束后，用 1～3 句自由文本归纳摘要，记为 `{intent_context}`。在 Phase 2a、2b、2c 中，以固定前缀形式附加到 product-expert 的输入。

### 2. 确定 Pipeline 策略

**空项目检测（在首次调用路径中优先执行，高于其余规则）：**

当且仅当同时满足下列两条时，强制 **SKIP_GATHER**（空项目模式）：

1. **vision 缺失**：`docs/constitutions/` 不存在，或目录下无 `.md` 文件，或不存在 `## Vision` 节，或该节仅为占位符 `_（待沉淀）_`，或节内无实质条目。
2. **仓库无实质实现**：根目录下不存在可视为「已有代码库」的路径或文件（如 `src/`、`app/`、`lib/`、`package.json`、`go.mod`、`requirements.txt` 等）。

满足时 → 输出 `[SKIP_GATHER] vision missing, gather-project-state skipped`；Phase 1 中 gather-project-state 跳过，但 analyze-competitor 仍执行（仅需产品描述，不依赖项目状态）。Phase 2a 的输入仅使用用户产品描述（不含项目状态摘要）。

**其余规则（按优先级从高到低）：**

```
首次调用（无 overview/）                    → FULL
重复调用且用户选「全部重来」                 → FULL
重复调用且用户选「深化 / 修改」              → SKIP_GATHER
docs/blueprints/.cache/gather-project-state.md 存在且未过期 → SKIP_GATHER
否则                                       → FULL
```

### 3. Pipeline 执行

#### Phase 1: Gather

调度 2 个 agent（并行）：

| Agent | Model | RO | 输出 | SKIP_GATHER |
|-------|-------|----|------|-------------|
| gather-project-state（复用） | fast | ✓ | 项目状态摘要 | 跳过 |
| analyze-competitor（并行） | fast | ✗ | 竞品对比摘要，写入 `docs/blueprints/overview/competitor-analysis.md` | 执行 |

gather-project-state 的缓存与过期判定按 `spec-os.orchestrate-pipeline` 协议执行。analyze-competitor 不使用缓存，每次调用重新执行。

#### Phase 2a：Vision 分析（单独先行）

调度 1 个 agent：

| Agent | Model | RO | Focus | 输入 |
|-------|-------|----|-------|------|
| product-expert | fast | ✓ | `vision` | Phase 1 摘要 + 用户产品描述 + `{intent_context}`（若有） |

**须等待该次返回**后，提取 vision 分析结果，并据下文「自适应 Focus 决策」确定 Phase 2b 的 focus 列表。

#### Phase 2b：并行分析（自适应 focus）

在同一助手回复中发起 1～3 个 Task 调用（并行）：

| Agent | Model | RO | Focus | 输入 |
|-------|-------|----|-------|------|
| product-expert | fast | ✓ | `scope` | Phase 1 摘要 + vision 输出 + 用户描述 + `{intent_context}`（若有） |
| product-expert | fast | ✓ | `personas`（条件） | 同上 |
| product-expert | fast | ✓ | `success-metrics`（条件） | 同上 |

`scope` 始终执行。`personas`、`success-metrics` 是否调度由自适应规则决定。

#### Phase 2c：Synthesize

调度 1 个 agent（综合输出模式）：

| Agent | Model | RO | 输入 |
|-------|-------|----|------|
| product-expert | fast | ✗ | Phase 1 摘要 + vision 输出 + Phase 2b 全部输出 + 竞品分析摘要（若有）+ `{intent_context}`（若有）+ 指令「综合输出，加载 render-doc skill」 |

产出：按 `spec-os.render-doc` 模板生成文档草稿。

#### Phase 3：Validate + Interview

调度 1 个 agent：

| Agent | Model | RO | 输入 |
|-------|-------|----|------|
| quality-expert | inherit | ✓ | Phase 2c 合并结果 + 指令 `mode=validate+gaps` |

deferred gaps 按 orchestrate-pipeline 的 Gap 生命周期处理。quality-expert 的 gap 检测遵循 `spec-os.resolve-gaps` skill。

### 4. 呈现 + 确认

合并各阶段结论，**统一口吻呈现**（不暴露 agent 分工与内部细节），建议结构：

1. **产品愿景**：问题空间、目标用户、核心价值主张  
2. **用户画像**：主要 persona（若有）  
3. **系统边界**：做什么 / 不做什么 / 外部集成  
4. **成功指标**：关键衡量维度（若有）  
5. **风险与待决**：验证阶段发现的问题  

AskQuestion：

```
prompt: "请选择下一步操作"
options:
  - "确认并写入"
  - "调整方案"
  - "先回答信息缺口"
```

若存在 gap：每个 gap 单独成题（选择题为宜），答案即时并入后续上下文。

**用户选择后的动作：**

- **确认** → 执行步骤 5 写入文档。  
- **调整** → 将用户反馈作为额外输入，重跑 Phase 2c + Phase 3。  
- **先回答缺口** → 将答案并入上下文后，重跑 Phase 2c + Phase 3。

### 5. 写入文档

**5a. `docs/blueprints/overview/`**

若目录不存在则创建；写入 product-expert 综合阶段产出的正文。

文件组织：

- 总行数 ≤ 200 → 单文件 `docs/blueprints/overview/index.md`。  
- 总行数 > 200 → `index.md`（概览 + 目录链接）+ 按主题拆分的子文件。
- `competitor-analysis.md` 由 analyze-competitor 在 Phase 1 独立写入，此步骤无需重复写入，若已存在则保留。

将文档 `status` 从 `draft` 更新为 `confirmed`。

**5b. `docs/constitutions/`**

先判断 constitutions 布局：若 `docs/constitutions/README.md` 为单体五节文件则按节处理；若为索引结构则对 `vision.md`、`personas.md` 等子文件逐节处理。

| 节 | 条件 | 操作 |
|----|------|------|
| vision | 当前仅为 `_（待沉淀）_` | 直接写入：从综合输出中的 `_constitutions 写入建议_` 提取 ≤ 5 条 |
| vision | 已有非占位实质内容 | 不直接覆盖；生成 `docs/props/vision.md` 供人工合并 |
| personas | 当前仅为 `_（待沉淀）_` | 直接写入：提取 persona 摘要 |
| personas | 已有非占位实质内容 | 生成 `docs/props/personas.md` |
| features | overview 涉及功能域且有可写内容 | 生成 `docs/props/features.md`（可选） |
| arch / conventions | — | design.overview **不修改**这两节 |

### 6. 输出结果

向用户输出执行摘要，例如：

```
spec-os.design.overview 完成 ✓

docs/blueprints/overview/
├── index.md                        {created}
├── competitor-analysis.md          {created by analyze-competitor}
└── {子文件}                         {if split}

docs/constitutions/
├── README.md 或 vision.md / personas.md    {写入 | props}
└── ## vision / ## personas                 {按实际文件定位}

建议下一步：
- 运行 spec-os.design.tech 确定技术架构
- 运行 spec-os.plan.milestone 规划版本
```

## 自适应 Focus 决策

Parent 在 Phase 2a **完成之后**、Phase 2b **启动之前**，按下表确定 Phase 2b 的 focus 组合（`scope` 必选，其余按条件叠加；`vision` 已在 Phase 2a 单独完成）：

| 条件 | Focus 列表 |
|------|------------|
| 默认（所有场景） | `scope` |
| 用户描述超过 50 字，或出现「用户 / 客户 / 角色 / 人群」等表述 | + `personas` |
| 用户描述出现「指标 / KPI / 目标 / 增长 / 留存」等 | + `success-metrics` |
| vision 分析识别出 ≥ 2 类可区分用户 | + `personas`（若尚未因上表加入） |

Phase 2b 最终并行 1～3 个 product-expert 实例。

## 边界条件

| 情况 | 处理 |
|------|------|
| `docs/blueprints/` 不存在 | 中止，提示运行 `spec-os.init` |
| 用户未提供产品描述且拒绝补充 | 中止，提示至少需要一句话描述 |
| `docs/blueprints/overview/` 已存在 | 走重复调用（步骤 0b） |
| `constitutions/vision` 已有实质内容 | 步骤 1b 意图对话跳过；`{product_desc}` 直接进入步骤 2 |
| `constitutions/vision` 在写入时已有非占位内容 | 步骤 5b：生成 `docs/props/vision.md`，不直接覆盖该节 |
| 失败 agent 占比 > 50% | 中止并报告 |
| Phase 2b 各 focus 均返回空 | Phase 2c 仅用 vision + scope 合成，并标注覆盖不足 |
