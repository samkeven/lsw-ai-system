import { getOpenAIClient } from "./openai";

/**
 * 李少文风格指南占位符。
 *
 * 请替换为真实的风格特征描述（语气、句式、口头禅、结构偏好、常用案例等），
 * 分析质量高度依赖这里描述的准确度，建议附带 2-3 段代表性文案作为参考。
 */
const LISHAOWEN_STYLE_GUIDE = `
风格名称：李少文风格（占位说明，请替换为真实特征）
- 语气：直接、口语化，像在对朋友说话
- 结构：开头制造反差或悬念 -> 中段用具体案例/数据佐证 -> 结尾给出明确行动建议
- 常用手法：短句、反问、"你以为...其实..."句式
- 请在此处补充更多真实语料特征以提升仿写准确度
`.trim();

const SYSTEM_PROMPT = `你是一名短视频文案分析师，擅长拆解爆款口播文案的结构和技巧。
请基于用户提供的口播原文，输出严格的 JSON，不要包含任何多余文字或 markdown 代码块标记，字段如下：

{
  "hookAnalysis": "爆点分析：逐段拆解开头黄金3秒的吸引力设计、情绪钩子、转折点、结尾引导等，使用分点说明",
  "rewrite": "仿写版本：保持同样的主题和结构套路，替换具体内容后重新创作一版新文案",
  "lishaowenStyle": "李少文风格版本：严格按照下方风格指南，用该风格重新创作一版文案"
}

李少文风格指南：
${LISHAOWEN_STYLE_GUIDE}`;

export interface StructureAnalysis {
  hookAnalysis: string;
  rewrite: string;
  lishaowenStyle: string;
}

export async function analyzeTranscript(transcript: string): Promise<StructureAnalysis> {
  const openai = getOpenAIClient();
  const completion = await openai.chat.completions.create({
    model: process.env.GPT_MODEL || "gpt-4o",
    temperature: 0.8,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `口播原文：\n${transcript}` },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("GPT 未返回有效内容");
  }

  const parsed = JSON.parse(content) as Partial<StructureAnalysis>;
  if (!parsed.hookAnalysis || !parsed.rewrite || !parsed.lishaowenStyle) {
    throw new Error("GPT 返回的 JSON 缺少必要字段");
  }

  return {
    hookAnalysis: parsed.hookAnalysis,
    rewrite: parsed.rewrite,
    lishaowenStyle: parsed.lishaowenStyle,
  };
}
