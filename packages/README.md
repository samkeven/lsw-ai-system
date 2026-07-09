# packages/

`apps/*` 之间共享的内部代码库：UI 组件、公共类型、eslint/tsconfig/
tailwind 预设、未来可能的 SDK（封装对 `knowledge/agents/prompts` 或
`mcp/` 的访问）。

## 规则

- 只有被 ≥2 个 app 需要、或明确可预见会被复用的代码才下沉到这里，
  避免预防性抽象。
- 每个包保持单一职责，包名建议 `@lsw/<name>` 前缀（待 Phase 2 确定）。
- 当前为空，等待第一个 app 出现具体复用需求后再拆包。
