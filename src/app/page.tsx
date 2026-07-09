"use client";

import { ProgressSteps } from "@/components/ProgressSteps";
import { ResultTabs } from "@/components/ResultTabs";
import { UrlForm } from "@/components/UrlForm";
import { useAnalyzePipeline } from "@/hooks/useAnalyzePipeline";

export default function Home() {
  const { run, steps, result, error, isRunning } = useAnalyzePipeline();

  const hasStarted = Object.values(steps).some((s) => s !== "idle");

  return (
    <div className="flex flex-1 flex-col items-center bg-white px-6 py-16 dark:bg-black sm:py-24">
      <main className="flex w-full max-w-2xl flex-col gap-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-black dark:text-white">
            抖音文案分析工具
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            粘贴抖音链接 → 自动下载视频 → 提取音频 → Whisper 转文字 → GPT 拆解爆点，
            并生成仿写版本与李少文风格版本。
          </p>
        </header>

        <UrlForm onSubmit={run} isRunning={isRunning} />

        {hasStarted && <ProgressSteps steps={steps} />}

        {error && (
          <p className="border border-red-600 px-4 py-3 text-sm text-red-600 dark:border-red-400 dark:text-red-400">
            {error}
          </p>
        )}

        {result && <ResultTabs result={result} />}
      </main>
    </div>
  );
}
