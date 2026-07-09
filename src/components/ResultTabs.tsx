"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/types";

const TABS: { key: keyof Omit<AnalysisResult, "title">; label: string }[] = [
  { key: "transcript", label: "原文" },
  { key: "hookAnalysis", label: "爆点分析" },
  { key: "rewrite", label: "仿写版本" },
  { key: "lishaowenStyle", label: "李少文风格版本" },
];

export function ResultTabs({ result }: { result: AnalysisResult }) {
  const [active, setActive] = useState<(typeof TABS)[number]["key"]>("transcript");
  const [copied, setCopied] = useState(false);

  const activeContent = result[active];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex w-full flex-col border border-black dark:border-white">
      <div className="flex flex-wrap border-b border-black dark:border-white">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActive(tab.key)}
            className={`border-r border-black px-4 py-2 text-sm last:border-r-0 dark:border-white ${
              active === tab.key
                ? "bg-black text-white dark:bg-white dark:text-black"
                : "bg-white text-black hover:bg-neutral-100 dark:bg-black dark:text-white dark:hover:bg-neutral-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between px-4 pt-3">
        <h2 className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
          {result.title}
        </h2>
        <button
          onClick={handleCopy}
          className="text-xs text-neutral-500 underline underline-offset-2 hover:text-black dark:text-neutral-400 dark:hover:text-white"
        >
          {copied ? "已复制" : "复制内容"}
        </button>
      </div>
      <pre className="whitespace-pre-wrap p-4 text-sm leading-relaxed text-black dark:text-white">
        {activeContent}
      </pre>
    </div>
  );
}
