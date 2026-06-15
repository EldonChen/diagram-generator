# spec-os.plan.milestone

规划版本 milestone 或在方向变更时执行影响分析并重新规划。通过多输入源自动推导版本目标与建议任务池，替代手工枚举。

## 前置条件

- `docs/constitutions/` 存在且 vision 有内容
- `docs/blueprints/` 存在

## 输入


| 数据源                                          | 位置                                           |
| -------------------------------------------- | -------------------------------------------- |
| Constitutions（vision、已有约定）                   | `docs/constitutions/`                        |
| 已有 milestone 历史（completed/active/superseded） | `docs/blueprints/milestones/`                |
| Backlog ideas                                | `docs/blueprints/milestones/backlog.md`（如存在） |
| 前版本已完成列表与建议任务池                               | 最近的 completed/active milestone 文件            |
| 项目状态摘要（文档同步、代码漂移、vision 路径）                  | `docs/` + `spec-os/` 综合分析                    |
| 覆盖度缺口                                        | constitutions vs 代码实现的差异分析                   |
| 版本主题                                         | 用户直接提供，或通过访谈推导                               |


## 输出规格

### 新版本规划

- **版本概览**：主题 + 版本目标（G编号 + 叙事 + 验收条件）+ 建议任务池表格（五列：优先级/目标/描述/待细化/完成信号）
- **路线图定位**
- **风险与待决**（含 gap 问题，≤ 3 个，附建议选项）

写入目标：`docs/blueprints/milestones/{version}.md`（draft 或 active）。写入后，旧 active milestone → superseded。已纳入任务池的 backlog idea 从 backlog.md 移除。

### 方向变更

- **变更类型**：pivot / adjustment / expansion
- **旧 vs 新对比**：版本目标对比 + 任务池对比（保留项 / 新增项 / 淘汰项）
- **摘要**

写入目标：旧 milestone → superseded，新 milestone → draft，继承标记保留的任务。

## 约束

### 意图检测


| 信号                                                      | 模式        |
| ------------------------------------------------------- | --------- |
| 用户输入含方向变更信号（"调整方向/pivot/换成/改为/不做了"）且存在 active milestone | **方向变更**  |
| 其他                                                      | **新版本规划** |


### 伪分析红线

输出中每个结论性判断须可回溯到至少一个实时输入源（项目状态 / 覆盖度缺口 / 前版本遗留）；禁止将已有文档（vision / backlog / 前版本 milestone）的原有描述换个说法搬入输出。新版本规划与方向变更两种模式均适用。

❌ 版本目标搬运 vision：
> G1: 完善产品的用户体验和核心功能
> 验收: 用户体验得到完善

（措辞直接取自 vision.md，未结合前版本完成状态与当前缺口推导；验收条件是目标的同义反复，不可独立验证）

✅ 版本目标动态推导：
> G1: 将首屏渲染从 3.2s 降至 1.5s——前版本性能审计发现 bundle splitting 缺失是主因
> 验收: Lighthouse Performance score ≥ 90

（从前版本完成状态 + 覆盖度缺口交叉推导，目标含具体差距数据；验收可独立执行）

❌ 任务池搬运 backlog：
> | ☆ | G1 | 优化页面加载性能 | — | 性能优化完成 |

（描述照搬 backlog idea 原文，完成信号是描述的同义反复）

✅ 任务池动态推导：
> | ☆ | G1 | 拆分 vendor bundle 并启用 route-level code splitting | — | Lighthouse Performance score ≥ 90 |

（从版本目标向下拆解为可交付动作，完成信号为可独立验证的指标）

### 交互原则

- 用户未提供具体版本主题时，通过 AskQuestion 访谈推导（痛点、优先范围、版本规模偏好），再推荐候选主题供选择
- 有 active milestone 且无变更信号时，须先确认意图：规划新版本 or 迭代当前
- 呈现规划结果后必须让用户确认才写入（确认为草稿 / 确认并激活 / 调整范围 / 先回答信息缺口）
- 方向变更须让用户确认影响分析后才执行
- 以统一 AI 助手口吻呈现，不暴露内部 agent 分工

### 边界条件


| 情况                     | 处理                                |
| ---------------------- | --------------------------------- |
| docs/constitutions/ 为空 | 中止，提示运行 `spec-os.design.overview` |
| docs/blueprints/ 不存在   | 中止，提示运行 `spec-os.init`            |


## 可用的工具


| 类型    | 资源                   | 能力                           |
| ----- | -------------------- | ---------------------------- |
| skill | orchestrate-pipeline | Pipeline 编排、agent 调度、结果合并、容错 |
| skill | render-doc           | milestone 文档模板与渲染            |
| skill | resolve-gaps         | 信息缺口检测与结构化提问                 |
| agent | gather-project-state | 项目状态摘要 + Spec-Code 同步检测      |
| agent | quality-expert       | 覆盖度分析、验证与 gap 检测             |
| agent | planning-expert      | 版本目标推导、任务池生成、影响分析            |
