import type { ChannelName, ChannelUser, IncomingMessage, OutgoingMessage } from "./types";

export interface ChannelProvider {
  name: ChannelName;
  parseWebhook(body: unknown, headers: Headers): IncomingMessage | null;
  verifyWebhook(body: unknown, headers: Headers): boolean;
  sendMessage(user: ChannelUser, message: OutgoingMessage): Promise<void>;
  sendPhoto(user: ChannelUser, imageUrl: string, caption?: string): Promise<void>;
  acknowledgeCallback(callbackId: string): Promise<void>;
}
