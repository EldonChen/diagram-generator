# spec-os.resolve-gaps

通过结构化提问消解信息缺口、对齐理解。核心动作是**识别缺口 → 生成澄清问题 → 提问 → 消除 gap**。

## 适用场景

- design.overview / design.tech / plan.milestone 的 Phase 3 校验后
- 任何专家分析发现信息不足以做出可靠判断时

## 缺口检测规则

从分析结果中识别以下类型的信息缺口：

1. **产品方向模糊**：vision 或 scope 存在多种合理解读
2. **技术决策未定**：架构选型有多个可行方案且无明显优劣
3. **风险未缓解**：已识别的 critical 风险无缓解策略
4. **需求矛盾**：两个已确认的需求存在逻辑冲突

## 问题生成规则

每个缺口生成一个结构化问题：

- **severity**: `critical` / `important` / `nice_to_have`
- **domain**: `product` / `tech` / `risk` / `other`
- **背景**: 一句话解释为什么需要这个信息，帮助用户理解提问意图
- **选项**: 2-3 个互斥的建议选项，覆盖常见决策方向
- 选项间有实际差异，不设"都可以"选项
- 词汇与语言遵循 `spec-lite/rules/spec-one.mdc` 提问质量规范

## 输出格式

```
## 信息缺口（<= 3 个）
1. [{severity}] {domain}: {问题}
   背景: {一句话}
   选项: A) {选项1} | B) {选项2} | C) {选项3}

## Deferred gap 重评估
- {domain}: {问题摘要} → [保留/resolved]，理由: {一句话}
```

## Deferred Gap 重评估

当输入包含历史 deferred gaps 时，优先评估：

- 仍然缺失 → 保留，可更新 severity
- 已被新信息解决 → 标注 `[resolved]`
- 不再相关 → 标注 `[resolved]`

## 约束

- 问题不超过 3 个（新检测 + 保留的 deferred gap 合计）
- 每个问题附 2-3 个建议选项
- 不含主观/确认式问题
- 不含实现方案问题（how）
- 聚焦"消解"而非"检测"——目标是通过提问得到答案，而非仅报告缺口存在
