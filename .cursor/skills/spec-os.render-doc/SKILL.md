# spec-os.render-doc

将分析结果渲染为 `docs/blueprints/` 下的标准化文档草稿。按 `doc_type` 加载对应 reference 文件获取模板与综合规则。

## 文档类型路由表

| doc_type | reference 文件 | 输出路径 | 使用者 |
|----------|---------------|---------|--------|
| overview | `references/overview.md` | `docs/blueprints/overview/index.md` | product-expert 综合输出 |
| tech | `references/tech.md` | `docs/blueprints/tech/analysis.md` | tech-expert 综合输出 |
| milestone | `references/milestone.md` | `docs/blueprints/milestones/{version}.md` | planning-expert 综合输出 |
| idea | `references/idea.md` | `docs/blueprints/milestones/backlog.md` | spec-os.idea 命令 |

## 加载协议

1. 调用方在 prompt 中指定 `doc_type`
2. 读取 `references/{doc_type}.md` 获取模板、字段说明、综合规则、体量约束、质量检查点
3. 按综合规则将分析结果填入模板
4. 执行体量约束检查，超出时按压缩优先级裁剪
5. 执行质量检查点，逐项确认

## 通用约束

- 不编造分析输入中未出现的内容
- 矛盾处标 `[待确认]` 而非自行取舍
- status 字段初始为 `draft`
- 直接输出模板填充结果，不附加额外段落
