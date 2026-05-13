import { NextResponse } from "next/server";
import { completeChat, type ChatMessage } from "@/lib/ai/chat-completion";
import type { ChatMode } from "@/lib/prompts/system-prompts";
import {
  detectSafetyKind,
  distressInterventionReply,
  fraudInterventionReply,
} from "@/lib/safety/keywords";
import { createServiceRoleClient } from "@/lib/supabase/service";

export const runtime = "nodejs";

type Body = {
  mode?: ChatMode;
  messages?: ChatMessage[];
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "JSON 格式錯誤" }, { status: 400 });
  }

  const mode: ChatMode = body.mode === "student" ? "student" : "elder";
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const lastUser = [...messages].reverse().find((m) => m.role === "user");

  if (!lastUser?.content?.trim()) {
    return NextResponse.json({ error: "缺少使用者訊息" }, { status: 400 });
  }

  const safety = detectSafetyKind(lastUser.content);

  if (safety === "fraud") {
    const reply = fraudInterventionReply();
    const crisisLogged = await tryLogCrisis({
      kind: "fraud",
      summary: "對話觸發防騙關鍵字",
      snippet: lastUser.content.slice(0, 500),
    });
    return NextResponse.json({ reply, safety, crisisLogged });
  }

  if (safety === "distress") {
    const reply = distressInterventionReply();
    const crisisLogged = await tryLogCrisis({
      kind: "distress",
      summary: "對話觸發情緒／欺凌相關關鍵字",
      snippet: lastUser.content.slice(0, 500),
    });
    return NextResponse.json({ reply, safety, crisisLogged });
  }

  try {
    const reply = await completeChat(mode, messages);
    return NextResponse.json({ reply, safety: "none" as const });
  } catch (e) {
    const message = e instanceof Error ? e.message : "伺服器錯誤";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function tryLogCrisis(payload: {
  kind: "fraud" | "distress";
  summary: string;
  snippet: string;
}): Promise<boolean> {
  try {
    const supabase = createServiceRoleClient();
    if (!supabase) return false;

    const { error } = await supabase.from("crisis_events").insert({
      kind: payload.kind,
      summary: payload.summary,
      user_message_snippet: payload.snippet,
    });

    return !error;
  } catch {
    return false;
  }
}
