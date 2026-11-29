/* ==================================================================
   APP + AI + DASHBOARD COMMANDS — control surface for the personal
   app (mishu-app-worker at /app), the AI assistant slot, and the web
   control panel.
   ================================================================== */

import { checkTargetReliable } from "../monitor";
import { createMagicLink } from "../dashboard";
import type { BotContext } from "../types";
import { bold, code, escapeHtml } from "../types";

export async function cmdApp(ctx: BotContext): Promise<void> {
  const { env, tg } = ctx;
  const status = await checkTargetReliable(env, env.APP_URL);
  const tables = ["AppSettings", "Entry", "Reminder", "Expense", "Schedule", "AcademicRoutine", "AcademicCourse", "AcademicExam", "MediaItem", "Project", "Post", "Message"];
  const counts: string[] = [];
  for (const t of tables) {
    try {
      const row = await env.APP_DB.prepare(`SELECT COUNT(*) AS c FROM "${t}"`).first<{ c: number }>();
      counts.push(`${code(t)}: ${row?.c ?? 0}`);
    } catch {
      counts.push(`${code(t)}: -`);
    }
  }
  await tg.sendMessage(
    ctx.chatId,
    [
      bold("Personal app"),
      `${bold("URL")}: ${env.APP_URL}`,
      `${bold("Health")}: ${status.up ? "UP" : "DOWN"} — ${status.status ?? "no response"}, ${status.ms} ms`,
      "",
      bold("Database (mishu-app-db)"),
      counts.join("\n"),
      "",
      "The diary also opens inside Telegram: tap the menu button above the input field, or the button below. It verifies your Telegram identity automatically, then asks for the same passcode as the full app - data stays locked without it.",
    ].join("\n"),
    {
      keyboard: {
        inline_keyboard: [[{ text: "Open Mishu Diary", web_app: { url: `${env.BOT_URL}/app` } }]],
      },
    }
  );
}

export async function cmdAi(ctx: BotContext): Promise<void> {
  const { env, tg } = ctx;
  const apiKey = env.AI_API_KEY ?? env.AI_API_TOKEN;
  if (!apiKey) {
    await tg.sendMessage(
      ctx.chatId,
      [
        bold("AI assistant is not configured yet."),
        "The slot is ready — add credentials and it activates:",
        `${code("wrangler secret put AI_API_TOKEN -c bot/wrangler.jsonc")}`,
        `Optionally set ${code("AI_BASE_URL")} (OpenAI-compatible endpoint) and ${code("AI_MODEL")}.`,
        "",
        `Usage once configured: ${code("/ai <prompt>")}`,
      ].join("\n")
    );
    return;
  }
  const prompt = ctx.args.trim();
  if (!prompt) {
    await ctx.tg.sendMessage(ctx.chatId, `Usage: ${code("/ai <prompt>")}`);
    return;
  }
  const base = (env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const model = env.AI_MODEL ?? "gpt-4o-mini";
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: "You are the private assistant of Mishu (Abu Md Selim), engineer and entrepreneur. Be concise, factual and professional. Answer in English." },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    await tg.sendMessage(ctx.chatId, `AI request failed: HTTP ${res.status}`);
    return;
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = json.choices?.[0]?.message?.content?.trim();
  await tg.sendMessage(ctx.chatId, text ? `${bold("AI")}\n${escapeHtml(text)}` : "AI returned an empty response.");
}

export async function cmdDashboard(ctx: BotContext): Promise<void> {
  const link = await createMagicLink(ctx.env, ctx.chatId);
  await ctx.tg.sendMessage(
    ctx.chatId,
    [
      bold("Control panel"),
      "One-time link, valid for 10 minutes (opens the full panel, then keeps your session for 1 hour):",
      link,
      "",
      "When Cloudflare Access is enabled for this panel, you can also log in directly at:",
      `${code(ctx.env.BOT_URL + "/dashboard")}`,
    ].join("\n")
  );
}
