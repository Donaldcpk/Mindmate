import type { ChatMode } from "@/lib/prompts/system-prompts";
import { buildSystemPrompt } from "@/lib/prompts/system-prompts";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export async function completeChat(
  mode: ChatMode,
  messages: ChatMessage[],
): Promise<string> {
  const system = buildSystemPrompt(mode);
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const googleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  if (anthropicKey) {
    return completeAnthropic(system, messages, anthropicKey);
  }
  if (googleKey) {
    return completeGemini(system, messages, googleKey);
  }

  throw new Error(
    "未設定 LLM：請在 .env.local 設定 ANTHROPIC_API_KEY 或 GOOGLE_GENERATIVE_AI_API_KEY",
  );
}

async function completeAnthropic(
  system: string,
  messages: ChatMessage[],
  apiKey: string,
): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      system,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Anthropic API 錯誤 ${res.status}: ${errText}`);
  }

  const data = (await res.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };
  const block = data.content?.find((c) => c.type === "text");
  const text = block?.text?.trim();
  if (!text) throw new Error("Anthropic 回傳格式異常");
  return text;
}

async function completeGemini(
  system: string,
  messages: ChatMessage[],
  apiKey: string,
): Promise<string> {
  const model = "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }],
  }));

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API 錯誤 ${res.status}: ${errText}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text =
    data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ??
    "";
  if (!text.trim()) throw new Error("Gemini 回傳格式異常");
  return text.trim();
}
