# spec-lite.feature.spec

skills: [spec-lite.resolve-feature, spec-lite.render-doc, spec-lite.interview-spec]

为复杂 feature 生成轻量规格文档（`docs/features/{slug}/spec.md`）。

## 步骤

### 1. 确定当前 Feature

按 skill `resolve-feature`（职责 A）的算法，确定当前操作的目标 feature。

### 2. 读取上下文

**只读取以下文件：**
- `docs/features/{slug}/README.md`（feature 描述和复杂度）
- `docs/constitutions/README.md`（如存在，了解现有约定）

**严禁读取其他 feature 的 `docs/features/` 子目录。**

### 3. 需求深化追问

按 skill `interview-spec` 的策略，围绕 README 描述中的模糊点进行多轮结构化追问。

**执行方式：**
- 从 README 描述中识别未定义行为、隐含假设、缺失边界
- 通过 AskQuestion 工具以结构化选择题与用户对齐
- 每轮题量自适应：初期广覆盖（3-5 题），后期收敛（1-2 题）
- Agent 自判终止：目标、验收条件、排除项三维度关键决策已覆盖时停止

追问收集的决策记录在内存中保持，作为步骤 4 的输入上下文。

### 4. 生成并写入 spec.md

按 skill `render-doc`（doc_type: feature-spec）的模板和约束，结合步骤 3 收集的决策记录，**直接写入** `docs/features/{slug}/spec.md`。

spec.md 中的目标、验收条件、排除项应可回溯至追问中用户的选择。

若已存在 `spec.md`，**直接覆盖**（以本轮追问与模板为准）；用户需保留旧版时请自行在仓库中备份。

**禁止：** 展示全文后等待「是否确认」类交互；**禁止：** 询问是否覆盖。

### 5. 输出下一步

```
✅ docs/features/{slug}/spec.md 已写入（{行数} 行）

下一步：运行 /spec-lite.feature.coding 开始编码。
```

如需继续细化需求，可再次运行本命令刷新 spec.md。
