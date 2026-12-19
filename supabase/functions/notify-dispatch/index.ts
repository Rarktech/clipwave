// Sends pending notifications by email (Resend) and Telegram. Woken by a database trigger on every
// new notification. It only sends what is still pending, so being called by anyone is harmless.
//
// Secrets (Supabase > Edge Functions > Secrets):
//   RESEND_API_KEY      email is skipped while unset
//   EMAIL_FROM          e.g. "Clipwave <alerts@yourdomain.ng>" (a domain verified in Resend)
//   TELEGRAM_BOT_TOKEN  Telegram is skipped while unset
//   APP_URL             e.g. https://clipwave.ng (links in messages)
import { createClient } from "npm:@supabase/supabase-js@2";

type Row = {
  id: string; kind: string; title: string; body: string | null; href: string | null;
  email: string | null; chat_id: number | null; send_email: boolean; send_telegram: boolean;
};
type State = "sent" | "skipped" | "failed";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
const RESEND = Deno.env.get("RESEND_API_KEY");
const FROM = Deno.env.get("EMAIL_FROM") ?? "Clipwave <onboarding@resend.dev>";
const BOT = Deno.env.get("TELEGRAM_BOT_TOKEN");
const APP = (Deno.env.get("APP_URL") ?? "http://localhost:3000").replace(/\/$/, "");

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const link = (r: Row) => (r.href ? APP + r.href : APP);

async function email(r: Row): Promise<State> {
  if (!r.send_email || !r.email) return "skipped";
  if (!RESEND) return "skipped";
  const html = `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#111">
  <div style="display:inline-block;background:linear-gradient(135deg,#A855F7,#7C3AED 55%,#5B21B6);color:#fff;font-weight:700;border-radius:8px;width:28px;height:28px;line-height:28px;text-align:center">C</div>
  <h1 style="font-size:20px;margin:20px 0 8px">${esc(r.title)}</h1>
  ${r.body ? `<p style="font-size:15px;line-height:1.5;color:#444;margin:0 0 20px">${esc(r.body)}</p>` : ""}
  <a href="${esc(link(r))}" style="display:inline-block;background:#7C3AED;color:#fff;text-decoration:none;font-weight:600;padding:10px 18px;border-radius:999px">Open Clipwave</a>
  <p style="font-size:12px;color:#888;margin-top:28px">You get this because of your notification settings. <a href="${esc(APP)}/settings" style="color:#888">Change them</a>.</p>
</div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: r.email, subject: r.title, html, text: `${r.title}\n\n${r.body ?? ""}\n\n${link(r)}` }),
  });
  return res.ok ? "sent" : "failed";
}

async function telegram(r: Row): Promise<State> {
  if (!r.send_telegram || !r.chat_id) return "skipped";
  if (!BOT) return "skipped";
  const text = `<b>${esc(r.title)}</b>${r.body ? `\n${esc(r.body)}` : ""}`;
  const res = await fetch(`https://api.telegram.org/bot${BOT}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: r.chat_id, text, parse_mode: "HTML", disable_web_page_preview: true,
      reply_markup: { inline_keyboard: [[{ text: "Open Clipwave", url: link(r) }]] },
    }),
  });
  if (res.status === 403) {
    // The user blocked the bot: stop trying that chat.
    await sb.rpc("telegram_unlink_chat", { p_chat: r.chat_id });
    return "skipped";
  }
  return res.ok ? "sent" : "failed";
}

Deno.serve(async () => {
  let sent = 0;
  for (let round = 0; round < 5; round++) {
    const { data, error } = await sb.rpc("dispatch_claim", { p_limit: 50 });
    if (error) return Response.json({ error: error.message }, { status: 500 });
    const rows = (data ?? []) as Row[];
    if (rows.length === 0) break;
    await Promise.all(rows.map(async (r) => {
      const [e, t] = await Promise.all([email(r).catch(() => "failed" as State), telegram(r).catch(() => "failed" as State)]);
      await sb.rpc("dispatch_mark", { p_id: r.id, p_email: e, p_telegram: t });
      if (e === "sent" || t === "sent") sent++;
    }));
    if (rows.length < 50) break;
  }
  return Response.json({ sent });
});
