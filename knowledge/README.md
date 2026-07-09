# knowledge/

这个系统的"大脑"原料——所有 agent 回答问题、网站生成内容的事实来源。

| 子目录 | 内容 |
|---|---|
| `episodes/` | 视频/播客文稿，两位数字前缀排序（如 `01-什么是AI.md`） |
| `notes/` | 研究笔记、参考资料 |
| `glossary/` | 标准化术语定义 |

## 规则

- 每篇内容用 YAML frontmatter 标注 `status: draft | review | published |
  deprecated`、`owner`、`updated`、`tags`。
- 只有 `published` 状态的内容可被下游（网站发布、其他 agent 引用）消费。
- 内容负责人（少文）主导创作与状态变更，AI 可协助起草/整理，但
  `published` 的状态变更应由人确认。
- 文件名用 kebab-case 或数字前缀排序；中文标题放在 frontmatter 或正文
  标题里，不放进文件名（避免跨平台编码/排序问题）。
