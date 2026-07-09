# mcp/

连接 agent 与外部工具/数据的基础设施（Model Context Protocol）。

| 子目录 | 内容 |
|---|---|
| `servers/` | 本项目自建的 MCP server 实现（例如未来暴露 `knowledge/` 检索能力） |
| `configs/` | 各客户端（Claude Desktop/Code、Cursor、VS Code）接入这些 server 的配置片段 |

## 规则

- 一个能力只实现一个 server；不同工具的接入方式差异放进
  `configs/` 下各自的文件，不复制 server 实现。
- 当前为空，等待第一个跨 agent 复用的外部数据/工具需求出现。
