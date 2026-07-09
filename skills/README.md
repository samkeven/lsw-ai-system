# skills/

可复用的"操作步骤"——区别于 `agents/`（"谁"），skill 回答"怎么做"。

## 规则

- 每个 skill 一个子目录：`skills/<skill-name>/SKILL.md`（+ 可选
  `references/` 存放长文档、示例）。
- 遵循 Claude Code Skill 的标准约定书写，但正文内容尽量工具无关，方便
  未来被 Codex/Cursor 的等价机制复用。
- 一个 agent 可以声明使用多个 skill（在 `agents/definitions/` 里引用）。
- 当前为空，等待第一个具体、重复出现的操作步骤沉淀为 skill。
