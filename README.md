# 抖音文案分析工具

输入抖音分享链接，自动完成：下载视频 → 提取音频 → Whisper 转文字 → GPT 拆解爆点结构，
并输出「原文 / 爆点分析 / 仿写版本 / 李少文风格版本」。

极简黑白风格，Next.js (App Router) + Tailwind CSS + OpenAI API。

## 项目结构

```
src/
  app/
    page.tsx                  # 主页面：链接输入 + 进度 + 结果展示
    layout.tsx
    globals.css
    api/
      process/route.ts        # 核心流水线接口（NDJSON 流式返回进度 + 最终结果）
  components/
    UrlForm.tsx                # 链接输入表单
    ProgressSteps.tsx          # 四步流水线进度指示
    ResultTabs.tsx              # 结果 Tab（原文/爆点分析/仿写/李少文风格）
  hooks/
    useAnalyzePipeline.ts       # 前端状态管理 + NDJSON 流读取
  lib/
    douyin.ts                   # 解析分享链接 -> 无水印视频直链 -> 下载
    ffmpeg.ts                   # 调用系统 ffmpeg 提取音频
    openai.ts                   # OpenAI 客户端 + Whisper 转写
    prompts.ts                  # GPT 分析 Prompt（爆点分析/仿写/李少文风格）
    job.ts                      # 临时任务目录管理（下载视频/音频文件）
  types/
    index.ts                    # 流水线事件 & 分析结果类型定义
.env.example                    # 环境变量示例
```

## 环境准备

1. 安装依赖：

   ```bash
   npm install
   ```

2. 复制环境变量文件并填入 OpenAI API Key：

   ```bash
   cp .env.example .env.local
   ```

3. 安装 `ffmpeg`（用于从视频中提取音频），并确保可执行文件在 `PATH` 中，
   或通过 `.env.local` 中的 `FFMPEG_PATH` 指定路径：

   ```bash
   # macOS
   brew install ffmpeg

   # Debian/Ubuntu
   sudo apt-get install ffmpeg
   ```

4. 启动开发服务器：

   ```bash
   npm run dev
   ```

   打开 [http://localhost:3000](http://localhost:3000)。

## 工作原理

`POST /api/process` 接收 `{ url }`，以 NDJSON（每行一个 JSON 对象）流式返回：

- `{"type":"progress","step":"download|extract-audio|transcribe|analyze","status":"start|done|error", ...}`
- 全部完成后返回 `{"type":"result","data":{ title, transcript, hookAnalysis, rewrite, lishaowenStyle }}`
- 出错时返回 `{"type":"error","step":...,"message":...}`

前端 `useAnalyzePipeline` hook 负责读取流并驱动 UI 状态。整个流水线在单次请求生命周期内使用
系统临时目录存放中间文件（视频/音频），请求结束后自动清理，因此**建议部署为单实例常驻 Node
服务**（本地运行、Docker 容器、传统 VPS 等）。若要部署到默认的多实例 Serverless 环境（如 Vercel
默认配置），请注意：

- 单次请求耗时可能较长（下载 + 转写 + GPT 分析），需要确认平台的函数超时时间；
- 该架构不依赖跨请求共享的持久化文件，天然兼容 Serverless（每次请求都是独立生命周期）。

## 需要你补充/调整的部分

- **`src/lib/douyin.ts`**：抖音落地页解析基于社区常见的 `window._ROUTER_DATA` 结构，
  抖音随时可能调整页面结构导致解析失效。若失效，可在 `.env.local` 配置
  `DOUYIN_FALLBACK_API` 指向你自己可用的第三方解析服务作为兜底。
- **`src/lib/prompts.ts`** 中的 `LISHAOWEN_STYLE_GUIDE`：目前是占位内容，
  请替换为「李少文风格」的真实特征描述（语气、句式、结构套路），并建议附带
  2-3 段真实文案作为参考，以提升仿写准确度。

## 环境变量一览

见 [`.env.example`](./.env.example)：`OPENAI_API_KEY`（必填）、`OPENAI_BASE_URL`、
`WHISPER_MODEL`、`GPT_MODEL`、`FFMPEG_PATH`、`DOUYIN_FALLBACK_API`（均可选）。

## 常用命令

```bash
npm run dev     # 开发
npm run build   # 生产构建
npm run start   # 生产启动
npm run lint    # 代码检查
```
