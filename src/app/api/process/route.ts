import { downloadVideoTo, resolveDouyinVideo } from "@/lib/douyin";
import { extractAudio } from "@/lib/ffmpeg";
import { createJob } from "@/lib/job";
import { transcribeAudio } from "@/lib/openai";
import { analyzeTranscript } from "@/lib/prompts";
import type { PipelineStep, StreamEvent } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 300;

function encodeEvent(event: StreamEvent): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(event) + "\n");
}

export async function POST(request: Request) {
  const { url } = (await request.json()) as { url?: string };

  if (!url || typeof url !== "string" || url.trim().length === 0) {
    return Response.json({ error: "请提供抖音分享链接" }, { status: 400 });
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: StreamEvent) => controller.enqueue(encodeEvent(event));
      const job = await createJob();
      let currentStep: PipelineStep = "download";

      try {
        currentStep = "download";
        send({ type: "progress", step: "download", status: "start", message: "解析并下载视频中…" });
        const video = await resolveDouyinVideo(url);
        await downloadVideoTo(video.downloadUrl, job.videoPath);
        send({ type: "progress", step: "download", status: "done", message: `已下载：${video.title}` });

        currentStep = "extract-audio";
        send({ type: "progress", step: "extract-audio", status: "start", message: "提取音频中…" });
        await extractAudio(job.videoPath, job.audioPath);
        send({ type: "progress", step: "extract-audio", status: "done", message: "音频提取完成" });

        currentStep = "transcribe";
        send({ type: "progress", step: "transcribe", status: "start", message: "Whisper 转文字中…" });
        const transcript = await transcribeAudio(job.audioPath);
        send({ type: "progress", step: "transcribe", status: "done", message: "转写完成" });

        currentStep = "analyze";
        send({ type: "progress", step: "analyze", status: "start", message: "GPT 分析文案结构中…" });
        const analysis = await analyzeTranscript(transcript);
        send({ type: "progress", step: "analyze", status: "done", message: "分析完成" });

        send({
          type: "result",
          data: {
            title: video.title,
            transcript,
            ...analysis,
          },
        });
      } catch (err) {
        send({
          type: "error",
          step: currentStep,
          message: err instanceof Error ? err.message : "未知错误",
        });
      } finally {
        await job.cleanup();
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
