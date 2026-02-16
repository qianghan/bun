import type { ChannelUser, OutgoingMessage } from "./types";

export type ConversationState =
  | "idle"
  | "searching"
  | "results"
  | "detail"
  | "refining"
  | "plan"
  | "shortlist";

export interface ChannelSession {
  user: ChannelUser;
  state: ConversationState;
  currentIntent: unknown | null;
  matches: unknown[];
  shortlist: string[];
  conversation: { role: "user" | "bot"; text: string; timestamp: number }[];
  currentPage: number;
  viewingEntityId: string | null;
  lastActivity: number;
}

function sessionKey(user: ChannelUser): string {
  return `${user.channel}:${user.channelUserId}`;
}

function createSession(user: ChannelUser): ChannelSession {
  return {
    user,
    state: "idle",
    currentIntent: null,
    matches: [],
    shortlist: [],
    conversation: [],
    currentPage: 0,
    viewingEntityId: null,
    lastActivity: Date.now(),
  };
}

export class ChannelSessionStore {
  private sessions = new Map<string, ChannelSession>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = 5000, ttlHours = 24) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlHours * 60 * 60 * 1000;
  }

  get(user: ChannelUser): ChannelSession | null {
    const key = sessionKey(user);
    const session = this.sessions.get(key);
    if (!session) return null;

    // Check TTL
    if (Date.now() - session.lastActivity > this.ttlMs) {
      this.sessions.delete(key);
      return null;
    }

    return session;
  }

  getOrCreate(user: ChannelUser): ChannelSession {
    const existing = this.get(user);
    if (existing) return existing;

    // LRU eviction
    if (this.sessions.size >= this.maxEntries) {
      let oldestKey = "";
      let oldestTime = Infinity;
      for (const [k, v] of this.sessions) {
        if (v.lastActivity < oldestTime) {
          oldestTime = v.lastActivity;
          oldestKey = k;
        }
      }
      if (oldestKey) this.sessions.delete(oldestKey);
    }

    const session = createSession(user);
    this.sessions.set(sessionKey(user), session);
    return session;
  }

  update(user: ChannelUser, partial: Partial<ChannelSession>): ChannelSession {
    const session = this.getOrCreate(user);
    Object.assign(session, partial, { lastActivity: Date.now() });
    return session;
  }

  delete(user: ChannelUser): void {
    this.sessions.delete(sessionKey(user));
  }

  get size(): number {
    return this.sessions.size;
  }
}
