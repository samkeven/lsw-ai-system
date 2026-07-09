# ADR 0001：项目目录结构与 Monorepo 架构

- 状态：已采纳（Phase 1）
- 日期：2026-07-09
- 决策者：李少文（产品/内容负责人）、首席架构师（Claude）

## 背景

LSW AI System 的目标不是一个普通网站，而是一套**长期维护的 AI 操作系统**：
它既要沉淀内容（课程/文稿/知识），也要沉淀能力（agents/skills/prompts/mcp），
还要长出面向用户的产品（website/apps）。这三层东西的迭代节奏、审核方式、
消费者都不一样，必须在目录结构上就把边界画清楚，否则半年后会退化成一个
"什么都往里塞"的仓库。

同时，这个仓库将被多个 AI 编码工具共同维护：Claude Code、Codex、Cursor、
VS Code（含 Copilot）。如果每个工具的说明文件各写一份，很快就会互相矛盾。
本 ADR 同时给出"单一事实来源 + 各工具薄适配层"的解法。

## 设计原则

1. **内容与代码分层，分开治理**
   `knowledge/`、`prompts/`、`agents/`、`skills/` 是"数据"——由人和 AI 共同
   编写、评审节奏较快；`apps/`、`packages/` 是"软件"——走正常的工程规范
   （类型检查、测试、CI）。两者版本历史都在同一个 git 仓库里，但目录边界
   保证它们可以独立演化、独立发权限。

2. **每类概念只有一个权威目录，且可被引用**
   agent 引用 skill，skill 引用 prompt，workflow 编排 agent + skill +
   knowledge。禁止跨目录复制粘贴同一份内容；引用关系用相对路径或 ID。

3. **核心与工具解耦，工具是适配层**
   `knowledge/prompts/agents/skills/mcp` 全部用工具无关的 Markdown/YAML
   描述，不绑定任何单一 AI 工具的私有格式。每个 AI 工具自己的配置文件
   （`CLAUDE.md`、`.cursor/rules`、`AGENTS.md` 等）只做"指路"，不重复正文。

4. **Monorepo，但不强制一切都是 npm 包**
   `apps/*`、`packages/*` 是 pnpm workspace 成员；`knowledge/prompts/agents/
   skills/mcp/workflows` 是纯文本资产，不参与 JS 构建图，但和代码共享同一次
   commit、同一条 PR 流水线，保证内容变更和代码变更可以原子化关联。

5. **每个顶层目录自带 README，自证职责**
   任何人（人类或 AI）打开一个目录，第一件事应该能读到"这里能放什么、
   不能放什么、由谁评审、生命周期是什么"。

## 目录结构总览

```
lsw-ai-system/
├── AGENTS.md                 # 跨工具权威说明（Codex/Cursor 原生读取）
├── CLAUDE.md                 # Claude Code 专用入口，指向 AGENTS.md
├── README.md                 # 面向人类的项目总览
├── package.json               # 根 workspace 清单
├── pnpm-workspace.yaml         # workspace 成员声明
├── turbo.json                  # 任务编排/缓存
├── .cursor/rules/               # Cursor 规则（薄适配层）
├── .vscode/                     # VS Code 推荐配置
├── .github/workflows/           # CI（lint/test/build，phase 2 落地）
├── docs/
│   └── architecture/            # ADR：架构决策记录（本文件所在处）
├── apps/                        # 可独立部署的应用
├── packages/                    # apps 之间共享的代码库
├── knowledge/                   # 内容与知识的唯一事实来源
│   ├── episodes/                 # 视频/播客文稿
│   ├── notes/                    # 研究笔记、参考资料
│   └── glossary/                 # 术语表
├── prompts/                     # 版本化的 prompt 库
│   ├── system/                   # 各 agent 的 system prompt
│   ├── tasks/                    # 任务型 prompt 模板
│   └── evaluations/               # 评测用 prompt / rubric
├── agents/                      # agent（角色）声明式定义
│   └── definitions/
├── skills/                      # 可复用技能（Claude Code Skill 及可移植版本）
├── mcp/                         # MCP 服务与各工具客户端配置
│   ├── servers/                  # 自建 MCP server 实现
│   └── configs/                  # 各工具（claude/cursor/vscode）的接入配置
├── workflows/                   # agent/skill/knowledge 的编排与调度
│   ├── content-pipeline/          # 内容生产流水线定义
│   └── crons/                     # 定时任务定义
└── scripts/                      # 仓库维护脚本（非产品代码）
```

## 各目录职责详解

### `apps/`
- **是什么**：最终可部署的产品，每个子目录是一个独立可构建/可部署的应用
  （例如 `apps/website`，未来可能有 `apps/admin`）。
- **不是什么**：不是共享逻辑的地方——跨 app 复用的代码应下沉到 `packages/`。
- **消费关系**：读取 `packages/*` 的共享代码；通过 `mcp/` 或
  `packages/sdk`（未来）访问 `knowledge/agents/prompts` 里的内容/能力。
- **评审节奏**：常规工程 PR 流程（lint/typecheck/test/build）。

### `packages/`
- **是什么**：`apps/*` 之间共享的内部库：UI 组件、公共类型、
  eslint/tsconfig/tailwind 预设、未来的 SDK（例如封装对 knowledge/agents
  的读取）。
- **原则**：只有被 ≥2 个 app 需要、或明确可预见会被复用的代码才下沉到这里；
  避免"预防性抽象"。

### `knowledge/`
- **是什么**：这个系统的"大脑"原料——课程/视频文稿（`episodes/`）、研究
  笔记（`notes/`）、标准化术语（`glossary/`）。是所有 agent 回答问题、
  网站生成内容的事实来源。
- **格式约定**：Markdown + YAML frontmatter（`status: draft|review|
  published`、`owner`、`updated`、`tags`）。`episodes/` 用两位数字前缀
  排序（如 `01-什么是AI.md`）。
- **谁来写**：内容负责人（少文）主导，AI 可协助起草/整理，但发布状态
  变更（draft → published）应由人确认。

### `prompts/`
- **是什么**：与代码解耦的 prompt 版本库，方便复用、对比、评测。
  - `system/`：各 agent 的人格/职责/边界。
  - `tasks/`：一次性或重复性任务模板（如"文稿转发布稿"）。
  - `evaluations/`：用于评估 agent/prompt 质量的评测用例与打分标准。
- **原则**：prompt 与"用哪个模型/走哪个 agent"解耦——同一个 prompt 可以
  被不同 agent 引用。

### `agents/`
- **是什么**：声明式的"角色卡"——每个 agent 是谁、职责边界、允许用什么
  工具/数据、引用哪些 `prompts/system` 和 `skills`。`agents/registry.md`
  （phase 2 建立）作为全部 agent 的索引。
- **和 `.claude/agents`、Codex/Cursor 自定义 agent 的关系**：这里是
  工具无关的权威定义；各工具私有目录下的 agent 配置是从这里生成/映射的
  薄适配文件，不单独维护第二份定义。

### `skills/`
- **是什么**：可复用的"操作步骤"——遵循 Claude Code Skill 的
  `SKILL.md + references/` 约定书写，但内容尽量工具无关，方便未来被
  Codex/Cursor 的等价机制复用。
- **和 `agents/` 的关系**：agent 是"谁"，skill 是"怎么做"；一个 agent
  可以声明使用多个 skill。

### `mcp/`
- **是什么**：连接 agent 与外部工具/数据的基础设施。
  - `servers/`：本项目自建的 MCP server（例如未来暴露 `knowledge/` 内容
    的检索服务）。
  - `configs/`：各客户端（Claude Desktop/Code、Cursor、VS Code）接入这些
    server 的配置片段——同一个 server，多份"接线图"，而不是重复实现。

### `workflows/`
- **是什么**：agent + skill + knowledge 的编排与调度。
  - `content-pipeline/`：内容生产链路（例如"文稿 → 提纲 → 发布稿"的
    多步骤编排定义）。
  - `crons/`：定时/自动运行的任务定义（例如复用 Claude Code 的
    `/loop`、Routine 机制）。
- **和 `.github/workflows` 的关系**：`.github/workflows` 是 CI/CD
  （代码层面的自动化）；本目录是"AI 工作流"（内容/agent 层面的自动化），
  两者关注点不同，故分开。

### `docs/architecture/`
- **是什么**：ADR（架构决策记录），编号递增（`0001-`、`0002-`……）。
  记录"为什么这样设计"，独立于任何单一 AI 工具的上下文/记忆，保证决策
  可追溯。

### 根目录工具文件
- `AGENTS.md`：跨工具权威说明（见下节）。
- `CLAUDE.md`：Claude Code 专用入口。
- `.cursor/rules/`：Cursor 规则。
- `.vscode/`：人类开发者 + Copilot 的编辑器配置。

## Monorepo 技术选型

- **包管理器**：pnpm（workspace 语义清晰、磁盘效率高、事实标准）。
- **任务编排/缓存**：Turborepo（零基础设施、配置简单、与 Next.js 生态
  契合度高）。当图谱/代码生成需求变复杂时，可平滑迁移到 Nx——这是
  已被广泛验证的迁移路径，故当前不预先引入 Nx 的复杂度。
- **workspace 范围**：仅 `apps/*` 与 `packages/*` 参与 pnpm workspace；
  `knowledge/prompts/agents/skills/mcp/workflows` 是纯文本资产，不进入
  JS 构建图，但与代码共享同一个 git 历史。
- **apps/website 默认技术栈建议**（留待 Phase 2 决策时确认）：
  Next.js + TypeScript + Tailwind——内容型产品 + AI 能力集成的主流选择，
  非本 ADR 强制锁定。

## 跨工具协作策略（Claude Code / Codex / Cursor / VS Code）

核心思路：**单一事实来源 + 各工具薄适配层**，避免四份说明书互相打架。

| 层级 | 文件/目录 | 定位 |
|---|---|---|
| 权威 | `AGENTS.md`（根目录） | 工具无关的完整说明：项目是什么、目录地图、约定、如何新增 agent/skill/prompt。Codex、Cursor 均已原生支持读取该文件。 |
| 适配 | `CLAUDE.md`（根目录） | 极简，仅写"先读 AGENTS.md"+ Claude Code 专属信息（可用 skills、subagents 建议）。 |
| 适配 | `.cursor/rules/*.mdc` | 简短规则，指回 `AGENTS.md`/`docs/`，不复述正文。 |
| 适配 | `.vscode/settings.json` `.vscode/extensions.json` | 人类开发者 + Copilot 的编辑器设置，引用 `packages/config` 中的共享 lint/format 规则。 |
| 适配 | `mcp/configs/` | 每个工具接入同一批 `mcp/servers/` 的连接配置。 |

补充约定：
- 每个顶层目录（`knowledge/ prompts/ agents/ skills/ mcp/ workflows/ apps/
  packages/`）都有自己的 `README.md`，作为该目录范围内的"局部权威"，
  四个工具都能读懂（不依赖任何工具私有语法）。
- 未来如需目录级别的 Claude 专属行为，可以加 `CLAUDE.md`，但正文内容
  仍以该目录的 `README.md` 为准，`CLAUDE.md` 只做指路，避免重复维护。

## 生命周期与元数据约定（用于 knowledge/prompts/agents）

统一用 YAML frontmatter 标注：

```yaml
---
status: draft # draft | review | published | deprecated
owner: 少文
updated: 2026-07-09
tags: [ai-basics, episode]
---
```

- `status` 是内容能否被下游（网站发布、agent 引用）消费的唯一开关。
- 命名规范：目录/文件用 kebab-case 或数字前缀排序（如 `01-`, `0001-`）；
  中文标题可保留在 frontmatter 或文件内，不建议出现在文件名里（避免跨
  平台编码/排序问题）。

## 尚未决定，留待后续 ADR

1. `apps/website` 的具体技术栈与部署目标（Vercel / 自托管）。
2. `packages/sdk` 是否要在 Phase 2 就把 `knowledge/agents` 暴露给
   `apps/website` 消费，以及是走本地文件读取还是走 `mcp/servers`。
3. `agents/registry.md` 与各工具私有 agent 配置之间的生成/同步机制
   （手写 vs 脚本生成）。
4. `.github/workflows` 的具体 CI 流水线设计。
5. 是否引入 Changesets 管理 `packages/*` 的版本号。

以上问题不阻塞 Phase 1（目录结构与 monorepo 骨架），留到对应模块启动时
再单独立 ADR 决策。
