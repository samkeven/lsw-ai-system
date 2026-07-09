# prompts/

与代码解耦的版本化 prompt 库，方便复用、对比、评测。

| 子目录 | 内容 |
|---|---|
| `system/` | 各 agent 的人格/职责/边界（system prompt） |
| `tasks/` | 一次性或重复性任务模板 |
| `evaluations/` | 评估 agent/prompt 质量的评测用例与打分标准 |

## 规则

- prompt 与"用哪个模型/走哪个 agent"解耦——同一个 prompt 可被多个
  agent 引用，不要为每个 agent 复制一份。
- 每个 prompt 文件用 YAML frontmatter 标注 `status`、`owner`、
  `updated`、`used_by`（引用它的 agent 列表）。
- 修改已被引用的 prompt 前，先确认所有引用方（`used_by`）能接受这次
  改动的影响。
