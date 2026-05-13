"use client";

import { useCallback, useMemo, useState } from "react";
import type { ChatMode } from "@/lib/prompts/system-prompts";

type ChatMessage = { role: "user" | "assistant"; content: string };

export function ChatPanel() {
  const [mode, setMode] = useState<ChatMode>("elder");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSend = useMemo(
    () => input.trim().length > 0 && !loading,
    [input, loading],
  );

  const send = useCallback(async () => {
    if (!canSend) return;
    const userMsg: ChatMessage = { role: "user", content: input.trim() };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode, messages: nextMessages }),
      });
      const data = (await res.json()) as {
        reply?: string;
        error?: string;
        safety?: string;
        crisisLogged?: boolean;
      };
      if (!res.ok) {
        setError(data.error ?? "請稍後再試");
        return;
      }
      if (typeof data.reply === "string" && data.reply.length > 0) {
        const suffix =
          data.safety && data.safety !== "none" && data.crisisLogged
            ? "\n\n（系統已記錄事件，如有設定 Supabase 與通知管線，監護人端可收到跟進。）"
            : "";
        const assistantContent = `${data.reply}${suffix}`;
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: assistantContent },
        ]);
      }
    } catch {
      setError("網絡錯誤，請檢查連線。");
    } finally {
      setLoading(false);
    }
  }, [canSend, input, messages, mode]);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
          模式：
        </span>
        <button
          type="button"
          className={`rounded-full px-3 py-1 text-sm ${
            mode === "elder"
              ? "bg-teal-700 text-white"
              : "bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          }`}
          onClick={() => setMode("elder")}
        >
          長者
        </button>
        <button
          type="button"
          className={`rounded-full px-3 py-1 text-sm ${
            mode === "student"
              ? "bg-teal-700 text-white"
              : "bg-zinc-100 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          }`}
          onClick={() => setMode("student")}
        >
          學童
        </button>
      </div>

      <div className="flex max-h-[420px] min-h-[220px] flex-col gap-3 overflow-y-auto rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900/60">
        {messages.length === 0 && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            打個招呼開始傾偈。觸發防騙或情緒危機關鍵字時，會顯示安全提示。
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={`${m.role}-${i}`}
            className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
              m.role === "user"
                ? "self-end bg-teal-600 text-white"
                : "self-start bg-white text-zinc-900 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:text-zinc-50 dark:ring-zinc-800"
            }`}
          >
            {m.content}
          </div>
        ))}
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <textarea
          className="min-h-[88px] flex-1 resize-y rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-teal-600/30 focus:border-teal-600 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
          placeholder="用粵語打字試下…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button
          type="button"
          className="h-11 shrink-0 rounded-xl bg-teal-700 px-4 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!canSend}
          onClick={send}
        >
          {loading ? "思考中…" : "傳送"}
        </button>
      </div>
    </div>
  );
}
