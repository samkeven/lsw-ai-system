# CLAUDE.md

本仓库的权威说明在 [`AGENTS.md`](./AGENTS.md) —— 请先读那份文件。
本文件只补充 Claude Code 专属的信息，不重复 `AGENTS.md` 的正文。

## Claude Code 专属说明

- 项目当前处于 Phase 1（架构骨架阶段），`apps/`、`packages/` 为空壳，
  不要在未与用户确认技术栈前生成业务代码。
- 涉及架构性改动（新增/调整顶层目录、改变 monorepo 设计）时，先在
  `docs/architecture/` 新增一份 ADR，再落地目录变更。
- 本仓库未来会在 `skills/` 下沉淀项目专属 Skill；新增 Skill 时遵循
  `SKILL.md + references/` 的标准约定，并在 `skills/README.md` 登记。
- 本仓库未来会在 `agents/definitions/` 下沉淀项目专属 subagent 定义；
  与 Claude Code 的 `.claude/agents/*.md` 之间的映射关系见
  `agents/README.md`（Phase 2 补充）。
