# prop

`docs/props/{slug}.md` 的生成模板。feature merge 时自动生成知识提案，供后续 `apply-prop` 沉淀到 `docs/constitutions/`。

## 模板

```markdown
# Prop: {slug}

> 来源 feature：{slug}
> 建议写入的 constitutions 节：{target_sections}

## 建议内容

### → {target_section_1}

{content_for_section_1}

### → {target_section_2}

{content_for_section_2}
```

## 字段说明

| 字段 | 规则 |
|------|------|
| `{slug}` | 当前 feature 的 slug |
| `{target_sections}` | 逗号分隔的目标节列表，从 5 个选项中推断 |
| `{target_section_N}` | 具体的目标节名称 |
| `{content_for_section_N}` | 建议沉淀的具体知识内容 |

## 目标节推断规则

docs/constitutions/README.md 有 5 个标准节，根据 feature 的实际变更推断应写入哪些节：

| 节名 | 写入条件 | 内容类型 |
|------|---------|---------|
| `vision` | feature 改变了产品定位或核心价值 | 产品方向、用户价值描述 |
| `personas` | feature 新增或修改了用户角色 | 用户画像、使用场景 |
| `features` | feature 交付了新功能或增强现有功能 | 功能描述、使用方式 |
| `arch` | feature 引入了新架构决策或技术选型 | 架构约定、技术栈、目录结构 |
| `conventions` | feature 建立了新编码规范或命名约定 | 命名规则、代码风格、API 契约 |

**推断优先级：** `features` 和 `conventions` 最常见；`vision` 和 `personas` 较少触发。

**至少一个节：** 每个 prop 至少写入一个节。若无法推断，默认写入 `features`。

## 示例

```markdown
# Prop: skill-system

> 来源 feature：skill-system
> 建议写入的 constitutions 节：features, arch, conventions

## 建议内容

### → features

- **Skills 系统**：通过 `.cursor/skills/` 目录下的 8 个 skill 文件，为 command 提供可复用的模板、工具和交互指引。skill 分三层：L1 原子工具（util-）、L2 文档模板（tpl-）、L3 交互模式（ux-）。

### → arch

- **Skills 目录**：`.cursor/skills/` 存放所有 skill 文件，与 `.cursor/commands/` 和 `.cursor/rules/` 平级。
- **命名规范**：`spec-lite.{layer}-{name}/SKILL.md`，layer 前缀：util-、tpl-、ux-。

### → conventions

- **Command-Skill 声明**：command 文件头部使用 `skills: [skill-name-1, skill-name-2]` 声明依赖的 skill，AI 运行时预加载。
- **Skills 不含流程**：skill 只提供模板和工具，不定义步骤顺序；步骤流程保留在 command 中。
```

## 反例

```markdown
# Prop: skill-system

## 建议内容

Skills 系统实现了很多功能...   ← 错误：缺少元数据头（来源、目标节）

### → arch
在 .cursor/skills/ 下创建了文件  ← 错误：描述了"做了什么"而非"约定是什么"
```

## 合并原则

当 `apply-prop` 将 prop 写入 constitutions 时：

1. **追加优先**：在目标节末尾追加，不改写现有内容
2. **去重**：若新内容与现有内容高度相似，合并表达而非直接追加
3. **来源标注**：添加 HTML 注释 `<!-- from: {slug}, {date} -->`
4. **最小侵入**：只修改目标节，不动其他节

## 质量检查点

- [ ] 包含元数据头：来源 feature 和目标节
- [ ] 至少指向一个 constitutions 节
- [ ] 内容描述的是"约定/规范/知识"，而非"做了什么操作"
- [ ] 每个目标节下的内容可直接追加到 constitutions 对应节
- [ ] 无冗余的过程性描述
