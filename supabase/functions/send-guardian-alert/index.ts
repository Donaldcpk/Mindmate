import "jsr:@supabase/functions-js/edge-runtime.d.ts";

type Payload = {
  crisisId?: string;
  kind?: "fraud" | "distress";
  summary?: string;
  snippet?: string;
  notifyEmail?: string;
};

/**
 * 占位：實際部署時可串 SMTP、Resend、Twilio 或 WhatsApp Business API。
 * 以 service_role 或內部 webhook 觸發為佳，避免把密鑰放前端。
 */
Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  let body: Payload = {};
  try {
    body = (await req.json()) as Payload;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: "invalid_json" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  console.log("[send-guardian-alert] payload", body);

  return new Response(
    JSON.stringify({
      ok: true,
      message: "已記錄警報占位；請接駁實際通知供應商。",
      received: body,
    }),
    { headers: { "content-type": "application/json" } },
  );
});
