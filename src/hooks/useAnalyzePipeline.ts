"use client";

import { useCallback, useRef, useState } from "react";
import type { AnalysisResult, PipelineStep, StepStatus, StreamEvent } from "@/types";

export const PIPELINE_STEPS: { key: PipelineStep; label: string }[] = [
  { key: "download", label: "下载视频" },
  { key: "extract-audio", label: "提取音频" },
  { key: "transcribe", label: "Whisper 转文字" },
  { key: "analyze", label: "GPT 分析文案" },
];

export type StepState = Record<PipelineStep, StepStatus | "idle">;

const initialStepState: StepState = {
  download: "idle",
  "extract-audio": "idle",
  transcribe: "idle",
  analyze: "idle",
};

export function useAnalyzePipeline() {
  const [steps, setSteps] = useState<StepState>(initialStepState);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async (url: string) => {
    setSteps(initialStepState);
    setResult(null);
    setError(null);
    setIsRunning(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => ({ error: "请求失败" }));
        throw new Error(body.error || `请求失败：HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as StreamEvent;
          handleEvent(event);
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      setIsRunning(false);
    }

    function handleEvent(event: StreamEvent) {
      if (event.type === "progress") {
        setSteps((prev) => ({ ...prev, [event.step]: event.status }));
      } else if (event.type === "result") {
        setResult(event.data);
      } else if (event.type === "error") {
        setError(event.message);
        if (event.step !== "unknown") {
          setSteps((prev) => ({ ...prev, [event.step]: "error" }));
        }
      }
    }
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setIsRunning(false);
  }, []);

  return { run, cancel, steps, result, error, isRunning };
}
