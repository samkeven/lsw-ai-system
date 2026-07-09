import { spawn } from "node:child_process";

const FFMPEG_PATH = process.env.FFMPEG_PATH || "ffmpeg";

/**
 * 调用系统 ffmpeg 二进制提取音频（16kHz 单声道 mp3，适配 Whisper 输入）。
 * 部署环境需要预装 ffmpeg，或通过 FFMPEG_PATH 指定自定义路径，详见 README。
 */
export function extractAudio(videoPath: string, audioPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn(FFMPEG_PATH, [
      "-y",
      "-i",
      videoPath,
      "-vn",
      "-acodec",
      "libmp3lame",
      "-ar",
      "16000",
      "-ac",
      "1",
      audioPath,
    ]);

    let stderr = "";
    ffmpeg.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    ffmpeg.on("error", (err) => {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        reject(
          new Error(
            `未找到 ffmpeg 可执行文件（尝试路径："${FFMPEG_PATH}"）。请安装 ffmpeg 或设置 FFMPEG_PATH 环境变量`,
          ),
        );
        return;
      }
      reject(err);
    });

    ffmpeg.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`ffmpeg 提取音频失败（exit code ${code}）：${stderr.slice(-500)}`));
      }
    });
  });
}
