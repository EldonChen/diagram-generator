# spec-lite.harness-analyzer

对目标仓做全量静态扫描，归纳结构化 RepoProfile 快照。由 `harness.new` 内嵌调用，不作为独立命令暴露给用户。

## 输入

- `target_path`：目标仓根目录的绝对路径（由 harness.new 传入）

## 输出

- **会话上下文**：RepoProfile 对象（JSON），供 harness.new 直接消费
- **落盘文件**：路径由调用方（harness.new）指定；harness.new 默认写入
  `docs/features/{harness-slug}/repo-profile.md`（不向目标仓写入任何文件）
  格式：YAML frontmatter + JSON block + Markdown 报告

输出格式与 RepoProfile JSON schema 见 `references/repo-profile-schema.md`。

## 扫描算法

扫描分 5 个 Phase 顺序执行。**所有工具调用仅限 Glob / Grep / Read（只读），禁止执行任何代码。**

### Phase 1：根目录清单

1. Glob `{target_path}/*` 和 `{target_path}/.*`，列出一级所有条目
2. 读取 `{target_path}/README.md`（若存在）

**产出：**
- `dir_structure.root_dirs`：每项含 `name`、推断 `purpose`、`confidence`
- `dir_structure.depth_hint`：初步判断 `single_package | monorepo | monolith`

### Phase 2：Monorepo 检测

检测到以下任意一个指标即判定为 monorepo：

| 证据 | 说明 |
|---|---|
| `packages/` / `apps/` / `libs/` / `services/` 下含独立 manifest | 子包结构 |
| `package.json` 含 `workspaces` 字段 | npm/yarn workspace |
| `pnpm-workspace.yaml` | pnpm workspace |
| `go.work` | Go workspace |
| `nx.json` / `lerna.json` / `turbo.json` | Monorepo 工具配置 |

**若判定为 monorepo：**
- 将 `meta.is_monorepo` 设为 `true`，`meta.analyzed_workspace` 设为 target_path
- Phase 3–5 仍以传入的 `target_path` 为根继续（调用方 harness.new 步骤 3 已完成子仓选择，传入的是已解析的子仓路径）

**若为单仓：** 直接进入 Phase 3。

### Phase 3：技术栈识别

#### 3.1 依赖清单扫描

按优先级尝试以下 manifest（存在则读取）：

`package.json` → `go.mod` → `Cargo.toml` → `requirements.txt` / `pyproject.toml`
→ `pom.xml` / `build.gradle` → `composer.json` → `Gemfile` → `mix.exs` → `*.csproj`

每找到一个 manifest：提取语言 + 运行时版本；runtime 依赖（前 20 条）；dev 依赖（前 10 条）。

#### 3.2 源文件覆盖确认

Glob `src/**/*.{ts,tsx,js,jsx,py,go,rs,java,cs,rb,php,swift,kt}`，验证并补充语言结论。

#### 3.3 构建工具识别

查找：`tsconfig.json`、`vite.config.*`、`webpack.config.*`、`rollup.config.*`、
`Makefile`、`Taskfile*`、`justfile`、`build.sh`

**产出：** `tech_stack[]`（每项含 `name` / `version` / `role` / `confidence` / `evidence[]`）

### Phase 4：入口点、CI/CD、测试策略

**入口点：**
- 读取 manifest 的 `main` / `bin` / `module` 字段
- Glob 查找：`main.*`、`index.*`、`cmd/main.*`、`src/main.*`、`app.*`、`server.*`

**CI/CD：**
- Glob：`.github/workflows/*.{yml,yaml}`、`.gitlab-ci.yml`、`Jenkinsfile`、
  `.circleci/config.yml`、`.travis.yml`、`Dockerfile`、`docker-compose.yml`

**测试策略：**
- 从 dev 依赖识别框架（jest、vitest、pytest、rspec、cargo test 等）
- Glob 查找：`**/__tests__/`、`**/tests/`、`**/spec/`、`*.test.*`、`*.spec.*`（只统计路径，不全量读取）
- 查找覆盖率配置：`jest.config.*`、`.coveragerc`、`playwright.config.*`、`cypress.config.*`

**产出：** `entry_points[]`、`ci_config`、`test_strategy`

### Phase 5：代码模式归纳

- 目录命名推断架构：`controllers/services/models` → MVC；`cmd/pkg/internal` → Go 惯用；`domain/application/infrastructure` → DDD
- Glob 采样 5–10 个文件名，推断命名约定（camelCase / snake_case / PascalCase）
- 记录模块边界 hint

**产出：** `code_patterns`

## 置信度规则

| 级别 | 含义 | 判定条件 |
|---|---|---|
| `high` | 直接证据，无歧义 | 文件存在 + 内容明确包含该技术 |
| `medium` | 间接证据，可信但非唯一解释 | 目录命名 / 文件扩展名推断 |
| `low` | 弱信号 | 仅凭一两个文件名猜测 |
| `unknown` | 无法判定 | 附原始证据（文件名 + 内容片段） |

`unknown` 字段**不得留空**，必须附证据：
```
"confidence": "unknown",
"evidence": ["发现 *.lfe 文件，疑似 LFE (Lisp Flavoured Erlang)，无更多线索"]
```

## 质量检查点

- [ ] 所有工具调用均为只读（Glob / Grep / Read），无 Shell 执行
- [ ] Phase 2 已运行 monorepo 检测；检测为 monorepo 时 meta.is_monorepo = true 且 meta.analyzed_workspace 已记录 target_path
- [ ] JSON 包含全部 7 个核心字段（tech_stack / dir_structure / entry_points / dependencies / ci_config / test_strategy / code_patterns）且无空值
- [ ] 每个 tech_stack 条目含置信度标注
- [ ] 所有 `unknown` 字段附原始证据，非空字符串
- [ ] 落盘文件含 YAML frontmatter + JSON 代码块 + Markdown 报告三节
- [ ] Markdown 报告各节与 JSON 数据一致（不编造额外结论）
