# AGENTS.md — LSW AI System 权威说明

本文件是这个仓库面向所有 AI 编码工具（Claude Code、Codex、Cursor、
VS Code/Copilot 等）的**唯一权威说明**。任何工具专属的配置文件
（`CLAUDE.md`、`.cursor/rules/`、`.vscode/`）都只做"指路"，正文以本文件
和 `docs/architecture/` 下的 ADR 为准，不重复维护第二份。

## 这是什么项目

李少文 AI Operating System（LSW AI System）：不是一个普通网站，而是一套
长期维护的 AI 操作系统，同时承载：

1. 内容/知识（课程文稿、笔记、术语）
2. AI 能力（agents、skills、prompts、mcp）
3. 面向用户的产品（website、未来的其他 apps）

详细设计理由见 `docs/architecture/0001-project-structure-and-monorepo.md`。

## 目录地图

| 目录 | 放什么 | 谁读/谁写 |
|---|---|---|
| `apps/` | 可独立部署的应用（如 `apps/website`） | 工程 PR 流程 |
| `packages/` | `apps/*` 共享的内部库 | 工程 PR 流程 |
| `knowledge/` | 课程文稿、笔记、术语表 | 内容负责人主导，AI 协助 |
| `prompts/` | 版本化 prompt（system/task/eval） | agents 引用 |
| `agents/` | 声明式 agent（角色）定义 | 引用 prompts + skills |
| `skills/` | 可复用技能（SKILL.md + references/） | agents 引用 |
| `mcp/` | 自建 MCP server + 各工具接入配置 | agents/workflows 依赖 |
| `workflows/` | agent/skill/knowledge 的编排与调度 | 组合以上各层 |
| `docs/architecture/` | ADR，记录"为什么这样设计" | 架构变更时新增 |

## 工作规则

1. **不要重复造第二份说明书。** 需要写工具专属指引时，去对应的适配文件
   （`CLAUDE.md` / `.cursor/rules/`），并保持简短、只指路。
2. **内容变更走 frontmatter 状态机。** `knowledge/`、`prompts/`、
   `agents/` 下的 Markdown 用 YAML frontmatter 标注
   `status: draft | review | published | deprecated`；只有
   `published` 内容可被下游（网站、其他 agent）消费。
3. **新增一个概念前，先确认它属于哪一层。**
   - "谁"（角色/职责边界）→ `agents/`
   - "怎么做"（可复用步骤）→ `skills/`
   - "说什么"（模型输入文本）→ `prompts/`
   - "凭什么"（事实/素材）→ `knowledge/`
   - "怎么串起来"（多步编排/调度）→ `workflows/`
4. **跨 app 复用的代码下沉到 `packages/`**，但只在真的被 ≥2 个 app 需要
   时才下沉，避免预防性抽象。
5. **架构性决策写 ADR**，放在 `docs/architecture/`，编号递增。

## Monorepo 基础

- 包管理器：pnpm；workspace 范围仅 `apps/*` 与 `packages/*`
  （见 `pnpm-workspace.yaml`）。
- 任务编排：Turborepo（见 `turbo.json`）。
- `knowledge/prompts/agents/skills/mcp/workflows` 不参与 JS 构建图，
  是纯文本资产，但与代码共享同一条 git 历史 / PR 流程。

## 当前阶段

Phase 1（当前）：仅完成目录结构与 monorepo 骨架设计，**不包含任何业务
代码**。`apps/`、`packages/` 目前是空壳，等待 Phase 2 决策具体技术栈
（见 ADR 0001「尚未决定」章节）后再实现。
