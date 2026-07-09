import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

export interface Job {
  id: string;
  dir: string;
  videoPath: string;
  audioPath: string;
  cleanup: () => Promise<void>;
}

export async function createJob(): Promise<Job> {
  const id = randomUUID();
  const dir = await mkdtemp(path.join(tmpdir(), `douyin-${id}-`));

  return {
    id,
    dir,
    videoPath: path.join(dir, "video.mp4"),
    audioPath: path.join(dir, "audio.mp3"),
    cleanup: () => rm(dir, { recursive: true, force: true }),
  };
}
