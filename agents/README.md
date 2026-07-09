# agents/

声明式的 agent（角色）定义——"谁"负责什么、边界在哪里，区别于
`skills/`（"怎么做"）。

## 结构

- `definitions/`：每个 agent 一份定义，建议字段：`name`、`role`、
  `scope`（能做/不能做什么）、`model`、`tools`（允许使用的工具范围）、
  `system_prompt`（指向 `prompts/system/` 对应文件）、`skills`（引用
  `skills/` 下的技能列表）。
- `registry.md`（Phase 2 建立）：全部 agent 的索引表。

## 与各工具私有 agent 配置的关系

这里是工具无关的权威定义。Claude Code 的 `.claude/agents/*.md`、
Codex/Cursor 的自定义 agent 配置，应是从这里生成或映射的薄适配文件，
不单独维护第二份定义（具体同步机制待 Phase 2 的 ADR 决定）。
