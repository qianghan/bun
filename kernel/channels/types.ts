// Domain-agnostic channel primitives — zero accommodation references

export type ChannelName = "telegram" | "whatsapp";

export interface ChannelUser {
  channelUserId: string;
  channel: ChannelName;
  displayName?: string;
}

export interface IncomingMessage {
  id: string;
  user: ChannelUser;
  type: "text" | "callback" | "command";
  text: string;
  timestamp: number;
  raw: unknown;
}

export interface ResponseButton {
  id: string;
  label: string;
  data: string;
}

export interface ListSection {
  title: string;
  rows: { id: string; title: string; description?: string }[];
}

export interface OutgoingMessage {
  text: string;
  parseMode?: "Markdown" | "HTML";
  buttons?: ResponseButton[][];
  imageUrl?: string;
  listTitle?: string;
  listSections?: ListSection[];
}
