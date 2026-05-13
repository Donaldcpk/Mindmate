import Link from "next/link";
import { ChatPanel } from "@/components/chat/chat-panel";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center px-4 py-10 sm:py-16">
      <header className="mb-8 max-w-2xl text-center">
        <p className="text-sm font-medium text-teal-700 dark:text-teal-400">
          MindMate HK · MVP
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          智伴同行
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          廣東話溫情對話與「隱形保鑣」關鍵字安全網。請先於{" "}
          <code className="rounded bg-zinc-200 px-1 py-0.5 text-sm dark:bg-zinc-800">
            .env.local
          </code>{" "}
          設定 Anthropic 或 Google LLM 金鑰。
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3 text-sm">
          <Link
            className="rounded-full border border-zinc-300 px-4 py-2 font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
            href="/login"
          >
            登入（Supabase）
          </Link>
          <a
            className="rounded-full border border-transparent bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800"
            href="https://vercel.com/new"
            target="_blank"
            rel="noreferrer"
          >
            部署到 Vercel
          </a>
        </div>
      </header>
      <ChatPanel />
      <footer className="mt-12 max-w-2xl text-center text-xs text-zinc-500">
        本介面僅供開發／示範。涉及情緒與安全之實際產品須完成法遵與專業流程審閱。
      </footer>
    </div>
  );
}
