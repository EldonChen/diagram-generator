# spec-lite.sync-doc

分析代码与文档的差异，按风险分级输出结构化报告。整合差异判定策略与报告渲染两个职责，为 `/spec-lite.sync-doc` 命令提供完整的同步分析能力。

## 差异分级策略

### 同步方向假设

在 `mode = "docFromCode"` 下：
- 代码代表**当前实现的事实状态**
- 文档应不虚构不存在的行为、不隐瞒已存在的关键行为
- 低风险差异可将文档更新为与代码一致；高风险差异应通过 feature 流程稳定沉淀

### 低风险差异判定规则

子 agent 在分析时，若满足以下任一点，可将差异标记为 `riskLevel = "low"`：

1. **API 签名同步**（type = `api-signature`）：
   - 文档中的函数/方法签名仅在以下方面落后于代码：
     - 新增了**可选参数**（带合理默认值，调用方可省略）
     - 参数名称从抽象改为更明确但语义等价（如 `opts` → `options`）
     - 返回值类型从子集更新为更精确的类型描述
   - 不包括：参数顺序变化、必填参数增减、返回值语义根本变化

2. **配置项与默认值同步**（type = `config-flag`）：
   - 文档中的配置项列表比代码少/多 1–2 个非关键开关，不影响安全性
   - 默认值轻微调整（如数值阈值从 10 → 20），不涉及安全/权限/计费

3. **简单命名规范说明**（type = `naming-convention`）：
   - 文档命名示例与代码主流命名方式不一致，但规则本身无业务含义

4. **明显过时或重复的条目**：
   - 文档中存在对已物理删除代码的单行描述，删除不会改变整体理解

### 高风险差异判定规则

满足以下任一点，强制标记为 `riskLevel = "high"`：

1. **架构原则与分层边界**（type = `arch-principle`）：涉及模块职责、依赖方向、访问规则
2. **业务流程和状态机**：涉及多步业务流程或状态流转描述
3. **安全、权限、合规相关**：涉及认证、权限模型、加密、审计、数据保留、隐私
4. **性能与资源约束**：涉及性能 SLA、容量规划、降级策略
5. **大范围改写建议**：`suggestedDocPatch` 涉及连续多段落、跨多小节的合并/重写

## 报告渲染

### 输入

- `result`: 子 agent 返回的结构化对象，形如：

```ts
type DiffResult = {
  summary: {
    total: number;
    lowRiskCount: number;
    highRiskCount: number;
    byType: Record<string, number>;
  };
  items: Array<{
    id: string;
    type: string;
    riskLevel: "low" | "high";
    confidence: "high" | "medium" | "low";
    docLocation: { section: string; hint: string };
    docExcerpt: string;
    codeExcerpt: string;
    suggestedDocPatch: string;
  }>;
};
```

### 输出结构（Markdown）

```md
## sync-doc 差异报告

### 总览

- 差异总数：{total}
- 可自动同步（低风险）：{lowRiskCount}
- 仅报告（高风险）：{highRiskCount}

按类型统计：

| 类型 | 数量 |
|------|------|
| api-signature | {n} |
| config-flag | {n} |
| arch-principle | {n} |
| naming-convention | {n} |
| 其他 | {n} |

### 低风险差异（可考虑自动同步）

> 仅供参考，实际是否自动应用由 `/spec-lite.sync-doc` 决定。

| ID | 类型 | 位置 | 简要说明 |
|----|------|------|----------|
| diff-1 | api-signature | features / API | 文档函数签名缺少可选参数 |

#### 示例详情

##### {id}

- 类型：{type}
- 位置：{section}（{hint}）
- 风险级别：{riskLevel}
- 置信度：{confidence}

文档片段：
（docExcerpt）

代码/实现片段：
（codeExcerpt）

建议文档更新：
（suggestedDocPatch）

### 高风险差异（仅报告）

> 以下差异影响架构原则、业务流程或其他高敏信息，**本次不会自动修改文档**。

| ID | 类型 | 位置 | 简要说明 |
|----|------|------|----------|
| diff-10 | arch-principle | arch / layering | ... |
```

### 渲染指引

1. **总览**：直接使用 `result.summary` 填充
2. **低风险列表**：筛选 `riskLevel = "low"` 的项；`位置` 由 `docLocation.section` + `docLocation.hint` 组合
3. **高风险列表**：筛选 `riskLevel = "high"` 的项
4. **示例详情**：为每类差异各选 2–3 个代表性项展开

## 质量检查点

- [ ] 子 agent 输出中每个差异项填充了 `type` 与 `riskLevel`
- [ ] 涉及架构、业务流程、安全、性能的差异均被标记为 `high`
- [ ] 被判为 `low` 的差异可通过局部文本修改修正文档事实，不改变设计意图
- [ ] `/spec-lite.sync-doc` 仅对 `riskLevel = "low"` 的差异提供自动同步选项
- [ ] 报告中清晰区分了低风险与高风险差异
- [ ] 总览中的数量与表格明细一致
- [ ] 高风险差异部分明确声明"不会自动修改文档"
