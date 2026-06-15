# spec-lite.render-doc

将结构化信息渲染为 spec-lite 流程中的标准化文档。按 `doc_type` 加载对应 reference 文件获取模板与填写规则。

## 文档类型路由表

| doc_type | reference 文件 | 输出路径 | 使用者 |
|----------|---------------|---------|--------|
| feature-readme | `references/feature-readme.md` | `docs/features/{slug}/README.md` | feature.new |
| feature-spec | `references/feature-spec.md` | `docs/features/{slug}/spec.md` | feature.spec |
| harness-readme | `references/harness-readme.md` | `docs/features/{harness-slug}/README.md` | harness.new |
| harness-spec | `references/harness-spec.md` | `docs/features/{harness-slug}/spec.md` | harness.spec |
| harness-skill | `references/harness-skill.md` | `{target_repo}/.cursor/skills/{harness-slug}/SKILL.md` | harness.coding |
| harness-agent | `references/harness-agent.md` | `{target_repo}/.cursor/agents/{harness-slug}.md` | harness.coding |
| harness-rule | `references/harness-rule.md` | `{target_repo}/.cursor/rules/{harness-slug}.md` | harness.coding |
| constitution | `references/constitution.md` | `docs/constitutions/README.md` | init |
| change-summary | `references/change-summary.md` | （输出到会话，不落盘） | feature.merge 步骤 2 |
| prop | `references/prop.md` | `docs/props/{slug}.md` | feature.merge 步骤 3 |

## 加载协议

1. 调用方在 prompt 或 command 上下文中指定 `doc_type`
2. 读取 `references/{doc_type}.md` 获取模板、字段说明、示例、质量检查点
3. 按字段说明将输入信息填入模板
4. 执行体量约束检查（各 reference 自定义上限），超出时按压缩策略裁剪
5. 执行质量检查点，逐项确认

## 通用约束

- 不编造输入中未出现的内容
- 模板字段的来源已在各 reference 中标注，严格按来源填写
- 直接输出模板填充结果，不附加额外段落
