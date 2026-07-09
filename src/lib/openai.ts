import { createReadStream } from "node:fs";
import OpenAI from "openai";

let client: OpenAI | null = null;

export function getOpenAIClient(): OpenAI {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("缺少 OPENAI_API_KEY 环境变量，请参考 .env.example 配置");
    }
    client = new OpenAI({
      apiKey,
      baseURL: process.env.OPENAI_BASE_URL, // 可选：兼容代理 / 第三方中转
    });
  }
  return client;
}

export async function transcribeAudio(audioPath: string): Promise<string> {
  const openai = getOpenAIClient();
  const transcription = await openai.audio.transcriptions.create({
    file: createReadStream(audioPath),
    model: process.env.WHISPER_MODEL || "whisper-1",
    language: "zh",
    response_format: "text",
  });
  return typeof transcription === "string" ? transcription : String(transcription);
}
