# apps/

可独立构建、独立部署的最终产品。每个子目录是一个 app（例如未来的
`apps/website`）。

## 规则

- app 之间不要互相 import；跨 app 复用的代码下沉到 `packages/`。
- app 通过 `packages/*`（未来可能含 SDK）读取 `knowledge/agents/prompts`
  等内容/能力，不直接 hardcode 路径穿透到仓库其他顶层目录。
- 每个 app 走常规工程 PR 流程（lint/typecheck/test/build）。
- 具体技术栈由对应的 ADR 决定后再创建目录，当前为空。
