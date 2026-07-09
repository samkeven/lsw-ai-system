import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeWebReadableStream } from "node:stream/web";

const MOBILE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 " +
  "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

const DESKTOP_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const SHARE_URL_REGEX =
  /https?:\/\/(v\.douyin\.com|www\.douyin\.com|www\.iesdouyin\.com)\/[A-Za-z0-9_\-./?=&]+/;

export interface ResolvedVideo {
  awemeId: string;
  title: string;
  downloadUrl: string;
}

/** 从用户粘贴的文本（可能包含中文分享语）中提取抖音分享链接 */
export function extractShareUrl(input: string): string {
  const match = input.match(SHARE_URL_REGEX);
  if (!match) {
    throw new Error("未在输入内容中找到有效的抖音链接，请确认粘贴的是完整分享文案或链接");
  }
  return match[0];
}

/** 跟随重定向，拿到包含 aweme id 的最终页面地址 */
async function resolveFinalUrl(shareUrl: string): Promise<string> {
  const res = await fetch(shareUrl, {
    method: "GET",
    redirect: "follow",
    headers: { "User-Agent": MOBILE_UA },
  });
  // 消费掉 body，避免连接泄漏
  await res.arrayBuffer().catch(() => undefined);
  return res.url || shareUrl;
}

function extractAwemeId(finalUrl: string): string {
  const patterns = [/\/video\/(\d+)/, /[?&]item_ids=(\d+)/, /[?&]modal_id=(\d+)/];
  for (const pattern of patterns) {
    const match = finalUrl.match(pattern);
    if (match) return match[1];
  }
  throw new Error(
    "未能从链接中解析出视频 ID，抖音页面结构可能已更新，请检查 src/lib/douyin.ts 中的解析逻辑",
  );
}

/**
 * 解析出无水印视频直链。
 *
 * 依赖抖音落地页内嵌的 `window._ROUTER_DATA` 数据结构，这是社区常用的解析方式，
 * 但抖音随时可能调整页面结构导致解析失败。若失败且配置了 DOUYIN_FALLBACK_API，
 * 会退化为调用该第三方解析接口（需返回 { downloadUrl, title } 格式的 JSON）。
 */
async function fetchVideoInfo(awemeId: string): Promise<ResolvedVideo> {
  const pageUrl = `https://www.iesdouyin.com/share/video/${awemeId}/`;
  const res = await fetch(pageUrl, { headers: { "User-Agent": DESKTOP_UA } });
  if (!res.ok) {
    throw new Error(`请求抖音落地页失败：HTTP ${res.status}`);
  }
  const html = await res.text();

  const scriptMatch = html.match(
    /<script[^>]*id="RENDER_DATA"[^>]*>([^<]+)<\/script>/,
  );
  const routerMatch = html.match(
    /window\._ROUTER_DATA\s*=\s*(\{[\s\S]*?\})\s*<\/script>/,
  );

  let payload: unknown;
  if (routerMatch) {
    payload = JSON.parse(routerMatch[1]);
  } else if (scriptMatch) {
    payload = JSON.parse(decodeURIComponent(scriptMatch[1]));
  } else {
    throw new Error("未在页面中找到视频数据（_ROUTER_DATA），抖音页面结构可能已更新");
  }

  const item = findAwemeItem(payload);
  if (!item) {
    throw new Error("解析到页面数据，但未能定位视频详情字段，抖音数据结构可能已更新");
  }

  const urlList: string[] | undefined = item?.video?.play_addr?.url_list;
  if (!urlList || urlList.length === 0) {
    throw new Error("未能从视频数据中提取到播放地址");
  }

  // 抖音的 playwm 参数是带水印版本，替换为 play 通常可拿到无水印直链
  const downloadUrl = urlList[0].replace("playwm", "play");
  const title: string = item?.desc || `douyin-${awemeId}`;

  return { awemeId, title, downloadUrl };
}

interface AwemeItem {
  desc?: string;
  video?: {
    play_addr?: {
      url_list?: string[];
    };
  };
}

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord | undefined {
  return value && typeof value === "object" ? (value as JsonRecord) : undefined;
}

function asArray(value: unknown): unknown[] | undefined {
  return Array.isArray(value) ? value : undefined;
}

// 兼容抖音 loaderData 结构在不同页面版本下 key 不固定的情况
function findAwemeItem(payload: unknown): AwemeItem | undefined {
  const loaderData = asRecord(asRecord(payload)?.loaderData);
  if (!loaderData) return undefined;

  for (const value of Object.values(loaderData)) {
    const record = asRecord(value);
    if (!record) continue;

    const fromList = asArray(asRecord(record.videoInfoRes)?.item_list)?.[0];
    const fromData = asRecord(record.data)?.item;
    const fromAweme = asRecord(record.aweme)?.detail;

    const item = fromList ?? fromData ?? fromAweme;
    if (item) return item as AwemeItem;
  }
  return undefined;
}

async function resolveViaFallbackApi(shareUrl: string): Promise<ResolvedVideo> {
  const fallbackApi = process.env.DOUYIN_FALLBACK_API;
  if (!fallbackApi) {
    throw new Error(
      "抖音链接解析失败，且未配置 DOUYIN_FALLBACK_API 兜底接口，请查看 README 了解如何配置",
    );
  }
  const res = await fetch(fallbackApi, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: shareUrl }),
  });
  if (!res.ok) {
    throw new Error(`兜底解析接口请求失败：HTTP ${res.status}`);
  }
  const data = (await res.json()) as { downloadUrl?: string; title?: string };
  if (!data.downloadUrl) {
    throw new Error("兜底解析接口未返回 downloadUrl 字段");
  }
  return { awemeId: "unknown", title: data.title ?? "douyin-video", downloadUrl: data.downloadUrl };
}

export async function resolveDouyinVideo(rawInput: string): Promise<ResolvedVideo> {
  const shareUrl = extractShareUrl(rawInput);

  try {
    const finalUrl = await resolveFinalUrl(shareUrl);
    const awemeId = extractAwemeId(finalUrl);
    return await fetchVideoInfo(awemeId);
  } catch (err) {
    if (process.env.DOUYIN_FALLBACK_API) {
      return resolveViaFallbackApi(shareUrl);
    }
    throw err;
  }
}

export async function downloadVideoTo(downloadUrl: string, destPath: string): Promise<void> {
  const res = await fetch(downloadUrl, {
    headers: { "User-Agent": DESKTOP_UA, Referer: "https://www.douyin.com/" },
  });
  if (!res.ok || !res.body) {
    throw new Error(`视频下载失败：HTTP ${res.status}`);
  }
  await pipeline(
    Readable.fromWeb(res.body as unknown as NodeWebReadableStream<Uint8Array>),
    createWriteStream(destPath),
  );
}
