# spec-os.analyze-competitor

自动识别竞品并通过 WebSearch + DeepWiki 收集结构化对比数据，产出差异化定位参考。

## 输入

由 parent agent 在 Task prompt 中注入：
- `{product_desc}`: 用户产品描述（一句话到几句话）
- `{intent_context}`: 意图对话摘要（可选）

## 竞品识别

基于 `{product_desc}` 和 `{intent_context}` 推断产品类型，自动识别 3-5 个最相关竞品：

- 优先直接竞品（功能/市场高度重叠）
- 包含 1 个间接竞品（解决同类问题但方式不同）
- 全自动推断，不向用户确认

## 数据收集流程

对每个识别出的竞品依次执行：

1. **WebSearch（优先）**：搜索竞品官网、产品介绍、定价页面、用户评测
2. **DeepWiki（补充）**：若竞品有 GitHub 仓库且 WebSearch 信息不足技术功能细节，调用 DeepWiki
3. **质量判断**：若收集到的信息不足以填充 ≥ 2 个对比维度，**跳过**该竞品，不输出任何条目、空行或占位符

## 内部 JSON 结构

在写入输出文件前，先在内存中构建以下结构（便于质量过滤和格式转换）：

```json
{
  "competitors": [
    {
      "name": "string",
      "url": "string | null",
      "core_features": ["string"],
      "target_users": "string",
      "positioning": "string",
      "strengths": ["string"],
      "weaknesses": ["string"],
      "pricing": "string",
      "business_model": "string",
      "data_source": "websearch | deepwiki | both"
    }
  ],
  "analysis_date": "YYYY-MM-DD",
  "product_context": "string"
}
```

## 输出格式

若有效竞品 ≥ 3 个，写入 `docs/blueprints/overview/competitor-analysis.md`：

```markdown
# 竞品分析

> 自动生成于 {date}，产品上下文：{product_context}

## 对比矩阵

| 竞品 | 核心功能 | 目标用户 / 定位 | 优势 | 劣势 | 定价 / 商业模式 |
|------|---------|----------------|------|------|----------------|
| {name} | {features} | {users / pos} | {strengths} | {weaknesses} | {pricing} |

## 差异化定位起点

- {1-3 条，每条一句话，指出当前产品相对竞品的可差异化空间}
```

若有效竞品 < 3 个，仍写入文件，但在"差异化定位起点"节注明：

```
> ⚠️ 有效竞品数量不足（当前 {N} 个），分析可信度有限。如需补充，请在 competitor-analysis.md 手动添加竞品信息。
```

## 与 Pipeline 的交互协议

**调用时机**：parent 在 Phase 1 与 gather-project-state 同批次并行发起 Task 调用（无需等待 gather 完成）。

**前置条件**：仅需 `{product_desc}`；无需项目代码状态，SKIP_GATHER 模式下同样执行。

**返回给 parent 的摘要**（≤ 150 tokens）：
```
竞品分析完成：识别有效竞品 {N} 个（{names}），已写入 competitor-analysis.md。
差异化方向：{最关键的 1 条差异化起点}
```

parent 将此摘要注入 Phase 2c synthesize 输入，注明"竞品分析：{摘要}"。

## 约束

- 不向用户提问，全程自动运行
- 每个竞品条目压缩到表格单元格，不扩展长段落
- 不分析当前产品自身（仅分析外部竞品）
- 输出上限：800 tokens
