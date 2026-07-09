# workflows/

`agents/` + `skills/` + `knowledge/` 的编排与调度——回答"怎么把各层组件
串起来自动运行"。

| 子目录 | 内容 |
|---|---|
| `content-pipeline/` | 内容生产链路（如"文稿 → 提纲 → 发布稿"的多步骤编排） |
| `crons/` | 定时/自动运行的任务定义（如复用 Claude Code 的 `/loop`、Routine） |

## 与 `.github/workflows` 的区别

`.github/workflows` 是 CI/CD（代码层面的自动化：lint/test/build）；本
目录是"AI 工作流"（内容/agent 层面的自动化）。两者关注点不同，故分开
维护。
