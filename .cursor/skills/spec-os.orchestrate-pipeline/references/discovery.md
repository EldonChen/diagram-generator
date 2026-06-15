# Skill 自动发现协议

基于命名约定的 skill 发现与注入机制，支持内建 + 用户自定义专家能力。

## 发现时机

- **FULL 策略**: Phase 1 完成后、Phase 2 开始前
- **SKIP_GATHER 策略**: Phase 2 开始前

## 发现规则

1. 扫描 `spec-os/skills/` 目录
2. 匹配 `spec-os.analyze-*/SKILL.md` 的目录
3. 读取每个匹配 skill 的 SKILL.md 前 10 行，提取 name 和首段描述

## 关联规则

基于 skill 描述中的领域关键词 + 当前 command 类型，判定是否将 skill 注入 Phase 2 agent prompt：

| command 类型 | 关联判定 |
|-------------|---------|
| design.overview | 与产品分析相关的 skill |
| design.tech | 与技术分析相关的 skill |
| plan.milestone | 所有 analyze-* skill |
| plan.suggest | 与当前 milestone 主题相关的 skill |

## 注入方式

在 expert agent 的 Task prompt 中追加：

```
## 补充专家知识
{skill SKILL.md 的完整内容}
```

## 内建 vs 用户扩展

### 内建 skill（始终加载，不依赖发现）

- `spec-os.analyze-product`
- `spec-os.analyze-tech`
- `spec-os.audit-quality`
- `spec-os.derive-roadmap`

### 用户扩展 skill（通过发现机制纳入）

以 `spec-os.analyze-*` 为前缀的 skill 可被自动发现并按关联规则纳入调度。

典型用例：用户的项目使用了不常见的技术栈（如特定嵌入式框架、领域特定语言），通过创建 `spec-os.analyze-{domain}` skill 扩展系统的技术分析能力。

## 非分析类扩展

用户若需注册非"分析"类扩展（如自定义审计规则），需在 `orchestrate-pipeline` 的调度表（`references/dispatch.md`）中显式声明。
