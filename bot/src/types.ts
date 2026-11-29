/* ==================================================================
   TYPES — worker environment and Telegram shapes used by mishu-bot.
   ================================================================== */

export type Env = {
  // Secrets
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_WEBHOOK_SECRET: string;
  GITHUB_TOKEN: string;
  OWNER_CLAIM_CODE: string;
  CF_API_TOKEN?: string;
  // Optional fallback passcode for the mini app gate when the full app
  // has no pinHash in AppSettings (normal path reads AppSettings).
  APP_PASSCODE?: string;

  // Vars
  GITHUB_REPO: string;
  GITHUB_BRANCH: string;
  GITHUB_AUTHOR_NAME: string;
  GITHUB_AUTHOR_EMAIL: string;
  SITE_URL: string;
  APP_URL: string;
  BOT_URL: string;
  TZ_OFFSET_HOURS: string;
  BOT_VERSION: string;

  // Bindings
  KV: KVNamespace;
  DB: D1Database;
  APP_DB: D1Database;
  MEDIA: R2Bucket;
  // Service binding to mishu-app-worker (reliable app health probes;
  // public-URL subrequests to the zone apex would hit the site worker).
  APP?: Fetcher;

  // Optional AI provider (OpenAI-compatible). AI_API_TOKEN is the
  // documented secret name in /ai setup instructions; AI_API_KEY kept
  // as an accepted alias.
  AI_API_KEY?: string;
  AI_API_TOKEN?: string;
  AI_BASE_URL?: string;
  AI_MODEL?: string;
};

/* ----------------------------- Telegram ----------------------------- */

export type TgUser = {
  id: number;
  is_bot?: boolean;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
};

export type TgChat = {
  id: number;
  type: string;
  title?: string;
  username?: string;
  first_name?: string;
  last_name?: string;
};

export type TgPhotoSize = {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  file_size?: number;
};

export type TgFile = {
  file_id: string;
  file_unique_id: string;
  file_size?: number;
  file_path?: string;
  file_name?: string;
};

export type TgMessage = {
  message_id: number;
  from?: TgUser;
  chat: TgChat;
  date: number;
  text?: string;
  caption?: string;
  photo?: TgPhotoSize[];
  document?: TgFile;
  video?: TgFile;
  audio?: TgFile;
  voice?: TgFile;
  reply_to_message?: TgMessage;
};

export type TgCallbackQuery = {
  id: string;
  from: TgUser;
  message?: TgMessage;
  data?: string;
};

export type TgUpdate = {
  update_id: number;
  message?: TgMessage;
  edited_message?: TgMessage;
  callback_query?: TgCallbackQuery;
};

export type TgInlineKeyboard = {
  inline_keyboard: { text: string; callback_data?: string; url?: string; web_app?: { url: string } }[][];
};

export type TgSentMessage = {
  message_id: number;
  chat: TgChat;
};

/* ------------------------------ Bot ------------------------------ */

export type SessionState = {
  flow?: string;
  step?: string;
  data?: Record<string, unknown>;
  updatedAt?: number;
};

export type SessionStore = {
  get(): Promise<SessionState>;
  set(patch: Partial<SessionState>): Promise<void>;
  clear(): Promise<void>;
};

export type BotContext = {
  env: Env;
  chatId: number;
  from: TgUser;
  isOwner: boolean;
  tg: TelegramAPIAdapter;
  msg: TgMessage;
  command: string;
  args: string;
  session: SessionStore;
};

export type CommandDef = {
  name: string;
  description: string;
  ownerOnly: boolean;
  handler: (ctx: BotContext) => Promise<void>;
  hidden?: boolean;
};

/* -------------------------- Telegram client -------------------------- */

export class TelegramAPIAdapter {
  constructor(private token: string) {}

  private url(method: string): string {
    return `https://api.telegram.org/bot${this.token}/${method}`;
  }

  async call<T>(method: string, body?: Record<string, unknown>): Promise<T | null> {
    try {
      const res = await fetch(this.url(method), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
      });
      const json = (await res.json()) as { ok: boolean; result?: T; description?: string };
      if (!json.ok) {
        console.error(`telegram ${method} failed: ${json.description}`);
        return null;
      }
      return json.result ?? null;
    } catch (err) {
      console.error(`telegram ${method} error: ${String(err)}`);
      return null;
    }
  }

  async sendMessage(
    chatId: number,
    text: string,
    opts?: { keyboard?: TgInlineKeyboard; disablePreview?: boolean }
  ): Promise<TgSentMessage | null> {
    const chunks = chunkText(text);
    let last: TgSentMessage | null = null;
    for (let i = 0; i < chunks.length; i++) {
      const isLast = i === chunks.length - 1;
      last = await this.call<TgSentMessage>("sendMessage", {
        chat_id: chatId,
        text: chunks[i],
        parse_mode: "HTML",
        disable_web_page_preview: opts?.disablePreview ?? true,
        ...(isLast && opts?.keyboard ? { reply_markup: opts.keyboard } : {}),
      });
    }
    return last;
  }

  async sendRaw(chatId: number, text: string, keyboard?: TgInlineKeyboard): Promise<TgSentMessage | null> {
    return this.call<TgSentMessage>("sendMessage", {
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
      ...(keyboard ? { reply_markup: keyboard } : {}),
    });
  }

  async editMessage(chatId: number, messageId: number, text: string, keyboard?: TgInlineKeyboard): Promise<unknown> {
    return this.call("editMessageText", {
      chat_id: chatId,
      message_id: messageId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(keyboard ? { reply_markup: keyboard } : {}),
    });
  }

  async answerCallback(id: string, text?: string): Promise<unknown> {
    return this.call("answerCallbackQuery", { callback_query_id: id, ...(text ? { text } : {}) });
  }

  async getFile(fileId: string): Promise<TgFile | null> {
    return this.call<TgFile>("getFile", { file_id: fileId });
  }

  async downloadFile(filePath: string): Promise<ArrayBuffer | null> {
    try {
      const res = await fetch(`https://api.telegram.org/file/bot${this.token}/${filePath}`);
      if (!res.ok) return null;
      return await res.arrayBuffer();
    } catch (err) {
      console.error(`telegram download error: ${String(err)}`);
      return null;
    }
  }

  async setMyCommands(commands: { command: string; description: string }[]): Promise<unknown> {
    return this.call("setMyCommands", { commands });
  }

  async setWebhook(url: string, secret: string): Promise<unknown> {
    return this.call("setWebhook", { url, secret_token: secret, allowed_updates: ["message", "callback_query"] });
  }

  async getMe(): Promise<{ id: number; username?: string; first_name?: string } | null> {
    return this.call<{ id: number; username?: string; first_name?: string }>("getMe");
  }
}

/* ------------------------------ utils ------------------------------ */

export function chunkText(text: string, limit = 3900): string[] {
  if (text.length <= limit) return [text];
  const parts: string[] = [];
  let rest = text;
  while (rest.length > limit) {
    let cut = rest.lastIndexOf("\n", limit);
    if (cut < limit * 0.5) cut = limit;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  if (rest.trim()) parts.push(rest);
  return parts;
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function code(text: string): string {
  return `<code>${escapeHtml(text)}</code>`;
}

export function bold(text: string): string {
  return `<b>${escapeHtml(text)}</b>`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
