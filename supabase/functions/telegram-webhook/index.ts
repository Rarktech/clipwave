// Telegram bot webhook: links a chat to a Clipwave account when the user taps Start from Settings.
//
// Secret: TELEGRAM_BOT_TOKEN. Telegram's requests are checked against a secret derived from the
// token, so no extra secret is needed. One-time setup: open
//   https://<project>.supabase.co/functions/v1/telegram-webhook?setup=1
// in a browser after setting the token; it registers this function as the bot's webhook.
import { createClient } from "npm:@supabase/supabase-js@2";

const BOT = Deno.env.get("TELEGRAM_BOT_TOKEN");
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

async function secretFor(token: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("clipwave-webhook:" + token));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function reply(chat: number, text: string) {
  await fetch(`https://api.telegram.org/bot${BOT}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: "HTML" }),
  });
}

Deno.serve(async (req) => {
  if (!BOT) return new Response("TELEGRAM_BOT_TOKEN is not set", { status: 503 });
  const secret = await secretFor(BOT);
  const url = new URL(req.url);

  if (req.method === "GET" && url.searchParams.has("setup")) {
    const self = `${Deno.env.get("SUPABASE_URL")}/functions/v1/telegram-webhook`;
    const res = await fetch(`https://api.telegram.org/bot${BOT}/setWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: self, secret_token: secret, allowed_updates: ["message"] }),
    });
    const out = await res.json();
    return new Response(out.ok ? "Telegram bot connected. You can close this page." : `Telegram said: ${out.description}`, {
      status: out.ok ? 200 : 502,
    });
  }

  if (req.method !== "POST" || req.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return new Response("Not found", { status: 404 });
  }

  const update = await req.json().catch(() => null);
  const msg = update?.message;
  const chat: number | undefined = msg?.chat?.id;
  const text: string = msg?.text ?? "";
  if (!chat || msg?.chat?.type !== "private") return new Response("ok");

  const [cmd, arg] = text.trim().split(/\s+/, 2);
  if (cmd === "/start" && arg && /^[a-f0-9]{24}$/.test(arg)) {
    const { data: name } = await sb.rpc("telegram_link_finish", { p_code: arg, p_chat: chat, p_username: msg.from?.username ?? null });
    await reply(chat, name
      ? `Connected. Hi ${name}! You'll get Clipwave alerts here: new campaigns, clip reviews and payouts.\n\nSend /stop to turn them off.`
      : "That link has expired. Go back to Clipwave Settings > Notifications and tap Connect Telegram again.");
  } else if (cmd === "/stop") {
    await sb.rpc("telegram_unlink_chat", { p_chat: chat });
    await reply(chat, "Done. You won't get Clipwave alerts here any more. Reconnect any time from Settings.");
  } else {
    await reply(chat, "To get alerts, open Clipwave Settings > Notifications and tap <b>Connect Telegram</b>.");
  }
  return new Response("ok");
});
