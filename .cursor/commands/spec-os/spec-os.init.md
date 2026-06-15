# spec-os.init

初始化项目的双层文档目录结构，幂等执行。级联调用 `spec-lite.init` 完成基础层，再追加 `docs/blueprints/` 扩展层。

## 前置条件

无。本命令是 spec-os 的入口命令，可在任何项目状态下调用。

## 路径与索引约定（`docs/` 前缀）

以下路径均相对于**目标仓库根**。表述中须带 `docs/` 前缀，避免与仓库其他位置的同名目录混淆。

| 路径 | 语义 | 创建方 |
|------|------|--------|
| `docs/constitutions/` | 沉淀层根目录 | `spec-lite.init` |
| `docs/constitutions/README.md` | 宪法索引入口 | `spec-lite.init` |
| `docs/features/` | 进行中 feature 文档 | `spec-lite.init` |
| `docs/props/` | 知识提案 | `spec-lite.init` |
| `docs/blueprints/` | 设计扩展层根目录 | `spec-os.init` |
| `docs/blueprints/README.md` | blueprints 子目录索引（见步骤 2 模板） | `spec-os.init` |

`docs/blueprints/` 下 **topic 子目录按需创建**，不在 init 中预建空目录；索引含义以 `docs/blueprints/README.md` 为准，并与 `spec-os` 系统规则中 blueprints 子目录表保持一致。

## 与 `.cursor/` 部署路径一致

| 位置 | 路径 |
|------|------|
| spec-os 源码（本工具仓库） | `spec-os/commands/`、`spec-os/skills/`、`spec-os/agents/`、`spec-os/rules/` |
| 目标项目部署 | `.cursor/commands/`、`.cursor/skills/`、`.cursor/agents/`、`.cursor/rules/` |

文件名保持 `spec-os.<子命令>.md`，与 slash command 名称一致（布局与 `spec-lite` 相同）。**本命令写入的是目标项目的 `docs/` 文档树**，不修改 `.cursor/` 下文件。

## 步骤

### 1. 级联调用 spec-lite.init

读取并执行 `spec-lite.init` 命令（含其声明的 skills）。该命令负责：

- 创建 `docs/constitutions/` + `README.md`
- 创建 `docs/features/`、`docs/props/`
- 幂等：已存在则跳过

执行完毕后继续下一步，不重复输出 spec-lite.init 的完成信息。

### 2. 创建或补齐 docs/blueprints/

检测 `docs/blueprints/`：

- **目录不存在** → 创建目录，并创建 `docs/blueprints/README.md`（模板见下）。
- **目录已存在**：
  - 若 `docs/blueprints/README.md` **不存在** → **仅**创建该文件（模板见下），不改动目录内已有其他文件。
  - 若 `README.md` 已存在 → 跳过，不修改任何文件。

模板（`docs/blueprints/README.md`）：

```markdown
# Blueprints

> spec-os 设计命令的详细产出。按 topic 组织子目录，由各 design/plan 命令按需创建。

## 目录说明

| 子目录 | 内容 | 写入命令 |
|--------|------|---------|
| `overview/` | 全局产品设计 | design.overview |
| `tech/` | 技术架构分析 | design.tech |
| `ux/` | 交互设计和用户流 | design.ux |
| `milestones/` | 版本规划 | plan.milestone |
| `suggestions/` | Feature 建议和 prompt | plan.suggest |
| `{aspect}/` | 纵深设计文档 | design.deep |

子目录按需创建，不预建空目录。
```

### 3. 输出结果

扫描最终状态，输出统一的完成信息：

```
spec-os.init 完成 ✓

docs/
├── constitutions/
│   └── README.md    {created | already exists}
├── blueprints/
│   └── README.md    {created | already exists}
├── features/         {created | already exists}
└── props/            {created | already exists}

建议下一步：运行 spec-os.design.overview 开始全局产品设计。
```

每个条目标注 `created`（本次创建）或 `already exists`（已存在，跳过）。

## 验收方式

### 手动

- 首次执行后：`docs/constitutions/README.md`、`docs/blueprints/README.md`、`docs/features/`、`docs/props/` 均存在；输出中路径状态与磁盘一致。
- 再次执行：上述已存在项均为 `already exists`，且**不得改写**已有 `README.md` 内容。
- 与「路径与索引约定」「`.cursor/` 部署路径」对照无歧义。

### 自动化（可选）

在目标仓库根执行（路径随 feature 合并结果可调）：

```bash
bash feat/spec-os-init/scripts/verify-spec-os-init-layout.sh .
```

详细勾选清单见同 feature 下 `ACCEPTANCE.md`。

## 幂等性保证

- 级联的 `spec-lite.init` 自身幂等
- `docs/blueprints/README.md` 已存在时不修改其内容；目录内其他文件不由本命令改写
- 多次运行结果与单次运行一致

## 权限边界

| 可读取 | 可写入 | 严禁 |
|--------|--------|------|
| `docs/constitutions/`、`docs/blueprints/`（检测存在性） | 委托 spec-lite.init 写入 `docs/constitutions/` 等 | 覆盖已有 `README.md` 内容 |
| | `docs/blueprints/` 目录（不存在则创建） | 修改 `docs/blueprints/` 下除新建 `README.md` 外的已有文件 |
| | `docs/blueprints/README.md`（仅当该文件尚不存在时创建） | |

## 边界条件

| 情况 | 处理 |
|------|------|
| 全部已存在 | 输出「已初始化」确认 + 建议下一步 |
| 仅 `docs/constitutions/` 存在（spec-lite 已初始化） | spec-lite.init 跳过已有部分；本步骤创建或补齐 `docs/blueprints/` |
| `docs/blueprints/` 已存在但无 `README.md` | 仅创建 `README.md`，不触碰其他文件 |
| 全新项目 | spec-lite.init 创建基础层，本命令追加 docs/blueprints/ |
