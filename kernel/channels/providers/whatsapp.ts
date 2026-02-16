import type { ChannelProvider } from "../provider";
import type { ChannelUser, IncomingMessage, OutgoingMessage } from "../types";
import { getChannelConfig } from "../config";

interface WhatsAppWebhookBody {
  object: string;
  entry?: {
    id: string;
    changes: {
      value: {
        messaging_product: string;
        metadata: { phone_number_id: string };
        contacts?: { profile: { name: string }; wa_id: string }[];
        messages?: {
          id: string;
          from: string;
          timestamp: string;
          type: "text" | "interactive" | "button";
          text?: { body: string };
          interactive?: {
            type: "button_reply" | "list_reply";
            button_reply?: { id: string; title: string };
            list_reply?: { id: string; title: string; description?: string };
          };
        }[];
      };
      field: string;
    }[];
  }[];
}

export class WhatsAppProvider implements ChannelProvider {
  readonly name = "whatsapp" as const;
  private readonly apiBase: string;
  private readonly accessToken: string;
  private readonly verifyToken: string;

  constructor() {
    const config = getChannelConfig();
    this.apiBase = `https://graph.facebook.com/v21.0/${config.whatsapp.phoneNumberId}`;
    this.accessToken = config.whatsapp.accessToken;
    this.verifyToken = config.whatsapp.verifyToken;
  }

  parseWebhook(body: unknown, _headers: Headers): IncomingMessage | null {
    const webhook = body as WhatsAppWebhookBody;

    const entry = webhook.entry?.[0];
    if (!entry) return null;

    const change = entry.changes?.[0];
    if (!change?.value?.messages?.[0]) return null;

    const msg = change.value.messages[0];
    const contact = change.value.contacts?.[0];

    const user: ChannelUser = {
      channelUserId: msg.from,
      channel: "whatsapp",
      displayName: contact?.profile?.name,
    };

    // Interactive reply (button or list)
    if (msg.type === "interactive" && msg.interactive) {
      const reply = msg.interactive.button_reply || msg.interactive.list_reply;
      if (reply) {
        return {
          id: msg.id,
          user,
          type: "callback",
          text: reply.id,
          timestamp: parseInt(msg.timestamp, 10) * 1000,
          raw: body,
        };
      }
    }

    // Text message
    if (msg.type === "text" && msg.text) {
      const text = msg.text.body;
      const isCommand = text.startsWith("/");
      return {
        id: msg.id,
        user,
        type: isCommand ? "command" : "text",
        text,
        timestamp: parseInt(msg.timestamp, 10) * 1000,
        raw: body,
      };
    }

    return null;
  }

  verifyWebhook(_body: unknown, _headers: Headers): boolean {
    // WhatsApp webhook verification is handled by the GET endpoint (verifyChallenge)
    // POST requests are trusted once the webhook is verified
    return true;
  }

  /**
   * Verify the Meta webhook challenge (GET request).
   * Returns the challenge string if valid, null otherwise.
   */
  verifyChallenge(params: URLSearchParams): string | null {
    const mode = params.get("hub.mode");
    const token = params.get("hub.verify_token");
    const challenge = params.get("hub.challenge");

    if (mode === "subscribe" && token === this.verifyToken && challenge) {
      return challenge;
    }
    return null;
  }

  async sendMessage(user: ChannelUser, message: OutgoingMessage): Promise<void> {
    const to = user.channelUserId;

    // If buttons and <=3, use interactive buttons
    const allButtons = message.buttons?.flat() || [];

    if (message.listSections && message.listSections.length > 0) {
      // Interactive list
      await this.callApi("messages", {
        messaging_product: "whatsapp",
        to,
        type: "interactive",
        interactive: {
          type: "list",
          body: { text: message.text },
          action: {
            button: message.listTitle || "Options",
            sections: message.listSections.map((section) => ({
              title: section.title,
              rows: section.rows.map((row) => ({
                id: row.id,
                title: row.title.slice(0, 24),
                description: row.description?.slice(0, 72),
              })),
            })),
          },
        },
      });
    } else if (allButtons.length > 0 && allButtons.length <= 3) {
      // Interactive buttons (max 3)
      await this.callApi("messages", {
        messaging_product: "whatsapp",
        to,
        type: "interactive",
        interactive: {
          type: "button",
          body: { text: message.text },
          action: {
            buttons: allButtons.map((btn) => ({
              type: "reply",
              reply: {
                id: btn.data,
                title: btn.label.slice(0, 20),
              },
            })),
          },
        },
      });
    } else if (allButtons.length > 3) {
      // Too many for buttons, convert to list
      await this.callApi("messages", {
        messaging_product: "whatsapp",
        to,
        type: "interactive",
        interactive: {
          type: "list",
          body: { text: message.text },
          action: {
            button: "View options",
            sections: [
              {
                title: "Options",
                rows: allButtons.slice(0, 10).map((btn) => ({
                  id: btn.data,
                  title: btn.label.slice(0, 24),
                })),
              },
            ],
          },
        },
      });
    } else {
      // Plain text
      await this.callApi("messages", {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: message.text },
      });
    }
  }

  async sendPhoto(user: ChannelUser, imageUrl: string, caption?: string): Promise<void> {
    await this.callApi("messages", {
      messaging_product: "whatsapp",
      to: user.channelUserId,
      type: "image",
      image: {
        link: imageUrl,
        caption: caption || "",
      },
    });
  }

  async acknowledgeCallback(_callbackId: string): Promise<void> {
    // WhatsApp doesn't require explicit callback acknowledgment
  }

  private async callApi(endpoint: string, payload: Record<string, unknown>): Promise<unknown> {
    const res = await fetch(`${this.apiBase}/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.accessToken}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`[whatsapp] ${endpoint} failed (${res.status}):`, text);
      throw new Error(`WhatsApp API ${endpoint} failed: ${res.status}`);
    }

    return res.json();
  }
}
