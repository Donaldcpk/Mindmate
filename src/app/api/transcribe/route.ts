import { NextResponse } from "next/server";

/** ASR 路由占位：尚未接 Azure／Google 時回 501 */
export async function POST() {
  return NextResponse.json(
    {
      error:
        "ASR 尚未啟用：請參考 src/lib/asr 與 .env.example，接入 Azure Speech 或 Google Speech-to-Text。",
    },
    { status: 501 },
  );
}
