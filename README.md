# 李少文 AI Operating System（LSW AI System）

不是一个普通网站，而是一套长期维护的 AI 操作系统：内容/知识、AI 能力
（agents/skills/prompts/mcp）与面向用户的产品（website/apps）共存于同一
个 monorepo，并为 Claude Code、Codex、Cursor、VS Code 等多个 AI 编码工具
提供统一、无歧义的协作说明。

- 想了解这个项目为什么这样组织：看
  [`AGENTS.md`](./AGENTS.md) 和
  [`docs/architecture/0001-project-structure-and-monorepo.md`](./docs/architecture/0001-project-structure-and-monorepo.md)。
- 想知道某个目录能放什么：进对应目录看它自己的 `README.md`。

## 目录速览

| 目录 | 一句话职责 |
|---|---|
| [`apps/`](./apps) | 可独立部署的产品（如未来的官网） |
| [`packages/`](./packages) | `apps/*` 共享的内部代码库 |
| [`knowledge/`](./knowledge) | 课程文稿、笔记、术语——内容的事实来源 |
| [`prompts/`](./prompts) | 版本化的 prompt 库 |
| [`agents/`](./agents) | 声明式 agent（角色）定义 |
| [`skills/`](./skills) | 可复用的技能（步骤化能力） |
| [`mcp/`](./mcp) | MCP server 及各工具接入配置 |
| [`workflows/`](./workflows) | agent/skill/knowledge 的编排与调度 |
| [`docs/architecture/`](./docs/architecture) | 架构决策记录（ADR） |

当前阶段：Phase 1，仅完成目录结构与 monorepo 骨架设计，尚无业务代码。
