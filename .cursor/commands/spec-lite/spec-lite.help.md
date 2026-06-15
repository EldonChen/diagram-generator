# spec-lite.help

输出 spec-lite 所有可用命令的快速参考。

## 输出内容

直接输出以下内容，不询问任何问题：

---

## spec-lite 命令参考

| 命令 | 用途 | 使用时机 |
|------|------|---------|
| `/spec-lite.init` | 初始化三层目录结构 | 首次使用，或 fork template 后 |
| `/spec-lite.feature.new` | 开始一个新 feature | 有新需求要实现时 |
| `/spec-lite.feature.spec` | 为 feature 生成规格文档 | feature.new 后需要明确目标时 |
| `/spec-lite.feature.coding` | 生成或迭代 feature 代码 | 随时，可反复调用 |
| `/spec-lite.feature.test` | 生成单元测试、变更说明和验收指南 | 编码完成后，合并前。`--all` 为全项目生成测试 |
| `/spec-lite.feature.merge` | 完成 feature，生成知识提案 | 代码开发完成，准备合并到主干时 |
| `/spec-lite.apply-prop` | 将提案沉淀到 docs/constitutions/ | 积累了若干 feature 后，想更新项目知识时 |
| `/spec-lite.sync-doc` | 对比代码与 constitutions 文档的差异 | 文档可能过时，需要校准时 |
| `/spec-lite.help` | 显示本帮助信息 | 任何时候 |

## 标准工作流

```
/spec-lite.init
  ↓
/spec-lite.feature.new       ← 描述需求，对齐关键决策
  ↓ （可选）
/spec-lite.feature.spec      ← 问答对齐后生成规格
  ↓
/spec-lite.feature.coding    ← 编写代码（可反复）
  ↓ （可选）
/spec-lite.feature.test      ← 生成测试 + 变更说明 + 验收指南
  ↓
/spec-lite.feature.merge     ← 收尾，生成 prop
  ↓ （积累多个 prop 后）
/spec-lite.apply-prop        ← 沉淀知识
  ↓ （文档过时时可选）
/spec-lite.sync-doc          ← 校准文档
```

## 三层目录

| 目录 | 含义 |
|------|------|
| `docs/constitutions/` | 项目长期知识（只增不删） |
| `docs/features/{slug}/` | 进行中的 feature 文档（merge 后删除） |
| `docs/props/{slug}.md` | 待沉淀的知识提案（apply 后删除） |

## Skills 系统

命令通过 `.cursor/skills/` 中的 skill 文件获取模板和执行细节。skill 分三层：

| 层 | 前缀 | 用途 |
|----|------|------|
| L1 原子工具 | `util-` | slug 派生、feature 选择等可复用逻辑 |
| L2 文档模板 | `tpl-` | README / spec / prop / constitution 等模板 |
| L3 交互模式 | `ux-` | git 操作指引等交互规范 |

---
