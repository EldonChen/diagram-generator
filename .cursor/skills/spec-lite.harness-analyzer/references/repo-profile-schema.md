# repo-profile-schema

RepoProfile 的 JSON schema 定义与落盘文件格式。

## JSON Schema

```jsonc
{
  // ── 元信息 ──────────────────────────────────────────
  "meta": {
    "repo_name":          "string",          // 根目录名
    "generated_at":       "ISO 8601",
    "source_commit":      "string | null",   // git rev-parse HEAD；无 git 则 null
    "is_monorepo":        "boolean",
    "analyzed_workspace": "string | null"    // monorepo 时记录用户选择的子仓路径
  },

  // ── 核心字段（7 个） ─────────────────────────────────

  "tech_stack": [
    {
      "name":       "string",                // 如 "TypeScript"、"React"、"PostgreSQL"
      "version":    "string | null",         // 检测到的版本范围，检测不到为 null
      "role":       "primary_language | framework | runtime | build_tool | database | other",
      "confidence": "high | medium | low | unknown",
      "evidence":   ["string"]               // 证据来源，如 ["package.json#devDependencies"]
    }
  ],

  "dir_structure": {
    "root_dirs": [
      {
        "name":       "string",              // 如 "src/"
        "purpose":    "string",              // 如 "source code"、"tests"、"config"
        "confidence": "high | medium | low | unknown"
      }
    ],
    "depth_hint": "single_package | monorepo | monolith"
  },

  "entry_points": [
    {
      "path":       "string",               // 相对于 analyzed_workspace 的路径
      "type":       "cli | server | library | worker | other",
      "confidence": "high | medium | low | unknown"
    }
  ],

  "dependencies": {
    "manifest_files": ["string"],           // 检测到的清单文件路径列表
    "runtime":  [{ "name": "string", "version": "string", "source": "string" }],
    "dev":      [{ "name": "string", "version": "string", "source": "string" }],
    "workspace_deps": "null | object"       // monorepo 内部依赖关系（非 monorepo 为 null）
  },

  "ci_config": {
    "systems":        ["string"],           // 如 ["GitHub Actions", "Docker"]
    "workflow_files": ["string"],
    "stages":         ["string"],           // 推断的 stage 列表，如 ["test", "build", "deploy"]
    "confidence":     "high | medium | low | unknown"
  },

  "test_strategy": {
    "frameworks": [{ "name": "string", "confidence": "high | medium | low | unknown" }],
    "test_dirs":  ["string"],
    "coverage_config": "string | null",
    "e2e":        "string | null",          // e2e 工具名，如 "Playwright"、"Cypress"
    "confidence": "high | medium | low | unknown"
  },

  "code_patterns": {
    "naming_convention":      "string",     // 如 "camelCase files, PascalCase classes"
    "module_boundary_hints":  ["string"],   // 如 ["src/", "lib/"]
    "architectural_hints":    ["string"],   // 如 ["MVC: controllers/, services/, models/"]
    "confidence":             "high | medium | low | unknown"
  },

  // ── 动态扩展位 ────────────────────────────────────────
  "extra_signals": {}                       // 非核心发现，harness.new 不消费
}
```

## 落盘文件格式

`.harness/repo-profile.md` 的完整结构：

````
---
schema_version: "1.0"
generated_at: "2026-04-08T12:00:00Z"
source_commit: "a1b2c3d"
---

```json
{ /* RepoProfile JSON，与上方 schema 对齐 */ }
```

## 分析报告

### 技术栈

| 名称 | 版本 | 角色 | 置信度 |
|------|------|------|--------|
| TypeScript | 5.x | primary_language | high |

### 目录结构

`single_package`

| 目录 | 推断用途 | 置信度 |
|------|---------|--------|
| src/ | source code | high |

### 入口点

- `src/index.ts` — library (high)

### 依赖概览

- manifest: `package.json`
- runtime: express ^4.18, ...（前 10 条）
- dev: jest ^29, typescript ^5, ...（前 5 条）

### CI/CD

- 系统：GitHub Actions
- workflows：.github/workflows/ci.yml
- stages：test → build → deploy

### 测试策略

- 框架：Jest (high)
- 测试目录：src/__tests__/
- 覆盖率配置：jest.config.ts

### 代码模式

- 命名约定：camelCase files, PascalCase classes
- 架构 hint：layered (controllers/, services/, models/)
````
