"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    const supabase = createClient();
    if (!supabase) {
      setStatus("尚未設定 Supabase：請在 .env.local 填入 NEXT_PUBLIC_SUPABASE_URL 與 ANON KEY。");
      return;
    }
    setLoading(true);
    const origin = window.location.origin;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${origin}/auth/callback` },
    });
    setLoading(false);
    if (error) {
      setStatus(error.message);
      return;
    }
    setStatus("已寄出登入連結，請檢查電郵（同垃圾郵件匣）。");
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col gap-6 px-4 py-16">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          登入／註冊
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          使用 Email 一次性連結（Magic Link）。完成後可擴充監護人資料與對話紀錄同步。
        </p>
      </div>
      <form className="flex flex-col gap-3" onSubmit={onSubmit}>
        <label className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          電郵
          <input
            type="email"
            required
            className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-teal-700 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50"
        >
          {loading ? "處理中…" : "寄出登入連結"}
        </button>
      </form>
      {status && (
        <p className="text-sm text-zinc-700 dark:text-zinc-300">{status}</p>
      )}
      <Link href="/" className="text-sm text-teal-700 hover:underline dark:text-teal-400">
        返回首頁
      </Link>
    </div>
  );
}
