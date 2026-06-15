# spec-lite.resolve-feature

解析当前要操作的 feature，或从自然语言描述派生新 feature 的 slug。两个职责共享 `docs/features/` 目录作为数据源。

## 职责 A：解析当前 feature

确定当前操作的目标 feature。列出 `docs/features/` 目录下所有 open feature，根据数量自动选择或提示用户选择。

### 输入

- `docs/features/` 目录的文件系统状态

### 输出

- `slug`: 用户选定的当前 feature 的 slug

### 解析算法

#### Step 1: 扫描目录

列出 `docs/features/` 目录下所有**直接子目录**（不递归）。每个子目录代表一个 open feature，目录名即 slug。

#### Step 2: 分支判断

**情况 A — 恰好 1 个 feature：**

自动选择该 feature，输出确认信息：

> 当前 feature：`{slug}`

不询问用户，直接进入后续步骤。

**情况 B — 2 个及以上 feature：**

列出所有 feature，要求用户选择：

```
存在多个 open feature，请选择：
1. `{slug-a}` — {读取 README.md 第一行的描述}
2. `{slug-b}` — {读取 README.md 第一行的描述}
...
```

每个选项附带 `docs/features/{slug}/README.md` 中 `# Feature:` 行后的描述文字。若 README.md 不存在或无法解析，显示 `（无描述）`。

等待用户输入序号后返回对应 slug。

**情况 C — 0 个 feature：**

输出错误并中止：

> ⚠️ 没有找到 open feature。请先运行 `/spec-lite.feature.new`。

### 边界条件

- `.gitkeep` 文件不算作 feature 目录，应忽略
- 目录名中含空格或非法字符时，仍显示但标注警告
- 用户输入无效序号时，重新提示选择

## 职责 B：派生新 slug

将用户的自然语言描述转换为合法的 kebab-case slug，并校验唯一性。

### 输入

- `description`: 用户提供的 feature 描述（中文或英文，一句话）
- `existing_slugs`: 当前 `docs/features/` 目录下已有的子目录名列表

### 输出

- `slug`: 合法的、唯一的 kebab-case 字符串

### 转换规则

#### Step 1: 提取关键词

从描述中去除虚词，保留核心语义词。

**中文虚词表（去除）：** 的、了、一个、实现、添加、创建、开发、完成、支持、进行、使用、通过

**英文虚词表（去除）：** a, an, the, to, for, with, and, or, in, on, of, is, are, implement, add, create, develop, build, support

#### Step 2: 翻译（仅中文输入）

若输入含中文，将关键词翻译为英文：
- 使用常见的技术术语（如 "用户注册" → "user registration"，不是 "user sign-up"）
- 优先使用该领域的标准英文表达

#### Step 3: 生成 kebab-case

- 全部小写
- 空格和下划线替换为 `-`
- 去除所有非字母数字和 `-` 的字符
- 合并连续的 `-`

#### Step 4: 长度控制

- 目标：2-4 个单词（通过 `-` 分隔计数）
- 若超过 4 个单词：保留最具辨识度的 2-4 个
- 若少于 2 个单词：可以接受，不强制补充

### Slug 示例

| 输入描述 | 提取关键词 | 翻译 | 最终 slug |
|---------|-----------|------|----------|
| "用户注册后发送欢迎邮件" | 注册、欢迎邮件 | registration, welcome-email | `welcome-email` |
| "为 spec-lite 创建 skills 系统" | spec-lite、skills 系统 | skills, system | `skill-system` |
| "Add dark mode toggle to settings" | dark mode, toggle, settings | — | `dark-mode-toggle` |
| "实现基于 JWT 的用户认证" | JWT、用户认证 | jwt, user-auth | `jwt-user-auth` |
| "重构数据库连接池" | 重构、数据库连接池 | refactor, db-connection-pool | `db-connection-pool` |

### Slug 反例

| 输入 | 错误 slug | 原因 | 正确 slug |
|------|----------|------|----------|
| "添加一个新的用户管理功能" | `add-a-new-user-management-feature` | 未去除虚词，过长 | `user-management` |
| "用户注册" | `User-Registration` | 未转小写 | `user-registration` |
| "实现OAuth2.0认证" | `implement-oauth2.0-auth` | 保留了虚词"实现"和特殊字符"." | `oauth2-auth` |

### 唯一性检查

1. 列出 `docs/features/` 目录下所有子目录名
2. 若生成的 slug 与某个已有目录名完全相同 → **冲突**
3. **自动消解：** 在基础 slug 后追加 `-2`、`-3`、… 直至唯一；后缀数字递增，最终字符串仍须符合 `[a-z0-9-]+`
4. 在创建 README 前的输出中**一句话注明**最终 slug，**不要求用户确认**

## 质量检查点

- [ ] 正确忽略 `.gitkeep` 等非目录项
- [ ] 单 feature 时不询问用户，直接选定
- [ ] 多 feature 时每个选项含描述信息
- [ ] 无 feature 时明确报错并提示 `feature.new`
- [ ] 返回的 slug 与目录名完全匹配
- [ ] slug 全小写，仅含 `[a-z0-9-]`
- [ ] slug 长度 2-4 个单词
- [ ] 与已有目录冲突时已自动追加后缀
