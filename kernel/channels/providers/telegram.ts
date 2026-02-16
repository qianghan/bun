import type { ChannelProvider } from "../provider";
import type { ChannelUser, IncomingMessage, OutgoingMessage } from "../types";
import { getChannelConfig } from "../config";

interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from: { id: number; first_name?: string; last_name?: string; username?: string };
    chat: { id: number };
    text?: string;
    date: number;
  };
  callback_query?: {
    id: string;
    from: { id: number; first_name?: string; last_name?: string; username?: string };
    message?: { chat: { id: number } };
    data?: string;
  };
}

export class TelegramProvider implements ChannelProvider {
  readonly name = "telegram" as const;
  private readonly apiBase: string;
  private readonly webhookSecret: string;

  constructor() {
    const config = getChannelConfig();
    this.apiBase = `https://api.telegram.org/bot${config.telegram.botToken}`;
    this.webhookSecret = config.telegram.webhookSecret;
  }

  parseWebhook(body: unknown, _headers: Headers): IncomingMessage | null {
    const update = body as TelegramUpdate;

    // Callback query (button press)
    if (update.callback_query) {
      const cb = update.callback_query;
      const user: ChannelUser = {
        channelUserId: String(cb.from.id),
        channel: "telegram",
        displayName: [cb.from.first_name, cb.from.last_name].filter(Boolean).join(" ") || undefined,
      };
      return {
        id: cb.id,
        user,
        type: "callback",
        text: cb.data || "",
        timestamp: Date.now(),
        raw: update,
      };
    }

    // Text message or command
    if (update.message?.text) {
      const msg = update.message;
      const user: ChannelUser = {
        channelUserId: String(msg.from.id),
        channel: "telegram",
        displayName: [msg.from.first_name, msg.from.last_name].filter(Boolean).join(" ") || undefined,
      };
      const text = msg.text!;
      const isCommand = text.startsWith("/");
      return {
        id: String(msg.message_id),
        user,
        type: isCommand ? "command" : "text",
        text,
        timestamp: msg.date * 1000,
        raw: update,
      };
    }

    return null;
  }

  verifyWebhook(_body: unknown, headers: Headers): boolean {
    if (!this.webhookSecret) return true;
    const headerSecret = headers.get("x-telegram-bot-api-secret-token");
    return headerSecret === this.webhookSecret;
  }

  async sendMessage(user: ChannelUser, message: OutgoingMessage): Promise<void> {
    const chatId = user.channelUserId;

    const payload: Record<string, unknown> = {
      chat_id: chatId,
      text: message.text,
      parse_mode: message.parseMode || "Markdown",
    };

    // Inline keyboard buttons
    if (message.buttons && message.buttons.length > 0) {
      payload.reply_markup = {
        inline_keyboard: message.buttons.map((row) =>
          row.map((btn) => ({
            text: btn.label,
            callback_data: btn.data,
          }))
        ),
      };
    }

    await this.callApi("sendMessage", payload);
  }

  async sendPhoto(user: ChannelUser, imageUrl: string, caption?: string): Promise<void> {
    await this.callApi("sendPhoto", {
      chat_id: user.channelUserId,
      photo: imageUrl,
      caption: caption || "",
      parse_mode: "Markdown",
    });
  }

  async acknowledgeCallback(callbackId: string): Promise<void> {
    await this.callApi("answerCallbackQuery", {
      callback_query_id: callbackId,
    });
  }

  private async callApi(method: string, payload: Record<string, unknown>): Promise<unknown> {
    const res = await fetch(`${this.apiBase}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`[telegram] ${method} failed (${res.status}):`, text);
      throw new Error(`Telegram API ${method} failed: ${res.status}`);
    }

    return res.json();
  }
}
