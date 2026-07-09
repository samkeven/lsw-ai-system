"use client";

import { useState } from "react";

interface UrlFormProps {
  onSubmit: (url: string) => void;
  isRunning: boolean;
}

export function UrlForm({ onSubmit, isRunning }: UrlFormProps) {
  const [value, setValue] = useState("");

  return (
    <form
      className="flex w-full flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSubmit(value.trim());
      }}
    >
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="粘贴抖音分享链接或分享文案，例如：https://v.douyin.com/xxxxxxx/"
        disabled={isRunning}
        className="w-full flex-1 border border-black bg-white px-4 py-3 text-sm text-black placeholder:text-neutral-400 outline-none focus:ring-1 focus:ring-black disabled:opacity-50 dark:border-white dark:bg-black dark:text-white dark:placeholder:text-neutral-500 dark:focus:ring-white"
      />
      <button
        type="submit"
        disabled={isRunning || !value.trim()}
        className="border border-black bg-black px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white dark:bg-white dark:text-black"
      >
        {isRunning ? "分析中…" : "开始分析"}
      </button>
    </form>
  );
}
