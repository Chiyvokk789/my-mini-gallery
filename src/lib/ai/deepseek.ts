import OpenAI from "openai";

const deepseek = new OpenAI({
  baseURL: "https://api.deepseek.com",
  apiKey: process.env.DEEPSEEK_API_KEY,
});

interface GenerateOptions {
  prompt: string;
  maxTokens?: number;
}

export async function generateText({ prompt, maxTokens = 500 }: GenerateOptions) {
  const response = await deepseek.chat.completions.create({
    model: "deepseek-chat",
    messages: [
      {
        role: "system",
        content:
          "你是一个艺术策展助手。你的文案应该简洁、有美感、有温度，帮助用户为他们的展览和艺术作品撰写标题和介绍。用中文回复。",
      },
      { role: "user", content: prompt },
    ],
    max_tokens: maxTokens,
    temperature: 0.8,
  });

  return response.choices[0].message.content || "";
}

export interface ExhibitionCopy {
  title: string;
  description: string;
  artworkDescriptions: string[];
}

export async function generateExhibitionCopy(
  userIdea: string,
  artworkNames: string[]
): Promise<ExhibitionCopy> {
  const prompt = `请为以下艺术展览生成策展文案：

用户的创作想法/主题：${userIdea || "未提供"}

作品名称列表：${artworkNames.join("、") || "未提供"}

请输出一个 JSON 对象（不要包含 markdown 格式），格式如下：
{
  "title": "展览标题（10字以内）",
  "description": "展览整体介绍（50-100字）",
  "artworkDescriptions": ["作品1介绍", "作品2介绍", ...]
}`;

  const text = await generateText({ prompt, maxTokens: 1000 });
  try {
    return JSON.parse(text);
  } catch {
    // Fallback: extract what we can
    return {
      title: artworkNames[0] ? `${artworkNames[0]} 主题展` : "我的展览",
      description: text.slice(0, 200),
      artworkDescriptions: artworkNames.map((name) => `《${name}》`),
    };
  }
}
