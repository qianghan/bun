import type { ChannelProvider } from "./provider";
import type { IncomingMessage, OutgoingMessage } from "./types";
import type { ChannelSession } from "./session";
import { ChannelSessionStore } from "./session";
import { classifyMessage, type UserAction } from "./classifier";

export interface ActionHandler {
  handle(
    action: UserAction,
    session: ChannelSession,
    message: IncomingMessage
  ): Promise<OutgoingMessage[]>;
}

export class ChannelOrchestrator {
  constructor(
    private provider: ChannelProvider,
    private sessionStore: ChannelSessionStore,
    private handler: ActionHandler
  ) {}

  async processMessage(message: IncomingMessage): Promise<void> {
    const session = this.sessionStore.getOrCreate(message.user);
    const action = classifyMessage(message, session.state);

    // Acknowledge callback (Telegram requires fast response)
    if (message.type === "callback") {
      await this.provider.acknowledgeCallback(message.id).catch(() => {});
    }

    // Record user message in conversation
    session.conversation.push({
      role: "user",
      text: message.text,
      timestamp: message.timestamp,
    });

    let responses: OutgoingMessage[];
    try {
      responses = await this.handler.handle(action, session, message);
    } catch (error) {
      console.error(`[${this.provider.name}] Handler error:`, error);
      responses = [
        {
          text: "Sorry, something went wrong. Please try again or type /reset to start over.",
        },
      ];
    }

    // Send each response
    for (const msg of responses) {
      try {
        if (msg.imageUrl) {
          await this.provider.sendPhoto(message.user, msg.imageUrl, msg.text);
        } else {
          await this.provider.sendMessage(message.user, msg);
        }

        // Record bot message
        session.conversation.push({
          role: "bot",
          text: msg.text,
          timestamp: Date.now(),
        });
      } catch (error) {
        console.error(`[${this.provider.name}] Send error:`, error);
      }
    }
  }
}
