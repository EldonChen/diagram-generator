# spec-lite.apply-prop

将 `docs/props/` 中的知识提案合并到 `docs/constitutions/README.md` 对应节，完成"先交付后沉淀"的闭环。支持条目级 `<!-- action:{verb} -->` 内联标签触发扩展能力（消亡）；重排序与自动分裂作为内置后处理，每次 apply 后自动执行。

## 步骤

### 1. 列出待处理 Prop

列出 `docs/props/` 目录下所有 `.md` 文件：

- **有文件** → 展示列表：
  ```
  待处理的知识提案：
  1. docs/props/welcome-email.md
  2. docs/props/oauth-login.md
  （共 N 个）
  ```

- **为空** → 输出：
  > ℹ️ `docs/props/` 目录为空，没有待处理的提案。
  > 完成一个 feature 并运行 `/spec-lite.feature.merge` 后会自动生成提案。

  结束流程。

### 2. 用户选择

询问用户：

> 请选择要处理的提案（输入序号，多个用逗号分隔，输入"all"处理全部）：

### 3. 逐一处理选中的 Prop

对每个选中的 `docs/props/{slug}.md`：

**3a. 读取 Prop 内容**

解析 prop 文件中的 `target_sections` 和建议内容。同时扫描每一行，按以下规则分类：
- **delete 条目**：行尾携带 `<!-- action:delete -->` → 提取标签前的主体文本，目标为"从 constitutions 中删除"
- **普通条目**：无任何 action 标签 → 走原有追加合并逻辑

**3b. 读取 docs/constitutions/README.md**

定位目标 section（如 `## arch`、`## conventions`）。若该 section 不存在，在文件末尾创建。

若 `docs/constitutions/README.md` 已是索引格式（内容仅含子文件引用），则定位目标节时读取对应子文件（如 `docs/constitutions/arch.md`），而非索引文件本身。

**3c. 按类别执行**

**① 优先处理 delete 条目：**

- 在目标 section 中对主体文本做**全文精确匹配**（去除首尾空白后比较）
- **找到** → 从 constitutions 中删除该行（及其前后紧邻的空行，若因此产生多余空行则合并）
- **未找到** → 静默跳过，不报错，不中断后续处理
- `<!-- action:delete -->` 标签行本身不追加至 constitutions

**② 处理普通追加条目：**

- 与目标 section 现有内容对比；高度相似则合并表达，否则追加到 section 末尾
- 追加后添加来源注释：`<!-- from: {slug}, {date} -->`

**3d. 删除已处理的 Prop 文件**

`docs/constitutions/README.md`（或对应子文件）写入成功后，删除 `docs/props/{slug}.md`。

### 4. 输出合并结果

```
✅ 已处理 {N} 个提案

写入 docs/constitutions/README.md：
  - {slug-1} → {target_section}（追加 M 条 / 删除 K 条）
  - {slug-2} → {target_section}（追加 M 条）

已删除：
  - docs/props/{slug-1}.md

剩余未处理提案：{M} 个（或"无"）
```

### 5. 语义重排序（内置后处理，每次 apply 后自动执行）

对 `docs/constitutions/README.md` 的 `##` 级章节按以下**默认语义顺序**重排：

> `vision` → `personas` → `features` → `arch` → `conventions` → 其他节（按其在文件中原有相对顺序排列）

执行步骤：
1. 读取当前文件，按 `## ` 行将文件切分为章节块（每块含标题行及其下全部内容）
2. 按上述顺序映射已存在的章节；不在列表中的节依原相对顺序附后
3. 章节内部内容不做任何改动
4. 将重排后完整内容覆盖写回文件

**注意：** 重排属于 apply-prop 内置操作，不计入"手动修改"写保护范围。用户可通过 `git diff` 审查章节顺序变化。

### 6. 自动分裂检测（内置后处理，重排写入后执行）

**6a. 检测行数**

统计 `docs/constitutions/README.md` 总行数：
- **≤ 200 行** → 无需分裂，跳过本步骤，流程结束
- **> 200 行** → 进入分裂流程

**6b. 语义边界分析**

按以下优先级确定拆分方案：
- 每个 `## ` 章节优先作为一个子文件候选
- 若单节超过 80 行，可在 `### ` 边界进一步分组
- 确保每个子文件内容主题连贯，不在段落中间截断
- 子文件名取对应章节标题的 kebab-case（如 `## features` → `features.md`）

**6c. 执行分裂**

1. 将各节内容写入 `docs/constitutions/{section-name}.md`，顶部保留原节标题和来源注释
2. 将 `docs/constitutions/README.md` 改写为索引文件：

```markdown
# Constitutions

> 本文件是项目的知识沉淀层，内容经 `spec-lite.apply-prop` 写入。各主题详见子文件。
> 禁止手动大段修改；修改请通过 `apply-prop` 或 `sync-doc` 正式通道。

- [vision](./vision.md)
- [personas](./personas.md)
- [features](./features.md)
- [arch](./arch.md)
- [conventions](./conventions.md)
```

**6d. 输出分裂报告**

```
📂 constitutions 已自动分裂（原文件 {N} 行，超过 200 行阈值）

生成子文件：
  - docs/constitutions/features.md（{X} 行）
  - docs/constitutions/arch.md（{Y} 行）
  - docs/constitutions/conventions.md（{Z} 行）

docs/constitutions/README.md 已改写为索引文件。
建议运行 git diff 审查分裂结果。
```

## 合并原则

- **追加优先：** 在目标节末尾追加，不改写现有内容
- **去重：** 若新内容与现有内容高度相似，合并表达而非直接追加
- **最小侵入：** 只修改被选中 prop 的目标节，不动其他节
- **delete 静默：** 精确匹配失败时静默跳过，不报错，不中断流程

## 边界条件

- **docs/constitutions/README.md 不存在** → 提示用户先运行 `spec-lite.init`
- **target_section 不存在于 README.md** → 在文件末尾创建该节后追加
- **用户选择了不存在的序号** → 提示并重新询问
- **写入失败** → 不删除 prop 文件，保留原状
- **constitutions 已是索引格式** → 步骤 3b 读取子文件中对应节后处理，不修改索引文件结构
- **auto-split 后再次 apply** → 后续 apply 直接操作子文件，分裂检测以子文件行数为准
